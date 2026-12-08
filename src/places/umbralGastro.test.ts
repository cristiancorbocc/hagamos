import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { cupoDeHoy, elegir, nivel, numero, pasa } from '../../scripts/lib/umbral-gastro.mjs';

describe('umbral de gastronomía (chequeo propio en Maps, sin API)', () => {
  it('lee los números como los muestra la ficha', () => {
    expect(numero('4.5')).toBe(4.5);
    expect(numero('4,3')).toBe(4.3);
    expect(numero('8,503')).toBe(8503);
    expect(numero('8.503')).toBe(8503);
    expect(numero('120')).toBe(120);
  });

  it('anota el nivel que alcanza: exigente (4,3/500), amplio (4/100) o no pasa', () => {
    expect(nivel(4.5, 8503)).toBe('pasa-exigente');
    expect(nivel(4.3, 500)).toBe('pasa-exigente');
    expect(nivel(4.2, 5000)).toBe('pasa-amplio');
    expect(nivel(4.8, 300)).toBe('pasa-amplio');
    expect(nivel(4.0, 100)).toBe('pasa-amplio');
    expect(nivel(3.9, 9000)).toBe('no-pasa');
    expect(nivel(4.9, 99)).toBe('no-pasa');
  });

  it('el corte vigente decide quién pasa', () => {
    expect(pasa('pasa-exigente', 'exigente')).toBe(true);
    expect(pasa('pasa-amplio', 'exigente')).toBe(false);
    expect(pasa('pasa-amplio', 'amplio')).toBe(true);
    expect(pasa('no-pasa', 'amplio')).toBe(false);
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

  it('nunca más de 30 por día', () => {
    expect(cupoDeHoy({}, '2026-12-08')).toBe(30);
    const hechos = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`x${i}`, { chequeado: '2026-12-08' }]));
    expect(cupoDeHoy(hechos, '2026-12-08')).toBe(5);
    expect(cupoDeHoy(hechos, '2026-12-09')).toBe(30);
  });
});
