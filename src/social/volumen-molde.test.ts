// RED-46 (16/12/2026, dueño: «Sí, solo los nuevos»): los moldes salían a -20/-21 LUFS, unos 6 dB más bajo que el resto
// del feed (-14). pieza-molde.mjs ahora los lleva a -14 con loudnorm en dos pasadas (lineal); los comerciales (molde
// "marca", aprobados uno por uno) se copian tal cual.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { VOLUMEN_OBJETIVO, ajustaVolumen, filtroDeVolumen } from '../../scripts/social/pieza-molde.mjs';

describe('volumen final de los moldes (RED-46)', () => {
  it('sube a -14 los moldes que salen bajos', () => {
    expect(VOLUMEN_OBJETIVO).toBe(-14);
    expect(ajustaVolumen({ molde: 'se-termina' }, -20.99)).toBe(true);
    expect(ajustaVolumen({ molde: 'de-que-barrio' }, -10)).toBe(true);
  });

  it('nunca toca un comercial aprobado uno por uno', () => {
    expect(ajustaVolumen({ molde: 'marca' }, -21)).toBe(false);
  });

  it('deja tal cual lo que ya está a ±1 dB o no se pudo medir', () => {
    expect(ajustaVolumen({ molde: 'se-termina' }, -14.6)).toBe(false);
    expect(ajustaVolumen({ molde: 'se-termina' }, NaN)).toBe(false);
  });

  it('la segunda pasada usa la medición y es lineal', () => {
    const f = filtroDeVolumen({ input_i: '-20.99', input_tp: '-5.69', input_lra: '5.90', input_thresh: '-31.2', target_offset: '0.1' });
    expect(f).toContain('I=-14');
    expect(f).toContain('measured_I=-20.99');
    expect(f).toContain('linear=true');
  });
});
