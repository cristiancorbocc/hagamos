// Genera brand/assets/facebook-portada.png (1640×856): la portada de la página de Facebook.
// En compu Facebook muestra una franja ancha (≈1640×624, centrada) y en el celular recorta los costados (≈1522×856):
// todo lo que hay que leer va en el centro, donde las dos se cruzan.
// Uso: node scripts/facebook-cover.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { textPath, textWidth } from './lib/archivo.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1640;
const H = 856;
const SAFE = { x: (W - 1300) / 2, y: (H - 560) / 2, w: 1300, h: 560 };
const cx = W / 2;

const WM = 120;
const BUBBLE = 4.8;
const gap = 28;
const wmW = textWidth('che, hagamos', WM, -0.02);
const rowX = cx - (32 * BUBBLE + gap + wmW) / 2;
const rowTop = SAFE.y + 120;
const wm = textPath('che, hagamos', rowX + 32 * BUBBLE + gap, rowTop + 120, WM, -0.02);
const centered = (t, y, size, tracking = -0.01) => textPath(t, cx - textWidth(t, size, tracking) / 2, y, size, tracking).d;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#FF4A1C"/>
  <circle cx="1560" cy="800" r="330" fill="#FF6A42"/>
  <circle cx="1530" cy="90" r="150" fill="#FFC21A"/>
  <circle cx="70" cy="780" r="200" fill="#FF6A42"/>
  <circle cx="140" cy="120" r="70" fill="#121212"/>
  <g transform="translate(${rowX} ${rowTop - 5}) scale(${BUBBLE})">
    <path fill="#121212" d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z"/>
    <circle fill="#FF4A1C" cx="10.5" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="16" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="21.5" cy="14.8" r="2.1"/>
  </g>
  <path fill="#121212" d="${wm.d}"/>
  <path fill="#121212" d="${centered('Qué hacer en Buenos Aires, todos los días', SAFE.y + 340, 58)}"/>
  <path fill="#FFF7F2" d="${centered('chehagamos.com', SAFE.y + 420, 44, 0)}"/>
</svg>`;

writeFileSync(join(root, 'brand', 'assets', 'facebook-portada.png'), new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng());
// Vista para revisar: franja de compu (rojo) y recorte del celular (azul). No se sube.
const desk = { y: (H - 624) / 2, h: 624 };
const mob = { x: (W - 1522) / 2, w: 1522 };
const check = svg.replace('</svg>', `<rect x="3" y="${desk.y}" width="${W - 6}" height="${desk.h}" fill="none" stroke="#E00" stroke-width="5"/><rect x="${mob.x}" y="3" width="${mob.w}" height="${H - 6}" fill="none" stroke="#00E" stroke-width="5" stroke-dasharray="18 12"/></svg>`);
writeFileSync(join(root, 'tmp-banner-zonas.png'), new Resvg(check, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());
console.log('facebook-portada.png listo');
