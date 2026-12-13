import { writeFileSync } from 'node:fs';
const bbox = [-34.652, -58.426, -34.586, -58.346];
const b = bbox.join(',');
const q = `[out:json][timeout:60];(way["highway"~"^(motorway|trunk|primary|secondary)$"](${b});way["leisure"="park"]["name"](${b});way["natural"="coastline"](${b}););out geom(${b});`;
for (const u of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
  try {
    const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'User-Agent': 'chehagamos-mapas/1.0', 'Content-Type': 'application/x-www-form-urlencoded' } });
    if (!r.ok) { console.log(u, r.status); continue; }
    const j = await r.json();
    const vias = [], verdes = [], costa = [];
    for (const e of j.elements) {
      const p = (e.geometry || []).filter(Boolean).map((g) => [+g.lat.toFixed(5), +g.lon.toFixed(5)]);
      if (p.length < 2) continue;
      if (e.tags.highway) vias.push({ k: e.tags.highway, p });
      else if (e.tags.leisure) verdes.push(p);
      else costa.push(p);
    }
    writeFileSync(process.argv[2], JSON.stringify({ bbox, vias, verdes, costa }));
    console.log('ok', vias.length, verdes.length, costa.length); break;
  } catch (e) { console.log(u, e.message); }
}
