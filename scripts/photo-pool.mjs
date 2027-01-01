// Banco de fotos para la agenda (y otras piezas): varias fotos distintas por sala y por tipo de actividad, todas de
// Wikimedia Commons con licencia libre. Ninguna se repite con las de lugares ni entre sí.
// Uso: node scripts/photo-pool.mjs            → completa los bancos de scripts/photo-pool.json hasta su `count`
//      node scripts/photo-pool.mjs --sheet    → además arma hojas de contacto en ./tmp-pool-sheets para revisarlas
//      node scripts/photo-pool.mjs --solo=ref- --sheet → solo los bancos que empiezan con "ref-" (y sus hojas)
// Para sacar una foto mala: borrá public/fotos/pool/<archivo>.webp, sumá su nombre de Commons a `exclude` del banco
// y corré de nuevo (repone otra). Genera src/photos/poolIndex.ts (liviano) y src/photos/poolCredits.ts (créditos).
// `elegidas` (opcional, 09/12/2026): archivos de Commons ya mirados enteros que entran antes que las búsquedas, con los
// mismos filtros (licencia, tamaño, series, personas). Sirve para reponer con una foto vista y no con la que venga.
// Fuera de las salas no entra nada que nombre un lugar de otro país (01/01/2027, lib/fuera-de-argentina.mjs).
// Sin personas reconocibles (dueño, 09/12/2026): en los bancos ilustrativos no entra ninguna foto cuyo nombre, título,
// descripción, categorías o "representa a" de Commons nombren a una persona o a un grupo (lib/personas-commons.mjs),
// salvo las revisadas a mano en FOTOS_REVISADAS (src/photos/personas.ts). Las caras sin nombre se miran en la hoja.
import { personasSinRevisar } from './lib/personas-commons.mjs';
import { fueraDeArgentina } from './lib/fuera-de-argentina.mjs';
import { safeDownload } from './lib/media-safety.mjs';
import fs from 'node:fs';
import sharp from 'sharp';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const CFG = JSON.parse(fs.readFileSync('scripts/photo-pool.json', 'utf8'));
const OUT = 'public/fotos/pool';
fs.mkdirSync(OUT, { recursive: true });
const BAD = /logo|map|mapa|plano|diagram|poster|cartel|afiche|document|signature|firma|retrato|portrait|cropped|\bsign\b|letrero|flag|bandera|stamp|coin|moneda|text|screenshot|captura|book|libro|newspaper|diario|unsplash|\d{4}\s*-\s*\d{4}/i;
// En los bancos ilustrativos tampoco: títulos que anuncian gente, pinturas y grabados (todo el Google Art Project), protestas, ni fotos de archivo (antes de 1970).
const NO_ILUSTRATIVA = /\b(man|men|woman|women|boy|boys|girl|girls|child|children|kids?|family|couple|female|male|performer|performers|audience|speech|talking|painting|pintura|engraving|grabado|etching|lithograph|design for|airshow|aircraft|airplane|aeroplane|demonstrations?|protests?|protestas?|riots?|marchas?)\b|manifestaci[oó]n|\b(1[5-8]\d\d|19[0-6]\d)\b|Bestanddeelnr|StateLibQld|SLNSW|Wellcome|Google Art Project/i;

// Archivos de Commons que ya usa el sitio (lugares, su galería, escapadas y otras fotos): no se repiten.
const used = new Set();
for (const f of ['src/places/photos.ts', 'src/places/gallery.ts', 'src/escapadas/photos.ts', 'src/photos/credits.ts']) {
  if (fs.existsSync(f)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/"file":"([^"]+)"/g)) used.add(m[1]);
}
const credits = fs.existsSync('scripts/.pool-credits.json') ? JSON.parse(fs.readFileSync('scripts/.pool-credits.json', 'utf8')) : {};
for (const c of Object.values(credits)) used.add(c.file);

