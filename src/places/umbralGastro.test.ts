import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { cupoDeHoy, elegir, evaluar, mismoLugar } from '../../scripts/lib/umbral-gastro.mjs';

const lugar = (nombre: string, rating: number, userRatingCount: number, businessStatus = 'OPERATIONAL') => ({
  id: 'abc', displayName: { text: nombre }, rating, userRatingCount, businessStatus,
});

describe('umbral de gastronomía (≥ 4 estrellas y ≥ 100 puntuaciones)', () => {
  it('reconoce el mismo lugar aunque cambien tildes y palabras genéricas', () => {
    expect(mismoLugar('Güerrín', 'Pizzería Güerrin')).toBe(true);
    expect(mismoLugar('Los Bohemios (Club Atlanta)', 'Bodegón Los Bohemios')).toBe(true);
    expect(mismoLugar('El Cuartito', 'Pizzería Banchero')).toBe(false);
  });

  it('pasa solo con las dos condiciones', () => {
    expect(evaluar('El Cuartito', [lugar('El Cuartito', 4.5, 20000)]).estado).toBe('pasa');
    expect(evaluar('El Cuartito', [lugar('El Cuartito', 3.9, 20000)]).estado).toBe('no-pasa');
    expect(evaluar('El Cuartito', [lugar('El Cuartito', 4.8, 99)]).estado).toBe('no-pasa');
    expect(evaluar('El Cuartito', [lugar('El Cuartito', 4.0, 100)]).estado).toBe('pasa');
  });

  it('marca cerrados y no encontrados', () => {
    expect(evaluar('El Cuartito', [lugar('El Cuartito', 4.5, 900, 'CLOSED_PERMANENTLY')]).estado).toBe('cerrado');
    expect(evaluar('El Cuartito', [lugar('Otro bar', 4.5, 900)]).estado).toBe('no-encontrado');
    expect(evaluar('El Cuartito', []).estado).toBe('no-encontrado');
  });

  it('empieza por los barrios con menos planes y después re-chequea los vencidos', () => {
    const cands = [
      { id: 'a', barrio: 'Palermo' },
      { id: 'b', barrio: 'Villa Lugano' },
      { id: 'c', barrio: 'Caballito' },
      { id: 'd', barrio: 'Flores' },
    ];
    const estado = { c: { chequeado: '2026-10-01' }, d: { chequeado: '2026-12-01' } };
    const planes = { palermo: 100, 'villa lugano': 0, caballito: 10, flores: 3 };
    expect(elegir(cands, estado, planes, '2026-12-08', 30).map((c: { id: string }) => c.id)).toEqual(['b', 'a', 'c']);
    expect(elegir(cands, estado, planes, '2026-12-08', 1).map((c: { id: string }) => c.id)).toEqual(['b']);
  });

  it('nunca pasa de 30 por día ni del tope del mes (costo cero)', () => {
    expect(cupoDeHoy({ mes: '2026-12', consultas: 0 }, '2026-12')).toBe(30);
    expect(cupoDeHoy({ mes: '2026-12', consultas: 940 }, '2026-12')).toBe(10);
    expect(cupoDeHoy({ mes: '2026-12', consultas: 990 }, '2026-12')).toBe(0);
    expect(cupoDeHoy({ mes: '2026-11', consultas: 950 }, '2026-12')).toBe(30);
  });
});
