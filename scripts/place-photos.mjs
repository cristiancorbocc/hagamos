// Fotos de los lugares desde Wikimedia Commons (licencias libres, con crédito).
// Uso: node scripts/place-photos.mjs <candidatos.json> [carpeta] [archivo.ts] [NOMBRE]
//   Lugares: node scripts/place-photos.mjs scripts/place-photos.json
//   (La agenda, el blog y el inicio usan el banco de scripts/photo-pool.mjs.)
// "position" (opcional) fija el encuadre del recorte (por ejemplo "bottom"). Cada foto se recorta a 16:10 y se achica a 640×400 en WebP (~30 kB). El crédito (autor, licencia, link) es obligatorio.
import { safeDownload } from './lib/media-safety.mjs';
import fs from 'node:fs';
import sharp from 'sharp';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3] ?? 'public/lugares';
const TS = process.argv[4] ?? 'src/places/photos.ts';
const NAME = process.argv[5] ?? 'PLACE_PHOTOS';
const out = [];
for (const c of list) {
  if (!c.file) continue;
  const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + c.file)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&format=json`, { headers: UA })).json();
  const info = Object.values(r.query.pages)[0].imageinfo?.[0];
  if (!info) { console.log('no existe', c.id, c.file); continue; }
  const md = info.extmetadata ?? {};
  const license = md.LicenseShortName?.value ?? '';
  if (!/^(CC0|CC BY|Public domain)/i.test(license) || /NC|ND/.test(license)) { console.log('licencia no apta', c.id, license); continue; }
  const buf = (await safeDownload(info.thumburl ?? info.url, { headers: UA })).buf;
  await sharp(buf).rotate().resize(640, 400, { fit: 'cover', position: c.position ?? 'attention' }).webp({ quality: 62 }).toFile(`${OUT}/${c.id}.webp`);
  const artist =
    (md.Artist?.value ?? '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^Unknown author.*$/i, '')
      .replace(/^No machine-readable author provided\. (.+?) assumed.*$/i, '$1')
      .replace(/^Taken by the uploader, w:\w+:Usuario:/i, '')
      .replace(/ \d{2}:\d{2}, .*\(UTC\)$/, '')
      .replace(/ \(my daughter\)$/, '')
      .replace(/ \(talk\)$/, '')
      .replace(/…$/, '') || 'Autor desconocido';
  out.push({ id: c.id, file: c.file, author: artist.slice(0, 80), license, licenseUrl: md.LicenseUrl?.value ?? '', page: info.descriptionurl });
  console.log('ok', c.id, license, fs.statSync(`${OUT}/${c.id}.webp`).size);
}
const ts = `// Generado por scripts/place-photos.mjs: fotos de Wikimedia Commons con su crédito. No editar a mano.
export interface PlacePhoto {
  /** Archivo en Wikimedia Commons. */
  file: string;
  author: string;
  license: string;
  licenseUrl: string;
  /** Página de la foto en Commons (crédito y licencia completos). */
  page: string;
}

export const ${NAME}: Readonly<Record<string, PlacePhoto>> = {
${out.map((p) => `  ${JSON.stringify(p.id)}: ${JSON.stringify({ file: p.file, author: p.author, license: p.license, licenseUrl: p.licenseUrl, page: p.page })},`).join('\n')}
};
`;
fs.writeFileSync(TS, ts);
console.log(out.length, 'fotos');
