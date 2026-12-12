// Historial visual de redes (dueño, 06/12/2026: "terminar con la repetición de fotos de bancos gratuitos").
// Cada foto, clip o URL que sale en una publicación queda en content/social/datos/visual_history.json y no vuelve por
// BLOQUEO_DIAS días. Lo frena validate.mjs (desde EDITORIAL_DESDE) y lo registra publish.mjs al publicar.
// La cola también cuenta (lo planificado y no publicado todavía bloquea igual), así el control sirve al armar el día.
//
//   node scripts/social/visual-history.mjs --sync          → suma al historial todo lo de la cola hasta hoy
//   node scripts/social/visual-history.mjs 2026-12-08-3    → qué repite esa publicación
//   node scripts/social/visual-history.mjs --libres 2026-12-08   → cuántas fotos de cada banco quedan usables
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const HISTORIAL = 'content/social/datos/visual_history.json';
export const BLOQUEO_DIAS = 45;
const COLA = 'content/social/cola';
const QUEUE = /^(\d{4}-\d{2}-\d{2})(-[2-9])?\.json$/;

/**
 * Clave estable de un visual: la misma foto se llama distinto según dónde se use (/lugares/x.webp en placas,
 * "x" en Remotion → /fotos/x.webp). Las del sitio comparten la clave "sitio:<nombre>".
 * @param {any} ref
 */
export function claveVisual(ref) {
  if (!ref) return null;
  const s = String(ref).trim();
  if (/^pexels-\d+$/.test(s)) return `pexels:${s.slice(7)}`;
  if (/^https?:\/\//.test(s)) {
    const px = s.match(/images\.pexels\.com\/photos\/(\d+)/);
    if (px) return `pexels:${px[1]}`;
    return `url:${s.split('?')[0]}`;
  }
  const libre = s.match(/^\/fotos\/libres\/([a-z0-9-]+)\.\w+$/);
  if (libre) return `libre:${libre[1]}`;
  const sitio = s.match(/^\/(?:lugares|fotos|escapadas)\/((?:pool\/)?[a-z0-9-]+)\.\w+$/);
  if (sitio) return `sitio:${sitio[1]}`;
  if (/^[a-z0-9-]+$/.test(s)) return `sitio:${s}`; // id de foto del sitio en un guion de Remotion
  return `otro:${s}`;
}

/** Todas las claves visuales de una publicación (placas, clips, guion de Remotion).
 * @param {Post} post
 */
export function visualesDe(post) {
  const refs = [];
  for (const s of post.slides ?? []) refs.push(s.photo, s.video?.url);
  const g = post.remotion;
  if (g) for (const f of [...(g.gancho?.fotos ?? []), ...(g.paradas ?? []).flatMap((/** @type {any} */ p) => p.fotos ?? [])]) refs.push(f.id);
  for (const c of post.broll ?? []) refs.push(c.url ?? c.id);
  return [...new Set(refs.map(claveVisual).filter(Boolean))];
}

/**
 * @param {any} [file]
 */
export function leerHistorial(file = HISTORIAL) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { _nota: '', bloqueoDias: BLOQUEO_DIAS, usos: [] };
}

/** Usos que salen de la cola (lo planificado bloquea igual que lo publicado).
 * @param {any} [dir]
 */
export function usosDeCola(dir = COLA) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => QUEUE.test(f))
    .flatMap((f) => {
      const post = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
      if (post.borrado) return [];
      const stem = f.slice(0, -5);
      return visualesDe(post).map((clave) => ({ clave, stem, date: post.date }));
    });
}

/**
 * @param {any} a
 * @param {any} b
 */
const dias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

/**
 * Qué visuales de la publicación se usaron en otra pieza dentro de los BLOQUEO_DIAS anteriores (o posteriores ya
 * planificados: una foto no puede salir dos veces en una ventana de 45 días, en ningún orden).
 * @param {Post} post
 * @param {any} stem
 * @param {any} usos
 */
export function repetidosProblems(post, stem, usos) {
  const mias = new Set(visualesDe(post));
  const e = [];
  for (const u of usos) {
    if (u.stem === stem || !mias.has(u.clave)) continue;
    const d = Math.abs(dias(post.date, u.date));
    if (d < BLOQUEO_DIAS) e.push(`${u.clave} ya sale en ${u.stem} (${u.date}): un visual no se repite en ${BLOQUEO_DIAS} días. Usá otro o la capa gráfica (grafico: true / parada sin fotos)`);
  }
  return [...new Set(e)];
}

