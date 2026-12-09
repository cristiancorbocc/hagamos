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

// @ts-expect-error módulo JS de scripts sin tipos
import { usadasRecientes } from '../../scripts/social/video.mjs';

describe('Música reciente: los ejemplos de formatos no tienen fecha (09/12/2026: la "Prueba de video" se caía)', () => {
  const historial = [
    { stem: '2026-12-09', music: 'a' },
    { stem: '2026-12-08-2', music: 'b' },
    { stem: '2026-12-01', music: 'c' },
  ];
  it('un ejemplo-<formato> no revienta y no evita nada', () => {
    expect(usadasRecientes('ejemplo-paseo', historial)).toEqual([]);
  });
  it('una pieza con fecha sigue mirando el mismo día y el anterior', () => {
    expect(usadasRecientes('2026-12-09-3', historial).sort()).toEqual(['a', 'b']);
  });
});
