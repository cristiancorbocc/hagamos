// Descarga una foto con el filtro de seguridad (media-safety.mjs) para scripts de otros lenguajes (scripts/fetch_ba_images.py).
// - Solo bancos permitidos, tipo real mirado en los bytes, tamaño máximo.
// - Se recodifica a JPEG con sharp: se borran EXIF y GPS.
// - Se rechaza si es más angosta que el mínimo o si no es horizontal (cuando se pide).
// Imprime una línea JSON: { ok, ancho, alto, sha256, dhash } o { ok: false, error }.
//
//   node scripts/lib/descarga-segura.mjs <url> <salida.jpg> [--min-ancho 1200] [--horizontal]
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { safeDownload } from './media-safety.mjs';

/** Huella de la imagen (dHash de 64 bits en hex): fotos iguales recodificadas o achicadas dan casi la misma huella. */
export async function dhash(buf) {
  const { default: sharp } = await import('sharp');
  const px = await sharp(buf).rotate().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let bits = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits = (bits << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
  return bits.toString(16).padStart(16, '0');
}

/** Baja, revisa y guarda la foto. `download` se puede cambiar en los tests. */
export async function descargar(url, salida, { minAncho = 0, horizontal = false, download = safeDownload } = {}) {
  const { default: sharp } = await import('sharp');
  // Wikimedia y otros bancos rechazan pedidos sin identificación (429): nombre genérico, sin datos de nadie.
  const { buf } = await download(url, { kind: 'image', headers: { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' } });
  const img = sharp(buf, { limitInputPixels: 80_000_000 }).rotate();
  const { width = 0, height = 0, orientation } = await img.metadata();
  const [ancho, alto] = orientation >= 5 ? [height, width] : [width, height];
  if (ancho < minAncho) throw new Error(`muy chica (${ancho} px de ancho, mínimo ${minAncho})`);
  if (horizontal && ancho <= alto) throw new Error(`no es horizontal (${ancho}×${alto})`);
  const jpg = await img.jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  mkdirSync(dirname(salida), { recursive: true });
  writeFileSync(salida, jpg);
  return { ok: true, ancho, alto, sha256: createHash('sha256').update(buf).digest('hex'), dhash: await dhash(buf) };
}

if (process.argv[1]?.endsWith('descarga-segura.mjs')) {
  const [url, salida] = process.argv.slice(2);
  const i = process.argv.indexOf('--min-ancho');
  const minAncho = i > 0 ? Number(process.argv[i + 1]) : 0;
  try {
    if (!url || !salida) throw new Error('Uso: node scripts/lib/descarga-segura.mjs <url> <salida.jpg> [--min-ancho N] [--horizontal]');
    console.log(JSON.stringify(await descargar(url, salida, { minAncho, horizontal: process.argv.includes('--horizontal') })));
  } catch (e) {
    console.log(JSON.stringify({ ok: false, error: e.message }));
    process.exitCode = 1;
  }
}
