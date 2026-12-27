// Medios de redes fuera de git, fase A (dueño, 12/12/2026; plan en docs/MEDIOS_FUERA_DE_GIT.md): escritura doble.
// Los binarios de piezas (public/redes/v/<pieza>.mp4 y public/redes/p/<pieza>/**) siguen en git como hoy y, además,
// quedan como assets de un Release fijo del repo (tag `medios-vivos`, que se crea solo si no existe). La subida del sitio
// (subida-cloudflare.yml) baja de ahí lo que falte en el árbol antes de armar dist/, sin pisar nada. Así, cuando se
// apague git como almacén (fase B), el sitio sigue sirviendo la ventana viva de medios.
//
// Nombres de asset planos y reversibles: la ruta bajo public/redes con "/" → "__":
//   public/redes/v/2026-12-12.mp4              ↔ v__2026-12-12.mp4
//   public/redes/p/2026-12-12/01.jpg           ↔ p__2026-12-12__01.jpg
//   public/redes/p/2026-12-12/historia/01.png  ↔ p__2026-12-12__historia__01.png
//
// Nada de esto frena una publicación: cada comando atrapa sus errores y devuelve { ok:false, error } (en el workflow
// sale como aviso). Un Release caído deja el turno igual que hoy, porque en la fase A git sigue teniendo el binario.
//
//   node scripts/social/medios-vivos.mjs subir [--dry-run] [--tope <segundos>]   → sube lo que falte (o cambió de tamaño)
//   node scripts/social/medios-vivos.mjs bajar [--dry-run]                       → baja lo que no esté en public/redes
//   node scripts/social/medios-vivos.mjs listar                                  → assets del Release
// Necesita `gh` y GH_TOKEN (en Actions: ${{ github.token }}); sin eso avisa y sale en paz.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/** FASE B (apagada): con `true`, guardar.mjs deja de commitear los binarios de medios (siguen en el Release). Para prenderla:
 * cambiar esta línea a `true` y sumar `public/redes/p/**` y `public/redes/v/*.mp4` a .gitignore (decide quien verifica un turno real). */
export const MEDIOS_SOLO_RELEASE = false;
export const TAG = 'medios-vivos';
/** Días hacia atrás que se mantienen en el Release (la misma gracia que la poda de medios). */
export const DIAS_VIVOS = 3;
/** Segundos por llamada de `subir` (la primera vez hay unos 300 MB atrasados: no se hace esperar a un turno). */
export const TOPE_SEGUNDOS = 150;
export const RAIZ_MEDIOS = 'public/redes';
export const BINARIOS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.mp4', '.mov', '.webm', '.m4a', '.mp3', '.wav', '.ogg']);
const STEM = /^\d{4}-\d{2}-\d{2}(-\d+)?$/;
const ARCHIVO_DE_VIDEO = /^(\d{4}-\d{2}-\d{2}(?:-\d+)?)[.-]/;
const LOTE_SUBIDA = 10;
const LOTE_BAJADA = 40;

/** Ruta bajo public/redes (con "/") → nombre de asset, o null si no es un binario de una pieza.
 * @param {string} rel p. ej. "v/2026-12-12.mp4" o "p/2026-12-12/01.jpg"
 */
