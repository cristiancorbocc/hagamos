// Fotos de los lugares desde Wikimedia Commons (licencias libres, con crédito).
// Uso: node scripts/place-photos.mjs <candidatos.json> [carpeta] [archivo.ts] [NOMBRE]
//   Lugares: node scripts/place-photos.mjs scripts/place-photos.json
//   (La agenda, el blog y el inicio usan el banco de scripts/photo-pool.mjs.)
//   Galería de la ficha (hasta 2 fotos exactas extra por lugar, campo "extra" de cada candidato):
//     node scripts/place-photos.mjs scripts/place-photos.json --galeria  → public/lugares/galeria/<id>-<n>.webp y src/places/gallery.ts
//     (con --solo=<ids> rehace solo la galería de esos lugares; las demás quedan como están)
//   Si un lugar no tiene extras suficientes, la ficha completa con fotos de referencia de su categoría ("Foto ilustrativa").
// "position" (opcional) fija el encuadre del recorte (por ejemplo "bottom"). Cada foto se recorta a 16:10 y se achica a 640×400 en WebP (~30 kB). El crédito (autor, licencia, link) es obligatorio.
//   Solo algunos lugares, sin volver a bajar el resto: node scripts/place-photos.mjs scripts/place-photos.json --solo=stand-up-club,crobar
//   (baja esos y los cambia en src/places/photos.ts; los demás quedan como están).
// Fotos ilustrativas (`photoIllustrative` en places.ts) sin personas reconocibles (dueño, 09/12/2026): si el nombre,
// la descripción, las categorías o "representa a" de Commons nombran a una persona o a un grupo, no se baja y el
// script termina con error, salvo que la foto esté revisada a mano en FOTOS_REVISADAS (src/photos/personas.ts).
import { personasSinRevisar } from './lib/personas-commons.mjs';
import { safeDownload } from './lib/media-safety.mjs';
import fs from 'node:fs';
import sharp from 'sharp';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const GALERIA = process.argv.includes('--galeria');
const SOLO = process.argv.find((a) => a.startsWith('--solo='))?.slice(7).split(',').filter(Boolean);
const ARCHIVO = process.argv.find((a) => a.startsWith('--archivo='))?.slice(10);
if (ARCHIVO && SOLO?.length !== 1) throw new Error('--archivo va con un solo lugar: --solo=<id>');
// --carpeta=<dir>: toma <dir>/<id>.jpg ya bajados (sitios que piden esperar entre visitas, 23/12/2026); va con --solo.
const CARPETA = process.argv.find((a) => a.startsWith('--carpeta='))?.slice(10);
if (CARPETA && !SOLO?.length) throw new Error('--carpeta va con --solo=<ids>');
const local = (id) => ARCHIVO ?? (CARPETA ? `${CARPETA}/${id}.jpg` : undefined);
const args = process.argv.slice(2).filter((a) => a !== '--galeria' && !a.startsWith('--solo=') && !a.startsWith('--archivo=') && !a.startsWith('--carpeta='));
// Los lugares con foto cedida (src/places/fotosCedidas.ts) no se tocan: la cedida gana sobre la de Commons.
const CEDIDAS = new Set(fs.existsSync('src/places/fotosCedidas.ts') ? [...fs.readFileSync('src/places/fotosCedidas.ts', 'utf8').matchAll(/^ {2}"([^"]+)": \{/gm)].map((m) => m[1]) : []);
const list = JSON.parse(fs.readFileSync(args[0], 'utf8')).filter((c) => !CEDIDAS.has(c.id));
const OUT = args[1] ?? 'public/lugares';
const TS = args[2] ?? 'src/places/photos.ts';
const NAME = args[3] ?? 'PLACE_PHOTOS';

/**
 * Foto de fuera de Commons (22/12/2026) con licencia libre declarada por su dueño: la web de la Ciudad (CC BY 2.5 AR) o
 * Flickr. Los términos de la Ciudad (buenosaires.gob.ar/inicio/terminos-y-condiciones) nombran a turismo.buenosaires.gob.ar
 * y licencian "todos sus contenidos" (leído el 23/12/2026). Va en la lista como `externa: { url, page, author, license, licenseUrl }`: sin los cinco datos no se baja.
 */
const PAGINAS_EXTERNAS = /^https:\/\/(((www|turismo)\.)?buenosaires\.gob\.ar|web\.archive\.org\/web\/\d+\/https?:\/\/(www\.)?turismo\.buenosaires\.gob\.ar|www\.flickr\.com\/photos)\//;
async function bajarExterna(id, file, dest, position, { url, page, author, license, licenseUrl }) {
  if (!url || !author || !PAGINAS_EXTERNAS.test(page ?? '') || !/^https:\/\/creativecommons\.org\//.test(licenseUrl ?? '') || !/^(CC0|CC BY)/.test(license ?? '') || /NC|ND/.test(license)) {
    console.log('externa sin página, autor o licencia apta', id);
    process.exitCode = 1;
    return null;
  }
  // Flickr puede negarle el archivo al robot (22/12/2026): se baja a mano con el botón de la página y se pasa con --archivo.
  // En una corrida general, si no se puede bajar y la foto ya está en el repo, queda la que está.
  let buf;
  try {
    buf = local(id) ? fs.readFileSync(local(id)) : (await safeDownload(url, { headers: UA })).buf;
  } catch (e) {
    if (local(id) || SOLO || !fs.existsSync(dest)) throw e;
    console.log('no se pudo bajar, queda la que está:', id, e.message);
    return { file, author, license, licenseUrl, page };
  }
  await sharp(buf).rotate().resize(640, 400, { fit: 'cover', position: position ?? 'attention' }).webp({ quality: 62 }).toFile(dest);
  console.log('ok', id, license, fs.statSync(dest).size);
  return { file, author, license, licenseUrl, page };
}

/** Baja una foto de Commons (solo licencias libres), la recorta a 640×400 en WebP y devuelve su crédito; null si no sirve. */
async function bajar(id, file, dest, position, externa) {
  if (externa) return bajarExterna(id, file, dest, position, externa);
  const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + file)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&format=json`, { headers: UA })).json();
  const info = Object.values(r.query.pages)[0].imageinfo?.[0];
  if (!info) { console.log('no existe', id, file); return null; }
  const md = info.extmetadata ?? {};
  const license = md.LicenseShortName?.value ?? '';
  if (!/^(CC0|CC BY|Public domain)/i.test(license) || /NC|ND/.test(license)) { console.log('licencia no apta', id, license); return null; }
  // Nunca Unsplash (dueño), tampoco lo que Commons importó de Unsplash con otro nombre: lo dicen el crédito o el autor.
  if (/unsplash/i.test(`${file} ${md.Credit?.value ?? ''} ${md.Artist?.value ?? ''}`)) {
    console.log(`origen Unsplash, no va: ${id} (${file}). Elegí otra de Commons.`);
    process.exitCode = 1;
    return null;
  }
  const buf = (await safeDownload(info.thumburl ?? info.url, { headers: UA })).buf;
  await sharp(buf).rotate().resize(640, 400, { fit: 'cover', position: position ?? 'attention' }).webp({ quality: 62 }).toFile(dest);
  const artist =
    (md.Artist?.value ?? '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^Unknown author.*$/i, '')
      .replace(/^I,? the author of this work,?\s*(?:User:)?/i, '')
      .replace(/^No machine-readable author provided\. (.+?) assumed.*$/i, '$1')
      // «The original uploader was X at English Wikipedia.»: /creditos-fotos está en español (check de idioma).
      .replace(/^The original uploader was (.+?) at English Wikipedia\.?.*$/i, '$1 (Wikipedia en inglés)')
      .replace(/^The original uploader was (.+?) at (\w+) Wikipedia\.?.*$/i, '$1 (Wikipedia, $2)')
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
  // Con --solo se bajan solo esos lugares; los demás conservan su galería y el orden que ya tenía el archivo.
  const dir = `${OUT}/galeria`;
  const GAL_TS = 'src/places/gallery.ts';
  fs.mkdirSync(dir, { recursive: true });
  const galAntes = new Map();
  if (SOLO && fs.existsSync(GAL_TS)) for (const m of fs.readFileSync(GAL_TS, 'utf8').matchAll(/^ {2}("[^"]+"): (\[.*\]),$/gm)) galAntes.set(JSON.parse(m[1]), JSON.parse(m[2]));
  const nuevas = new Map();
  for (const c of list) {
    if (SOLO && !SOLO.includes(c.id)) continue;
    const fotos = [];
    for (const [i, x] of (c.extra ?? []).slice(0, 2).entries()) {
      if (x.file === c.file) continue;
      const credit = await bajar(c.id, x.file, `${dir}/${c.id}-${i + 1}.webp`, x.position, x.externa);
      if (credit) fotos.push({ src: `/lugares/galeria/${c.id}-${i + 1}.webp`, ...credit });
    }
    // Una foto vieja de este lugar que ya no va (un extra que se sacó) se borra: no quedan WebP huérfanos.
    const quedan = new Set(fotos.map((f) => f.src.split('/').pop()));
    for (const f of fs.readdirSync(dir)) if (f.startsWith(`${c.id}-`) && /^\d+\.webp$/.test(f.slice(c.id.length + 1)) && !quedan.has(f)) fs.unlinkSync(`${dir}/${f}`);
    if (fotos.length) nuevas.set(c.id, fotos);
  }
  const orden = SOLO ? [...galAntes.keys(), ...[...nuevas.keys()].filter((id) => !galAntes.has(id))] : [...nuevas.keys()];
  const gal = orden.map((id) => [id, SOLO?.includes(id) ? nuevas.get(id) : galAntes.get(id)]).filter(([, fotos]) => fotos?.length);
  fs.writeFileSync(
    GAL_TS,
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

// Lugares con foto ilustrativa (no del lugar): esas fotos pasan por el control de personas.
const ILUSTRATIVAS = new Set([...fs.readFileSync('src/places/places.ts', 'utf8').matchAll(/id: '([^']+)'[^\n]*photoIllustrative: true/g)].map((m) => m[1]));
const elegidos = list.filter((c) => c.file && (!SOLO || SOLO.includes(c.id)));
const conPersonas = await personasSinRevisar(elegidos.filter((c) => ILUSTRATIVAS.has(c.id)).map((c) => c.file));

// Con --solo, los lugares que no se bajan conservan su crédito de antes.
const antes = new Map();
if (SOLO && fs.existsSync(TS)) for (const m of fs.readFileSync(TS, 'utf8').matchAll(/^ {2}"([^"]+)": (\{.*\}),$/gm)) antes.set(m[1], JSON.parse(m[2]));
const nuevos = new Map();
for (const c of elegidos) {
  const motivos = ILUSTRATIVAS.has(c.id) ? conPersonas.get(c.file) : undefined;
  if (motivos) {
    console.log(`PERSONA en la foto ilustrativa de ${c.id} (${c.file}): ${motivos.join(' · ')}. Elegí otra o revisala a mano (FOTOS_REVISADAS).`);
    process.exitCode = 1;
    continue;
  }
  const credit = await bajar(c.id, c.file, `${OUT}/${c.id}.webp`, c.position, c.externa);
  if (credit) nuevos.set(c.id, credit);
}
// Con --solo se respeta el orden que ya tenía el archivo (los lugares nuevos van al final).
const ids = list.filter((c) => c.file).map((c) => c.id);
const orden = SOLO ? [...antes.keys(), ...ids.filter((id) => !antes.has(id))] : ids;
const out = orden
  .map((id) => (nuevos.has(id) ? { id, ...nuevos.get(id) } : antes.has(id) && !SOLO?.includes(id) ? { id, ...antes.get(id) } : null))
  .filter(Boolean);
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
