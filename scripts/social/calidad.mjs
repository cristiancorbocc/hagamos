// Control de calidad antes de publicar (pedido del dueño, 03/12/2026: "chequeá bien los videos antes de subirlos").
// Una publicación solo sale si tiene SELLO de calidad:
// - placas: public/redes/p/<nombre>/calidad.json (lo escribe render.mjs con cada foto, su tamaño real y cuánto se estiró);
// - formatos (paseo, versus, adivina): el bloque "calidad" de formato/manifest.json (lo escribe formats.mjs);
// - video: public/redes/v/<nombre>.calidad.json (lo escribe video.mjs después de medir el video con ffprobe).
// Ninguna foto puede estirarse más de MAX_UPSCALE. El video tiene que ser 1080×1920, de la
// versión de codificación actual. Si algo falla, publish.mjs NO publica y lo deja anotado en el turno.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { estaPodada } from './podar-medios.mjs';
import { numerosAlDia } from './puestos.mjs';

/** Versión de la codificación del video: si cambia, los videos viejos se rehacen antes de publicarse. */
export const VIDEO_QUALITY = 'v2-crf18';
/**
 * Piso de bitrate (bits/s) solo para detectar un video roto. La calidad la garantiza la codificación (CRF 18 = QP
 * promedio 8 a 15, casi sin pérdida): fotos con zoom suave cambian poco entre cuadros y pesan ~1,3 Mb/s aun nítidas.
 * Las placas gráficas sin foto (fondo liso + texto) pesan ~300 kb/s con la misma calidad (07/12/2026, after office
 * del 09/12); un video roto (negro o congelado) queda muy por debajo.
 */
export const MIN_BITRATE = 200_000;

/**
 * @param {any} f
 */
const read = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

/**
 * @param {Post} post
 */
export const wantsVideo = (post) => post.instagram?.format === 'reel' || post.tiktok?.format === 'video';

/**
 * Huella de lo que se dibuja en las placas (texto de cada placa y estilo). render.mjs la anota en el sello
 * (p/<nombre>/calidad.json). El 08/12/2026 una pieza de mañana se reescribió de 2 a 5 placas, nadie las volvió a
 * dibujar y el video salía de 7 s con la voz cortada.
 * @param {any} [slides]
 * @param {any} [estilo]
 */
export const guionPlacas = (slides = [], estilo = 'naranja') =>
  createHash('sha256')
    .update(JSON.stringify([slides, estilo ?? 'naranja']))
    .digest('hex')
    .slice(0, 16);

/** ¿Ya salió en alguna red? (lo mismo que yaPublicada de zonas-seguras.mjs, sin sumar ese módulo al control de tipos).
 * @param {string} stem
 */
const salio = (stem) => Object.values(read(`content/social/publicado/${stem}.json`) ?? {}).some((x) => x && /** @type {any} */ (x).id);

/** ¿Las placas dibujadas corresponden al guion actual de la pieza? Sin huella (sellos viejos): cuenta las placas.
 * @param {any} stem
 * @param {Post} post
 * @param {any} [root]
 */
export function placasAlDia(stem, post, root = 'public') {
  if (!post?.slides?.length) return true;
  // Pieza publicada hace más de 3 días: sus placas se podaron a propósito (podar-medios.mjs, 11/12/2026).
  if (estaPodada(stem)) return true;
  const dir = `${root}/redes/p/${stem}`;
  if (!existsSync(`${dir}/01.jpg`)) return false;
  const sello = read(`${dir}/calidad.json`);
  // Ranking dibujado antes del 12/12/2026 (01, 02, 03 con la voz contando 3, 2, 1): se redibuja si no salió todavía.
  if (sello?.guion && !numerosAlDia(sello, post.slides) && !salio(stem)) return false;
  if (sello?.guion) return sello.guion === guionPlacas(post.slides, post.estilo);
  return readdirSync(dir).filter((f) => /^\d\d\.jpg$/.test(f)).length === post.slides.length;
}

/** Lo que mide video.mjs de un video armado.
 * @param {any} v
 * @param {any} [post] si se pasa, también se controla que un reel que pide voz la lleve
 */
