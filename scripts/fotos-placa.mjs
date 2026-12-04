// Nivel 2 de la skill zero-attribution-image-pipeline: placa editorial de la marca (no es una foto ni es IA) para
// un lugar o actividad sin foto libre. Dibujada con código: fondo de la marca, tipo de lugar, nombre y barrio.
// Es nuestra, así que no lleva crédito. WebP 640×400 (el tamaño fijo de las tarjetas: sin saltos de diseño).
//
//   node scripts/fotos-placa.mjs <id> "<nombre>" "<barrio>" "<tipo>" [--salida <carpeta>]   (por defecto tmp-fotos/)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Colores de la marca (los mismos que valida src/social/cola.test.ts). */
export const BRAND = { naranja: '#FF4A1C', negro: '#121212', crema: '#FFF7F2', amarillo: '#FFC21A', carbon: '#1D1B1A' };

/** Fondo según la familia del lugar: así una grilla de placas no se ve toda igual. */
export function paletteFor(kind = '') {
  const k = kind.toLowerCase();
  if (/bar|cocteler|cervecer|boliche|terraza|música|milonga|peña|stand-up|jazz/.test(k)) return { bg: BRAND.carbon, fg: BRAND.crema, accent: BRAND.naranja };
  if (/parque|paseo|feria|mirador|deporte|aventura/.test(k)) return { bg: BRAND.amarillo, fg: BRAND.negro, accent: BRAND.naranja };
  if (/museo|cultura|clases|teatro/.test(k)) return { bg: BRAND.crema, fg: BRAND.negro, accent: BRAND.naranja };
  return { bg: BRAND.naranja, fg: BRAND.crema, accent: BRAND.amarillo };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Corta un nombre largo en hasta 2 líneas de ~18 caracteres. */
export function wrap(text, max = 17) {
  const words = String(text).split(/\s+/);
  const lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length <= max || !cur) lines[lines.length - 1] = (cur + ' ' + w).trim();
    else lines.push(w);
  }
  if (lines.length > 2) return [lines[0], `${lines.slice(1).join(' ').slice(0, max - 1)}…`];
  return lines;
}

/** SVG de la placa. Todo el texto va escapado (el nombre viene de los datos, nunca se confía en él). */
export function placaSvg({ name, barrio, kind }) {
  const p = paletteFor(kind);
  const lines = wrap(name);
  const y0 = lines.length === 1 ? 236 : 206;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
  <rect width="640" height="400" fill="${p.bg}"/>
  <circle cx="615" cy="25" r="115" fill="${p.accent}" opacity="0.9"/>
  <circle cx="625" cy="385" r="60" fill="${p.accent}" opacity="0.35"/>
  <text x="40" y="74" font-family="Archivo" font-weight="800" font-size="22" letter-spacing="2" fill="${p.fg}">${esc(String(kind).toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="40" y="${y0 + i * 62}" font-family="Archivo" font-weight="800" font-size="52" fill="${p.fg}">${esc(l)}</text>`).join('\n  ')}
  <text x="40" y="350" font-family="Archivo" font-weight="800" font-size="26" fill="${p.fg}">${esc(barrio)} · Buenos Aires</text>
</svg>`;
}

export async function placaWebp(data) {
  const { Resvg } = await import('@resvg/resvg-js');
  const { archivoTtf } = await import('./social/fonts.mjs');
  const png = new Resvg(placaSvg(data), { font: { fontFiles: [archivoTtf(800)], loadSystemFonts: false, defaultFontFamily: 'Archivo' } }).render().asPng();
  const { default: sharp } = await import('sharp');
  return sharp(png).webp({ quality: 82 }).toBuffer();
}

if (process.argv[1]?.endsWith('fotos-placa.mjs')) {
  const args = process.argv.slice(2);
  const [id, name, barrio, kind] = args;
  const outDir = args.includes('--salida') ? args[args.indexOf('--salida') + 1] : 'tmp-fotos';
  if (!id || !name || !barrio || !kind || !/^[a-z0-9-]+$/.test(id)) {
    console.error('Uso: node scripts/fotos-placa.mjs <id> "<nombre>" "<barrio>" "<tipo>" [--salida <carpeta>]');
    process.exit(1);
  }
  mkdirSync(outDir, { recursive: true });
  const buf = await placaWebp({ name, barrio, kind });
  writeFileSync(join(outDir, `${id}.webp`), buf);
  console.log(`${outDir}/${id}.webp (${Math.round(buf.length / 1024)} KB)`);
}
