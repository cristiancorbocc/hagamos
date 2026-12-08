// Dueño, 07/12/2026: "Cuando algo está mal planificado, hay que reemplazarlo con otro contenido. Siempre hay que
// mantener la hora de publicación."
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { elegirReserva, motivoReemplazo, piezaDeReserva, reservasDisponibles, turnosVacios } from '../../scripts/social/reemplazo.mjs';

const agenda = [{ id: 'show', title: 'Show', days: ['2026-12-10'], schedule: 'Jueves 10, 20 h' }];
const original = { date: '2026-12-10', publishAt: '20:30', link: 'https://www.chehagamos.com/agenda/show', sources: ['content/events.json#show'], voz: { bloques: ['¡¿Jueves y en vivo?! Tres shows.'] } };

describe('reemplazo en el mismo horario', () => {
  it('detecta la pieza que no llega a la regla de 4 h a la hora de su turno', () => {
    expect(motivoReemplazo(original, agenda)).toMatch(/empieza en -30 min/);
    expect(motivoReemplazo({ ...original, publishAt: '15:30' }, agenda)).toBeNull();
  });

  it('la reserva sale en la misma fecha y hora, y no se repite antes de 45 días', () => {
    const r = { id: 'museos-lluvia', link: 'https://www.chehagamos.com/lugares', publishAt: '08:00', date: 'x' };
    const p = piezaDeReserva(r, original);
    expect(p).toMatchObject({ date: '2026-12-10', publishAt: '20:30', reemplazo: { reserva: 'museos-lluvia' } });
    expect(p.id).toBeUndefined();
    const reservas = [{ id: 'a' }, { id: 'b' }];
    expect(reservasDisponibles(reservas, [{ id: 'a', dia: '2026-12-01' }], '2026-12-10').map((x: { id: string }) => x.id)).toEqual(['b']);
    expect(reservasDisponibles(reservas, [{ id: 'a', dia: '2026-10-01' }], '2026-12-10').map((x: { id: string }) => x.id)).toEqual(['b', 'a']);
  });

  it('elige la primera reserva que valida para ese turno; si ninguna valida, null', () => {
    const reservas = [{ id: 'a' }, { id: 'b' }];
    const validar = (p: { reemplazo: { reserva: string } }) => (p.reemplazo.reserva === 'a' ? ['repite formato'] : []);
    expect(elegirReserva(original, '2026-12-10-8', { reservas, usadas: [], validar }).reserva.id).toBe('b');
    expect(elegirReserva(original, '2026-12-10-8', { reservas, usadas: [], validar: () => ['x'] })).toBeNull();
  });
  it('un turno sin pieza recibe reserva desde 30 min antes y hasta 6 h después (dueño: ningún turno vacío)', () => {
    const todos = ['2026-12-10-3', '2026-12-10-5', '2026-12-10', '2026-12-10-6', '2026-12-10-2', '2026-12-10-7', '2026-12-10-8', '2026-12-10-4'];
    expect(turnosVacios('2026-12-10', todos, '12:00')).toEqual([]);
    expect(turnosVacios('2026-12-10', [], '07:29')).toEqual([]);
    expect(turnosVacios('2026-12-10', [], '07:30')).toEqual([{ hora: '08:00', stem: '2026-12-10-3' }]);
    expect(turnosVacios('2026-12-10', ['2026-12-10-3'], '10:15').map((x: { hora: string }) => x.hora)).toEqual(['10:30']);
    expect(turnosVacios('2026-12-10', [], '14:30').map((x: { hora: string }) => x.hora)).toEqual(['10:30', '12:30']);
  });
});
