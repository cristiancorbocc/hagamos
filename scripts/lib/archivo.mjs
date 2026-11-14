// Texto en Archivo ExtraBold convertido a trazos, para imágenes que se generan sin navegador
// (logo, vista previa para redes, lámina de marca). Archivo: Héctor Gatti / Omnibus-Type, SIL OFL 1.1.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const buffer = readFileSync(join(root, 'node_modules', '@fontsource', 'archivo', 'files', 'archivo-latin-800-normal.woff'));
export const font = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));

const n = (v) => String(Math.round(v * 10) / 10);
/** Comandos → atributo d (propio: el de la librería devuelve NaN en algunos números redondos). */
const toD = (commands) =>
  commands
    .map((k) => {
      if (k.type === 'M' || k.type === 'L') return `${k.type}${n(k.x)} ${n(k.y)}`;
      if (k.type === 'Q') return `Q${n(k.x1)} ${n(k.y1)} ${n(k.x)} ${n(k.y)}`;
      if (k.type === 'C') return `C${n(k.x1)} ${n(k.y1)} ${n(k.x2)} ${n(k.y2)} ${n(k.x)} ${n(k.y)}`;
      return 'Z';
    })
    .join('');

/**
 * Compone un texto letra por letra (avance + kerning + interletra).
 * `x`, `y`: origen en la línea de base. `tracking`: interletra en em (p. ej. -0.03).
 * Devuelve el trazo y la coordenada x donde termina.
 */
export function textPath(text, x, y, size, tracking = 0) {
  const scale = size / font.unitsPerEm;
  let cursor = x;
  let d = '';
  let previous = null;
  for (const char of text) {
    const glyph = font.charToGlyph(char);
    if (previous) cursor += font.getKerningValue(previous, glyph) * scale;
    d += toD(glyph.getPath(cursor, y, size).commands);
    cursor += glyph.advanceWidth * scale + tracking * size;
    previous = glyph;
  }
  return { d, end: cursor - tracking * size };
}

/** Ancho de un texto compuesto con las mismas reglas. */
export const textWidth = (text, size, tracking = 0) => textPath(text, 0, 0, size, tracking).end;

/** Altura de la línea de base y alto total para un tamaño dado. */
export const metrics = (size) => ({
  baseline: Math.round((font.ascender / font.unitsPerEm) * size),
  height: Math.round(((font.ascender - font.descender) / font.unitsPerEm) * size),
});
