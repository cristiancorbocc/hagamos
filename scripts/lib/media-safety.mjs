// @ts-check
// Descargas seguras de fotos y videos (skill media-supply-chain-sanitizer).
// - Solo https y solo dominios de bancos permitidos (anti-SSRF): nada de IPs, puertos raros, usuarios en la URL ni
//   redirecciones a otro dominio.
// - El tipo real del archivo se mira en sus primeros bytes (magic bytes): un .jpg que en realidad es HTML, SVG o un
//   ejecutable se rechaza.
// - Las fotos se vuelven a codificar con sharp (sin withMetadata): eso borra EXIF, GPS y perfiles de cámara.

/** Bancos permitidos. Sumar uno nuevo = sumarlo acá, con su test. */
export const ALLOWED_HOSTS = [
  'commons.wikimedia.org',
  'upload.wikimedia.org',
  'thumb.wikimedia.org', // desde 12/2026 Commons sirve las miniaturas en alta desde acá
  'pixabay.com',
  'cdn.pixabay.com',
  'api.pexels.com',
  'images.pexels.com',
  'videos.pexels.com',
  'api.coverr.co',
  'cdn.coverr.co',
  'storage.coverr.co',
  'static.buenosaires.gob.ar', // fotos de buenosaires.gob.ar (CC BY 2.5 AR), 22/12/2026
  'buenosaires.gob.ar',
  'live.staticflickr.com', // fotos de Flickr con licencia libre (scripts/fetch_ba_images.py, vía Openverse o la API de Flickr)
  'images.unsplash.com', // solo si el dueño carga UNSPLASH_ACCESS_KEY (scripts/fetch_ba_images.py)
  'incompetech.com', // música de los videos de redes (Kevin MacLeod, CC BY 4.0; scripts/social/musica.mjs)
];

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 30 * 1024 * 1024;

/**
 * Error con la razón: la URL no se baja si no pasa.
 * @param {string} raw
 * @param {readonly string[]} [hosts]
 */
export function checkUrl(raw, hosts = ALLOWED_HOSTS) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return 'URL inválida';
  }
  if (url.protocol !== 'https:') return 'solo https';
  if (url.username || url.password) return 'la URL no puede llevar usuario ni clave';
  if (url.port && url.port !== '443') return 'puerto no permitido';
  const host = url.hostname.toLowerCase();
  if (/^[\d.]+$/.test(host) || host.includes(':') || host === 'localhost') return 'no se bajan direcciones IP ni locales';
  if (!hosts.includes(host)) return `dominio no permitido: ${host}`;
  return null;
}

/**
 * Tipo real según los primeros bytes; null si no es una foto ni un video conocido.
 * @param {Buffer} buf
 */
export function sniffType(buf) {
  const b = Buffer.from(buf.subarray(0, 16));
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (b.toString('ascii', 4, 8) === 'ftyp') return 'mp4';
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'webm';
  if (b.toString('ascii', 0, 4) === 'OggS') return 'ogv';
  // MP3: etiqueta ID3 al principio o directamente un cuadro de audio (11 bits en 1).
  if (b.toString('ascii', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return 'mp3';
  return null;
}

export const IMAGE_TYPES = ['jpg', 'png', 'webp'];
export const VIDEO_TYPES = ['mp4', 'webm', 'ogv'];
export const AUDIO_TYPES = ['mp3'];

/**
 * Baja una URL de un banco permitido y devuelve { buf, type }. Sigue hasta 3 redirecciones, revisando cada destino.
 * `kind`: 'image', 'video' o 'audio' (define tipos aceptados y tamaño máximo).
 */
/** @param {string} raw @param {{ kind?: string, headers?: Record<string, string>, fetchImpl?: typeof fetch, hosts?: readonly string[] }} [opts] */
export async function safeDownload(raw, { kind = 'image', headers = {}, fetchImpl = fetch, hosts = ALLOWED_HOSTS } = {}) {
  const types = kind === 'video' ? VIDEO_TYPES : kind === 'audio' ? AUDIO_TYPES : IMAGE_TYPES;
  const max = kind === 'video' ? MAX_VIDEO_BYTES : kind === 'audio' ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
  let url = raw;
  for (let hop = 0; hop < 4; hop++) {
    const problem = checkUrl(url, hosts);
    if (problem) throw new Error(`${problem} (${url})`);
    const res = await fetchImpl(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(120000) });
    if (res.status >= 300 && res.status < 400) {
      const next = res.headers.get('location');
      if (!next) throw new Error('redirección sin destino');
      url = new URL(next, url).toString();
      continue;
    }
    if (!res.ok) throw new Error(`respondió ${res.status} (${url})`);
    const declared = Number(res.headers.get('content-length') ?? 0);
    if (declared > max) throw new Error(`archivo de más (${declared} bytes)`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > max) throw new Error(`archivo de más (${buf.length} bytes)`);
    const type = sniffType(buf);
    if (!type || !types.includes(type)) throw new Error(`no es ${{ video: 'un video', audio: 'un audio' }[kind] ?? 'una foto'} real (${type ?? 'tipo desconocido'})`);
    return { buf, type, url };
  }
  throw new Error('demasiadas redirecciones');
}

/**
 * Foto lista para el sitio: WebP, recorte 640×400 (el tamaño fijo de las tarjetas, sin saltos de diseño),
 * sin metadatos (sharp no los copia si no se pide withMetadata) y por debajo de maxBytes bajando la calidad.
 */
/** @param {Buffer} buf @param {{ width?: number, height?: number, maxBytes?: number }} [opts] */
export async function toWebp(buf, { width = 640, height = 400, maxBytes = 80 * 1024 } = {}) {
  const { default: sharp } = await import('sharp');
  for (const quality of [80, 72, 64, 56, 48]) {
    const out = await sharp(buf, { limitInputPixels: 80_000_000 }).rotate().resize(width, height, { fit: 'cover' }).webp({ quality }).toBuffer();
    if (out.length <= maxBytes || quality === 48) return out;
  }
  throw new Error('no se pudo comprimir');
}
