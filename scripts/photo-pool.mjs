// Banco de fotos para la agenda (y otras piezas): varias fotos distintas por sala y por tipo de actividad, todas de
// Wikimedia Commons con licencia libre. Ninguna se repite con las de lugares ni entre sí.
// Uso: node scripts/photo-pool.mjs            → completa los bancos de scripts/photo-pool.json hasta su `count`
//      node scripts/photo-pool.mjs --sheet    → además arma hojas de contacto en ./tmp-pool-sheets para revisarlas
//      node scripts/photo-pool.mjs --solo=ref- --sheet → solo los bancos que empiezan con "ref-" (y sus hojas)
// Para sacar una foto mala: borrá public/fotos/pool/<archivo>.webp, sumá su nombre de Commons a `exclude` del banco
// y corré de nuevo (repone otra). Genera src/photos/poolIndex.ts (liviano) y src/photos/poolCredits.ts (créditos).
import { safeDownload } from './lib/media-safety.mjs';
import fs from 'node:fs';
import sharp from 'sharp';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const CFG = JSON.parse(fs.readFileSync('scripts/photo-pool.json', 'utf8'));
const OUT = 'public/fotos/pool';
fs.mkdirSync(OUT, { recursive: true });
const BAD = /logo|map|mapa|plano|diagram|poster|cartel|afiche|document|signature|firma|retrato|portrait|cropped|\bsign\b|letrero|flag|bandera|stamp|coin|moneda|text|screenshot|captura|book|libro|newspaper|diario|\d{4}\s*-\s*\d{4}/i;

// Archivos de Commons que ya usa el sitio (lugares y otras fotos): no se repiten.
const used = new Set();
for (const f of ['src/places/photos.ts', 'src/photos/credits.ts']) {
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
    .replace(/^No machine-readable author provided\. (.+?) assumed.*$/i, '$1')
    .replace(/ \d{2}:\d{2}, .*\(UTC\)$/, '')
    .slice(0, 80) || 'Autor desconocido';

async function candidates(query) {
  const r = await api({ action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsrsearch: `${query} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: '1280' });
  return Object.values(r.query?.pages ?? {})
    .sort((a, b) => a.index - b.index)
    .map((p) => ({ file: p.title.replace(/^File:/, ''), info: p.imageinfo?.[0] }))
    .filter(({ file, info }) => {
      if (!info || !/\.(jpe?g)$/i.test(file) || BAD.test(file) || used.has(file)) return false;
      const lic = info.extmetadata?.LicenseShortName?.value ?? '';
      if (!/^(CC0|CC BY|Public domain)/i.test(lic) || /NC|ND/.test(lic)) return false;
      const ratio = info.width / info.height;
      return info.width >= 1000 && ratio >= 1.2 && ratio <= 2.2;
    });
}

const SOLO = process.argv.find((a) => a.startsWith('--solo='))?.slice(7);
for (const [pool, cfg] of Object.entries(CFG.pools)) {
  if (SOLO && !pool.startsWith(SOLO)) continue;
  const have = Object.keys(credits).filter((k) => k.startsWith(`${pool}-`) && fs.existsSync(`${OUT}/${k}.webp`)).length;
  let n = have;
  const exclude = new Set(cfg.exclude ?? []);
  outer: for (const q of cfg.queries) {
    if (n >= cfg.count) break;
    for (const { file, info } of await candidates(q)) {
      if (n >= cfg.count) break outer;
      if (exclude.has(file) || used.has(file)) continue;
      let id;
      for (let i = 1; ; i++) {
        id = `${pool}-${String(i).padStart(2, '0')}`;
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
      n++;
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
