// Fotos de los lugares desde Wikimedia Commons (licencias libres, con crédito).
// Uso: node scripts/place-photos.mjs <candidatos.json> [carpeta] [archivo.ts] [NOMBRE]
//   Lugares: node scripts/place-photos.mjs scripts/place-photos.json
//   (La agenda, el blog y el inicio usan el banco de scripts/photo-pool.mjs.)
//   Galería de la ficha (hasta 2 fotos exactas extra por lugar, campo "extra" de cada candidato):
//     node scripts/place-photos.mjs scripts/place-photos.json --galeria  → public/lugares/galeria/<id>-<n>.webp y src/places/gallery.ts
//   Si un lugar no tiene extras suficientes, la ficha completa con fotos de referencia de su categoría ("Foto ilustrativa").
// "position" (opcional) fija el encuadre del recorte (por ejemplo "bottom"). Cada foto se recorta a 16:10 y se achica a 640×400 en WebP (~30 kB). El crédito (autor, licencia, link) es obligatorio.
import { safeDownload } from './lib/media-safety.mjs';
import fs from 'node:fs';
import sharp from 'sharp';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const GALERIA = process.argv.includes('--galeria');
const args = process.argv.slice(2).filter((a) => a !== '--galeria');
const list = JSON.parse(fs.readFileSync(args[0], 'utf8'));
const OUT = args[1] ?? 'public/lugares';
const TS = args[2] ?? 'src/places/photos.ts';
const NAME = args[3] ?? 'PLACE_PHOTOS';

/** Baja una foto de Commons (solo licencias libres), la recorta a 640×400 en WebP y devuelve su crédito; null si no sirve. */
async function bajar(id, file, dest, position) {
  const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + file)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&format=json`, { headers: UA })).json();
  const info = Object.values(r.query.pages)[0].imageinfo?.[0];
  if (!info) { console.log('no existe', id, file); return null; }
  const md = info.extmetadata ?? {};
  const license = md.LicenseShortName?.value ?? '';
  if (!/^(CC0|CC BY|Public domain)/i.test(license) || /NC|ND/.test(license)) { console.log('licencia no apta', id, license); return null; }
  const buf = (await safeDownload(info.thumburl ?? info.url, { headers: UA })).buf;
  await sharp(buf).rotate().resize(640, 400, { fit: 'cover', position: position ?? 'attention' }).webp({ quality: 62 }).toFile(dest);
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
  console.log('ok', id, license, fs.statSync(dest).size);
  return { file, author: artist.slice(0, 80), license, licenseUrl: md.LicenseUrl?.value ?? '', page: info.descriptionurl };
}

if (GALERIA) {
  // Galería de la ficha: hasta 2 fotos exactas extra por lugar, distintas de la principal y entre sí.
  const dir = `${OUT}/galeria`;
  fs.mkdirSync(dir, { recursive: true });
  const gal = [];
  for (const c of list) {
    const fotos = [];
    for (const [i, x] of (c.extra ?? []).slice(0, 2).entries()) {
      if (x.file === c.file) continue;
      const credit = await bajar(c.id, x.file, `${dir}/${c.id}-${i + 1}.webp`, x.position);
      if (credit) fotos.push({ src: `/lugares/galeria/${c.id}-${i + 1}.webp`, ...credit });
    }
    if (fotos.length) gal.push([c.id, fotos]);
  }
  fs.writeFileSync(
    'src/places/gallery.ts',
    `// Generado por scripts/place-photos.mjs --galeria: fotos exactas extra de cada lugar (Wikimedia Commons). No editar a mano.
import type { PlacePhoto } from './photos';

export interface GalleryPhoto extends PlacePhoto {
  /** Ruta pública del WebP 640×400. */
  src: string;
}

export const PLACE_GALLERY: Readonly<Record<string, readonly GalleryPhoto[]>> = {
${gal.map(([id, fotos]) => `  ${JSON.stringify(id)}: [${fotos.map((f) => JSON.stringify(f)).join(', ')}],`).join('\n')}
};
`,
  );
  console.log(gal.length, 'lugares con galería,', gal.reduce((n, [, f]) => n + f.length, 0), 'fotos');
  process.exit(0);
}

const out = [];
for (const c of list) {
  if (!c.file) continue;
  const credit = await bajar(c.id, c.file, `${OUT}/${c.id}.webp`, c.position);
  if (credit) out.push({ id: c.id, ...credit });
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
