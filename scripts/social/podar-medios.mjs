// Poda de medios de redes ya publicados (dueño, 11/12/2026, ING-03): public/redes crecía unos 80 MB por día y pasó los
// 700 MB. Una pieza se poda cuando salió en TODAS las redes que le correspondían y la última publicación tiene más de
// 3 días. Se borran solo los binarios (placas, portadas, historias, animados, videos, audios): los JSON y subtítulos
// chicos (calidad.json, portada.json, manifiestos, .vtt) se quedan, son datos de aprendizaje y de armonía de feed.
// Nunca toca reservas, piezas pendientes, la cola de mañana ni nada sin registro en content/social/publicado/.
// Lo que se poda queda anotado en content/social/podado.json: los lectores (calidad.mjs, publish.mjs) lo toleran.
//
// Fase A de medios fuera de git (12/12/2026): la poda también borra del Release `medios-vivos` los assets de esas mismas
// piezas (medios-vivos.mjs). Nunca poda piezas con una red pendiente de reintento (reintento.mjs).
//   node scripts/social/podar-medios.mjs [--dry-run] [--una-vez-por-dia]
//     --dry-run         lista lo que borraría y cuántos MB, sin tocar nada
//     --una-vez-por-dia  sale sin hacer nada si ya podó hoy (hora de Buenos Aires) o si todavía no son las 22:00
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fechaBA as fechaBAFn, horaBA as horaBAFn } from '../../src/lib/fechaBA.ts';
import { hayAccesoAlRelease, podarRelease } from './medios-vivos.mjs';
import { redesPendientes } from './reintento.mjs';

export const DIAS_DE_GRACIA = 3;
/** Los originales de los moldes se borran a los 3 días de publicados (dueño, 01/01/2027: «podes borrarlos a los 3 dias»; antes, a la semana). */
export const DIAS_ORIGINALES = 3;
export const ORIGINALES = 'remotion/moldes/auto/salida';
const PUBLICADO = 'content/social/publicado';
export const PODADO = 'content/social/podado.json';
const BINARIOS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.mp4', '.mov', '.webm', '.m4a', '.mp3', '.wav', '.ogg']);
const STEM = /^\d{4}-\d{2}-\d{2}(-\d+)?$/;
const REDES = ['instagram', 'tiktok', 'facebook', 'youtube'];

/**
 * @param {any} f
 * @param {any} def
 */
const leer = (f, def) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return def;
  }
};
/** Fecha de Buenos Aires de un instante.
 * @param {number} ms
 */
export const fechaBA = (ms) => fechaBAFn(ms);
/**
 * @param {number} ms
 */
export const horaBA = (ms) => Number(horaBAFn(ms).slice(0, 2));

/** Último instante registrado en el archivo de publicado (cualquier red, historias incluidas).
 * @param {any} pub
 */
export function ultimoRegistro(pub) {
  let max = 0;
  for (const v of Object.values(pub ?? {})) {
    const t = Date.parse(v?.at ?? '');
    if (Number.isFinite(t) && t > max) max = t;
  }
  return max;
}

/** ¿Cada red que le tocaba a la pieza tiene registro (publicada u omitida)? Sin pieza en la cola alcanza con tener alguno.
 * @param {Post} post
 * @param {any} pub
 */
export function salioEnTodas(post, pub) {
  const tiene = (/** @type {any} */ red) => Boolean(pub?.[red] && (pub[red].id || pub[red].publish_id || pub[red].omitido || pub[red].url));
  if (!post) return REDES.some(tiene);
  const le = (/** @type {any} */ red) => post[red] && !post[red].skip && !post[red].manual;
  const pedidas = REDES.filter(le);
  return pedidas.length ? pedidas.every(tiene) : REDES.some(tiene);
}

/** Archivos binarios de una carpeta (recursivo).
 * @param {any} dir
 */
function binariosDe(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const ruta = join(dir, e.name);
    if (e.isDirectory()) out.push(...binariosDe(ruta));
    else if (BINARIOS.has(extname(e.name).toLowerCase())) out.push(ruta);
  }
  return out;
}

