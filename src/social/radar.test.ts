import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { eventosDelDia, grilla, prioridades, resumenClima, tipoDeDia, TURNOS } from '../../scripts/social/radar.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { gridProblems } from '../../scripts/social/formatos-creativos.mjs';

const horas = Array.from({ length: 24 }, (_, i) => `2026-12-05T${String(i).padStart(2, '0')}:00`);
const data = (prob: (i: number) => number, temp: (i: number) => number) => ({
  current: { temperature_2m: 22, weather_code: 1 },
  hourly: { time: horas, temperature_2m: horas.map((_, i) => temp(i)), precipitation_probability: horas.map((_, i) => prob(i)), weather_code: horas.map(() => 1) },
});

describe('radar del día (trend-pulse-scanner)', () => {
  it('mira las próximas 12 horas y detecta desde cuándo llueve', () => {
    const c = resumenClima(data((i) => (i >= 16 ? 80 : 10), (i) => 18 + i / 2), '2026-12-05T08:00');
    expect(c.lluviaDesde).toBe('16:00');
    expect(c.horasLluvia).toBe(4);
    expect(c.min).toBe(22);
    expect(tipoDeDia(c)).toBe('lluvia');
    expect(tipoDeDia(resumenClima(data(() => 0, () => 31), '2026-12-05T08:00'))).toBe('calor');
  });
  it('toma de la agenda del sitio solo lo que hay ese día', () => {
    const ev = [
      { title: 'a', days: ['2026-12-05'] },
      { title: 'b', days: ['2026-12-06'] },
      { title: 'c', start: '2026-12-01', end: '2026-12-10' },
    ];
    expect(eventosDelDia(ev, '2026-12-05').map((e: { title: string }) => e.title)).toEqual(['a', 'c']);
  });
  it('la lluvia sube el plan B y el finde sube el checklist', () => {
    expect(prioridades({ tipo: 'lluvia', dow: 2, gratis: 0 })[0]).toBe('F09-plan-b-clima');
    expect(prioridades({ tipo: 'lindo', dow: 5, gratis: 0 })).toContain('F12-checklist-finde');
  });
  it('la grilla cumple cupos y no repite formato en turnos seguidos, en las tres etapas y todos los días', () => {
    for (const n of [8, 6, 4]) {
      for (let d = 1; d <= 28; d++) {
        const date = `2027-02-${String(d).padStart(2, '0')}`;
        const plan = grilla(date, { tipo: d % 3 ? 'lindo' : 'lluvia', dow: d % 7, gratis: d % 5 }, n);
        expect(plan.map((p: { hora: string }) => p.hora)).toEqual(TURNOS[n]);
        const posts = plan.map((p: { hora: string; formato: string }) => ({ publishAt: p.hora, formatoCreativo: p.formato === 'F17-lab' || /-lab$/.test(p.formato) ? `${p.formato}-x` : p.formato }));
        expect([n, date, gridProblems(posts)]).toEqual([n, date, []]);
      }
    }
  });
});