const api = (params) => fetch(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ format: 'json', ...params })}`, { headers: UA }).then((r) => r.json());
const clean = (s) =>
  (s ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^Unknown author.*$/i, '')
    .replace(/^I,? the author of this work,?\s*(?:User:)?/i, '')
    .replace(/^No machine-readable author provided\. (.+?) assumed.*$/i, '$1')
    // «The original uploader was X at English Wikipedia.»: /creditos-fotos está en español (check de idioma).
    .replace(/^The original uploader was (.+?) at English Wikipedia\.?.*$/i, '$1 (Wikipedia en inglés)')
    .replace(/^The original uploader was (.+?) at (\w+) Wikipedia\.?.*$/i, '$1 (Wikipedia, $2)')
    .replace(/ \d{2}:\d{2}, .*\(UTC\)$/, '')
    .slice(0, 80) || 'Autor desconocido';
/**
 * Serie de fotos casi iguales ("Concierto 01.jpg", "Concierto 02 (bw).jpg", "Teatro Akropolis, platea/palco"): de cada
 * serie entra una sola por banco. Se compara el nombre sin números ni signos y también sus dos primeras palabras.
 */
const serie = (f) => f.toLowerCase().replace(/\.[a-z]+$/, '').replace(/[\d()[\]_.,;:'"’–—-]+/g, ' ').replace(/\s+/g, ' ').trim();
const series2 = (f) => [serie(f), serie(f).split(' ').slice(0, 2).join(' ')];

/** Foto que sirve para un banco: JPG, sin palabras prohibidas (salvo las `elegidas`, que ya se miraron: «Museo del Libro»), licencia libre sin NC/ND, apaisada y grande. */
function apta({ file, info }, mirada = false) {
  if (!info || !/\.(jpe?g)$/i.test(file) || (!mirada && BAD.test(file)) || /unsplash/i.test(file)) return false;
  // Nunca Unsplash (dueño), tampoco lo que Commons importó de Unsplash con otro nombre: lo dicen el crédito o el autor.
  if (/unsplash/i.test(`${info.extmetadata?.Credit?.value ?? ''} ${info.extmetadata?.Artist?.value ?? ''}`)) return false;
  const lic = info.extmetadata?.LicenseShortName?.value ?? '';
  if (!/^(CC0|CC BY|Public domain)/i.test(lic) || /NC|ND/.test(lic)) return false;
  const ratio = info.width / info.height;
  return info.width >= 1000 && ratio >= 1.2 && ratio <= 2.2;
}

const IMAGEINFO = { prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: '1280' };

async function candidates(query) {
  const r = await api({ action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsrsearch: `${query} filetype:bitmap`, ...IMAGEINFO });
  return Object.values(r.query?.pages ?? {})
    .sort((a, b) => a.index - b.index)
    .map((p) => ({ file: p.title.replace(/^File:/, ''), info: p.imageinfo?.[0] }))
    .filter(apta);
}

/** Las `elegidas` del banco, en su orden, con los mismos filtros que una búsqueda. */
async function elegidas(files) {
  const out = [];
  for (let i = 0; i < files.length; i += 50) {
    const tanda = files.slice(i, i + 50);
    const r = await api({ action: 'query', titles: tanda.map((f) => `File:${f}`).join('|'), ...IMAGEINFO });
    const norm = new Map((r.query?.normalized ?? []).map((x) => [x.to, x.from]));
    const info = new Map(Object.values(r.query?.pages ?? {}).map((p) => [(norm.get(p.title) ?? p.title).replace(/^File:/, ''), p.imageinfo?.[0]]));
    for (const file of tanda) if (apta({ file, info: info.get(file) }, true)) out.push({ file, info: info.get(file) });
  }
  return out;
}

const SOLO = process.argv.find((a) => a.startsWith('--solo='))?.slice(7);
for (const [pool, cfg] of Object.entries(CFG.pools)) {
  if (SOLO && !pool.startsWith(SOLO)) continue;
  const enDisco = Object.keys(credits).filter((k) => k.startsWith(`${pool}-`) && fs.existsSync(`${OUT}/${k}.webp`));
  let n = enDisco.length;
  const exclude = new Set(cfg.exclude ?? []);
  // Variedad: hasta `maxPorConsulta` fotos nuevas por búsqueda (si el banco lo pide) y una sola por serie.
  // Lo descartado a mano también marca su serie: no vuelve una prima de una foto que ya se sacó.
  const series = new Set([...enDisco.map((k) => credits[k].file), ...exclude].flatMap(series2));
  // Las elegidas ya se miraron juntas: pueden ser de una misma serie.
  const miradas = new Set(cfg.elegidas ?? []);
  const libre = (file) =>
    !exclude.has(file) && !used.has(file) && (pool.startsWith('sala-') || !fueraDeArgentina(file)) && (miradas.has(file) || !series2(file).some((x) => series.has(x))) && !(cfg.illustrative && NO_ILUSTRATIVA.test(file));
  // Las elegidas no cuentan para `maxPorConsulta`: son fotos ya miradas una por una.
  const lleno = (tomadas, q) => n >= cfg.count || (q !== null && cfg.maxPorConsulta && tomadas >= cfg.maxPorConsulta);
  for (const q of [...(cfg.elegidas?.length ? [null] : []), ...cfg.queries]) {
    if (n >= cfg.count) break;
    let tomadas = 0;
    const lista = (q === null ? await elegidas(cfg.elegidas) : await candidates(q)).filter(({ file }) => libre(file));
    // De a tandas chicas: a Commons y Wikidata solo se les pregunta por las fotos que pueden llegar a entrar.
    for (let i = 0; i < lista.length && !lleno(tomadas, q); i += 8) {
      const tanda = lista.slice(i, i + 8).filter(({ file }) => libre(file));
      const conPersonas = cfg.illustrative && tanda.length ? await personasSinRevisar(tanda.map((c) => c.file)) : new Map();
      for (const { file, info } of tanda) {
        if (lleno(tomadas, q)) break;
        if (!libre(file)) continue;
        if (conPersonas.has(file)) {
          console.log(`  fuera por persona: ${file} (${conPersonas.get(file)[0]})`);
          continue;
        }
        let id;
        for (let k = 1; ; k++) {
          id = `${pool}-${String(k).padStart(2, '0')}`;
          if (!fs.existsSync(`${OUT}/${id}.webp`)) break;
        }
        try {
          const buf = (await safeDownload(info.thumburl ?? info.url, { headers: UA })).buf;
          await sharp(buf).rotate().resize(640, 400, { fit: 'cover', position: 'attention' }).webp({ quality: 62 }).toFile(`${OUT}/${id}.webp`);
        } catch {
          continue;
        }
        const md = info.extmetadata ?? {};
        credits[id] = { file, author: clean(md.Artist?.value), license: md.LicenseShortName?.value ?? '', licenseUrl: md.LicenseUrl?.value ?? '', page: info.descriptionurl };
        used.add(file);
        for (const x of series2(file)) series.add(x);
        tomadas++;
        n++;
      }
    }
  }
  console.log(`${pool}: ${n}/${cfg.count}`);
}

// Lo que no está en disco (borrado a mano) sale de los créditos.
for (const id of Object.keys(credits)) if (!fs.existsSync(`${OUT}/${id}.webp`)) delete credits[id];
fs.writeFileSync('scripts/.pool-credits.json', `${JSON.stringify(credits, null, 1)}\n`);

const ids = Object.keys(credits).sort();
const index = {};
for (const pool of Object.keys(CFG.pools)) index[pool] = ids.filter((k) => k.startsWith(`${pool}-`)).map((k) => k.slice(pool.length + 1));
fs.writeFileSync(
  'src/photos/poolIndex.ts',
  `// Generado por scripts/photo-pool.mjs. No editar a mano. Liviano: solo qué fotos hay en cada banco.
