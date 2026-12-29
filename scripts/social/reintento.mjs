// Lo que falla, sale después (dueño, 12/12/2026: "si un video se queda sin publicar, tiene que salir después, nunca se
// pierde"). Hasta hoy publish.mjs reintentaba una red que falló solo dentro de las 6 h del turno y del mismo día
// (isDue): una pieza de la noche que fallaba a las 22:00, o una red caída más de 6 h, quedaba sin salir para siempre.
//
// Ahora, en cada turno, además de su pieza, sale UNA pieza pendiente en la red donde faltó: la más vieja de las últimas
// 48 h (Instagram, Facebook, TikTok, YouTube y Threads; TikTok cuenta como enviado si llegó a la bandeja, que es lo que anota publish.mjs).
//   YouTube (12/12/2026): además de lo que nunca tuvo registro, se reintenta lo que venció sin subir (publish.mjs lo anota
//   "omitido" con recuperable: true: eso NO lo cierra). Va con su propia cuota (YT_DAILY, el tope del canal) y solo si la pieza tiene
//   video; antes de subir mira el canal por la huella, así que nunca duplica. Threads: texto primero, con la regla de 4 h y
//   sin repetir (prepararThreads); su ventana normal es de 1 h, así que el reintento arranca después. Si Threads descarta la
//   pieza (4 h, repetida, agenda) queda "omitido": cerrado, no se reintenta. Una red que no tiene credenciales no se ofrece.
//   - Pendiente = la pieza va a esa red, no tiene registro (ni publicada ni omitida a propósito) y ya salió de la
//     ventana normal de isDue (esa la sigue cubriendo publish.mjs sin cambios).
//   - Si la pieza original todavía vale (misma validación que un turno, con el calendario de AHORA y la regla de 4 h),
//     publish.mjs la publica en esa red sola (acción "original").
//   - Si ya no vale (evento vencido, calendario, regla de 4 h), este paso previo del workflow la reemplaza por una pieza
//     del banco de reserva en el mismo turno (acción "reserva"): entra en la cola con un archivo libre (-2, -5 o -9) y su
//     registro queda marcado "omitido" en las otras redes, así el bucle de siempre la dibuja, la arma y la publica solo
//     en la red que faltaba.
//   - Un turno hace como mucho UN reintento (content/social/reintento.json guarda el turno): el respaldo de 23 minutos
//     y el Worker no lo repiten. Una red que falla otra vez sigue pendiente; después de MAX_INTENTOS pasa al final de
//     la fila para no tapar a las demás.
//
//   node scripts/social/reintento-reserva.mjs preparar [--prueba]   → paso previo del turno (workflow); imprime el stem de la reserva
//   node scripts/social/reintento-reserva.mjs listar                → qué hay pendiente (y qué haría)
// Este archivo no importa reemplazo.mjs: lo importa publish.mjs y no debe sumarle errores al tope de tipos. La reserva vive en reintento-reserva.mjs.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { baEpoch, goesToThreads } from './threads.mjs';
import { youtubeText } from './captions.mjs';
import { contextoTemporal } from './contexto-temporal.mjs';
import { QUEUE_FILE, slotsFor, validatePost } from './validate.mjs';
import { salio } from './registro.mjs';

export const COLA = 'content/social/cola';
export const PUBLICADO = 'content/social/publicado';
export const VENTANA_HORAS = 48;
export const MAX_INTENTOS = 3;
export const REINTENTO = 'content/social/reintento.json';
export const PODADO = 'content/social/podado.json';
/** Redes con reintento (12/12/2026: YouTube y Threads sumados). X está apagada. */
export const REDES_REINTENTO = ['instagram', 'facebook', 'tiktok', 'youtube', 'threads'];
/** Las que no necesitan credenciales propias del turno: siempre se ofrecen. YouTube y Threads solo si publish.mjs las tiene listas. */
export const REDES_BASE = ['instagram', 'facebook', 'tiktok'];
/** Freno de mano solo de Instagram (dueño, 24/12/2026: "Pausa sólo instagram"; Meta inhabilitó la cuenta). Con este
 * archivo el robot no toca la API de Instagram y las demás redes siguen. Para volver: borrar el archivo. */
