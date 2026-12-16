import { describe, expect, it } from 'vitest';
import { barrioSlug } from '../events/zones';
import { BARRIOS_TODOS, barrioIndexable, barrioIntroDe, barrioPaginaDeSlug, barriosVecinos, kmTexto } from './barrios';
import { PLACES } from './places';

const FLACOS = ['Agronomía', 'Constitución', 'Flores', 'Monte Castro', 'Parque Avellaneda', 'Parque Chacabuco', 'Parque Chas', 'Parque Patricios', 'Saavedra', 'Versalles', 'Villa del Parque', 'Villa General Mitre', 'Villa Lugano', 'Villa Luro', 'Villa Ortúzar', 'Villa Pueyrredón', 'Villa Real', 'Villa Riachuelo', 'Villa Santa Rita', 'Villa Soldati', 'Vélez Sarsfield', 'Coghlan', 'Floresta', 'La Paternal', 'Liniers'];

describe('páginas de barrio sin planes con fecha', () => {
  it('cada uno de los 25 barrios tiene página, intro propia y barrios vecinos con distancia', () => {
    for (const b of FLACOS) {
      expect(barrioPaginaDeSlug(barrioSlug(b)), b).toBe(b);
      expect(barrioIntroDe(b).length, b).toBeGreaterThan(80);
      const v = barriosVecinos(b);
      expect(v.length, b).toBeGreaterThanOrEqual(3);
      expect(v[0]!.km, b).toBeLessThan(8);
    }
  });
  it('se indexa solo con dos lugares o más; el resto queda noindex', () => {
    for (const b of BARRIOS_TODOS) {
      const n = PLACES.filter((p) => p.barrio === b && p.zone !== 'Escapadas').length;
      if (barrioIndexable(b)) expect(n, b).toBeGreaterThanOrEqual(2);
    }
    expect(barrioIndexable('Villa Lugano')).toBe(true); // intro escrita + 6 lugares (16/12/2026)
    expect(barrioIndexable('Palermo')).toBe(true);
  });
  it('escribe la distancia', () => {
    expect(kmTexto(0.4)).toBe('a menos de 1 km');
    expect(kmTexto(2.34)).toBe('a 2,3 km');
  });
});
