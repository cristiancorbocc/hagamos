// Publica las fotos que un lugar nos cedió (3 a 5, con autorización escrita) en su ficha.
// Uso: node scripts/fotos-cedidas.mjs <id-del-lugar> <carpeta-con-fotos> [--dry-run] [--fecha=aaaa-mm-dd] [--min=1]
//   Ejemplo: node scripts/fotos-cedidas.mjs la-biela C:/fotos/la-biela
// La primera foto (por nombre de archivo) es la principal: public/lugares/<id>.webp (gana sobre la de Commons).
// Las demás van a public/lugares/galeria/<id>-<n>.webp y el lugar queda en src/places/fotosCedidas.ts.
// Mismo formato que scripts/place-photos.mjs: 640×400, recorte al centro, WebP calidad 62; sin metadatos (EXIF).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, sniffType } from './lib/media-safety.mjs';

const MAX = 5;
// --min=1: solo para las salas a las que se les pidió una foto (Café Berlín y Thelonious, dueño 23/12/2026).
const MIN = process.argv.includes('--min=1') ? 1 : 3;
const REG = 'src/places/fotosCedidas.ts';
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const fechaArg = args.find((a) => a.startsWith('--fecha='))?.slice(8);
const [id, carpeta] = args.filter((a) => !a.startsWith('--'));
const fail = (m) => {
  console.error(`ERROR: ${m}`);
  process.exit(1);
};
if (!id || !carpeta) fail('uso: node scripts/fotos-cedidas.mjs <id-del-lugar> <carpeta-con-fotos> [--dry-run]');

const ids = new Set([...fs.readFileSync('src/places/places.ts', 'utf8').matchAll(/^\s*\{ id: '([^']+)'/gm)].map((m) => m[1]));
if (!ids.has(id)) fail(`el lugar "${id}" no existe en src/places/places.ts`);
if (!fs.existsSync(carpeta) || !fs.statSync(carpeta).isDirectory()) fail(`no existe la carpeta ${carpeta}`);
const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
const fecha = fechaArg ?? hoy;
if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) fail('la fecha va como aaaa-mm-dd');

const archivos = fs
  .readdirSync(carpeta)
  .filter((f) => /\.(jpe?g|png|webp|heic|heif)$/i.test(f))
  .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
  .map((f) => path.join(carpeta, f));
if (archivos.length < MIN) fail(`hacen falta al menos ${MIN} fotos en ${carpeta} y hay ${archivos.length}`);
if (archivos.length > MAX) console.log(`Hay ${archivos.length} fotos: se usan las primeras ${MAX}.`);

// Cada foto pasa por los controles de media-safety (tipo real por los bytes, tamaño) y por sharp, que descarta los EXIF.
const salidas = [];
for (const f of archivos.slice(0, MAX)) {
  const buf = fs.readFileSync(f);
  if (buf.length > MAX_IMAGE_BYTES) fail(`${path.basename(f)} pesa más de ${MAX_IMAGE_BYTES / 1024 / 1024} MB`);
  const tipo = sniffType(buf);
  const heic = buf.toString('ascii', 4, 8) === 'ftyp' && /^(heic|heix|hevc|mif1|heif)/.test(buf.toString('ascii', 8, 12));
  if (!heic && !IMAGE_TYPES.includes(tipo ?? '')) fail(`${path.basename(f)} no es una foto jpg, png, webp o heic`);
  try {
    const out = await sharp(buf, { limitInputPixels: 80_000_000 }).rotate().resize(640, 400, { fit: 'cover', position: 'centre' }).webp({ quality: 62 }).toBuffer();
    salidas.push({ origen: path.basename(f), out });
  } catch (e) {
    fail(`no se pudo leer ${path.basename(f)}${heic ? ' (¿este sharp no abre HEIC? exportala a JPG)' : ''}: ${e.message}`);
  }
}

const destinos = salidas.map((s, i) => (i === 0 ? `public/lugares/${id}.webp` : `public/lugares/galeria/${id}-${i}.webp`));
destinos.forEach((d, i) => console.log(`${DRY ? '[dry-run] ' : ''}${salidas[i].origen} -> ${d} (${salidas[i].out.length} bytes)`));
console.log(`${DRY ? '[dry-run] ' : ''}${id}: ${salidas.length} fotos, fecha ${fecha}`);
if (DRY) process.exit(0);

fs.mkdirSync('public/lugares/galeria', { recursive: true });
destinos.forEach((d, i) => fs.writeFileSync(d, salidas[i].out));
// Galería vieja (de Commons o de una cesión anterior con más fotos) que ya no va: no quedan WebP huérfanos.
for (const f of fs.readdirSync('public/lugares/galeria')) {
  if (f.startsWith(`${id}-`) && /^\d+\.webp$/.test(f.slice(id.length + 1)) && !destinos.some((d) => d.endsWith(`/${f}`))) fs.unlinkSync(`public/lugares/galeria/${f}`);
}

// Registro: se reescribe solo el cuerpo del objeto, ordenado por id.
const ts = fs.readFileSync(REG, 'utf8');
const m = ts.match(/(export const FOTOS_CEDIDAS[^\n]*= \{\n)([\s\S]*?)(\n?\};)/);
if (!m) fail(`no encuentro FOTOS_CEDIDAS en ${REG}`);
const reg = new Map([...m[2].matchAll(/^ {2}("[^"]+"): (\{.*\}),$/gm)].map((x) => [JSON.parse(x[1]), JSON.parse(x[2])]));
reg.set(id, { fecha, fotos: salidas.length });
const cuerpo = [...reg].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify({ fecha: v.fecha, fotos: v.fotos })},\n`).join('');
fs.writeFileSync(REG, ts.replace(m[0], `${m[1]}${cuerpo}};`));
console.log(`Listo. Revisá las fotos a ojo y corré npm run check. Registro: ${REG}`);
