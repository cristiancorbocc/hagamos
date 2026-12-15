import { describe, expect, it } from 'vitest';
import { PLACE_COORDS } from '../places/coords';
import { distanciaLabel, planesCerca } from './cerca';

describe('Planes a menos de 2 km (Mapa): distancias', () => {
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
