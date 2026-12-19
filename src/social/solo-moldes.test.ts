// Solo moldes desde el 16/12/2026 (dueño, 14/12/2026: «no quiero más formatos viejos»).
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { esFormatoViejo, FORMATO_VIEJO, SOLO_MOLDES_DESDE } from '../../scripts/social/validate.mjs';

const viejo = { date: '2026-12-16', publishAt: '08:00', pillar: 'Plan para hoy', formatoEditorial: 'duelo' };
const molde = { date: '2026-12-16', publishAt: '08:00', molde: 'a-o-b', piezaDelDueno: { aprobada: '2026-12-13', que: 'molde A o B' } };

describe('solo moldes desde el 16/12/2026', () => {
  it('una pieza sin molde ni aprobación del dueño es formato viejo y no pasa', () => {
    expect(SOLO_MOLDES_DESDE).toBe('2026-12-16');
    expect(esFormatoViejo(viejo)).toBe(true);
    expect(FORMATO_VIEJO).toMatch(/formato viejo/);
  });
  it('el molde y la pieza del dueño sí salen; lo anterior al 16/12 no se toca', () => {
    expect(esFormatoViejo(molde)).toBe(false);
    expect(esFormatoViejo({ ...viejo, date: '2026-12-15' })).toBe(false);
  });
});
