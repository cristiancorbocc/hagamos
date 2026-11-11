// Contraste WCAG 2.x calculado para las combinaciones de tokens que usa la UI (05 §5).
import { describe, expect, it } from 'vitest';
import tokens from '../../brand/tokens.json';

function luminance(hex: string): number {
  const n = hex.replace('#', '');
  const channels = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const c = tokens.color;
const WHITE = '#FFFFFF';
// Tokens agregados en app.css (no están en tokens.json).
const FOREST_TINT = '#E4ECE6';
const BORDER_STRONG = '#8A8578';

// [descripción, texto/primer plano, fondo, mínimo]
const PAIRS: Array<[string, string, string, number]> = [
  ['texto sobre papel', c.ink, c.paper, 4.5],
  ['texto sobre superficie', c.ink, c.surface, 4.5],
  ['texto secundario sobre papel', c.inkMuted, c.paper, 4.5],
  ['texto secundario sobre superficie', c.inkMuted, c.surface, 4.5],
  ['blanco sobre botón primario', WHITE, c.forest, 4.5],
  ['blanco sobre primario presionado', WHITE, c.forestPressed, 4.5],
  ['link/forest sobre papel', c.forest, c.paper, 4.5],
  ['forest sobre superficie (botón secundario)', c.forest, c.surface, 4.5],
  ['forest sobre tinte seleccionado', c.forest, FOREST_TINT, 4.5],
  ['texto sobre tinte seleccionado', c.ink, FOREST_TINT, 4.5],
  ['blanco sobre error (botón destructivo)', WHITE, c.error, 4.5],
  ['error sobre superficie', c.error, c.surface, 4.5],
  ['success sobre superficie', c.success, c.surface, 4.5],
  ['texto sobre mostaza (badge/banner)', c.ink, c.mustard, 4.5],
  ['blanco sobre tinta (toast)', WHITE, c.ink, 4.5],
  // No-texto (WCAG 1.4.11): bordes de controles y foco ≥ 3:1.
  ['borde de opción sobre superficie', BORDER_STRONG, c.surface, 3],
  ['anillo de foco sobre papel', c.forest, c.paper, 3],
  ['indicador radio sobre superficie', c.inkMuted, c.surface, 3],
];

describe('contraste de tokens', () => {
  it.each(PAIRS)('%s ≥ requerido', (_label, fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it('coral NO se usa para texto pequeño sobre papel (documentado en 02_MARCA)', () => {
    expect(contrast(c.coral, c.paper)).toBeLessThan(4.5);
  });
});