export const PAUSA_IG = 'content/social/PAUSA-instagram';
export const igPausado = (archivo = PAUSA_IG) => existsSync(archivo);
/** Con la pausa puesta nada escribe en Instagram: ni publicar, ni responder, ni borrar (dueño, 28/12/2026: «no vamos a subir
 * absolutamente nada vía API»). La cuenta nueva solo lee planes de otras cuentas (scripts/redes-pistas.mjs).
 * @param {string} [metodo] @param {boolean} [pausado] */
export function frenoEscrituraIg(metodo = 'GET', pausado = igPausado()) {
  if (pausado && metodo.toUpperCase() !== 'GET') throw new Error('Instagram en pausa: no se escribe por la API (content/social/PAUSA-instagram)');
}
/** Las redes sin Instagram si está en pausa. @param {string[]} redes @param {boolean} [pausado] */
export const sinPausadas = (redes, pausado = igPausado()) => (pausado ? redes.filter((r) => r !== 'instagram') : redes);
/** Ventana normal de Threads en publish.mjs (THREADS_TARDE_MIN: un test los compara). Las demás redes: 6 h (isDue). */
export const THREADS_VENTANA_MIN = 60;
/** Redes que se ofrecen para reintentar según lo que hay configurado: las de base siempre; YouTube con sus tres claves (o el
 * aviso YT_LISTO del paso del workflow, que no lleva los secretos) y sin la auditoría pendiente; Threads con su token (o THREADS_LISTO).
 * @param {Record<string, string | undefined>} [env]
 * @param {{ ytBloqueado?: boolean }} [o]
 */
export function redesListas(env = process.env, { ytBloqueado = false } = {}) {
  const yt = Boolean((env.YT_CLIENT_ID && env.YT_CLIENT_SECRET && env.YT_REFRESH_TOKEN) || env.YT_LISTO === 'true');
  const th = Boolean(env.THREADS_ACCESS_TOKEN || env.THREADS_LISTO === 'true');
  return [...REDES_BASE, ...(yt && !ytBloqueado ? ['youtube'] : []), ...(th ? ['threads'] : [])];
}
/** Archivos de la cola que la cadencia de 6 turnos no usa (-2 = 17:30, -5 = 10:30 y -9 = pieza del dueño): lugar de las reservas. */
export const STEMS_LIBRES = ['-2', '-5', '-9'];
// Misma tolerancia que isDue de publish.mjs (un test los compara).
const EARLY_MIN = 10;
const VENTANA_NORMAL_MIN = 360;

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
/**
 * @param {any} f
 * @param {any} v
 */
const escribir = (f, v) => {
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `${JSON.stringify(v, null, 2)}\n`);
};
/** @param {string} hhmm */
const minutos = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** ¿La pieza va a esa red? (mismas condiciones que el bucle de publish.mjs)
 * @param {any} post
 * @param {string} red
 */
export function pideRed(post, red) {
  if (!post || post.borrado) return false;
  if (red === 'instagram') return Boolean(post.instagram) && !post.instagram.manual;
  if (red === 'facebook') return Boolean(post.instagram) && !post.facebook?.skip;
  if (red === 'tiktok') return Boolean(post.tiktok) && !post.tiktok.skip && !post.tiktok.manual;
  if (red === 'youtube') return Boolean(youtubeText(post)) && !post.youtube?.skip;
  if (red === 'threads') return Boolean(goesToThreads(post));
  return false;
}

/** ¿Ese registro cierra la red? Salió (id, publish_id, historias), la url de Facebook, o se omitió a propósito.
 * Un omitido "recuperable" (YouTube que venció sin subir, también los anotados antes de esa marca) no cierra: la pieza sigue pendiente.
 * @param {any} v
 */
export const cerrada = (v) => Boolean(v && typeof v === 'object' && (salio(v) || v.url || (v.omitido && !v.recuperable && !/^se quedó sin YouTube/.test(String(v.omitido)))));

