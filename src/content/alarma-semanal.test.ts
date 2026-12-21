import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { SEMANALES, semanalPendiente } from '../../scripts/lib/alarma.mjs';

const t = (iso: string) => Date.parse(iso);
const run = (created_at: string, event = 'schedule') => ({ event, created_at });
const reporte = SEMANALES.find((r: { archivo: string }) => r.archivo === 'reporte-semanal.yml');
const resumen = SEMANALES.find((r: { archivo: string }) => r.archivo === 'semanal.yml');

describe('respaldo de los robots semanales (21/12/2026)', () => {
  it('pide el reporte el lunes si a las 10:57Z GitHub no lo largó desde las 09:30Z', () => {
    expect(semanalPendiente(t('2026-12-21T10:57:00Z'), reporte, [run('2026-12-14T13:14:30Z')])).toBe(true);
  });

  it('no lo pide si ya arrancó (programado o a mano, en cualquier estado)', () => {
    expect(semanalPendiente(t('2026-12-21T10:57:00Z'), reporte, [run('2026-12-21T10:40:00Z')])).toBe(false);
    expect(semanalPendiente(t('2026-12-21T13:27:00Z'), reporte, [run('2026-12-21T12:08:00Z', 'workflow_dispatch')])).toBe(false);
  });

  it('espera la hora de gracia antes de pedirlo', () => {
    expect(semanalPendiente(t('2026-12-21T10:12:00Z'), reporte, [])).toBe(false);
  });

  it('solo los lunes', () => {
    expect(semanalPendiente(t('2026-12-22T10:57:00Z'), reporte, [])).toBe(false);
    expect(semanalPendiente(t('2026-12-20T15:27:00Z'), resumen, [])).toBe(false);
  });

  it('el resumen espera tres horas: a las 13:27Z todavía no, a las 15:27Z sí', () => {
    expect(semanalPendiente(t('2026-12-21T13:27:00Z'), resumen, [])).toBe(false);
    expect(semanalPendiente(t('2026-12-21T15:27:00Z'), resumen, [run('2026-12-14T14:51:38Z')])).toBe(true);
  });

  it('el horario del reporte coincide con la cron de reporte-semanal.yml', async () => {
    const { readFileSync } = await import('node:fs');
    const yml = readFileSync('.github/workflows/reporte-semanal.yml', 'utf8');
    const [h, m] = reporte.desde.split(':').map(Number);
    expect(yml).toContain(`cron: '${m} ${h} * * 1'`);
    const sem = readFileSync('.github/workflows/semanal.yml', 'utf8');
    const [h2, m2] = resumen.desde.split(':').map(Number);
    expect(sem).toContain(`cron: '${m2} ${h2} * * 1'`);
  });
});
