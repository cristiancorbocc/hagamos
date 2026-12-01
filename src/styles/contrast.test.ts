// Contraste WCAG 2.x calculado sobre los colores REALES de app.css, en modo claro y oscuro (05 §5).
import { describe, expect, it } from 'vitest';
import tokens from '../../brand/tokens.json';
import { readFileSync } from 'node:fs';

// Ruta relativa a la raíz del proyecto (Vitest corre desde ahí).
const css = readFileSync('src/styles/app.css', 'utf8');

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

/** Lee `--nombre: #hex;` de un bloque de CSS. */
function readVars(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const m of block.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) vars[m[1]!] = m[2]!;
  return vars;
}

const darkStart = css.indexOf('@media (prefers-color-scheme: dark)');
const lightBlock = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
const darkBlock = css.slice(darkStart, css.indexOf('}', css.indexOf(':root {', darkStart)));
const LIGHT = readVars(lightBlock);
const DARK = { ...LIGHT, ...readVars(darkBlock) };
const WHITE = '#ffffff';

type Pair = [string, (t: Record<string, string>) => string, (t: Record<string, string>) => string, number];

// [descripción, primer plano, fondo, mínimo]
const PAIRS: Pair[] = [
  ["texto sobre papel", (t) => t.ink!, (t) => t.paper!, 4.5],
  ["texto sobre superficie", (t) => t.ink!, (t) => t.surface!, 4.5],
  ["texto secundario sobre papel", (t) => t["ink-muted"]!, (t) => t.paper!, 4.5],
  ["texto secundario sobre superficie", (t) => t["ink-muted"]!, (t) => t.surface!, 4.5],
  ["texto sobre botón de marca", (t) => t["on-brand"]!, (t) => t.brand!, 4.5],
  ["texto sobre marca presionada", (t) => t["on-brand"]!, (t) => t["brand-pressed"]!, 4.5],
  ["acento (links) sobre papel", (t) => t.accent!, (t) => t.paper!, 4.5],
  ["acento sobre superficie (botón secundario)", (t) => t.accent!, (t) => t.surface!, 4.5],
  ["acento sobre tinte de marca", (t) => t.accent!, (t) => t["brand-tint"]!, 4.5],
  ["acento fuerte sobre tinte (números de pasos)", (t) => t["accent-strong"]!, (t) => t["brand-tint"]!, 4.5],
  ["texto sobre tinte de marca", (t) => t.ink!, (t) => t["brand-tint"]!, 4.5],
  ["blanco sobre botón destructivo", () => WHITE, (t) => t.error!, 4.5],
  ["error sobre superficie", (t) => t["error-text"]!, (t) => t.surface!, 4.5],
  ["error sobre tinte de peligro", (t) => t["error-text"]!, (t) => t["danger-tint"]!, 4.5],
  ["éxito sobre superficie", (t) => t.success!, (t) => t.surface!, 4.5],
  ["texto sobre amarillo (badges/banner)", (t) => t["on-sun"]!, (t) => t.sun!, 4.5],
  ["blanco sobre aviso (toast)", () => WHITE, (t) => t["toast-bg"]!, 4.5],
  // No-texto (WCAG 1.4.11): bordes de controles, foco y botón de marca sobre el fondo >= 3:1.
  ["borde de opción sobre superficie", (t) => t["border-strong"]!, (t) => t.surface!, 3],
  ["anillo de foco sobre papel", (t) => t.accent!, (t) => t.paper!, 3],
  ["indicador sobre superficie", (t) => t["ink-muted"]!, (t) => t.surface!, 3],
];

describe('tokens leídos de app.css', () => {
  it('modo claro coincide con brand/tokens.json', () => {
    expect(LIGHT.paper?.toLowerCase()).toBe(tokens.color.paper.toLowerCase());
    expect(LIGHT.ink?.toLowerCase()).toBe(tokens.color.ink.toLowerCase());
    expect(LIGHT.brand?.toLowerCase()).toBe(tokens.color.brand.toLowerCase());
    expect(LIGHT.accent?.toLowerCase()).toBe(tokens.color.accentText.toLowerCase());
    expect(DARK.accent?.toLowerCase()).toBe(tokens.color.dark.accentText.toLowerCase());
  });

  it('modo oscuro redefine los colores base', () => {
    expect(DARK.paper).not.toBe(LIGHT.paper);
    expect(DARK.ink).not.toBe(LIGHT.ink);
  });
});

describe.each([
  ['claro', LIGHT],
  ['oscuro', DARK],
])('contraste en modo %s', (_mode, theme) => {
  it.each(PAIRS)('%s', (_label, fg, bg, min) => {
    expect(contrast(fg(theme), bg(theme))).toBeGreaterThanOrEqual(min);
  });
});

it("el naranja de marca NO se usa como texto sobre fondos claros (por eso existe --accent)", () => {
  expect(contrast(tokens.color.brand, tokens.color.paper)).toBeLessThan(4.5);
  expect(contrast(tokens.color.accentText, tokens.color.paper)).toBeGreaterThanOrEqual(4.5);
});

it("el blanco no alcanza AA sobre el naranja de marca (por eso el texto encima es negro)", () => {
  expect(contrast(WHITE, tokens.color.brand)).toBeLessThan(4.5);
  expect(contrast(tokens.color.onBrand, tokens.color.brand)).toBeGreaterThanOrEqual(4.5);
});

describe('foco no tapado por barras fijas (WCAG 2.4.11)', () => {
  it('el celular reserva espacio de scroll para la barra de pestañas y para el aviso de medición', () => {
    expect(css).toMatch(/html \{\s*scroll-padding-bottom: calc\(var\(--tabbar-h\)/);
    expect(css).toMatch(/html:has\(\.consent-bar\) \{\s*scroll-padding-bottom: 14rem/);
    expect(css).toMatch(/html:has\(\.toast--visible\) \{\s*scroll-padding-bottom/);
  });
});
