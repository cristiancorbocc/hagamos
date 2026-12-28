// El turno de redes baja solo lo que usa (dueño, 24/12/2026: «Sí, hacelo»). El repo pesa más de 5 GB, casi todo videos: el
// checkout completo tardaba de 5 a 14 minutos y cada turno salía con ese atraso. redes.yml deja afuera los .mp4 de
// public/redes/v y content/youtube y las salidas de los moldes; este script trae los que el turno puede necesitar.
//   node scripts/social/videos-del-turno.mjs traer     las piezas de hoy, lo que quedó sin salir en 48 h y las reservas
//   node scripts/social/videos-del-turno.mjs podables  los videos que va a borrar la poda de las 22:00
//   node scripts/social/videos-del-turno.mjs producir  las piezas de hoy y de mañana (trabajo "producir" de redes.yml)
//   node scripts/social/videos-del-turno.mjs moldes <stem>…  los originales aprobados y los videos de sus días (moldes-auto.yml)
//   node scripts/social/videos-del-turno.mjs esperar   si el turno llegó antes de hora, espera a la hora exacta
// Si "traer" falla, redes.yml baja todo como antes (git sparse-checkout disable): tarda más, pero el turno sale.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { traerVideo, videosDe } from './almacen-videos.mjs';
import { fechaBA, salioEnTodas, stemsPodables } from './podar-medios.mjs';
import { REDES_REINTENTO, redesPendientes } from './reintento.mjs';
import { horaBA } from '../../src/lib/fechaBA.ts';

const COLA = 'content/social/cola';
const PUBLICADO = 'content/social/publicado';
const STEM = /^\d{4}-\d{2}-\d{2}(-\d+)?$/;
/** Más que los 45 minutos que mira video.mjs --turno y los 10 de publish.mjs. */
export const ADELANTE_MIN = 90;
/** Las 48 h del reintento (reintento.mjs) más un margen. */
export const ATRAS_HORAS = 50;
/** El reloj de Cloudflare dispara 3 minutos antes: nunca se espera más que esto. */
export const ESPERA_MAX_MIN = 6;

/** @param {string} f @param {any} def */
const leer = (f, def) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return def;
  }
};
/** @param {any} post */
const horaDe = (post) => Date.parse(`${post?.date}T${post?.publishAt ?? '12:00'}:00-03:00`);

/** Piezas de la cola: [{ stem, post, pub, at, falta }]; falta = a alguna red todavía no le salió.
 * @param {string} [root] */
export function piezasDeCola(root = '.') {
  const dir = `${root}/${COLA}`;
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map((f) => f.replace(/\.json$/, ''))
    .filter((s) => STEM.test(s))
    .map((stem) => ({ stem, post: leer(`${dir}/${stem}.json`, null), pub: leer(`${root}/${PUBLICADO}/${stem}.json`, null) }))
    .filter(({ post }) => post && !post.borrado)
    .map(({ stem, post, pub }) => ({ stem, post, pub, at: horaDe(post), falta: !(pub && salioEnTodas(post, pub)) }));
}

/** Patrones de sparse-checkout de los videos de unas piezas (principal, cortes por red y el horizontal de YouTube).
 * @param {{ stem: string, post?: any }[]} piezas */
export function patronesDe(piezas) {
  const out = [];
  for (const { stem, post } of piezas) {
    out.push(`/public/redes/v/${stem}.mp4`, `/public/redes/v/${stem}.*.mp4`);
    const largo = post?.youtube?.video;
    if (typeof largo === 'string' && /^content\/youtube\/[a-z0-9-]+\.mp4$/.test(largo)) out.push(`/${largo}`);
  }
  return out;
}

/** Lo que puede necesitar este turno. Las piezas de hoy van todas: publish.mjs revisa la huella de cada una en cada turno
 * hasta que salió en todas sus redes, y sin su video la corrida quedaría en rojo. Las reservas van siempre: reemplazo.mjs solo ofrece las que tienen su video.
 * @param {{ nowMs?: number, root?: string }} [o] */
export function patronesDelTurno({ nowMs = Date.now(), root = '.' } = {}) {
  const hoy = fechaBA(nowMs);
  const now = { date: hoy, time: horaBA(nowMs) };
  // El reintento (reintento.mjs) puede tomar una pieza que "salió en todas" para Instagram, TikTok y Facebook pero a la
  // que le falta YouTube o Threads: sin su video, publish.mjs la marcaba "falta el video" (2026-12-27-8, 28/12 08:00).
  const porReintentar = (/** @type {any} */ p) => redesPendientes(p.post, p.pub, now, nowMs, undefined, REDES_REINTENTO).length > 0;
  const piezas = piezasDeCola(root).filter((p) => p.stem.startsWith(hoy) || ((p.falta || porReintentar(p)) && p.at >= nowMs - ATRAS_HORAS * 36e5 && p.at <= nowMs + ADELANTE_MIN * 6e4));
  return [...patronesDe(piezas), '/public/redes/v/reserva-*.mp4'];
}

/** ¿Ese video es de una pieza del turno? Las reservas no cuentan. @param {string[]} patrones @param {string} video */
export const delTurno = (patrones, video) => patrones.some((p) => !p.includes('reserva-') && (p === `/${video}` || (p.endsWith('.*.mp4') && `/${video}`.startsWith(p.slice(0, -'*.mp4'.length)))));

