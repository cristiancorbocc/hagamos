import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { faltantes, reporteMd, turnosEnVentana } from '../../scripts/social/cobertura.mjs';

const t = (s: string) => Date.parse(`${s}:00-03:00`);

describe('Cola con 24 h de anticipación (dueño, 07/12/2026)', () => {
  it('la ventana de 24 h toma los turnos que salen después de ahora y hasta 24 h', () => {
    const v = turnosEnVentana(t('2026-12-10T09:00'));
    expect(v[0]).toEqual({ fecha: '2026-12-10', hora: '10:30', stem: '2026-12-10-5' });
    expect(v.at(-1)).toEqual({ fecha: '2026-12-11', hora: '08:00', stem: '2026-12-11-3' });
    expect(v).toHaveLength(8);
  });
  it('marca turnos sin pieza, con otra hora o que no validan', () => {
    const piezas: Record<string, object> = {
      '2026-12-10-5': { date: '2026-12-10', publishAt: '10:30' },
      '2026-12-10': { date: '2026-12-10', publishAt: '12:30', mala: true },
      '2026-12-10-6': { date: '2026-12-10', publishAt: '17:30' },
    };
    const falta = faltantes(t('2026-12-10T09:00'), { horas: 7, leer: (s: string) => piezas[s] ?? null, validar: (p: { mala?: boolean }) => (p.mala ? ['x'] : []) });
    expect(falta.map((f: { stem: string; problema: string }) => [f.stem, f.problema.split(':')[0]])).toEqual([
      ['2026-12-10', 'no valida'],
      ['2026-12-10-6', 'la pieza dice 2026-12-10 17'],
    ]);
    expect(reporteMd(t('2026-12-10T09:00'), [], 6)).toContain('OK');
  });
});