export function nombreDeAsset(rel) {
  const r = rel.replace(/\\/g, '/').replace(/^public\/redes\//, '');
  if (!BINARIOS.has(extname(r).toLowerCase()) || r.includes('__')) return null;
  const partes = r.split('/');
  if (partes[0] === 'v' && partes.length === 2 && ARCHIVO_DE_VIDEO.test(partes[1])) return `v__${partes[1]}`;
  if (partes[0] === 'p' && partes.length >= 3 && STEM.test(partes[1])) return partes.join('__');
  return null;
}
/** Nombre de asset → ruta bajo public/redes (inversa de nombreDeAsset), o null.
 * @param {string} nombre
 */
export function rutaDeAsset(nombre) {
  const rel = nombre.split('__').join('/');
  return nombreDeAsset(rel) === nombre ? rel : null;
}
/** La pieza (stem) a la que pertenece un asset, o null.
 * @param {string} nombre
 */
export function stemDeAsset(nombre) {
  const rel = rutaDeAsset(nombre);
  if (!rel) return null;
  const partes = rel.split('/');
  return partes[0] === 'p' ? partes[1] : (partes[1].match(ARCHIVO_DE_VIDEO)?.[1] ?? null);
}
/** ¿Es un binario de medios de una pieza (lo que la fase B deja de commitear)? Acepta rutas desde la raíz del repo.
 * @param {string} ruta
 */
export const esBinarioDeMedios = (ruta) => /^public\/redes\//.test(ruta.replace(/\\/g, '/')) && nombreDeAsset(ruta) !== null;

/** Archivos locales que van al Release: de las piezas de los últimos DIAS_VIVOS días en adelante (hoy, mañana, reservas), las de hoy primero.
 * @param {{ root?: string, hoy?: string, dias?: number }} [o]
 */
export function mediosLocales({ root = '.', hoy = fechaBA(), dias = DIAS_VIVOS } = {}) {
  const desde = new Date(Date.parse(`${hoy}T12:00:00Z`) - dias * 864e5).toISOString().slice(0, 10);
  /** @type {{ ruta: string, nombre: string, bytes: number, stem: string }[]} */
  const out = [];
  /** @param {string} dir @param {string} rel */
  const recorrer = (dir, rel) => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) recorrer(join(dir, e.name), r);
      else {
        const nombre = nombreDeAsset(r);
        const stem = nombre ? stemDeAsset(nombre) : null;
        if (nombre && stem && stem.slice(0, 10) >= desde) out.push({ ruta: join(dir, e.name), nombre, bytes: statSync(join(dir, e.name)).size, stem });
      }
    }
  };
  recorrer(join(root, RAIZ_MEDIOS, 'v'), 'v');
  recorrer(join(root, RAIZ_MEDIOS, 'p'), 'p');
  return out.sort((a, b) => (a.stem < b.stem ? 1 : a.stem > b.stem ? -1 : a.nombre.localeCompare(b.nombre)));
}

/** `gh` real: devuelve la salida o tira con el mensaje de gh. Los tests pasan uno falso.
 * @param {string[]} args
 */
export function ghReal(args) {
  try {
    return execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    throw new Error(String(/** @type {any} */ (e).stderr || /** @type {any} */ (e).message).trim().split('\n').slice(-2).join(' ').slice(0, 300));
  }
}

/** Los assets del Release (nombre, tamaño, id); crea el Release si no existe (solo con `crear`).
 * @param {(args: string[]) => string} gh
 * @param {{ crear?: boolean }} [o]
 * @returns {Map<string, { size: number, id: number }>}
 */
export function assetsDelRelease(gh, { crear = false } = {}) {
  /** @type {string} */ let idRelease;
  try {
    idRelease = gh(['api', `repos/{owner}/{repo}/releases/tags/${TAG}`, '--jq', '.id']).trim();
  } catch (e) {
    // Solo "no existe" cuenta como Release vacío; cualquier otro error (red, permisos, 5xx) sube y el comando avisa.
    if (!/not found|404/i.test(String(/** @type {any} */ (e).message))) throw e;
    if (!crear) return new Map();
    gh(['release', 'create', TAG, '--title', 'Medios vivos de redes', '--notes', 'Binarios de las piezas de redes de los últimos días (placas, portadas y videos). Los maneja scripts/social/medios-vivos.mjs: no editar a mano.', '--latest=false']);
    idRelease = gh(['api', `repos/{owner}/{repo}/releases/tags/${TAG}`, '--jq', '.id']).trim();
  }
  const salida = gh(['api', '--paginate', `repos/{owner}/{repo}/releases/${idRelease}/assets?per_page=100`, '--jq', '.[] | [.name, .size, .id] | @tsv']);
  const out = new Map();
  for (const linea of salida.split('\n').filter(Boolean)) {
    const [nombre, size, id] = linea.split('\t');
    out.set(nombre, { size: Number(size), id: Number(id) });
  }
  return out;
}

