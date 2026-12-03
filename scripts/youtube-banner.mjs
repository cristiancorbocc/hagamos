// Genera brand/assets/youtube-banner.png (2560×1440): el banner del canal de YouTube.
// YouTube recorta según la pantalla: en el celular solo se ve el centro (1546×423), así que todo lo que hay que leer
// va ahí. Lo de afuera (círculos de la marca) solo se ve en compu y TV.
// Uso: node scripts/youtube-banner.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { textPath, textWidth } from './lib/archivo.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 2560;
const H = 1440;
const SAFE = { x: (W - 1546) / 2, y: (H - 423) / 2, w: 1546, h: 423 };
const cx = W / 2;

// Fila 1: burbuja + "che, hagamos", centrados juntos.
const WM = 150;
const BUBBLE = 6; // escala de la burbuja (dibujada en 32×32)
const gap = 36;
const wmW = textWidth('che, hagamos', WM, -0.02);
const rowW = 32 * BUBBLE + gap + wmW;
const rowX = cx - rowW / 2;
const rowTop = SAFE.y + 18;
const wm = textPath('che, hagamos', rowX + 32 * BUBBLE + gap, rowTop + 150, WM, -0.02);

const centered = (t, y, size, tracking = -0.01) => textPath(t, cx - textWidth(t, size, tracking) / 2, y, size, tracking).d;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#FF4A1C"/>
  <circle cx="2380" cy="1300" r="560" fill="#FF6A42"/>
  <circle cx="2330" cy="170" r="250" fill="#FFC21A"/>
  <circle cx="140" cy="1260" r="330" fill="#FF6A42"/>
  <circle cx="250" cy="200" r="120" fill="#121212"/>
  <g transform="translate(${rowX} ${rowTop - 6}) scale(${BUBBLE})">
    <path fill="#121212" d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z"/>
    <circle fill="#FF4A1C" cx="10.5" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="16" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="21.5" cy="14.8" r="2.1"/>
  </g>
  <path fill="#121212" d="${wm.d}"/>
  <path fill="#121212" d="${centered('Qué hacer en Buenos Aires, todos los días', SAFE.y + 300, 70)}"/>
  <path fill="#FFF7F2" d="${centered('chehagamos.com', SAFE.y + 392, 52, 0)}"/>
</svg>`;

const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
const out = join(root, 'brand', 'assets', 'youtube-banner.png');
writeFileSync(out, png);
// Vista con la zona del celular marcada, para revisar (no se sube).
const check = svg.replace('</svg>', `<rect x="${SAFE.x}" y="${SAFE.y}" width="${SAFE.w}" height="${SAFE.h}" fill="none" stroke="#00E" stroke-width="6" stroke-dasharray="20 14"/></svg>`);
writeFileSync(join(root, 'tmp-banner-zonas.png'), new Resvg(check, { fitTo: { mode: 'width', value: 1280 } }).render().asPng());
console.log(`youtube-banner.png: ${(png.length / 1024).toFixed(0)} KB (máximo de YouTube: 6 MB)`);
