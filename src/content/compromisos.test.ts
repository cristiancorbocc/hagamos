// Control de lo prometido al dueño (28/12/2026). Sin red.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { controlar } from '../../scripts/compromisos.mjs';

const hoy = (h: string) => [{ created_at: `2026-12-28T${h}:00Z`, html_url: 'https://github.com/x/1' }];
const estado = (l: { nombre: string; estado: string }[]) => Object.fromEntries(l.map((c) => [c.nombre.split(' (')[0], c.estado]));

describe('control de lo prometido', () => {
  it('el lunes mira los semanales y el envío al anunciante; los otros días, solo el diario', () => {
    const l = estado(controlar({ fecha: '2026-12-28', issues: { reporte: hoy('11:02'), 'reporte-semanal': [], 'analisis-contenido': hoy('11:15') }, resumen: false, envios: '\uFEFF28/12/2026 09:06 ART enviado x 2026-12-27' }));
    expect(l).toEqual({ 'Reporte diario': 'salió', 'Reporte semanal de visitas': 'falta', 'Análisis semanal de contenido': 'salió', 'Resumen de los lunes': 'falta', 'Reporte al anunciante': 'salió' });
    expect(controlar({ fecha: '2026-12-29', issues: { reporte: hoy('11:02') } })).toMatchObject([{ estado: 'falta' }]);
  });
  it('un envío de otra semana o una nota no cuentan, y si GitHub no contesta no se inventa una falta', () => {
    const envios = '21/12/2026 09:07 ART enviado x\n28/12/2026 ART nota: rebotó';
    const l = estado(controlar({ fecha: '2026-12-28', issues: { reporte: null }, envios }));
    expect(l['Reporte al anunciante']).toBe('falta');
    expect(l['Reporte diario']).toBe('sin dato');
  });
});
