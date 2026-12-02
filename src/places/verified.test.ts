import { describe, expect, it } from 'vitest';
import { PLACE_DETAILS } from './details';
import { PLACES, PLACE_VERIFY_DAYS, VOLATILE_KINDS } from './places';

// Comer, beber y salir: lugares que abren y cierran seguido. Solo se publican con fuente y verificación reciente.
describe('lugares verificados (comer, beber y salir)', () => {
  const volatile = PLACES.filter((p) => VOLATILE_KINDS.includes(p.kind));
  it('cada uno tiene fuente https y fecha de verificación', () => {
    expect(volatile.length).toBeGreaterThan(0);
    for (const p of volatile) {
      expect(PLACE_DETAILS[p.id]?.source, p.id).toMatch(/^https:\/\//);
      expect(p.verified, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it(`ninguno lleva más de ${PLACE_VERIFY_DAYS} días sin volver a verificarse (la rutina diaria los re-verifica)`, () => {
    const limit = new Date(Date.now() - PLACE_VERIFY_DAYS * 86400000).toISOString().slice(0, 10);
    for (const p of volatile) expect(p.verified! >= limit, `${p.id}: verificado el ${p.verified}`).toBe(true);
  });
});