/** ¿Está dentro de la ventana normal de publish.mjs (isDue; en Threads, su hora de margen)? Ahí no se reintenta: lo hace el turno de siempre.
 * @param {any} post
 * @param {{ date: string, time: string }} now
 * @param {string} [red]
 */
export function enVentanaNormal(post, now, red = '') {
  if (post.date !== now.date) return false;
  const diff = minutos(now.time) - minutos(post.publishAt);
  return diff >= -EARLY_MIN && diff <= (red === 'threads' ? THREADS_VENTANA_MIN : VENTANA_NORMAL_MIN);
}

/** El turno en curso: el último de la cadencia del día que ya empezó (con la tolerancia de EARLY_MIN). null = todavía no empezó ninguno.
 * @param {string} date
 * @param {string} time
 * @returns {string | null} 'AAAA-MM-DDTHH:MM'
 */
export function turnoActual(date, time) {
  const slot = slotsFor(date).filter((/** @type {string} */ s) => minutos(s) - EARLY_MIN <= minutos(time)).at(-1);
  return slot ? `${date}T${slot}` : null;
}

/** Redes en las que a la pieza le falta salir y ya no le toca el turno normal.
 * @param {any} post
 * @param {any} pub
 * @param {{ date: string, time: string }} now
 * @param {number} ahoraMs
 * @param {number} [ventanaH]
 * @param {string[]} [redes] redes ofrecidas (YouTube y Threads solo con credenciales)
 */
export function redesPendientes(post, pub, now, ahoraMs, ventanaH = VENTANA_HORAS, redes = REDES_BASE) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post?.date ?? '') || !/^\d{2}:\d{2}$/.test(post?.publishAt ?? '')) return [];
  const t = baEpoch(post.date, post.publishAt);
  if (t > ahoraMs || ahoraMs - t > ventanaH * 3600e3) return [];
  return REDES_REINTENTO.filter((red) => redes.includes(red) && !enVentanaNormal(post, now, red) && pideRed(post, red) && !cerrada(pub?.[red]));
}

/**
 * Todo lo pendiente de las últimas 48 h, en orden: primero lo que no agotó sus intentos y, dentro de eso, lo más viejo.
 * @param {{ now: { date: string, time: string }, ahoraMs?: number, dirs?: Record<string, string>, ventanaH?: number, redes?: string[] }} o
 */
export function pendientes({ now, ahoraMs = Date.now(), dirs = {}, ventanaH = VENTANA_HORAS, redes = REDES_BASE }) {
  const d = { cola: COLA, publicado: PUBLICADO, estado: REINTENTO, podado: PODADO, ...dirs };
  const intentos = leer(d.estado, {}).intentos ?? {};
  const podado = leer(d.podado, {});
  /** @type {any[]} */ const out = [];
  if (!existsSync(d.cola)) return out;
  for (const f of readdirSync(d.cola).sort()) {
    if (!QUEUE_FILE.test(f)) continue;
    const stem = f.replace(/\.json$/, '');
    if (podado[stem]) continue;
    const post = leer(`${d.cola}/${f}`, null);
    if (!post) continue;
    const pub = leer(`${d.publicado}/${stem}.json`, {});
    for (const red of redesPendientes(post, pub, now, ahoraMs, ventanaH, redes)) out.push({ stem, red, post, intentos: intentos[`${stem}|${red}`] ?? 0, epoch: baEpoch(post.date, post.publishAt) });
  }
  const orden = (/** @type {any} */ x) => (x.intentos >= MAX_INTENTOS ? 1 : 0);
  return out.sort((a, b) => orden(a) - orden(b) || a.epoch - b.epoch || REDES_REINTENTO.indexOf(a.red) - REDES_REINTENTO.indexOf(b.red));
}

