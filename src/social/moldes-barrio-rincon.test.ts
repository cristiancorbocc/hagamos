import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo .mjs sin tipos
import { barrioDe, problemasDeRondas } from '../../remotion/moldes/herramientas/barrio-de.mjs';
// @ts-expect-error: módulo .mjs sin tipos
import { adentro, esquinasDe, recuadroDe } from '../../remotion/moldes/herramientas/mapa-rincon.mjs';

const ronda = (extra = {}) => ({ lugar: 'EL CONGRESO', opciones: ['MONSERRAT', 'SAN NICOLÁS', 'BALVANERA'], correcta: 2, geo: 'Balvanera', punto: [-34.60978, -58.39257], ...extra });

describe('¿De qué barrio es?: el barrio se comprueba por coordenadas', () => {
  it('ubica lugares conocidos en su barrio oficial', () => {
    expect(barrioDe([-34.60808, -58.37028])).toBe('Monserrat');
    expect(barrioDe([-34.59533, -58.37475])).toBe('Retiro');
    expect(barrioDe([-34.9, -57.95])).toBeNull();
  });
  it('acepta rondas bien armadas y frena una respuesta equivocada', () => {
    expect(problemasDeRondas([ronda(), ronda(), ronda()])).toEqual([]);
    expect(problemasDeRondas([ronda(), ronda(), ronda({ correcta: 0, geo: 'Monserrat' })]).join()).toContain('por coordenadas queda en Balvanera');
    expect(problemasDeRondas([ronda(), ronda(), ronda({ opciones: ['CONGRESO', 'SAN NICOLÁS', 'BALVANERA'] })]).join()).toContain('48 barrios oficiales');
    expect(problemasDeRondas([ronda({ punto: undefined })]).length).toBe(2);
  });
  it('frena un lugar que ya dice el barrio (dueño, 27/12/2026)', () => {
    const retiro = ronda({ lugar: 'LA ESTACIÓN RETIRO', opciones: ['SAN NICOLÁS', 'MONSERRAT', 'RETIRO'], geo: 'Retiro', punto: [-34.5918, -58.3745] });
    expect(problemasDeRondas([ronda(), ronda(), retiro]).join()).toContain('se contesta solo');
    expect(problemasDeRondas([ronda(), ronda(), ronda({ lugar: 'LA BASÍLICA DE FLORES', opciones: ['FLORES', 'SAN NICOLÁS', 'BALVANERA'] })]).join()).toContain('se contesta solo');
  });
});

describe('El barrio que no te contaron: mapa real', () => {
  const vias = [{ n: 'Norte', p: [[0, 0], [0, 2]] }, { n: 'Sur', p: [[-1, 0], [-1, 2]] }, { n: 'Oeste', p: [[0, 0], [-1, 0]] }, { n: 'Este', p: [[0, 2], [-1, 2]] }];
  const calles = [{ n: 'Norte', lado: 'n' }, { n: 'Sur', lado: 's' }, { n: 'Oeste', lado: 'o' }, { n: 'Este', lado: 'e' }];
  it('da las esquinas en orden NO, NE, SE, SO y encierra el lugar', () => {
    const e = esquinasDe(vias, calles, [-0.5, 1]);
    expect(e).toEqual([[0, 0], [0, 2], [-1, 2], [-1, 0]]);
    expect(adentro([-0.5, 1], e)).toBe(true);
    expect(adentro([1, 1], e)).toBe(false);
    const [s, o, n, este] = recuadroDe(e);
    expect(s < -1 && n > 0 && o < 0 && este > 2).toBe(true);
  });
  it('frena si dos calles no se cruzan o falta un lado', () => {
    expect(() => esquinasDe(vias.slice(1), calles, [0, 0])).toThrow('no se cruzan');
    expect(() => esquinasDe(vias, calles.slice(1), [0, 0])).toThrow('una calle por lado');
  });
});
