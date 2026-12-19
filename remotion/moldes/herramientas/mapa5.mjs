// Mapa de barrio (calles reales de OpenStreetMap) + recorrido a pie real (routing.openstreetmap.de, perfil a pie).
import { writeFileSync } from 'node:fs';
const [salida, ...pts] = process.argv.slice(2); // pts: "lat,lon"
const P = pts.map((s) => s.split(',').map(Number));
const lats = P.map((p) => p[0]), lons = P.map((p) => p[1]);
const bbox = [Math.min(...lats) - 0.004, Math.min(...lons) - 0.0045, Math.max(...lats) + 0.004, Math.max(...lons) + 0.0045];
const b = bbox.join(',');
const UA = { 'User-Agent': 'chehagamos-mapas/1.0' };
const q = `[out:json][timeout:60];(way["highway"~"^(primary|secondary|tertiary|residential|living_street|unclassified)$"](${b});way["leisure"~"^(park|pitch|stadium)$"](${b});way["railway"="rail"](${b}););out geom(${b});`;
let j;
for (const u of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter']) {
  try { const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' } }); if (r.ok) { j = await r.json(); break; } console.log(u, r.status); } catch (e) { console.log(u, e.message); }
}
const vias = [], verdes = [], tren = [];
for (const e of j.elements) {
  const p = (e.geometry || []).filter(Boolean).map((g) => [+g.lat.toFixed(5), +g.lon.toFixed(5)]);
  if (p.length < 2) continue;
  if (e.tags.highway) vias.push({ k: e.tags.highway, n: e.tags.name ?? '', p });
  else if (e.tags.railway) tren.push(p); else verdes.push(p);
}
const tramos = [];
for (let i = 0; i < P.length - 1; i++) {
  const [a, c] = [P[i], P[i + 1]];
  const r = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${a[1]},${a[0]};${c[1]},${c[0]}?overview=full&geometries=geojson`, { headers: UA });
  const x = await r.json(); const ro = x.routes[0];
  tramos.push({ m: Math.round(ro.distance), s: Math.round(ro.duration), p: ro.geometry.coordinates.map(([lo, la]) => [+la.toFixed(5), +lo.toFixed(5)]) });
}
writeFileSync(salida, JSON.stringify({ bbox, vias, verdes, tren, paradas: P, tramos }));
console.log('ok', vias.length, verdes.length, tramos.map((t) => t.m + ' m ' + Math.round(t.s / 60) + ' min').join(' | '));
