// Esquinas reales: intersección de calles por nombre (OSM). Uso: node herr-esquinas.mjs "s,w,n,e" "Calle A|Calle B" ...
const [bb, ...pares] = process.argv.slice(2);
const UA = { 'User-Agent': 'chehagamos-mapas/1.0', 'Content-Type': 'application/x-www-form-urlencoded' };
const q = `[out:json][timeout:60];way["highway"]["name"](${bb});out geom;`;
let j;
for (const u of ['https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter']) {
  try { const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: UA }); if (r.ok) { j = await r.json(); break; } } catch {}
}
const nodos = (n) => j.elements.filter((e) => e.tags.name === n).flatMap((e) => e.geometry.map((g) => `${g.lat.toFixed(6)},${g.lon.toFixed(6)}`));
for (const p of pares) { const [a, b] = p.split('|'); const A = new Set(nodos(a)); const c = nodos(b).filter((x) => A.has(x)); console.log(p, '=>', [...new Set(c)].join(' ') || 'SIN CRUCE'); }
