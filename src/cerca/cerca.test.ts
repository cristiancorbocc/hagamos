import { describe, expect, it } from 'vitest';
import { PLACE_COORDS } from '../places/coords';
import { distanciaLabel, planesCerca } from './cerca';
import { contarVisita, decirAhoraNo, ofrecerCerca } from './visitas';

const memoria = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('Planes cerca tuyo: visitas', () => {
  it('nunca en la primera visita, sí desde la segunda', () => {
    const local = memoria();
    const s1 = { local, session: memoria() };
    expect(contarVisita(s1)).toBe(1);
    expect(contarVisita(s1)).toBe(1); // misma sesión: no suma
    expect(ofrecerCerca(1, Date.now(), s1)).toBe(false);
    const s2 = { local, session: memoria() };
    expect(contarVisita(s2)).toBe(2);
    expect(ofrecerCerca(2, Date.now(), s2)).toBe(true);
  });

  it('"Ahora no" lo esconde 14 días', () => {
    const s = { local: memoria(), session: memoria() };
    const hoy = Date.UTC(2026, 11, 11);
    decirAhoraNo(hoy, s);
    expect(ofrecerCerca(3, hoy + 86_400_000, s)).toBe(false);
    expect(ofrecerCerca(3, hoy + 15 * 86_400_000, s)).toBe(true);
  });
});

describe('Planes cerca tuyo: distancias', () => {
  it('desde el Obelisco trae lugares a menos de 2 km, del más cerca al más lejos', () => {
    const { lugares } = planesCerca([-34.6037, -58.3816], '2026-12-11', { events: [] });
    expect(lugares.length).toBeGreaterThan(0);
    expect(lugares.every((l) => l.km <= 2)).toBe(true);
    expect(lugares.map((l) => l.km)).toEqual([...lugares.map((l) => l.km)].sort((a, b) => a - b));
    expect(lugares.some((l) => l.id === 'teatro-colon')).toBe(true);
    expect(PLACE_COORDS['teatro-colon']).toBeDefined();
  });

  it('lejos de la Ciudad no trae nada', () => {
    const { eventos, lugares } = planesCerca([-41.1335, -71.3103], '2026-12-11');
    expect(eventos.length + lugares.length).toBe(0);
  });

  it('distancia en cuadras o km', () => {
    expect(distanciaLabel(0.34)).toBe('a 3 cuadras');
    expect(distanciaLabel(0.02)).toBe('a 1 cuadra');
    expect(distanciaLabel(1.46)).toBe('a 1,5 km');
  });
});
