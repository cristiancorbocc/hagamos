// Coordenadas de las salas de la agenda que no traen latitud y longitud (la agenda curada y algunas salas de la Ciudad),
// para que sus actividades aparezcan en /mapa (dueño, 03/12/2026: "está con muy pocas actividades").
// Se buscan una vez en OpenStreetMap (Nominatim, un pedido por segundo) y quedan en src/events/venueCoords.ts, con la
// clave = nombre de la sala hasta el primer " · ", " / " o ",". Solo se aceptan puntos dentro del área metropolitana.
// Uso: node scripts/venues-coords.mjs   (no vuelve a buscar las que ya están; corregir a mano si alguna cae mal)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)', 'accept-language': 'es' };
const OUT = 'src/events/venueCoords.ts';
export const venueKey = (v) => v.split(/ · | \/ |, /)[0].trim();
const events = ['content/events.json', 'content/curated-events.json'].flatMap((f) => {
  const j = JSON.parse(readFileSync(f, 'utf8'));
  return Array.isArray(j) ? j : (j.events ?? []);
});
const known = existsSync(OUT) ? Object.fromEntries([...readFileSync(OUT, 'utf8').matchAll(/^ {2}("[^"]+"): \[(-?[\d.]+), (-?[\d.]+)\]/gm)].map((m) => [JSON.parse(m[1]), [Number(m[2]), Number(m[3])]])) : {};
const wanted = new Map();
for (const e of events) if ((e.lat ?? e.latitud) == null && e.venue) wanted.set(venueKey(e.venue), e.address ?? e.direccion ?? '');
const inside = ([lat, lng]) => lat < -34.3 && lat > -34.95 && lng > -58.95 && lng < -58.2;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function find(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q, format: 'jsonv2', limit: '1', countrycodes: 'ar' })}`, { headers: UA });
  const [hit] = await r.json();
  return hit ? [Number(Number(hit.lat).toFixed(5)), Number(Number(hit.lon).toFixed(5))] : null;
}
const out = { ...known };
for (const [name, address] of wanted) {
  if (out[name]) continue;
  for (const q of [address && `${address}, Buenos Aires`, `${name}, Buenos Aires`].filter(Boolean)) {
    const c = await find(q);
    await sleep(1100);
    if (c && inside(c)) {
      out[name] = c;
      console.log(`${name}: ${c.join(', ')}  (${q})`);
      break;
    }
  }
  if (!out[name]) console.log(`${name}: SIN RESULTADO`);
}
const keys = Object.keys(out).sort((a, b) => a.localeCompare(b, 'es'));
writeFileSync(
  OUT,
  `// Generado por scripts/venues-coords.mjs (OpenStreetMap / Nominatim, © colaboradores de OpenStreetMap, ODbL).
// [latitud, longitud] de cada sala de la agenda sin coordenadas propias. Clave: nombre hasta el primer " · ", " / " o ",".
export const VENUE_COORDS: Readonly<Record<string, readonly [number, number]>> = {
${keys.map((k) => `  ${JSON.stringify(k)}: [${out[k][0]}, ${out[k][1]}],`).join('\n')}
};

export const venueKey = (v: string) => v.split(/ · | \\/ |, /)[0]!.trim();
`,
);
console.log(`${keys.length} salas con coordenadas`);