/** La pieza pendiente, ¿vale para publicarse AHORA? Se valida como si fuera la pieza de este turno (contexto calendario de
 * ahora, regla de 4 h, agenda y vigencia de hoy). Devuelve los problemas ([] = vale).
 * @param {any} post
 * @param {string} stem
 * @param {{ now: { date: string, time: string }, turno: string, agenda?: any[], validar?: Function, contexto?: Function, dirs?: Record<string, string> }} o
 */
export function problemasDeReintento(post, stem, { now, turno, agenda, validar = validatePost, contexto = contextoTemporal, dirs = {} }) {
  const publishAt = turno.slice(11);
  const comoHoy = { ...post, date: now.date, publishAt, contexto: contexto({ fecha: now.date, hora: publishAt }) };
  // La variedad del feed y el hilo del día se resolvieron cuando la pieza se armó para su turno: no frenan un reintento.
  const problemas = validar(comoHoy, { stem, hoy: now.date, ...(agenda ? { agenda } : {}) }).filter((/** @type {string} */ p) => !SOLO_DE_ARMADO.test(p));
  // RED-14: una pieza que pide voz y cuyo video quedó mudo no se reintenta tal cual: entra una reserva (con video con voz).
  if (post?.voz && sinVozEnVideo(stem, dirs.videos)) problemas.push('el video salió sin voz (falló la voz)');
  return problemas;
}
/** ¿El video armado de la pieza tiene sello y quedó sin voz? Sin sello (todavía no se armó) no cuenta: se armará con voz.
 * @param {string} stem
 * @param {string} [dir]
 */
function sinVozEnVideo(stem, dir = 'public/redes/v') {
  const s = leer(`${dir}/${stem}.calidad.json`, null);
  return Boolean(s && !s.voz && !s.hechoAfuera);
}
const SOLO_DE_ARMADO = /^(variedad|hilo):|mismo formato editorial/;

/**
 * Qué hacer en este turno: nada, publicar la original en su red, o reemplazarla por una reserva.
 * @param {{ now: { date: string, time: string }, ahoraMs?: number, dirs?: Record<string, string>, agenda?: any[], validar?: Function, redes?: string[] }} o
 */
export function planDelReintento({ now, ahoraMs = Date.now(), dirs = {}, agenda, validar = validatePost, redes = REDES_BASE }) {
  const d = { estado: REINTENTO, ...dirs };
  const turno = turnoActual(now.date, now.time);
  if (!turno) return { accion: 'nada', motivo: 'todavía no empezó ningún turno' };
  if (leer(d.estado, {}).turno === turno) return { accion: 'nada', turno, motivo: 'este turno ya tuvo su reintento' };
  const cand = pendientes({ now, ahoraMs, dirs, redes })[0];
  if (!cand) return { accion: 'nada', turno, motivo: 'nada pendiente' };
  const problemas = problemasDeReintento(cand.post, cand.stem, { now, turno, agenda, validar, dirs });
  return { accion: problemas.length ? 'reserva' : 'original', turno, stem: cand.stem, red: cand.red, post: cand.post, problemas, intentos: cand.intentos };
}

/** Anota que este turno ya reintentó (y cuántas veces va esa pieza en esa red). Un turno = un reintento.
 * @param {{ turno: string, stem: string, red: string, salio: boolean, modo: string, hoy: string }} r
 * @param {string} [file]
 */
export function anotarReintento({ turno, stem, red, salio: salioOk, modo, hoy }, file = REINTENTO) {
  const est = leer(file, {});
  const limite = new Date(Date.parse(`${hoy}T12:00:00Z`) - 5 * 864e5).toISOString().slice(0, 10);
  const intentos = Object.fromEntries(Object.entries(est.intentos ?? {}).filter(([k]) => k.slice(0, 10) >= limite));
  if (!salioOk) intentos[`${stem}|${red}`] = (intentos[`${stem}|${red}`] ?? 0) + 1;
  else delete intentos[`${stem}|${red}`];
  const historial = [...(est.historial ?? []), { turno, stem, red, modo, salio: salioOk }].slice(-30);
  escribir(file, { _nota: 'Reintentos de lo que falló (scripts/social/reintento.mjs): un reintento por turno, como máximo.', turno, intentos, historial });
}
