import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { faltantes, fechaInforme, pasadoMananaSinPieza, pasoCero, reporteMd, sinPlacas, turnosEnVentana } from '../../scripts/social/cobertura.mjs';

const t = (s: string) => Date.parse(`${s}:00-03:00`);

describe('Cola con 24 h de anticipación (dueño, 07/12/2026)', () => {
  it('la ventana de 24 h toma los turnos que salen después de ahora y hasta 24 h', () => {
    const v = turnosEnVentana(t('2026-12-08T09:00'));
    expect(v[0]).toEqual({ fecha: '2026-12-08', hora: '10:30', stem: '2026-12-08-5' });
    expect(v.at(-1)).toEqual({ fecha: '2026-12-09', hora: '08:00', stem: '2026-12-09-3' });
    expect(v).toHaveLength(8);
  });
  it('desde el 10/12/2026 la ventana tiene 6 turnos por día (dueño, 09/12): sin 10:30 ni 17:30', () => {
    const v = turnosEnVentana(t('2026-12-10T09:00'));
    expect(v[0]).toEqual({ fecha: '2026-12-10', hora: '12:30', stem: '2026-12-10' });
    expect(v.at(-1)).toEqual({ fecha: '2026-12-11', hora: '08:00', stem: '2026-12-11-3' });
    expect(v.map((x: { hora: string }) => x.hora)).toEqual(['12:30', '15:30', '18:30', '20:30', '22:00', '08:00']);
  });
  it('marca turnos sin pieza, con otra hora o que no validan', () => {
    const piezas: Record<string, object> = {
      '2026-12-08-5': { date: '2026-12-08', publishAt: '10:30' },
      '2026-12-08': { date: '2026-12-08', publishAt: '12:30', mala: true },
      '2026-12-08-6': { date: '2026-12-08', publishAt: '17:30' },
    };
    const falta = faltantes(t('2026-12-08T09:00'), { horas: 7, leer: (s: string) => piezas[s] ?? null, validar: (p: { mala?: boolean }) => (p.mala ? ['x'] : []) });
    expect(falta.map((f: { stem: string; problema: string }) => [f.stem, f.problema.split(':')[0]])).toEqual([
      ['2026-12-08', 'no valida'],
      ['2026-12-08-6', 'la pieza dice 2026-12-08 17'],
    ]);
    expect(reporteMd(t('2026-12-08T09:00'), [], 6)).toContain('OK');
  });
  it('una pieza sin placas dibujadas no cuenta como lista (08/12/2026: el turno de las 15:30 no salió)', () => {
    const p = { date: '2026-12-08', publishAt: '10:30', slides: [{ kind: 'cover' }] };
    const falta = faltantes(t('2026-12-08T09:00'), { horas: 2, leer: (s: string) => (s === '2026-12-08-5' ? p : null), validar: () => [], placas: () => false });
    expect(falta[0].problema).toContain('placas faltantes');
    expect(faltantes(t('2026-12-08T09:00'), { horas: 2, leer: () => p, validar: () => [], placas: () => true })).toHaveLength(0);
  });
  it('lista las piezas de hoy y mañana sin placas, incluso las de un turno que ya pasó', () => {
    const piezas: Record<string, object> = {
      '2026-12-08-6': { slides: [{}] },
      '2026-12-08-5': { slides: [{}] },
      '2026-12-09': { slides: [{}] },
      '2026-12-09-2': { slides: [{}], borrado: true },
      '2026-12-07-6': { slides: [{}] },
      '2026-12-11': { slides: [{}] },
    };
    const lista = sinPlacas(t('2026-12-08T15:50'), { stems: Object.keys(piezas), leer: (s: string) => piezas[s], placas: (s: string) => s === '2026-12-08-5' });
    expect(lista).toEqual(['2026-12-08-6', '2026-12-09']);
  });
});

describe('Pasado mañana sin pieza (20/12/2026: la rutina dijo OK y nadie escribió el martes)', () => {
  const ahora = Date.parse('2026-12-20T06:05:00-03:00');
  it('lista los 6 turnos del 22/12 si la cola no tiene nada', () => {
    const p = pasadoMananaSinPieza(ahora, () => null);
    expect(p).toHaveLength(6);
    expect(p.every((t: { fecha: string }) => t.fecha === '2026-12-22')).toBe(true);
    expect(reporteMd(ahora, [], 48, [], p)).toContain('Para escribir HOY');
  });
  it('no lista nada si ya están escritos', () => {
    expect(pasadoMananaSinPieza(ahora, () => ({ date: '2026-12-22' }))).toHaveLength(0);
  });
});

describe('PASO 0 arriba de la cobertura (22/12/2026: la rutina salteó el informe de datos del 19 al 22/12)', () => {
  const ahora = Date.parse('2026-12-22T06:05:00-03:00');
  it('lee la fecha de la primera línea del informe', () => {
    expect(fechaInforme('# Informe de datos de redes, 2026-12-20 (domingo)')).toBe('2026-12-20');
    expect(fechaInforme('# Sin fecha')).toBeNull();
  });
  it('arranca el reporte con el PASO 0 si el informe es viejo o no existe', () => {
    const md = reporteMd(ahora, [], 48, [], [], null, '2026-12-20');
    expect(md.indexOf('PASO 0 pendiente')).toBeGreaterThan(0);
    expect(md.indexOf('PASO 0 pendiente')).toBeLessThan(md.indexOf('OK:'));
    expect(md).toContain('es del 2026-12-20');
    expect(pasoCero(ahora, null)).toContain('no existe');
  });
  it('no dice nada si el informe es de hoy (hora de Buenos Aires) o si no se pasó', () => {
    expect(reporteMd(ahora, [], 48, [], [], null, '2026-12-22')).not.toContain('PASO 0');
    expect(reporteMd(Date.parse('2026-12-22T23:30:00-03:00'), [], 48, [], [], null, '2026-12-22')).not.toContain('PASO 0');
    expect(reporteMd(ahora, [], 48)).not.toContain('PASO 0');
  });
});
