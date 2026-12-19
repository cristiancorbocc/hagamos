// Medidor de minutos de Actions (auditoría AUT-09): cálculo con corridas de ejemplo, sin red.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { inicioDeMes, lineaMinutos, minutosDeCorrida, sumarMinutos } from '../../scripts/lib/minutos-actions.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { armarParte } from '../../scripts/lib/orquestador.mjs';

const run = (name: string, ini: string, fin: string, extra = {}) => ({ name, created_at: ini, run_started_at: ini, updated_at: fin, status: 'completed', ...extra });

describe('minutos de Actions', () => {
  it('redondea hacia arriba por corrida y no cuenta las que no terminaron', () => {
    expect(minutosDeCorrida(run('a', '2026-12-02T10:00:00Z', '2026-12-02T10:00:20Z'))).toBe(1);
    expect(minutosDeCorrida(run('a', '2026-12-02T10:00:00Z', '2026-12-02T10:12:01Z'))).toBe(13);
    expect(minutosDeCorrida(run('a', '2026-12-02T10:00:00Z', '2026-12-02T10:30:00Z', { status: 'in_progress' }))).toBe(0);
    expect(minutosDeCorrida({ name: 'x' })).toBe(0);
  });

  it('suma por workflow desde el inicio del mes y ordena por minutos', () => {
    const runs = [
      run('Voces', '2026-12-02T10:00:00Z', '2026-12-02T11:00:00Z'),
      run('Voces', '2026-12-03T10:00:00Z', '2026-12-03T10:30:00Z'),
      run('Alarma de robots', '2026-12-03T10:00:00Z', '2026-12-03T10:01:00Z'),
      run('Alarma de robots', '2026-12-03T10:15:00Z', '2026-12-03T10:16:00Z'),
      run('CI', '2026-11-30T23:00:00Z', '2026-11-30T23:10:00Z'), // mes anterior: no cuenta
    ];
    const r = sumarMinutos(runs, inicioDeMes('2026-12-12T08:00:00Z'));
    expect(r.total).toBe(92);
    expect(r.corridas).toBe(4);
    expect(r.porWorkflow.map((w: { nombre: string; minutos: number }) => [w.nombre, w.minutos])).toEqual([
      ['Voces', 90],
      ['Alarma de robots', 2],
    ]);
  });

  it('la línea del parte muestra el total y los 3 que más gastan', () => {
    const m = { mes: '2026-12', total: 500, corridas: 40, porWorkflow: [{ nombre: 'A', minutos: 300 }, { nombre: 'B', minutos: 120 }, { nombre: 'C', minutos: 50 }, { nombre: 'D', minutos: 30 }] };
    expect(lineaMinutos(m)).toBe('Actions: 500 min en 2026-12 en 40 corridas (top 3: A 300 min, B 120 min, C 50 min)');
    expect(lineaMinutos(null)).toBeNull();
  });

  it('el parte del orquestador la incluye si hay datos y no la inventa si no', () => {
    const base = {
      fecha: '2026-12-12', hora: '08:00', senales: [], turnos: { estado: '🟢', vencidos: 0, problemas: [] }, cobertura: { estado: '🟢', nota: '' },
      feriados: [], guardian: { estado: '🟢', nota: '' }, kpi: { estado: '🟢', filas: [], alertas: [] }, produccion: { estado: '🟢', nota: '' }, pedidos: [],
    };
    const con = armarParte({ ...base, minutos: { mes: '2026-12', total: 10, corridas: 2, porWorkflow: [{ nombre: 'CI', minutos: 10 }] } }).md;
    expect(con).toContain('Actions: 10 min');
    expect(armarParte(base).md).not.toContain('Actions:');
  });
});