/** Piezas podables: salieron en todas sus redes (o su día ya cerró) y el último registro tiene más de `dias` días. No mira
 * los archivos: sirve igual para el árbol y para el Release. Nunca incluye una pieza con una red pendiente de reintento.
 * @param {Record<string, any>} opts
 */
export function stemsPodables({ nowMs = Date.now(), root = '.', dias = DIAS_DE_GRACIA } = {}) {
  const pubDir = `${root}/content/social/publicado`;
  const corte = nowMs - dias * 864e5;
  /** @type {string[]} */ const stems = [];
  if (!existsSync(pubDir)) return stems;
  const now = { date: fechaBA(nowMs), time: horaBAFn(nowMs) };
  for (const f of readdirSync(pubDir).sort()) {
    const stem = f.replace(/\.json$/, '');
    if (!f.endsWith('.json') || !STEM.test(stem)) continue;
    const pub = leer(`${pubDir}/${f}`, null);
    const ultimo = ultimoRegistro(pub);
    if (!ultimo || ultimo > corte) continue;
    const post = leer(`${root}/content/social/cola/${stem}.json`, null);
    // Una red sin registro se espera hasta que se agota el reintento (48 h, reintento.mjs); después de eso, pasado el día
    // de la pieza, queda cerrada. Una pieza de hoy o de mañana nunca se poda.
    const cerrada = Date.parse(`${stem.slice(0, 10)}T23:59:00-03:00`) <= corte;
    if (!cerrada && !salioEnTodas(post, pub)) continue;
    if (post && redesPendientes(post, pub, now, nowMs).length) continue;
    stems.push(stem);
  }
  return stems;
}

/** Qué se borraría: { stems: [...], archivos: [{ ruta, bytes, stem }] }. No toca nada.
 * @param {Record<string, any>} opts
 */
export function planDePoda({ nowMs = Date.now(), root = '.', dias = DIAS_DE_GRACIA } = {}) {
  const stems = [];
  const archivos = [];
  for (const stem of stemsPodables({ nowMs, root, dias })) {
    const propios = [...binariosDe(`${root}/public/redes/p/${stem}`)];
    const vDir = `${root}/public/redes/v`;
    if (existsSync(vDir)) {
      for (const g of readdirSync(vDir)) {
        if (g.startsWith(`${stem}.`) && (BINARIOS.has(extname(g).toLowerCase()) || g.endsWith('.mp4.nube.json'))) propios.push(`${vDir}/${g}`);
      }
    }
    // Los largos de YouTube y los comerciales (content/youtube/) no se podan: son material de marca (dueño, 26/12/2026).
    if (!propios.length) continue;
    stems.push(stem);
    for (const ruta of propios) archivos.push({ ruta, bytes: statSync(ruta).size, stem });
  }
  return { stems, archivos };
}

/** Borra lo planeado y anota las piezas en podado.json.
 * @param {Record<string, any>} opts
 */
export function podar({ nowMs = Date.now(), root = '.', dias = DIAS_DE_GRACIA, dryRun = false } = {}) {
  const plan = planDePoda({ nowMs, root, dias });
  const bytes = plan.archivos.reduce((s, a) => s + a.bytes, 0);
  if (!dryRun) {
    for (const a of plan.archivos) rmSync(a.ruta, { force: true });
    const hecho = leer(`${root}/${PODADO}`, {});
    for (const s of plan.stems) hecho[s] = fechaBA(nowMs);
    hecho._ultimaCorrida = fechaBA(nowMs);
    writeFileSync(`${root}/${PODADO}`, `${JSON.stringify(hecho, null, 2)}\n`);
  }
  return { ...plan, bytes };
}

/** Originales de moldes (el .mp4 o su vale) que ya se pueden borrar: la pieza salió de verdad en todas sus redes hace más de
 * 3 días. Más estricto que la poda de placas y videos del sitio: si una red falló o falta la pieza en la cola, el original se queda. Las
 * reservas y todo lo que no lleva fecha no se tocan. No mira el disco: el robot trabaja con un checkout sin videos.
 * @param {string[]} enGit rutas que tiene git @param {Record<string, any>} [opts] */