export const POOL_INDEX: Readonly<Record<string, readonly string[]>> = ${JSON.stringify(index)};
/** Bancos con fotos de la sala real (no ilustrativas). */
export const REAL_POOLS: readonly string[] = ${JSON.stringify(Object.entries(CFG.pools).filter(([, c]) => !c.illustrative).map(([k]) => k))};
`,
);
fs.writeFileSync(
  'src/photos/poolCredits.ts',
  `// Generado por scripts/photo-pool.mjs. Créditos del banco de fotos (se muestran en /creditos-fotos). No editar a mano.
export const POOL_CREDITS: Readonly<Record<string, { file: string; author: string; license: string; licenseUrl: string; page: string }>> = ${JSON.stringify(credits, null, 1)};
`,
);

if (process.argv.includes('--sheet')) {
  fs.mkdirSync('tmp-pool-sheets', { recursive: true });
  const sheetIds = SOLO ? ids.filter((k) => k.startsWith(SOLO)) : ids;
  for (let s = 0; s * 30 < sheetIds.length; s++) {
    const part = sheetIds.slice(s * 30, s * 30 + 30);
    const comps = [];
    for (const [i, id] of part.entries()) {
      const x = (i % 6) * 260;
      const y = Math.floor(i / 6) * 182;
      comps.push({ input: await sharp(`${OUT}/${id}.webp`).resize(260, 162).toBuffer(), left: x, top: y });
      comps.push({ input: Buffer.from(`<svg width="260" height="20"><rect width="100%" height="100%" fill="white"/><text x="3" y="15" font-size="13" font-family="Arial">${id}</text></svg>`), left: x, top: y + 162 });
    }
    await sharp({ create: { width: 1560, height: Math.ceil(part.length / 6) * 182, channels: 3, background: 'white' } })
      .composite(comps)
      .jpeg({ quality: 62 })
      .toFile(`tmp-pool-sheets/sheet-${s + 1}.jpg`);
  }
}
console.log(`${ids.length} fotos en el banco`);
