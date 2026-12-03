// Imagen de la tarjeta "Todo en el mapa" (portada y Planes): el mapa base con un punto por lugar, recortado a 16:9.
// Uso: node scripts/mapa-tarjeta.mjs  → public/mapa/tarjeta.webp (correr de nuevo si cambian los lugares).
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const B = JSON.parse(readFileSync('src/places/mapBounds.ts', 'utf8').match(/MAP_BOUNDS = (\{.*?\})/)[1]);
const coords = [...readFileSync('src/places/coords.ts', 'utf8').matchAll(/\[(-34\.\d+),\s*(-58\.\d+)\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
const mx = (lng) => (lng + 180) / 360;
const my = (lat) => {
  const r = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
};
const pt = ([lat, lng]) => ({ x: ((mx(lng) - mx(B.west)) / (mx(B.east) - mx(B.west))) * B.width, y: ((my(lat) - my(B.north)) / (my(B.south) - my(B.north))) * B.height });
const pins = coords.map(pt).filter((p) => p.x > 0 && p.x < B.width && p.y > 0 && p.y < B.height);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${B.width}" height="${B.height}">${pins.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="9" fill="#ff4f1f" stroke="#fff" stroke-width="3"/>`).join('')}</svg>`;
// Encuadre 16:9 sobre el centro y el norte (donde están casi todos los lugares).
const xs = pins.map((p) => p.x).sort((a, b) => a - b);
const ys = pins.map((p) => p.y).sort((a, b) => a - b);
const cx = xs[Math.floor(xs.length / 2)];
const cy = ys[Math.floor(ys.length / 2)];
const w = 760;
const h = Math.round((w * 9) / 16);
const left = Math.round(Math.min(Math.max(0, cx - w / 2), B.width - w));
const top = Math.round(Math.min(Math.max(0, cy - h / 2), B.height - h));
const full = await sharp('public/mapa/base.webp').composite([{ input: Buffer.from(svg) }]).png().toBuffer();
await sharp(full).extract({ left, top, width: w, height: h }).resize(640, 360).webp({ quality: 78 }).toFile('public/mapa/tarjeta.webp');
console.log(`public/mapa/tarjeta.webp (${pins.length} lugares)`);
