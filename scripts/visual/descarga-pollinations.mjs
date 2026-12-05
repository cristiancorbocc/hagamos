// Baja una imagen generada por Pollinations.ai con el mismo filtro de seguridad que las fotos (media-safety.mjs):
// - solo https;
// - el dominio permitido se suma SOLO acá: la lista global del sitio (ALLOWED_HOSTS) no cambia;
// - tipo real mirado en los bytes y tamaño máximo;
// - se recodifica a JPEG con sharp, lo que borra el EXIF (Pollinations guarda ahí el prompt y el modelo).
// Si existe POLLINATIONS_TOKEN en el entorno, va como cabecera y nunca se imprime.
// Imprime una línea JSON: { ok, ancho, alto, sha256, dhash } o { ok: false, error }.
//
//   node scripts/visual/descarga-pollinations.mjs <url> <salida.jpg>
import { descargar } from '../lib/descarga-segura.mjs';
import { ALLOWED_HOSTS, safeDownload } from '../lib/media-safety.mjs';

export const POLLINATIONS_HOSTS = [...ALLOWED_HOSTS, 'image.pollinations.ai', 'gen.pollinations.ai'];

export function descargaPollinations(url, opciones) {
  const headers = { ...(opciones.headers ?? {}) };
  if (process.env.POLLINATIONS_TOKEN) headers.authorization = `Bearer ${process.env.POLLINATIONS_TOKEN}`;
  return safeDownload(url, { ...opciones, headers, hosts: POLLINATIONS_HOSTS });
}

if (process.argv[1]?.endsWith('descarga-pollinations.mjs')) {
  const [url, salida] = process.argv.slice(2);
  try {
    if (!url || !salida) throw new Error('Uso: node scripts/visual/descarga-pollinations.mjs <url> <salida.jpg>');
    if (!['image.pollinations.ai', 'gen.pollinations.ai'].includes(new URL(url).hostname)) throw new Error('este ayudante solo baja de Pollinations');
    console.log(JSON.stringify(await descargar(url, salida, { download: descargaPollinations })));
  } catch (e) {
    console.log(JSON.stringify({ ok: false, error: e.message }));
    process.exitCode = 1;
  }
}
