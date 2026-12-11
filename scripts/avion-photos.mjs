// Fotos de las escapadas en avión desde Wikimedia Commons (licencias libres, con crédito).
// Uso: node scripts/avion-photos.mjs <candidatos.json> [--preview=<carpeta>]
//   candidatos.json: [{ "id": "bariloche", "file": "Archivo en Commons.jpg", "position": "centre" }]
// Baja cada foto con scripts/lib/media-safety.mjs, la achica a 1200 px de ancho en WebP (≤200 kB, sin metadatos)
// y la guarda en public/escapadas/avion/<id>.webp. Escribe src/escapadas/avionPhotos.ts (AVION_PHOTOS) con el crédito.
// Con --preview solo baja a esa carpeta para mirarlas, sin tocar el sitio.
import { safeDownload } from './lib/media-safety.mjs';
import fs from 'node:fs';
import sharp from 'sharp';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const PREVIEW = process.argv.find((a) => a.startsWith('--preview='))?.slice(10);
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = PREVIEW ?? 'public/escapadas/avion';
fs.mkdirSync(OUT, { recursive: true });
const MAX = 200 * 1024;

async function bajar(c) {
  const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + c.file)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600&format=json`, { headers: UA })).json();
  const info = Object.values(r.query.pages)[0].imageinfo?.[0];
  if (!info) { console.log('no existe', c.id, c.file); return null; }
  const md = info.extmetadata ?? {};
  const license = md.LicenseShortName?.value ?? '';
  if (!/^(CC0|CC BY|Public domain)/i.test(license) || /NC|ND/.test(license)) { console.log('licencia no apta', c.id, license); return null; }
  if (/unsplash/i.test(`${c.file} ${md.Credit?.value ?? ''} ${md.Artist?.value ?? ''}`)) { console.log('origen Unsplash, no va', c.id); return null; }
  if (info.width < 1600) { console.log('menos de 1600 px', c.id, info.width); return null; }
  const buf = (await safeDownload(info.thumburl ?? info.url, { headers: UA })).buf;
  const dest = `${OUT}/${c.id}.webp`;
  let out;
  for (const q of [78, 70, 62, 55, 48, 42]) {
    out = await sharp(buf, { limitInputPixels: 120_000_000 }).rotate().resize(1200, undefined, { withoutEnlargement: true }).webp({ quality: q }).toBuffer();
    if (out.length <= MAX) break;
  }
  fs.writeFileSync(dest, out);
  const artist = (md.Artist?.value ?? '')
    .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    .replace(/^Unknown author.*$/i, '')
    .replace(/^No machine-readable author provided\. (.+?) assumed.*$/i, '$1')
    .replace(/…$/, '') || 'Autor desconocido';
  console.log('ok', c.id, license, `${info.width}x${info.height}`, out.length);
  return { file: c.file, author: artist.slice(0, 80), license, licenseUrl: md.LicenseUrl?.value ?? '', page: info.descriptionurl };
}

// Conserva las fotos ya registradas: solo se reemplazan las ids que vienen en el JSON.
const prev = new Map();
if (!PREVIEW && fs.existsSync('src/escapadas/avionPhotos.ts')) {
  for (const m of fs.readFileSync('src/escapadas/avionPhotos.ts', 'utf8').matchAll(/^ {2}("[^"]+"): (\{.*\}),$/gm)) prev.set(JSON.parse(m[1]), JSON.parse(m[2]));
}
const nuevos = new Map();
for (const c of list) {
  const credit = await bajar(c);
  if (credit) nuevos.set(c.id, credit);
  await new Promise((r) => setTimeout(r, 1500));
}
const res = [...new Map([...prev, ...nuevos]).entries()];
if (!PREVIEW) {
  fs.writeFileSync(
    'src/escapadas/avionPhotos.ts',
    `// Generado por scripts/avion-photos.mjs: fotos de Wikimedia Commons con su crédito (WebP 1200 px en public/escapadas/avion/). No editar a mano.
import type { PlacePhoto } from './photos';

export const AVION_PHOTOS: Readonly<Record<string, PlacePhoto>> = {
${res.map(([id, p]) => `  ${JSON.stringify(id)}: ${JSON.stringify(p)},`).join('\n')}
};
`,
  );
}
console.log(res.length, 'fotos');
