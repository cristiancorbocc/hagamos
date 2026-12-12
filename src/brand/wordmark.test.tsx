// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Wordmark } from '../components/Wordmark';
import { WORDMARK_CHE, WORDMARK_HEIGHT, WORDMARK_REST, WORDMARK_WIDTH } from './wordmark';

/** Extremos en x de un trazo (alcanza con mirar los puntos de cada comando). */
function xRange(d: string): [number, number] {
  const xs = [...d.matchAll(/[MLQC]([^MLQCZ]+)/g)].flatMap((m) =>
    m[1]!
      .trim()
      .split(/\s+/)
      .filter((_, i) => i % 2 === 0)
      .map(Number),
  );
  return [Math.min(...xs), Math.max(...xs)];
}

describe('logo como dibujo fijo', () => {
  it('los trazos son válidos: sin NaN ni valores vacíos (regresión: el logo llegó a leerse “che, l”)', () => {
    for (const d of [WORDMARK_CHE, WORDMARK_REST]) {
      expect(d).toMatch(/^M[\d.-]+ [\d.-]+/);
      expect(d).not.toMatch(/NaN|undefined|Infinity/);
      expect(d).toMatch(/^[MLQCZ\d\s.-]+$/);
    }
  });

  it('“hagamos” ocupa todo su ancho, a la derecha de “che,” y dentro del dibujo', () => {
    const [cheFrom, cheTo] = xRange(WORDMARK_CHE);
    const [restFrom, restTo] = xRange(WORDMARK_REST);
    expect(cheFrom).toBeGreaterThanOrEqual(0);
    expect(restFrom).toBeGreaterThan(cheTo);
    // Siete letras: bastante más ancho que las tres de “che,”.
    expect(restTo - restFrom).toBeGreaterThan((cheTo - cheFrom) * 1.6);
    expect(restTo).toBeLessThanOrEqual(WORDMARK_WIDTH);
    expect(WORDMARK_HEIGHT).toBeGreaterThan(80);
  });

  it('el sitio dibuja el logo con esos trazos, no con texto', () => {
    const { container } = render(<Wordmark />);
    const paths = container.querySelectorAll('.wordmark-word path');
    expect(paths).toHaveLength(2);
    expect(paths[1]!.getAttribute('d')).toBe(WORDMARK_REST);
    expect(container.textContent).toBe('');
  });

  it('la tipografía de títulos está declarada, se sirve desde el sitio y lleva su licencia', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
    expect(css).toMatch(/@font-face\s*{[^}]*font-family: 'Archivo';[^}]*font-display: swap;/);
    expect(css).toMatch(/--font-display: 'Archivo',/);
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
    expect(readFileSync(join(process.cwd(), 'src/assets/fonts/OFL.txt'), 'utf8')).toMatch(/SIL Open Font License, Version 1\.1/);
  });
});
