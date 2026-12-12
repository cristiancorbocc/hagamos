import { describe, expect, it } from 'vitest';
import { elegirEscena, intersecta, lugarLibre } from './escenas';

describe('Albus compañero: escenas', () => {
  it('sin tarjetas a la vista nunca intenta subirse a una', () => {
    for (let r = 0; r < 1; r += 0.01) expect(['paseo', 'pelota', 'huellas']).toContain(elegirEscena(r, false));
  });

  it('con tarjetas a la vista hay de todo: tarjeta, come, paseo, pelota y huellas', () => {
    const vistas = new Set<string>();
    for (let r = 0; r < 1; r += 0.01) vistas.add(elegirEscena(r, true));
    expect([...vistas].sort()).toEqual(['come', 'huellas', 'paseo', 'pelota', 'tarjeta']);
  });

  it('nunca se pone encima de un botón (ni pegado: 4 px de aire)', () => {
    const boton = { left: 100, top: 100, right: 140, bottom: 140 };
    expect(intersecta({ left: 142, top: 100, right: 200, bottom: 160 }, boton)).toBe(true);
    expect(lugarLibre({ left: 150, top: 100, right: 206, bottom: 160 }, [boton], 400, 800)).toBe(true);
    expect(lugarLibre({ left: 120, top: 120, right: 176, bottom: 180 }, [boton], 400, 800)).toBe(false);
  });

  it('no se sale de la pantalla', () => {
    expect(lugarLibre({ left: 360, top: 10, right: 416, bottom: 70 }, [], 400, 800)).toBe(false);
    expect(lugarLibre({ left: 10, top: -5, right: 66, bottom: 55 }, [], 400, 800)).toBe(false);
  });
});