/**
 * Sube al Release lo que falte o haya cambiado de tamaño. Nunca tira. Con `topeSegundos`, corta entre lotes (lo de hoy va
 * primero) y el resto sube en la próxima llamada.
 * @param {{ root?: string, gh?: (args: string[]) => string, dryRun?: boolean, log?: (m: string) => void, topeSegundos?: number, hoy?: string, ahora?: () => number }} [o]
 */
export function subirMedios({ root = '.', gh = ghReal, dryRun = false, log = console.log, topeSegundos = TOPE_SEGUNDOS, hoy, ahora = Date.now } = {}) {
  try {
    const locales = mediosLocales({ root, hoy });
    const remotos = assetsDelRelease(gh, { crear: !dryRun });
    const faltan = locales.filter((l) => remotos.get(l.nombre)?.size !== l.bytes);
    if (dryRun) {
      log(`[prueba] subiría ${faltan.length} de ${locales.length} medios al Release ${TAG} (${(faltan.reduce((s, f) => s + f.bytes, 0) / 1e6).toFixed(1)} MB)`);
      return { ok: true, subidos: 0, faltan: faltan.length, total: locales.length };
    }
    const limite = ahora() + topeSegundos * 1000;
    let subidos = 0;
    for (let i = 0; i < faltan.length; i += LOTE_SUBIDA) {
      if (i > 0 && ahora() > limite) break;
      const lote = faltan.slice(i, i + LOTE_SUBIDA);
      // El nombre del asset es el del archivo: se copian con el nombre plano a una carpeta temporal.
      const tmp = mkdtempSync(join(tmpdir(), 'medios-vivos-'));
      try {
        const archivos = lote.map((l) => {
          const dest = join(tmp, l.nombre);
          copyFileSync(l.ruta, dest);
          return dest;
        });
        gh(['release', 'upload', TAG, ...archivos, '--clobber']);
        subidos += lote.length;
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
    }
    log(`Medios vivos: ${subidos} subidos al Release ${TAG}${subidos < faltan.length ? ` (quedan ${faltan.length - subidos} para la próxima: tope de ${topeSegundos} s)` : ''}.`);
    return { ok: true, subidos, faltan: faltan.length - subidos, total: locales.length };
  } catch (e) {
    const error = String(/** @type {any} */ (e).message).slice(0, 300);
    log(`::warning::Medios vivos: no se pudo subir al Release (${error}); git sigue teniendo los binarios.`);
    return { ok: false, error, subidos: 0 };
  }
}

/**
 * Baja del Release lo que no esté en public/redes (nunca pisa un archivo del árbol). Nunca tira.
 * @param {{ root?: string, gh?: (args: string[]) => string, dryRun?: boolean, log?: (m: string) => void }} [o]
 */
export function bajarMedios({ root = '.', gh = ghReal, dryRun = false, log = console.log } = {}) {
  try {
    const remotos = assetsDelRelease(gh);
    /** @type {{ nombre: string, destino: string }[]} */
    const faltan = [];
    for (const nombre of remotos.keys()) {
      const rel = rutaDeAsset(nombre);
      // Lo que baja de acá va al sitio, y el corte de YouTube no se sirve ahí (almacen-videos.mjs, soloParaYoutube).
      if (rel && !rel.endsWith('.youtube.mp4') && !existsSync(join(root, RAIZ_MEDIOS, rel))) faltan.push({ nombre, destino: join(root, RAIZ_MEDIOS, rel) });
    }
    if (dryRun) {
      log(`[prueba] bajaría ${faltan.length} de ${remotos.size} medios del Release ${TAG}`);
      return { ok: true, bajados: 0, faltan: faltan.length, total: remotos.size };
    }
    let bajados = 0;
    for (let i = 0; i < faltan.length; i += LOTE_BAJADA) {
      const lote = faltan.slice(i, i + LOTE_BAJADA);
      const tmp = mkdtempSync(join(tmpdir(), 'medios-vivos-'));
      try {
        gh(['release', 'download', TAG, '--dir', tmp, ...lote.flatMap((l) => ['--pattern', l.nombre])]);
        for (const l of lote) {
          const bajado = join(tmp, l.nombre);
          if (!existsSync(bajado) || existsSync(l.destino)) continue;
          mkdirSync(dirname(l.destino), { recursive: true });
          try {
            renameSync(bajado, l.destino);
          } catch {
            copyFileSync(bajado, l.destino);
          }
          bajados++;
        }
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
    }
    log(`Medios vivos: ${bajados} bajados del Release ${TAG} (${remotos.size - faltan.length} ya estaban en el árbol).`);
    return { ok: true, bajados, faltan: faltan.length - bajados, total: remotos.size };
  } catch (e) {
    const error = String(/** @type {any} */ (e).message).slice(0, 300);
    log(`::warning::Medios vivos: no se pudo bajar del Release (${error}); el sitio sale con lo que tiene git.`);
    return { ok: false, error, bajados: 0 };
  }
}

/**
 * Borra del Release los assets de las piezas `stems` (las ya publicadas en todas sus redes hace más de 3 días: lo decide
 * la poda de medios, que nunca incluye piezas pendientes de reintento). Nunca tira.
 * @param {{ stems: Iterable<string>, gh?: (args: string[]) => string, dryRun?: boolean, log?: (m: string) => void }} o
 */
export function podarRelease({ stems, gh = ghReal, dryRun = false, log = console.log }) {
  try {
    const podables = new Set(stems);
    const remotos = assetsDelRelease(gh);
    const borrar = [...remotos].filter(([nombre]) => podables.has(/** @type {string} */ (stemDeAsset(nombre))));
    if (dryRun) {
      log(`[prueba] borraría ${borrar.length} assets del Release ${TAG} (${new Set(borrar.map(([n]) => stemDeAsset(n))).size} piezas)`);
      return { ok: true, borrados: 0, faltan: borrar.length };
    }
    let borrados = 0;
    for (const [nombre, { id }] of borrar) {
      try {
        gh(['api', '-X', 'DELETE', `repos/{owner}/{repo}/releases/assets/${id}`]);
        borrados++;
      } catch (e) {
        log(`::warning::Medios vivos: no se pudo borrar ${nombre} del Release (${String(/** @type {any} */ (e).message).slice(0, 120)})`);
      }
    }
    log(`Medios vivos: ${borrados} assets borrados del Release ${TAG}.`);
    return { ok: true, borrados, faltan: borrar.length - borrados };
  } catch (e) {
    const error = String(/** @type {any} */ (e).message).slice(0, 300);
    log(`::warning::Medios vivos: no se pudo podar el Release (${error}); se reintenta en la próxima poda.`);
    return { ok: false, error, borrados: 0 };
  }
}

/** ¿Se puede hablar con el Release? (en Actions, con el token del workflow; localmente solo con --dry-run explícito)
 * @param {Record<string, string | undefined>} [env]
 */
export const hayAccesoAlRelease = (env = process.env) => Boolean(env.GH_TOKEN || env.GITHUB_TOKEN);

if (process.argv[1]?.endsWith('medios-vivos.mjs')) {
  const [cmd = 'listar', ...resto] = process.argv.slice(2);
  const dryRun = resto.includes('--dry-run');
  const tope = resto.indexOf('--tope') >= 0 ? Number(resto[resto.indexOf('--tope') + 1]) : TOPE_SEGUNDOS;
  if (!hayAccesoAlRelease() && !dryRun && cmd !== 'listar') console.log('Medios vivos: sin GH_TOKEN (no es una corrida del robot); no se toca el Release.');
  else if (cmd === 'subir') subirMedios({ dryRun, topeSegundos: tope });
  else if (cmd === 'bajar') bajarMedios({ dryRun });
  else {
    try {
      const a = assetsDelRelease(ghReal);
      console.log(`${a.size} assets en ${TAG}, ${(([...a.values()].reduce((s, x) => s + x.size, 0)) / 1e6).toFixed(1)} MB`);
    } catch (e) {
      console.log(`Sin acceso al Release: ${String(/** @type {any} */ (e).message).slice(0, 200)}`);
    }
  }
}