export function videoProblems(v, post) {
  if (!v) return ['el video no tiene sello de calidad (armado antes del control): hay que rehacerlo'];
  const out = [];
  if (v.version !== VIDEO_QUALITY) out.push(`el video es de una codificación vieja (${v.version ?? 'sin versión'})`);
  if (v.width !== 1080 || v.height !== 1920) out.push(`el video mide ${v.width}×${v.height} (tiene que ser 1080×1920)`);
  if (!(v.bitrate >= MIN_BITRATE)) out.push(`el video está comprimido de más (${Math.round((v.bitrate ?? 0) / 1000)} kb/s)`);
  // En forma (dueño, 08/12/2026): un video con la voz cortada no sale.
  if (v.vozCortada) out.push('la voz no entra entera en el video');
  // Sin voz no hay reel (dueño; RED-14, 12/12/2026): si edge-tts falló y el video salió mudo, ese video no se publica. La pieza
  // queda pendiente: video.mjs lo rearma (needsVideo) y, si no se arregla, el reintento la cambia por una reserva.
  if (post?.voz && !v.voz && !v.hechoAfuera) out.push('la pieza pide voz y el video salió sin voz (falló la voz): no sale mudo, se rearma o entra una reserva');
  // Buenas prácticas (08/12/2026): lo que aceptan las cinco redes de video a la vez (Reels de Facebook por API: 3 a 90 s).
  if (typeof v.seconds === 'number' && (v.seconds < 3 || v.seconds > 90)) out.push(`el video dura ${v.seconds} s; las cinco redes lo aceptan entre 3 y 90 s`);
  return out;
}

/** Todo lo que impide publicar esta publicación con calidad. Vacío = puede salir.
 * @param {any} stem
 * @param {Post} post
 * @param {any} [root]
 */
export function qualityProblems(stem, post, root = 'public') {
  if (estaPodada(stem)) return []; // ya salió y sus medios se podaron: no hay nada que publicar ni que frenar
  const out = [];
  const stamps = [];
  const placas = read(`${root}/redes/p/${stem}/calidad.json`);
  // El largo horizontal del dueño (formato 15, 14/12/2026) va solo a YouTube y no tiene placas: no se le piden.
  // Igual una pieza del dueño solo de video para Threads (15/12/2026): sin placas, sin Instagram ni TikTok.
  const sinPlacas = Boolean(post.piezaDelDueno && (post.youtube?.formato === 'normal' || post.threads?.video === true) && !post.slides?.length && !post.instagram && !post.tiktok);
  if (!placas && !sinPlacas) out.push('las placas no tienen sello de calidad (dibujadas antes del control): volver a correr render.mjs');
  else if (placas) stamps.push(placas);
  if (placas && !placasAlDia(stem, post, root)) out.push('las placas no coinciden con el guion actual: volver a correr render.mjs');
  // Cuadros verticales del video animado (placas que se arman de a una línea).
  const animado = read(`${root}/redes/p/${stem}/animado/calidad.json`);
  if (animado) stamps.push(animado);
  if (post.formato) {
    const m = read(`${root}/redes/p/${stem}/formato/manifest.json`);
    if (!m?.calidad) out.push(`el formato ${post.formato} no tiene sello de calidad: volver a correr render.mjs`);
    else stamps.push(m.calidad);
  }
  for (const s of stamps)
    for (const f of s.fotos ?? [])
      if (f.upscale > (s.maxUpscale ?? 1.15)) out.push(`la foto ${f.photo} (${f.source}) se estira ×${f.upscale}: se ve pixelada`);
  if (wantsVideo(post)) {
    const sello = read(`${root}/redes/v/${stem}.calidad.json`);
    out.push(...videoProblems(sello, post));
    // Dueño, 12/12/2026: el video no sale si sus placas muestran otros números que los que cuenta la voz (puestos.mjs).
    if (sello && !post.remotion && !numerosAlDia(sello, post.slides)) out.push('el video muestra en las placas otros números que los que dice la voz: volver a armarlo (video.mjs)');
    // Video hecho afuera del robot (11/12/2026): solo sale si la pieza dice que el dueño lo aprobó (validate.mjs).
    if (sello?.hechoAfuera && !/^\d{4}-\d{2}-\d{2}$/.test(post.piezaDelDueno?.aprobada ?? '')) out.push('el video se hizo afuera del robot y la pieza no tiene "piezaDelDueno" (aprobación del dueño)');
  }
  // YouTube normal de una pieza del dueño (11/12/2026): el 16:9 también lleva su sello medido.
  if (post.piezaDelDueno && post.youtube?.formato === 'normal' && !post.youtube.skip) {
    const v = post.youtube.video ?? '';
    const s = /^public\/redes\/v\/[a-z0-9-]+\.mp4$/.test(v)
      ? read(`${root}/${v.slice('public/'.length).replace(/\.mp4$/, '.calidad.json')}`)
      : /^content\/youtube\/[a-z0-9-]+\.mp4$/.test(v) ? read(v.replace(/\.mp4$/, '.calidad.json')) : null;
    if (!s) out.push(`YouTube normal: falta el sello del video ${v || '(sin "video")'}`);
    else if (s.width !== 1920 || s.height !== 1080 || !(s.bitrate >= MIN_BITRATE) || !(s.seconds >= 3)) out.push(`YouTube normal: el video ${v} no mide 1920×1080 con buena calidad`);
  }
  return [...new Set(out)];
}