/** Historial + cola, sin duplicados (clave+stem).
 * @param {Record<string, any>} opts
 */
export function todosLosUsos({ file = HISTORIAL, dir = COLA } = {}) {
  const m = new Map();
  for (const u of [...leerHistorial(file).usos, ...usosDeCola(dir)]) m.set(`${u.clave}|${u.stem}`, u);
  return [...m.values()];
}

/** Registra los visuales de una publicación (lo llama publish.mjs después de publicar). Devuelve cuántos sumó.
 * @param {Post} post
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
export function registrar(post, stem, { file = HISTORIAL, hoy = fechaBA() } = {}) {
  const h = leerHistorial(file);
  const ya = new Set(h.usos.map((/** @type {any} */ u) => `${u.clave}|${u.stem}`));
  const nuevos = visualesDe(post)
    .filter((clave) => !ya.has(`${clave}|${stem}`))
    .map((clave) => ({ clave, stem, date: post.date ?? hoy }));
  if (!nuevos.length) return 0;
  // Se guardan 120 días: más que eso no bloquea nada y el archivo no crece sin fin.
  const usos = [...h.usos, ...nuevos].filter((u) => dias(hoy, u.date) <= 120).sort((a, b) => `${a.date}${a.stem}`.localeCompare(`${b.date}${b.stem}`));
  mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
  writeFileSync(
    file,
    `${JSON.stringify({ _nota: `Visuales usados en redes (fotos, clips, URLs). No se repiten en ${BLOQUEO_DIAS} días: scripts/social/visual-history.mjs.`, bloqueoDias: BLOQUEO_DIAS, actualizado: hoy, usos }, null, 1)}\n`,
  );
  return nuevos.length;
}

/** Fotos aptas de cada banco que hoy no están bloqueadas (para saber cuándo hace falta la capa gráfica).
 * @param {any} date
 * @param {any} [usos]
 */
export function libresHoy(date, usos = todosLosUsos()) {
  const bloqueadas = new Set(usos.filter((/** @type {any} */ u) => Math.abs(dias(date, u.date)) < BLOQUEO_DIAS).map((/** @type {any} */ u) => u.clave));
  const leer = (/** @type {any} */ f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).medios ?? [] : []);
  const pexels = leer('content/social/banco/pexels.json').filter((/** @type {any} */ m) => m.apto && !bloqueadas.has(`pexels:${m.pexels}`));
  const libres = leer('content/social/banco/libre.json').filter((/** @type {any} */ m) => m.apto && !bloqueadas.has(claveVisual(m.foto)));
  return { pexels: pexels.map((/** @type {any} */ m) => m.id), libre: libres.map((/** @type {any} */ m) => m.foto), bloqueadas: bloqueadas.size };
}

if (process.argv[1]?.endsWith('visual-history.mjs')) {
  const arg = process.argv[2];
  if (arg === '--sync') {
    const hoy = fechaBA();
    let n = 0;
    for (const f of readdirSync(COLA).filter((x) => QUEUE.test(x))) {
      const post = JSON.parse(readFileSync(`${COLA}/${f}`, 'utf8'));
      if (!post.borrado && post.date <= hoy) n += registrar(post, f.slice(0, -5), { hoy });
    }
    console.log(`${HISTORIAL}: ${n} usos nuevos`);
  } else if (arg === '--libres') {
    const r = libresHoy(process.argv[3] ?? fechaBA());
    console.log(`Pexels usables: ${r.pexels.length} · banco libre usable: ${r.libre.length} · claves bloqueadas: ${r.bloqueadas}`);
  } else {
    const f = `${COLA}/${arg}.json`;
    if (!existsSync(f)) throw new Error('Uso: node scripts/social/visual-history.mjs --sync | --libres [fecha] | <AAAA-MM-DD[-N]>');
    const p = repetidosProblems(JSON.parse(readFileSync(f, 'utf8')), arg, todosLosUsos());
    console.log(p.length ? p.map((x) => `- ${x}`).join('\n') : 'ok: ningún visual repetido en 45 días');
    process.exit(p.length ? 1 : 0);
  }
}
