import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { LIMPIO, PANTALLAS_ROBOT, SOLO_PERSONAS, firmasSospechosas } from '../../scripts/lib/ga-limpio.mjs';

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

describe('detector de robots nuevos (dueño, 20/12/2026)', () => {
  const fila = (o: Record<string, string | number>) => ({ country: 'United States', city: 'X', language: 'English', screenResolution: '430x932', sessions: 1, engagedSessions: 0, averageSessionDuration: 1, ...o });
  it('marca una firma con muchas sesiones, sin interacción y de pocos segundos', () => {
    const r = firmasSospechosas([fila({ city: 'A', sessions: 3 }), fila({ city: 'B', sessions: 2 })]);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ pantalla: '430x932', sesiones: 5, interaccion: 0 });
    expect(r[0].ciudades).toEqual(['A', 'B']);
  });
  it('no marca a la gente: interacción alta o sesiones largas', () => {
    expect(firmasSospechosas([fila({ sessions: 10, engagedSessions: 8, averageSessionDuration: 120, country: 'Argentina', language: 'Spanish' })])).toEqual([]);
    expect(firmasSospechosas([fila({ sessions: 10, averageSessionDuration: 40 })])).toEqual([]);
  });
  it('no marca grupos chicos y sí la pantalla sin tamaño', () => {
    expect(firmasSospechosas([fila({ sessions: 2 })])).toEqual([]);
    expect(firmasSospechosas([fila({ screenResolution: '0x0', sessions: 4, engagedSessions: 4, averageSessionDuration: 900 })])).toHaveLength(1);
  });
  it('0×0 está en las pantallas de robot de los reportes', () => {
    expect(PANTALLAS_ROBOT).toContain('0x0');
  });
});
