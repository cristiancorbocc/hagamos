import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { cuerpoReloj, decidirReloj, evaluarReloj, turnoVencido } from '../../scripts/lib/alarma.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { TURNOS_UTC } from '../../infra/reloj-redes/worker.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { CADENCIA, SLOTS } from '../../scripts/social/validate.mjs';

const t = (iso: string) => Date.parse(iso);
const disp = (created_at: string, event = 'workflow_dispatch') => ({ event, created_at });

describe('latido del reloj de redes (RED-10)', () => {
  it('los turnos del Worker son los de validate.mjs en UTC (sin duplicar la tabla)', () => {
    const utc = SLOTS.map((s: string) => {
      const [h = 0, m = 0] = s.split(':').map(Number);
      return `${String((h + 3) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    });
    expect([...TURNOS_UTC].sort()).toEqual([...utc].sort());
    for (const c of CADENCIA) for (const x of c.turnos) expect(SLOTS).toContain(x);
  });

  it('dispara: pasaron más de 10 min del turno de las 15:30 (18:30Z) y el Worker no pidió nada', () => {
    const ahora = t('2026-12-18T18:45:00Z');
    const runs = [disp('2026-12-18T15:42:00Z'), disp('2026-12-18T18:20:00Z', 'schedule')];
    const d = decidirReloj(ahora, runs, false);
    expect(d.accion).toBe('abrir');
    expect(d.turno.hora).toBe('15:30');
    expect(cuerpoReloj(d.turno)).toContain('el reloj de redes (Worker) no disparó el turno de las 15:30');
  });

  it('no dispara: el Worker pidió a T−3, o todavía no pasaron 10 min, o el turno es muy viejo', () => {
    expect(decidirReloj(t('2026-12-18T18:45:00Z'), [disp('2026-12-18T18:27:10Z')], false).accion).toBe('nada');
    expect(decidirReloj(t('2026-12-18T18:38:00Z'), [], false).accion).toBe('nada'); // 8 min: aún en gracia (el turno previo es de hace 3 h+)
    expect(evaluarReloj(t('2026-12-18T04:30:00Z'), [], TURNOS_UTC)).toBeNull(); // 01:00Z fue hace 3,5 h: fuera de ventana
    expect(turnoVencido(t('2026-12-18T04:30:00Z'))).toBeNull();
  });

  it('cruza la medianoche UTC: el turno de las 22:00 (01:00Z) se evalúa el día siguiente', () => {
    const ahora = t('2026-12-19T01:20:00Z');
    expect(turnoVencido(ahora).hora).toBe('22:00');
    expect(decidirReloj(ahora, [disp('2026-12-19T00:57:30Z')], false).accion).toBe('nada');
    expect(decidirReloj(ahora, [], false).accion).toBe('abrir');
  });

  it('se cierra solo cuando vuelve, y mientras sigue caído se actualiza', () => {
    const caido = decidirReloj(t('2026-12-18T20:45:00Z'), [], true);
    expect(caido.accion).toBe('actualizar');
    const vuelve = decidirReloj(t('2026-12-18T21:45:00Z'), [disp('2026-12-18T21:27:00Z')], true);
    expect(vuelve.accion).toBe('cerrar');
  });
});
