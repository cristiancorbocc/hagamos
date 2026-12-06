import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de la skill sin tipos
import { MAX_FRAMES, OUT_ROOT, cortes, intervalo } from '../../.claude/skills/watch/watch.mjs';

describe('skill watch (revisión local de videos)', () => {
  it('saca pocos cuadros: 1 cada 2 s por defecto, nunca menos de 1 s ni más de 40', () => {
    expect(intervalo(15)).toBe(2);
    expect(intervalo(15, 1.5)).toBe(1.5);
    expect(intervalo(15, 0.1)).toBe(1);
    expect(120 / intervalo(120)).toBeLessThanOrEqual(MAX_FRAMES);
  });

  it('guarda todo fuera del repo, en la carpeta temporal', () => {
    expect(OUT_ROOT.startsWith(tmpdir())).toBe(true);
    expect(OUT_ROOT).toMatch(/watch-audit$/);
  });

  it('detecta cortes de plano y no cuenta los cuadros parecidos', () => {
    const negro = new Uint8Array(100);
    const blanco = new Uint8Array(100).fill(255);
    expect(cortes([negro, negro, negro, blanco, blanco, blanco, blanco, negro], 2)).toEqual([1.5, 3.5]);
    expect(cortes([negro, negro, negro], 10)).toEqual([]);
  });
});
