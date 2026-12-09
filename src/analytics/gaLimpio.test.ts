import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { LIMPIO, PANTALLAS_ROBOT, SOLO_PERSONAS } from '../../scripts/lib/ga-limpio.mjs';

// Una sola definición de "visita" (dueño 08/12: solo personas; auditoría MED-02, 09/12/2026): la meta del mes y los
// reportes que la comparan cuentan lo mismo.
describe('filtro de personas compartido', () => {
  it('solo el dominio publicado, sin pantallas de robots ni ciudades de centros de datos', () => {
    expect(LIMPIO[0].filter).toEqual({ fieldName: 'hostName', stringFilter: { value: 'www.chehagamos.com' } });
    expect(PANTALLAS_ROBOT).toContain('2000x2000');
    expect(SOLO_PERSONAS).toEqual({ andGroup: { expressions: LIMPIO } });
  });

  it('el reporte de GA4 y los reportes diario y semanal lo usan, sin un filtro propio por dominio', () => {
    for (const f of ['scripts/ga-report.mjs', 'scripts/reporte-diario.mjs', 'scripts/reporte-semanal.mjs']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toContain("from './lib/ga-limpio.mjs'");
      expect(src, f).not.toContain("fieldName: 'hostName'");
    }
  });
});
