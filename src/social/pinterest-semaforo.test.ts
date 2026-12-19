import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { evaluarPinterest, minutosEnVentana, motivoCorto } from '../../scripts/lib/pinterest-semaforo.mjs';

// Hora de Buenos Aires = UTC−3. 2026-12-18 HH:MM BA
const ba = (hhmm: string, dia = '2026-12-18') => Date.parse(`${dia}T${hhmm}:00-03:00`);
const pin = (hhmm: string, dia = '2026-12-18') => ({ at: new Date(ba(hhmm, dia)).toISOString() });

describe('semáforo de Pinterest', () => {
  it('verde cuando hoy van los pines que tocaban', () => {
    const r = evaluarPinterest({ historial: [pin('10:31'), pin('12:32'), pin('15:31')], nowMs: ba('16:00') });
    expect(r.estado).toBe('🟢');
    expect(r.hoy).toBe(3);
    expect(r.esperados).toBe(3);
  });
  it('ámbar cuando van menos de los esperados', () => {
    const r = evaluarPinterest({ historial: [pin('10:31')], nowMs: ba('16:00') });
    expect(r.estado).toBe('🟡');
  });
  it('rojo con más de 8 h de horario de publicación sin pin', () => {
    const r = evaluarPinterest({ historial: [pin('10:31')], nowMs: ba('19:00') });
    expect(r.estado).toBe('🔴');
  });
  it('la noche no cuenta: último pin 20:31 y a las 09:30 del día siguiente sigue verde', () => {
    const r = evaluarPinterest({ historial: [pin('20:31', '2026-12-17')], nowMs: ba('09:30') });
    expect(r.estado).toBe('🟢');
    expect(minutosEnVentana(ba('20:31', '2026-12-17'), ba('09:30'))).toBe(149 + 30);
  });
  it('sin ningún pin en días es rojo', () => {
    expect(evaluarPinterest({ historial: [pin('20:31', '2026-12-14')], nowMs: ba('11:00') }).estado).toBe('🔴');
  });
  it('rojo con 2 errores seguidos después del último pin, con el motivo corto', () => {
    const errores = [
      { at: new Date(ba('12:30')).toISOString(), mensaje: 'Pinterest POST /pins → 404 Board not found' },
      { at: new Date(ba('15:30')).toISOString(), mensaje: 'Pinterest POST /pins → 404 Board not found' },
    ];
    const r = evaluarPinterest({ historial: [pin('10:31')], errores, nowMs: ba('16:00') });
    expect(r.estado).toBe('🔴');
    expect(r.nota).toContain('tablero no encontrado');
  });
  it('un error viejo (antes del último pin) no cuenta', () => {
    const errores = [{ at: new Date(ba('09:50')).toISOString(), mensaje: 'x' }, { at: new Date(ba('10:00')).toISOString(), mensaje: 'x' }];
    expect(evaluarPinterest({ historial: [pin('10:31')], errores, nowMs: ba('11:00') }).estado).toBe('🟢');
  });
  it('un solo error deja ámbar si faltan pines, no rojo', () => {
    const errores = [{ at: new Date(ba('15:30')).toISOString(), mensaje: 'Pinterest 403 sandbox' }];
    const r = evaluarPinterest({ historial: [pin('10:31'), pin('12:31')], errores, nowMs: ba('16:00') });
    expect(r.estado).toBe('🟡');
    expect(r.nota).toContain('sandbox');
  });
  it('motivos cortos', () => {
    expect(motivoCorto('invalid_grant')).toContain('token');
    expect(motivoCorto('Pinterest GET /boards → 429')).toContain('429');
  });
});
