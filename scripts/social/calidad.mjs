// Control de calidad antes de publicar (pedido del dueño, 03/12/2026: "chequeá bien los videos antes de subirlos").
// Una publicación solo sale si tiene SELLO de calidad:
// - placas: public/redes/p/<nombre>/calidad.json (lo escribe render.mjs con cada foto, su tamaño real y cuánto se estiró);
// - formatos (paseo, versus, adivina): el bloque "calidad" de formato/manifest.json (lo escribe formats.mjs);
// - video: public/redes/v/<nombre>.calidad.json (lo escribe video.mjs después de medir el video con ffprobe).
// Ninguna foto puede estirarse más de MAX_UPSCALE. El video tiene que ser 1080×1920, de la
// versión de codificación actual. Si algo falla, publish.mjs NO publica y lo deja anotado en el turno.
import { readFileSync } from 'node:fs';

/** Versión de la codificación del video: si cambia, los videos viejos se rehacen antes de publicarse. */
export const VIDEO_QUALITY = 'v2-crf18';
/**
 * Piso de bitrate (bits/s) solo para detectar un video roto. La calidad la garantiza la codificación (CRF 18 = QP
 * promedio 8 a 15, casi sin pérdida): fotos con zoom suave cambian poco entre cuadros y pesan ~1,3 Mb/s aun nítidas.
 * Las placas gráficas sin foto (fondo liso + texto) pesan ~300 kb/s con la misma calidad (07/12/2026, after office
 * del 09/12); un video roto (negro o congelado) queda muy por debajo.
 */
export const MIN_BITRATE = 200_000;

const read = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

export const wantsVideo = (post) => post.instagram?.format === 'reel' || post.tiktok?.format === 'video';

/** Lo que mide video.mjs de un video armado. */
export function videoProblems(v) {
  if (!v) return ['el video no tiene sello de calidad (armado antes del control): hay que rehacerlo'];
  const out = [];
  if (v.version !== VIDEO_QUALITY) out.push(`el video es de una codificación vieja (${v.version ?? 'sin versión'})`);
  if (v.width !== 1080 || v.height !== 1920) out.push(`el video mide ${v.width}×${v.height} (tiene que ser 1080×1920)`);
  if (!(v.bitrate >= MIN_BITRATE)) out.push(`el video está comprimido de más (${Math.round((v.bitrate ?? 0) / 1000)} kb/s)`);
  return out;
}

/** Todo lo que impide publicar esta publicación con calidad. Vacío = puede salir. */
export function qualityProblems(stem, post, root = 'public') {
  const out = [];
  const stamps = [];
  const placas = read(`${root}/redes/p/${stem}/calidad.json`);
  if (!placas) out.push('las placas no tienen sello de calidad (dibujadas antes del control): volver a correr render.mjs');
  else stamps.push(placas);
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
  if (wantsVideo(post)) out.push(...videoProblems(read(`${root}/redes/v/${stem}.calidad.json`)));
  return [...new Set(out)];
}
