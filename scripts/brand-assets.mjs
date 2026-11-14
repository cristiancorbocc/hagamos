// Genera los archivos de marca en brand/assets/ (logo, isotipo y lámina resumen) a partir de brand/tokens.json.
// Uso: node scripts/brand-assets.mjs
// El logo y los títulos van en Archivo ExtraBold convertida a trazos: el archivo se ve igual en cualquier equipo.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { textPath, textWidth } from './lib/archivo.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'brand', 'assets');
mkdirSync(out, { recursive: true });
const T = JSON.parse(readFileSync(join(root, 'brand', 'tokens.json'), 'utf8')).color;
const FONT = "'SF Pro Display', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const BUBBLE = 'M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z';

const mark = (x, y, scale, fill, dots) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path fill="${fill}" d="${BUBBLE}"/>${[10.5, 16, 21.5]
    .map((cx) => `<circle fill="${dots}" cx="${cx}" cy="14.8" r="2.1"/>`)
    .join('')}</g>`;

/** “che, hagamos” como trazos: “che,” en un color y “hagamos” en otro. */
const word = (x, y, size, cheColor, restColor) => {
  const che = textPath('che,', x, y, size, -0.02);
  const rest = textPath('hagamos', che.end + textWidth(' ', size), y, size, -0.02);
  return `<path fill="${cheColor}" d="${che.d}"/><path fill="${restColor}" d="${rest.d}"/>`;
};
const title = (text, x, y, size, color) => `<path fill="${color}" d="${textPath(text, x, y, size, -0.03).d}"/>`;

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const files = {
  // Isotipo: el globo solo, sobre transparente.
  'isotipo.svg': svg(512, 512, mark(16, 16, 15, T.brand, T.onBrand)),
  'isotipo-negro.svg': svg(512, 512, mark(16, 16, 15, T.ink, T.paper)),
  // Ícono de app: globo negro sobre naranja.
  'icono-app.svg': svg(512, 512, `<rect width="512" height="512" rx="112" fill="${T.brand}"/>${mark(96, 96, 10, T.onBrand, T.brand)}`),
  // Logo horizontal sobre claro y sobre oscuro.
  'logo-horizontal-claro.svg': svg(
    1200,
    300,
    `${mark(40, 54, 6, T.brand, T.onBrand)}${word(270, 192, 128, T.accentText, T.ink)}`,
  ),
  'logo-horizontal-oscuro.svg': svg(
    1200,
    300,
    `<rect width="1200" height="300" fill="${T.dark.paper}"/>${mark(40, 54, 6, T.brand, T.onBrand)}${word(270, 192, 128, T.dark.accentText, T.dark.ink)}`,
  ),
  'logo-sobre-naranja.svg': svg(
    1200,
    300,
    `<rect width="1200" height="300" fill="${T.brand}"/>${mark(40, 54, 6, T.onBrand, T.brand)}${word(270, 192, 128, T.onBrand, T.onBrand)}`,
  ),
};

// Lámina resumen (1600×1000): logo, paleta con roles, tipografía y voz.
const swatch = (x, y, w, h, color, name, hex, role, text) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${color}" stroke="${T.border}" stroke-width="2"/>
   <text x="${x + 24}" y="${y + h - 78}" font-family="${FONT}" font-size="30" font-weight="800" fill="${text}">${name}</text>
   <text x="${x + 24}" y="${y + h - 46}" font-family="${FONT}" font-size="24" font-weight="600" fill="${text}">${hex}</text>
   <text x="${x + 24}" y="${y + h - 18}" font-family="${FONT}" font-size="20" fill="${text}">${role}</text>`;

files['lamina-de-marca.svg'] = svg(
  1600,
  1000,
  `<rect width="1600" height="1000" fill="${T.paper}"/>
   ${mark(64, 56, 3.4, T.brand, T.onBrand)}
   ${word(190, 134, 76, T.accentText, T.ink)}
   <text x="1536" y="104" text-anchor="end" font-family="${FONT}" font-size="26" font-weight="600" fill="${T.inkMuted}">Lámina de marca · v1.2</text>
   <text x="1536" y="138" text-anchor="end" font-family="${FONT}" font-size="22" fill="${T.inkMuted}">De “che, ¿qué hacemos?” a “dale” en un minuto.</text>

   <text x="64" y="250" font-family="${FONT}" font-size="24" font-weight="700" fill="${T.inkMuted}" letter-spacing="2">COLOR</text>
   ${swatch(64, 274, 520, 300, T.brand, 'Naranja fileteado', T.brand.toUpperCase(), 'Único acento: la acción principal', T.onBrand)}
   ${swatch(608, 274, 220, 300, T.ink, 'Noche', T.ink.toUpperCase(), 'Texto', T.paper)}
   ${swatch(852, 274, 220, 300, T.paper, 'Papel', T.paper.toUpperCase(), 'Fondo', T.ink)}
   ${swatch(1096, 274, 200, 300, T.sun, 'Sol', T.sun.toUpperCase(), 'Etiquetas', T.onBrand)}
   ${swatch(1320, 274, 216, 300, T.accentText, 'Ladrillo', T.accentText.toUpperCase(), 'Links y foco', '#FFFFFF')}

   <text x="64" y="660" font-family="${FONT}" font-size="24" font-weight="700" fill="${T.inkMuted}" letter-spacing="2">TIPOGRAFÍA</text>
   ${title('Che, ¿qué hacemos hoy?', 64, 760, 104, T.ink)}
   <text x="64" y="812" font-family="${FONT}" font-size="30" fill="${T.inkMuted}">Títulos en Archivo ExtraBold (Omnibus-Type, Buenos Aires). Texto en 16 px con la fuente del sistema.</text>

   <text x="64" y="900" font-family="${FONT}" font-size="24" font-weight="700" fill="${T.inkMuted}" letter-spacing="2">VOZ</text>
   <rect x="64" y="920" width="300" height="56" rx="14" fill="${T.brand}"/>
   <text x="214" y="957" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="700" fill="${T.onBrand}">Dale, mostrame</text>
   <text x="392" y="957" font-family="${FONT}" font-size="26" fill="${T.ink}">Tres planes que pintan · ¡Un golazo! · Zafó · Ni ahí · Mostrame otros</text>`,
);

for (const [name, source] of Object.entries(files)) {
  writeFileSync(join(out, name), source);
  const width = name.startsWith('lamina') ? 1600 : name.startsWith('logo') ? 1200 : 1024;
  const png = new Resvg(source, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: true, defaultFontFamily: 'Arial' } }).render().asPng();
  writeFileSync(join(out, name.replace('.svg', '.png')), png);
  console.log(`${name} + PNG (${(png.length / 1024).toFixed(0)} kB)`);
}
