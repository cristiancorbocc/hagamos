// Mapa base de la Ciudad para /mapa: se arma UNA vez con mosaicos de OpenStreetMap (zoom 13, ~30 mosaicos, con
// identificación y pausa, dentro de la política de uso de tile.openstreetmap.org) y queda como imagen propia del sitio.
// Así, quien abre el mapa no le pide nada a terceros (privacidad y velocidad). Datos © colaboradores de OpenStreetMap.
// Uso: node scripts/mapa-base.mjs  → public/mapa/base.webp y src/places/mapBounds.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const Z = 13;
// Ciudad Autónoma de Buenos Aires con un poco de margen.
const BBOX = { north: -34.526, south: -34.708, west: -58.535, east: -58.332 };
const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com; mapa base, descarga única)' };
const n = 2 ** Z;
const lonToX = (lon) => ((lon + 180) / 360) * n * 256;
const latToY = (lat) => {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n * 256;
};
const px = { x0: lonToX(BBOX.west), x1: lonToX(BBOX.east), y0: latToY(BBOX.north), y1: latToY(BBOX.south) };
const t = { x0: Math.floor(px.x0 / 256), x1: Math.floor(px.x1 / 256), y0: Math.floor(px.y0 / 256), y1: Math.floor(px.y1 / 256) };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const tiles = [];
for (let x = t.x0; x <= t.x1; x++)
  for (let y = t.y0; y <= t.y1; y++) {
    const res = await fetch(`https://tile.openstreetmap.org/${Z}/${x}/${y}.png`, { headers: UA });
    if (!res.ok) throw new Error(`mosaico ${x},${y}: ${res.status}`);
    tiles.push({ input: Buffer.from(await res.arrayBuffer()), left: (x - t.x0) * 256, top: (y - t.y0) * 256 });
    await sleep(300);
  }
const W = (t.x1 - t.x0 + 1) * 256;
const H = (t.y1 - t.y0 + 1) * 256;
const crop = { left: Math.round(px.x0 - t.x0 * 256), top: Math.round(px.y0 - t.y0 * 256), width: Math.round(px.x1 - px.x0), height: Math.round(px.y1 - px.y0) };
mkdirSync('public/mapa', { recursive: true });
const full = await sharp({ create: { width: W, height: H, channels: 3, background: '#f2efe9' } }).composite(tiles).png().toBuffer();
await sharp(full).extract(crop).webp({ quality: 72 }).toFile('public/mapa/base.webp');
writeFileSync(
  'src/places/mapBounds.ts',
  `// Generado por scripts/mapa-base.mjs: límites de public/mapa/base.webp (proyección de Mercator, zoom ${Z}).
export const MAP_BOUNDS = ${JSON.stringify({ ...BBOX, width: crop.width, height: crop.height })} as const;
`,
);
console.log(`mapa: ${tiles.length} mosaicos → ${crop.width}×${crop.height}`);
