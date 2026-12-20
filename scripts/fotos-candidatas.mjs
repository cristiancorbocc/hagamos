// Robot de fotos de lugares, PASO A: busca candidatas en Wikimedia Commons para hasta 15 lugares sin foto propia por corrida.
//   node scripts/fotos-candidatas.mjs             → content/fotos/candidatas.json + content/fotos/hoja-AAAA-MM-DD.jpg
//   node scripts/fotos-candidatas.mjs --dry-run   → busca y lista, sin escribir ni bajar nada
// NO toca scripts/place-photos.json: quien MIRA la hoja (la rutina de mejora diaria) escribe content/fotos/aprobadas.json
// y scripts/fotos-aplicar.mjs (paso B) las aplica. Descartes (`{"id": null}` en aprobadas) en content/fotos/descartes.json.
// Fotos solo de Commons (licencia libre, ≥ 1200 px), sin Unsplash, y sin señales de persona reconocible
// (scripts/lib/personas-commons.mjs). Las miniaturas de la hoja se bajan con safeDownload (media-safety).
import fs from 'node:fs';
import sharp from 'sharp';
import { loadSite } from './lib/ssr.mjs';
import { safeDownload } from './lib/media-safety.mjs';
import { personasSinRevisar } from './lib/personas-commons.mjs';
import { fechaBA } from '../src/lib/fechaBA.ts';
import { armarJson, candidatasDeLugar, elegirLugares, parsearCoords } from './lib/fotos-candidatas.mjs';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const DIR = 'content/fotos';
const DRY = process.argv.includes('--dry-run');
const leer = (f, def) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : def);

/** Hoja de contacto: 6 columnas (2 lugares por fila), cada miniatura con "id · número" arriba. */
async function hoja(entradas, dest) {
  const [w, h, cols] = [400, 290, 6];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const tiles = [];
  for (const e of entradas) {
    for (const [i, c] of e.candidatas.entries()) {
      let base;
      try {
        const buf = (await safeDownload(c.miniatura, { headers: UA })).buf;
        base = await sharp(buf).rotate().resize(w, h, { fit: 'cover' }).toBuffer();
      } catch (err) {
        console.log(`miniatura no bajó: ${e.id} #${i + 1} (${err.message})`);
        base = await sharp({ create: { width: w, height: h, channels: 3, background: '#555' } }).png().toBuffer();
      }
      const etiqueta = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="30"><rect width="${w}" height="30" fill="#000" opacity="0.75"/><text x="8" y="21" font-family="DejaVu Sans, Arial, sans-serif" font-size="17" fill="#fff">${esc(e.id.slice(0, 34))} · ${i + 1}</text></svg>`);
      tiles.push(await sharp(base).composite([{ input: etiqueta, top: 0, left: 0 }]).png().toBuffer());
    }
    // Rellena hasta múltiplo de 3 para que cada lugar arranque en el borde de su par.
    while (tiles.length % 3) tiles.push(await sharp({ create: { width: w, height: h, channels: 3, background: '#888' } }).png().toBuffer());
  }
  await sharp({ create: { width: w * cols, height: h * Math.ceil(tiles.length / cols), channels: 3, background: '#888' } })
    .composite(tiles.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })))
    .jpeg({ quality: 85 })
    .toFile(dest);
}

const hoy = fechaBA();
const server = await loadSite();
const cov = server.photoCoverage(server.AGENDA_EVENTS);
const nombres = new Map(server.PLACES.map((p) => [p.id, p.name]));
const sinFoto = cov.places.withoutPhoto.map((id) => ({ id, nombre: nombres.get(id) ?? id }));
const gastroIds = (leer('content/gastronomia/candidatos.json', { candidatos: [] }).candidatos ?? []).map((c) => c.id);
const descartes = leer(`${DIR}/descartes.json`, {});
const previo = leer(`${DIR}/candidatas.json`, []);
const coords = parsearCoords(fs.readFileSync('src/places/coords.ts', 'utf8'));
const usados = new Set(leer('scripts/place-photos.json', []).flatMap((p) => [p.file, ...(p.extra ?? []).map((e) => e.file)]).filter(Boolean));
for (const m of fs.readFileSync('src/places/photos.ts', 'utf8').matchAll(/"file":"((?:[^"\\]|\\.)*)"/g)) usados.add(JSON.parse(`"${m[1]}"`));

const lugares = elegirLugares({ sinFoto, gastroIds, descartes, pendientes: previo.map((e) => e.id), hoy });
console.log(`sin foto propia: ${sinFoto.length} · esta corrida: ${lugares.length}${DRY ? ' (dry-run)' : ''}`);

const nuevos = [];
for (const l of lugares) {
  try {
    let cands = await candidatasDeLugar(l, coords[l.id], { usados });
    const personas = await personasSinRevisar(cands.map((c) => c.archivo)).catch(() => new Map());
    cands = cands.filter((c) => !personas.has(c.archivo));
    console.log(`${l.id}: ${cands.length} candidata(s)${cands.length ? ' · ' + cands.map((c) => `${c.licencia} ${c.ancho}px`).join(', ') : ''}`);
    if (cands.length) nuevos.push({ id: l.id, nombre: l.nombre, candidatas: cands });
  } catch (err) {
    console.log(`${l.id}: error (${err.message})`);
  }
  await new Promise((r) => setTimeout(r, 400));
}

if (DRY) {
  console.log(`dry-run: ${nuevos.length} lugar(es) con candidatas, no se escribió nada.`);
} else if (nuevos.length) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(`${DIR}/candidatas.json`, `${JSON.stringify(armarJson(previo, nuevos), null, 2)}\n`);
  await hoja(nuevos, `${DIR}/hoja-${hoy}.jpg`);
  // Las hojas de más de 7 días ya se miraron (o se perdieron): no se acumulan en el repo.
  for (const f of fs.readdirSync(DIR)) {
    const m = /^hoja-(\d{4}-\d{2}-\d{2})\.jpg$/.exec(f);
    if (m && Date.parse(hoy) - Date.parse(m[1]) > 7 * 86400000) fs.rmSync(`${DIR}/${f}`);
  }
  console.log(`content/fotos/candidatas.json (${nuevos.length} nuevos) y content/fotos/hoja-${hoy}.jpg`);
} else {
  console.log('Sin candidatas nuevas hoy.');
}