export function originalesPodables(enGit, { nowMs = Date.now(), root = '.', dias = DIAS_ORIGINALES } = {}) {
  const stems = new Set(
    stemsPodables({ nowMs, root, dias }).filter((stem) => {
      const post = leer(`${root}/content/social/cola/${stem}.json`, null);
      const pub = leer(`${root}/${PUBLICADO}/${stem}.json`, null);
      return post && salioEnTodas(post, pub) && !REDES.some((red) => /FAIL|ERROR/i.test(pub?.[red]?.estado ?? ''));
    }),
  );
  return enGit.filter((ruta) => {
    const m = /^remotion\/moldes\/auto\/salida\/(\d{4}-\d{2}-\d{2}(?:-\d+)?)(?:\.(?:tiktok|youtube))?\.mp4(?:\.nube\.json)?$/.exec(ruta);
    return m !== null && stems.has(/** @type {string} */ (m[1]));
  });
}

/** Saca esos originales de git (y del disco si están). Quedan en el historial y los nuevos, en el Release videos-redes.
 * @param {{ nowMs?: number, dryRun?: boolean, cwd?: string }} [o] */
export function podarOriginales({ nowMs = Date.now(), dryRun = false, cwd = '.' } = {}) {
  const git = (/** @type {string[]} */ a, input = '') => execFileSync('git', a, { cwd, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });
  const rutas = originalesPodables(git(['ls-files', '-z', '--', ORIGINALES]).split('\0').filter(Boolean), { nowMs, root: cwd });
  if (rutas.length && !dryRun) git(['rm', '-q', '-f', '--sparse', '--pathspec-from-file=-', '--pathspec-file-nul'], rutas.join('\0'));
  return rutas;
}

/** ¿La pieza ya se podó? Los lectores de medios viejos lo usan para no tomar la ausencia como un error.
 * @param {any} stem
 * @param {any} [root]
 */
export function estaPodada(stem, root = '.') {
  return Boolean(leer(`${root}/${PODADO}`, {})[stem]);
}

if (process.argv[1]?.endsWith('podar-medios.mjs')) {
  const dryRun = process.argv.includes('--dry-run');
  const ahora = Date.now();
  // redes.yml pregunta antes de traer los videos por podar (videos-del-turno.mjs podables).
  if (process.argv.includes('--toca')) {
    console.log(leer(PODADO, {})._ultimaCorrida !== fechaBA(ahora) && horaBA(ahora) >= 22 ? 'si' : 'no');
    process.exit(0);
  }
  if (process.argv.includes('--una-vez-por-dia')) {
    const ya = leer(PODADO, {})._ultimaCorrida === fechaBA(ahora);
    if (ya || horaBA(ahora) < 22) {
      console.log(ya ? 'La poda de hoy ya corrió.' : 'Todavía no es hora de la poda (después de las 22:00).');
      process.exit(0);
    }
  }
  const podables = stemsPodables({ nowMs: ahora });
  const r = podar({ nowMs: ahora, dryRun });
  console.log(`${dryRun ? '[prueba] borraría' : 'Borré'} ${r.archivos.length} archivos (${(r.bytes / 1e6).toFixed(1)} MB) de ${r.stems.length} piezas.`);
  if (dryRun) for (const s of r.stems.slice(0, 200)) console.log(`  ${s}: ${r.archivos.filter((a) => a.stem === s).length} archivos`);
  const originales = podarOriginales({ nowMs: ahora, dryRun });
  console.log(`${dryRun ? '[prueba] borraría' : 'Borré'} ${originales.length} originales de moldes publicados hace más de ${DIAS_ORIGINALES} días.`);
  if (dryRun) for (const o of originales) console.log(`  ${o}`);
  // Fase A de medios fuera de git: lo mismo en el Release (en el robot, con GH_TOKEN; en prueba, solo cuenta si hay acceso).
  if (hayAccesoAlRelease()) podarRelease({ stems: podables, dryRun });
}
