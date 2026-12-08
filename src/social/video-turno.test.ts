import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { TURNO_ADELANTE_MIN, enTurno } from '../../scripts/social/video.mjs';

const t = (s: string) => Date.parse(`${s}:00-03:00`);
const pieza = (publishAt: string) => ({ date: '2026-12-09', publishAt });

describe('Video del turno: se arma solo lo que sale ahora (08/12/2026: el turno de las 08:00 salía tarde)', () => {
  it('la corrida de las 07:57 arma el de las 08:00 y deja el resto del día para después de publicar', () => {
    const now = t('2026-12-09T07:57');
    expect(enTurno(pieza('08:00'), now)).toBe(true);
    expect(enTurno(pieza('10:30'), now)).toBe(false);
    expect(enTurno(pieza('22:00'), now)).toBe(false);
  });
  it('una pieza atrasada (hasta 6 h) entra en el turno; una de mañana no', () => {
    const now = t('2026-12-09T16:50');
    expect(enTurno(pieza('15:30'), now)).toBe(true);
    expect(enTurno(pieza('17:30'), now)).toBe(true);
    expect(enTurno(pieza('08:00'), now)).toBe(false);
    expect(enTurno({ date: '2026-12-10', publishAt: '08:00' }, now)).toBe(false);
    expect(TURNO_ADELANTE_MIN).toBeGreaterThanOrEqual(15);
  });
});
