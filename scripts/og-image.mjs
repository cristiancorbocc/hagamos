// Genera public/og.png (1200×630): la vista previa que muestran WhatsApp, iMessage y redes al compartir un link.
// Uso: `npm run og:image` (se corre a mano cuando cambia la marca; el PNG queda versionado).

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT = "'SF Pro Display', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FF4A1C"/>
  <circle cx="1080" cy="560" r="260" fill="#FF6A42"/>
  <circle cx="1150" cy="80" r="120" fill="#FFC21A"/>
  <g transform="translate(80 84) scale(2.6)">
    <path fill="#121212" d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z"/>
    <circle fill="#FF4A1C" cx="10.5" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="16" cy="14.8" r="2.1"/><circle fill="#FF4A1C" cx="21.5" cy="14.8" r="2.1"/>
  </g>
  <text x="180" y="152" font-family="${FONT}" font-size="54" font-weight="800" fill="#121212" letter-spacing="-1">che, hagamos</text>
  <text x="80" y="330" font-family="${FONT}" font-size="104" font-weight="900" fill="#121212" letter-spacing="-4">Che, ¿qué</text>
  <text x="80" y="440" font-family="${FONT}" font-size="104" font-weight="900" fill="#121212" letter-spacing="-4">hacemos hoy?</text>
  <text x="84" y="536" font-family="${FONT}" font-size="38" font-weight="600" fill="#121212">Planes y agenda en Buenos Aires · sin registrarte</text>
</svg>`;

const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: 1200 },
  font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
}).render().asPng();

writeFileSync(join(root, 'public', 'og.png'), png);
console.log(`og.png: ${(png.length / 1024).toFixed(0)} KB`);
