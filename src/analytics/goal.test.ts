import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { finDeMes, mesAnterior, metaConGa, metaDelMes, pacing } from '../../scripts/lib/goal.mjs';

describe('meta de visitas del mes', () => {
  it('calcula lo acumulado, el ritmo que falta y la proyección', () => {
    const rows = [
      { date: '20261201', sessionDefaultChannelGroup: 'Direct', sessions: 18 },
      { date: '20261202', sessionDefaultChannelGroup: 'Organic Search', sessions: 30 },
      { date: '20261202', sessionDefaultChannelGroup: 'Organic Social', sessions: 52 },
    ];
    const g = pacing(rows, '2026-12-03', { month: '2026-12', sessions: 100_000 });
    expect(g.sessions).toBe(100);
    expect(g.daysElapsed).toBe(2);
    expect(g.daysLeft).toBe(29);
    expect(g.neededPerDay).toBe(Math.ceil(99_900 / 29));
    expect(g.pace7).toBe(50);
    expect(g.projection).toBe(100 + 50 * 29);
    expect(g.onTrack).toBe(false);
    expect(Object.keys(g.byChannel)[0]).toBe('Organic Social');
    expect(g.engagedSessions).toBe(0);
  });

  it('lleva también las sesiones con interacción (el número de verdad)', () => {
    const g = pacing([{ date: '20261207', sessionDefaultChannelGroup: 'Direct', sessions: 10, engagedSessions: 7 }], '2026-12-08');
    expect(g.engagedSessions).toBe(7);
  });
});

// Dueño, 09/12/2026: "Son para diciembre. Luego el objetivo tiene que ser 20% de crecimiento por mes en 2027."
describe('meta de cada mes: 5.000 en diciembre y +20 % mensual desde enero 2027', () => {
  it('diciembre 2026 es 5.000 (dueño, 11/12), sin mirar el mes anterior', () => {
    expect(metaDelMes('2026-12')).toMatchObject({ month: '2026-12', sessions: 5_000, base: null });
    expect(pacing([], '2026-12-09').target).toBe(5_000);
  });

  it('desde enero 2027, las sesiones reales del mes anterior + 20 % (no la meta anterior)', () => {
    expect(metaDelMes('2027-01', 3_000)).toMatchObject({ sessions: 3_600, base: 3_000, regla: '2026-12 + 20 %' });
    expect(metaDelMes('2027-02', 12_500).sessions).toBe(15_000);
    expect(mesAnterior('2027-01')).toBe('2026-12');
    expect(mesAnterior('2027-10')).toBe('2027-09');
    expect(finDeMes('2027-02')).toBe('2027-02-28');
    expect(finDeMes('2026-12')).toBe('2026-12-31');
  });

  it('pide a GA4 el mes anterior completo, solo cuando hace falta', async () => {
    const pedidos: string[][] = [];
    const sesionesEntre = async (desde: string, hasta: string) => {
      pedidos.push([desde, hasta]);
      return 4_200;
    };
    expect((await metaConGa('2026-12', sesionesEntre)).sessions).toBe(5_000);
    expect(pedidos).toEqual([]);
    expect((await metaConGa('2027-01', sesionesEntre)).sessions).toBe(5_040);
    expect(pedidos).toEqual([['2026-12-01', '2026-12-31']]);
  });

  it('sin el dato del mes anterior no inventa una meta: el ritmo sale igual, sin porcentaje', () => {
    expect(metaDelMes('2027-03').sessions).toBeNull();
    const g = pacing([{ date: '20270302', sessionDefaultChannelGroup: 'Direct', sessions: 40 }], '2027-03-03', metaDelMes('2027-03'));
    expect(g).toMatchObject({ target: null, pct: null, neededPerDay: null, onTrack: null, sessions: 40 });
  });

  it('los reportes diario y semanal calculan la meta de su propio mes con la misma regla (también el día 1)', () => {
    for (const f of ['scripts/reporte-diario.mjs', 'scripts/reporte-semanal.mjs']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toContain('await metaConGa(mesMeta,');
      expect(src, f).not.toContain('leerLatest');
    }
  });
});