/** @param {{ nowMs?: number, root?: string }} [o] */
export const patronesPodables = ({ nowMs = Date.now(), root = '.' } = {}) =>
  patronesDe(stemsPodables({ nowMs, root }).map((stem) => ({ stem })));

/** Lo que mira "Adelantar": todas las piezas de hoy y de mañana. Sin su video, video.mjs las armaría de nuevo.
 * @param {{ nowMs?: number, root?: string }} [o] */
export const patronesDeProducir = ({ nowMs = Date.now(), root = '.' } = {}) => {
  const dias = [fechaBA(nowMs), fechaBA(nowMs + 864e5)];
  return patronesDe(piezasDeCola(root).filter((p) => dias.includes(p.stem.slice(0, 10))).map(({ stem }) => ({ stem })));
};

/** Los originales de unas piezas aprobadas y, si llevan fecha, todos los videos de esos días, también el largo de YouTube:
 * validate.mjs mira el día entero y sin uno frena la cola. @param {string[]} stems @param {string} [root] */
export function patronesDeMoldes(stems, root = '.') {
  for (const s of stems) if (!STEM.test(s) && !/^reserva-[a-z0-9-]+$/.test(s)) throw new Error(`nombre inválido: ${s}`);
  const originales = stems.flatMap((s) => [`/remotion/moldes/auto/salida/${s}.mp4`, `/remotion/moldes/auto/salida/${s}.*.mp4`]);
  const enElSitio = stems.flatMap((s) => (STEM.test(s) ? [`/public/redes/v/${s.slice(0, 10)}*.mp4`] : [`/public/redes/v/${s}.mp4`, `/public/redes/v/${s}.*.mp4`]));
  const dias = new Set(stems.filter((s) => STEM.test(s)).map((s) => s.slice(0, 10)));
  const largos = patronesDe(piezasDeCola(root).filter((p) => dias.has(p.stem.slice(0, 10)))).filter((p) => p.startsWith('/content/youtube/'));
  return [...new Set([...originales, ...enElSitio, ...largos])];
}

/** Milisegundos hasta la hora exacta de la próxima pieza, si falta poco; 0 si no hay nada que esperar.
 * @param {{ nowMs?: number, root?: string }} [o] */
export function esperaHastaLaHora({ nowMs = Date.now(), root = '.' } = {}) {
  const faltan = piezasDeCola(root).filter((p) => p.falta).map((p) => p.at - nowMs).filter((ms) => ms > 0 && ms <= ESPERA_MAX_MIN * 6e4);
  return faltan.length ? Math.min(...faltan) : 0;
}

/** Suma los patrones al checkout parcial (en un checkout completo no hace nada).
 * @param {string[]} patrones @param {string} [cwd] */
export function traer(patrones, cwd = '.') {
  const git = (/** @type {string[]} */ args, input = '') => execFileSync('git', args, { cwd, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });
  let parcial = '';
  try {
    parcial = git(['config', '--get', 'core.sparseCheckout']).trim();
  } catch { /* sin configurar = checkout completo */ }
  if (parcial !== 'true' || !patrones.length) return false;
  // Al rebasar sobre main, buscar archivos renombrados bajaría videos que nadie usa.
  git(['config', 'merge.renames', 'false']);
  git(['config', 'diff.renames', 'false']);
  git(['sparse-checkout', 'add', '--stdin'], `${patrones.join('\n')}\n`);
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cmd = process.argv[2];
  if (cmd === 'moldes') {
    const patrones = patronesDeMoldes(process.argv.slice(3));
    console.log(`${traer(patrones) ? 'Traje' : 'Nada para traer'}: ${patrones.join(' ')}`);
  } else if (cmd === 'traer' || cmd === 'podables' || cmd === 'producir') {
    const patrones = cmd === 'traer' ? patronesDelTurno() : cmd === 'producir' ? patronesDeProducir() : patronesPodables();
    console.log(`${traer(patrones) ? 'Traje' : 'Nada para traer'}: ${patrones.join(' ')}`);
    // Los que viven en el Release (almacen-videos.mjs). Las reservas no: se bajan si se usan (reemplazo.mjs).
    if (cmd !== 'podables') {
      let fallas = 0;
      for (const v of videosDe('public/redes/v').filter((x) => delTurno(patrones, x))) {
        try {
          if (traerVideo(v)) console.log(`Bajé ${v} del Release.`);
        } catch (e) {
          fallas++;
          console.log(`::error::${v}: no se pudo bajar del Release (${String(e instanceof Error ? e.message : e).slice(0, 200)})`);
        }
      }
      if (fallas) process.exitCode = 1;
    }
  } else if (cmd === 'esperar') {
    const ms = esperaHastaLaHora();
    console.log(ms ? `Faltan ${Math.round(ms / 1000)} s para la hora exacta: espero.` : 'Nada que esperar.');
    if (ms) await new Promise((r) => setTimeout(r, ms));
  } else throw new Error('Uso: node scripts/social/videos-del-turno.mjs traer|producir|podables|moldes <stem>…|esperar');
}
