// Coordenadas de los lugares para el mapa (/mapa). Se buscan una sola vez en OpenStreetMap (Nominatim, un pedido por
// segundo como pide su política de uso) y quedan en src/places/coords.ts. Los que ya tienen coordenadas no se vuelven
// a buscar. Uso: node scripts/places-coords.mjs   (después revisar el resultado: el test controla que caigan donde deben)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)', 'accept-language': 'es' };
const src = readFileSync('src/places/places.ts', 'utf8');
const places = [...src.matchAll(/\{ id: '([^']+)', name: '((?:[^'\\]|\\.)+)', barrio: '([^']+)', zone: '([^']+)'[^\n]*?(?:mapQuery: '([^']+)')?[^\n]*\}/g)].map((m) => ({
  id: m[1],
  name: m[2].replace(/\\'/g, "'"),
  barrio: m[3],
  zone: m[4],
  mapQuery: m[5],
}));
const OUT = 'src/places/coords.ts';
const known = existsSync(OUT) ? Object.fromEntries([...readFileSync(OUT, 'utf8').matchAll(/'([^']+)': \[(-?[\d.]+), (-?[\d.]+)\]/g)].map((m) => [m[1], [Number(m[2]), Number(m[3])]])) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function find(q) {
  const u = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q, format: 'jsonv2', limit: '1', countrycodes: 'ar,uy' })}`;
  const r = await fetch(u, { headers: UA });
  const [hit] = await r.json();
  return hit ? [Number(Number(hit.lat).toFixed(5)), Number(Number(hit.lon).toFixed(5))] : null;
}

const out = { ...known };
for (const p of places) {
  if (out[p.id]) continue;
  const city = p.zone === 'Escapadas' ? p.barrio : `${p.barrio}, Buenos Aires`;
  const queries = [p.mapQuery && `${p.mapQuery}, ${city}`, `${p.name}, ${city}`, `${p.name.split(/ y | \(/)[0]}, ${city}`].filter(Boolean);
  for (const q of queries) {
    const c = await find(q);
    await sleep(1100);
    if (c) {
      out[p.id] = c;
      console.log(`${p.id}: ${c.join(', ')}  (${q})`);
      break;
    }
  }
  if (!out[p.id]) console.log(`${p.id}: SIN RESULTADO`);
}

const lines = places.filter((p) => out[p.id]).map((p) => `  '${p.id}': [${out[p.id][0]}, ${out[p.id][1]}],`);
writeFileSync(
  OUT,
  `// Generado por scripts/places-coords.mjs (OpenStreetMap / Nominatim, © colaboradores de OpenStreetMap, ODbL).
// [latitud, longitud] de cada lugar, para el mapa. Corregir a mano si alguno cae mal (el script no pisa los que ya están).
export const PLACE_COORDS: Readonly<Record<string, readonly [number, number]>> = {
${lines.join('\n')}
};
`,
);
console.log(`${lines.length} de ${places.length} lugares con coordenadas`);
