// Fotos sin apuro (dueño, 21/12/2026: «las fotos no tienen que moverse tan rápido»): ninguna foto de los moldes dura menos de 2 s.
import { describe, expect, it } from 'vitest';
import { FOTO_MIN, espaciar } from '../../remotion/moldes/src/ritmoFotos';

const separaciones = (c: number[]) => c.slice(1).map((x, i) => x - (c[i] ?? 0));

describe('ritmo de las fotos', () => {
  it('el mínimo es de 2 s a 30 cuadros por segundo', () => expect(FOTO_MIN).toBeGreaterThanOrEqual(60));
  it('un corte por golpe (o medio golpe) se espacia a 2 s o más, sobre la grilla', () => {
    for (const paso of [7.35, 14.7, 18]) {
      const cortes: number[] = [];
      for (let x = 0; x < 900; x += paso) cortes.push(Math.round(x));
      const out = espaciar(cortes);
      expect(out[0]).toBe(0);
      expect(Math.min(...separaciones(out))).toBeGreaterThanOrEqual(FOTO_MIN);
      out.forEach((x) => expect(cortes).toContain(x));
    }
  });
  it('respeta los cortes fijos (el veredicto del Mito) y saca los que quedan pegados', () => {
    const out = espaciar([0, 15, 29, 44, 59, 74, 88, 100, 130, 160, 190], { fijos: [100] });
    expect(out).toContain(100);
    expect(Math.min(...separaciones(out))).toBeGreaterThanOrEqual(FOTO_MIN);
  });
});
