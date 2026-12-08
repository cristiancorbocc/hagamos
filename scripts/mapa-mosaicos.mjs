// Mini mapa de las fichas (07/12/2026): corta public/mapa/base.webp en mosaicos de 300×300 para que cada ficha baje
// solo los 1 a 4 pedazos que muestra (no la imagen entera de ~370 kB). Datos © colaboradores de OpenStreetMap.
// Uso: node scripts/mapa-mosaicos.mjs  → public/mapa/m/<columna>-<fila>.webp
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const T = 300;
const src = 'public/mapa/base.webp';
const { width, height } = await sharp(src).metadata();
mkdirSync('public/mapa/m', { recursive: true });
for (let c = 0; c * T < width; c++)
  for (let r = 0; r * T < height; r++) {
    const w = Math.min(T, width - c * T);
    const h = Math.min(T, height - r * T);
    await sharp(src).extract({ left: c * T, top: r * T, width: w, height: h }).webp({ quality: 70 }).toFile(`public/mapa/m/${c}-${r}.webp`);
  }
console.log(`mosaicos: ${Math.ceil(width / T)}×${Math.ceil(height / T)}`);
