// Fotos en alta para redes. El sitio guarda cada foto chica (640×400, para que cargue rápido); para placas y videos
// verticales eso se estira hasta 5 veces y se ve pixelado. Acá se busca la MISMA foto (mismo archivo de Wikimedia
// Commons, mismo crédito) en alta resolución y se guarda en .cache/fotos-hd/ (no va al repo).
// Además mide si alcanza: `upscale` dice cuánto hay que estirar la foto para llenar un recuadro; más de MAX_UPSCALE
// es una foto que se va a ver mal, y el control de calidad (calidad.mjs) frena la publicación.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { safeDownload } from '../lib/media-safety.mjs';

const CACHE = '.cache/fotos-hd';
const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
/** Ancho pedido a Commons: alcanza para un vertical de 1080×1920 con zoom suave. */
const WANT_W = 3000;
/** Cuánto se puede estirar una foto sin que se note (1 = tamaño real). */
export const MAX_UPSCALE = 1.15;

let index;
/** De dónde sale cada foto del sitio: id → archivo en Commons (de los créditos que ya genera el sitio). */
export function commonsIndex() {
  if (index) return index;
  index = {};
  for (const f of ['src/places/photos.ts', 'src/photos/poolCredits.ts']) {
    if (!existsSync(f)) continue;
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/"([\w-]+)":\s*\{\s*"file":\s*"((?:[^"\\]|\\.)*)"/g)) index[m[1]] = JSON.parse(`"${m[2]}"`);
  }
  return index;
}

/** "/lugares/feria-san-telmo.webp" → "feria-san-telmo". */
export const photoId = (sitePath) => sitePath.split('/').pop().replace(/\.\w+$/, '');

/**
 * Ruta local de la foto en alta (la baja una vez). Si no se encuentra en Commons, devuelve la del sitio: el control
 * de calidad la va a frenar por chica.
 */
export async function hdPhoto(sitePath, { file: forzado, cacheKey } = {}) {
  // `file` + `cacheKey`: para fotos que no están en el índice de lugares (p. ej. escapadas en Pinterest), con su
  // archivo exacto de Commons y una clave de caché propia (el mismo id puede ser lugar y escapada con fotos distintas).
  const id = photoId(sitePath);
  const out = `${CACHE}/${cacheKey ?? id}.jpg`;
  if (existsSync(out)) return out;
  const file = forzado ?? commonsIndex()[id];
  if (!file) return `public${sitePath}`;
  try {
    const r = await (
      await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + file)}&prop=imageinfo&iiprop=url|size&iiurlwidth=${WANT_W}&format=json`, { headers: UA })
    ).json();
    const info = Object.values(r.query?.pages ?? {})[0]?.imageinfo?.[0];
    if (!info) return `public${sitePath}`;
    // Si el original es más chico que lo pedido, Commons devuelve el original.
    // Descarga segura (media-supply-chain-sanitizer): solo Commons, tipo real de imagen y tamaño máximo.
    const got = await safeDownload(info.thumburl ?? info.url, { headers: UA });
    mkdirSync(CACHE, { recursive: true });
    const buf = await sharp(got.buf).rotate().jpeg({ quality: 94, mozjpeg: true }).toBuffer();
    writeFileSync(out, buf);
    return out;
  } catch {
    return `public${sitePath}`;
  }
}

/** Cuánto acerca cada movimiento del video (zoompan de video.mjs): la foto tiene que aguantar ese acercamiento. */
export const MOTION_ZOOM = { in: 1.1, 'in-a': 1.05, 'in-b': 1.1, out: 1.1, pan: 1.12, reveal: 1.5, none: 1 };

/** Cuánto hay que estirar una foto de w×h para cubrir un recuadro de tw×th (con zoom extra, si el video acerca). */
export const upscaleFor = (w, h, tw, th, zoom = 1) => Math.max(tw / w, th / h) * zoom;

/** Mide la foto en alta contra el recuadro donde va. */
export async function photoFit(sitePath, tw, th, zoom = 1) {
  const file = await hdPhoto(sitePath);
  const { width, height } = await sharp(file).metadata();
  const upscale = upscaleFor(width, height, tw, th, zoom);
  return { photo: sitePath, file, width, height, upscale: Math.round(upscale * 100) / 100, ok: upscale <= MAX_UPSCALE };
}

/**
 * Una foto llenando un recuadro de w×h (medidas de pantalla), dibujada a hq× para que el zoom del video no estire
 * píxeles. Si la foto en alta alcanza, va a sangre; si no (apaisada o chica), va entera y nítida sobre su propia
 * versión desenfocada, sin estirarla. Si ni así alcanza, error: mejor no publicar que publicar pixelado.
 * quality recibe una fila por foto (tamaño real, cuánto se estiró y cómo quedó) para el sello de calidad.
 */
export async function photoCover(sitePath, w, h, { zoom = 1, hq = 1, quality = [], frameTop } = {}) {
  const W = Math.round(w * hq);
  const H = Math.round(h * hq);
  const fit = await photoFit(sitePath, w, h, zoom);
  if (fit.ok) {
    quality.push({ photo: sitePath, source: `${fit.width}×${fit.height}`, upscale: fit.upscale, mode: 'sangre' });
    return sharp(fit.file).resize(W, H, { fit: 'cover', position: 'attention', kernel: 'lanczos3' }).toBuffer();
  }
  const framed = Math.round(Math.min(w / fit.width, h / fit.height) * zoom * 100) / 100;
  if (framed > MAX_UPSCALE) throw new Error(`Foto chica para redes: ${sitePath} mide ${fit.width}×${fit.height} y habría que estirarla ×${framed}. Elegí otra foto.`);
  quality.push({ photo: sitePath, source: `${fit.width}×${fit.height}`, upscale: framed, mode: 'enmarcada' });
  // Enmarcada como en una revista: la foto entera arriba (frameTop, en medidas de pantalla) o centrada, sobre un fondo
  // casi negro con apenas el color de la foto; el texto va abajo, sobre oscuro.
  const blur = await sharp(fit.file).resize(W, H, { fit: 'cover' }).blur(80).modulate({ brightness: 0.28, saturation: 0.6 }).toBuffer();
  const fg = await sharp(fit.file).resize(W, H, { fit: 'inside', kernel: 'lanczos3' }).toBuffer({ resolveWithObject: true });
  const top = frameTop === undefined ? Math.round((H - fg.info.height) / 2) : Math.min(Math.round(frameTop * hq), H - fg.info.height);
  return sharp(blur)
    .composite([{ input: fg.data, left: Math.round((W - fg.info.width) / 2), top }])
    .toBuffer();
}
