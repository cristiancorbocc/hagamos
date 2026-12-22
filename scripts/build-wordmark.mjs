// Dibuja la palabra “che, hagamos” en Archivo ExtraBold y la guarda como vector fijo
// (src/brand/wordmark.ts). Así el logo es idéntico en cualquier dispositivo y no depende de que la fuente cargue.
// Uso: node scripts/build-wordmark.mjs (solo si cambia el nombre o la tipografía del logo).
// Archivo: Héctor Gatti / Omnibus-Type (Buenos Aires), SIL Open Font License 1.1.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const buffer = readFileSync(join(root, 'node_modules', '@fontsource', 'archivo', 'files', 'archivo-latin-800-normal.woff'));
const font = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));

const SIZE = 100; // unidades del dibujo: la altura de la letra define el viewBox
const TRACKING = -0.02 * SIZE; // interletra apretada, como en los títulos
const scale = SIZE / font.unitsPerEm;
const baseline = Math.round(font.ascender * scale);
const height = Math.round((font.ascender - font.descender) * scale);

const n = (v) => String(Math.round(v * 10) / 10);
/** Comandos → atributo d (propio: el de la librería devuelve NaN en algunos números redondos). */
const toD = (commands) =>
  commands
    // Un "L" al mismo punto donde ya está el trazo no dibuja nada: se saca (peso del JS inicial, 22/12/2026).
    .filter((k, i, all) => !(k.type === 'L' && i > 0 && all[i - 1].x !== undefined && n(all[i - 1].x) === n(k.x) && n(all[i - 1].y) === n(k.y)))
    .map((k) => {
      if (k.type === 'M' || k.type === 'L') return `${k.type}${n(k.x)} ${n(k.y)}`;
      if (k.type === 'Q') return `Q${n(k.x1)} ${n(k.y1)} ${n(k.x)} ${n(k.y)}`;
      if (k.type === 'C') return `C${n(k.x1)} ${n(k.y1)} ${n(k.x2)} ${n(k.y2)} ${n(k.x)} ${n(k.y)}`;
      return 'Z';
    })
    .join('');

/** Compone un texto letra por letra (avance + kerning + interletra) y devuelve el trazo y dónde termina. */
function draw(text, startX) {
  let x = startX;
  let d = '';
  let previous = null;
  for (const char of text) {
    const glyph = font.charToGlyph(char);
    if (previous) x += font.getKerningValue(previous, glyph) * scale;
    d += toD(glyph.getPath(x, baseline, SIZE).commands);
    x += glyph.advanceWidth * scale + TRACKING;
    previous = glyph;
  }
  return { d, end: x - TRACKING };
}

const che = draw('che,', 0);
const space = font.charToGlyph(' ').advanceWidth * scale;
const rest = draw('hagamos', che.end + space);
const width = Math.ceil(rest.end);

writeFileSync(
  join(root, 'src', 'brand', 'wordmark.ts'),
  `// GENERADO por scripts/build-wordmark.mjs: no editar a mano.
// “che, hagamos” en Archivo ExtraBold (Héctor Gatti / Omnibus-Type, SIL OFL 1.1), convertido a trazos.

/** Ancho y alto del dibujo de la palabra, en sus propias unidades. */
export const WORDMARK_WIDTH = ${width};
export const WORDMARK_HEIGHT = ${height};
/** Línea de base: distancia desde arriba. */
export const WORDMARK_BASELINE = ${baseline};

/** “che,” (va en color de acento). */
export const WORDMARK_CHE = '${che.d}';
/** “hagamos”. */
export const WORDMARK_REST = '${rest.d}';
`,
);
console.log(`wordmark.ts: ${width}×${height}, ${che.d.length + rest.d.length} caracteres de trazo`);
