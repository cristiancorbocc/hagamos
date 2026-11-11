// Genera los íconos de la app instalable (PWA) a partir del logo: 192, 512, maskable 512 y Apple 180.
// Uso: `npm run app:icons` (a mano cuando cambia la marca; los PNG quedan versionados en public/icons).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'icons');
mkdirSync(out, { recursive: true });

const BUBBLE =
  'M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z';

/** Fondo naranja de marca con el globo negro centrado. `inset` deja margen para la zona segura del maskable. */
function iconSvg(size, inset) {
  const box = size * (1 - 2 * inset);
  const scale = box / 32;
  const offset = size * inset;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#FF4A1C"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">
    <path fill="#121212" d="${BUBBLE}"/>
    <circle fill="#FF4A1C" cx="10.5" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="16" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="21.5" cy="14.8" r="2.1"/>
  </g>
</svg>`;
}

const ICONS = [
  ['icon-192.png', 192, 0.16],
  ['icon-512.png', 512, 0.16],
  ['icon-maskable-512.png', 512, 0.24], // zona segura de Android: el logo dentro del 80 % central
  ['apple-touch-icon.png', 180, 0.16],
];

for (const [name, size, inset] of ICONS) {
  const png = new Resvg(iconSvg(size, inset), { fitTo: { mode: 'width', value: size } }).render().asPng();
  writeFileSync(join(out, name), png);
  console.log(`${name}: ${(png.length / 1024).toFixed(1)} KB`);
}
