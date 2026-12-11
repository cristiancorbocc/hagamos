import { describe, expect, it } from 'vitest';
import { ahoraBA, fechaBA, horaBA, hoyBA, inicioDelDiaBA, sumarDiasBA } from './fechaBA';

const ba = (s: string) => new Date(`${s}-03:00`);

describe('fechaBA', () => {
  it('20:59 BA sigue siendo el mismo día', () => {
    expect(fechaBA(ba('2026-12-10T20:59:00'))).toBe('2026-12-10');
    expect(horaBA(ba('2026-12-10T20:59:00'))).toBe('20:59');
  });
  it('21:00 BA (00:00 UTC) NO salta de día: el día UTC se equivocaría', () => {
    const d = ba('2026-12-10T21:00:00');
    expect(d.toISOString().slice(0, 10)).toBe('2026-12-11');
    expect(hoyBA(d)).toBe('2026-12-10');
    expect(horaBA(d)).toBe('21:00');
  });
  it('23:59 y 00:00 BA', () => {
    expect(fechaBA(ba('2026-12-10T23:59:00'))).toBe('2026-12-10');
    expect(fechaBA(ba('2026-12-11T00:00:00'))).toBe('2026-12-11');
    expect(horaBA(ba('2026-12-11T00:00:00'))).toBe('00:00');
  });
  it('cambio de mes y de año', () => {
    expect(fechaBA(ba('2026-11-30T23:30:00'))).toBe('2026-11-30');
    expect(fechaBA(ba('2026-12-01T00:00:00'))).toBe('2026-12-01');
    expect(fechaBA(ba('2026-12-31T22:00:00'))).toBe('2026-12-31');
    expect(fechaBA(ba('2027-01-01T00:00:00'))).toBe('2027-01-01');
  });
  it('acepta milisegundos', () => {
    expect(fechaBA(ba('2026-12-10T22:00:00').getTime())).toBe('2026-12-10');
  });
});

describe('ahoraBA / inicioDelDiaBA / sumarDiasBA', () => {
  it('ahoraBA da fecha, hora, día de la semana y minutos', () => {
    expect(ahoraBA(ba('2026-12-11T00:05:00'))).toEqual({ fecha: '2026-12-11', hora: '00:05', dia: 5, minutos: 5 });
    expect(ahoraBA(ba('2026-12-10T23:59:00'))).toEqual({ fecha: '2026-12-10', hora: '23:59', dia: 4, minutos: 1439 });
  });
  it('inicioDelDiaBA es 03:00 UTC del día de BA', () => {
    expect(inicioDelDiaBA(ba('2026-12-10T23:59:00')).toISOString()).toBe('2026-12-10T03:00:00.000Z');
    expect(inicioDelDiaBA(ba('2026-12-11T00:00:00')).toISOString()).toBe('2026-12-11T03:00:00.000Z');
  });
  it('sumarDiasBA cruza mes y año', () => {
    expect(sumarDiasBA('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDiasBA('2026-03-01', -1)).toBe('2026-02-28');
    expect(sumarDiasBA('2026-12-10', 0)).toBe('2026-12-10');
  });
});
