import { describe, expect, it } from 'vitest';
import { armarReporteBusquedas } from './insights';

const base = { desde: '2026-12-14', hasta: '2026-12-20', tipos: [], barrios: [], cuando: [], idiomas: [] };

describe('reporte de búsquedas (dueño, 21/12/2026)', () => {
  it('muestra solo lo que buscaron 3 personas o más; lo demás se cuenta sin mostrarse', () => {
    const { markdown, resumen } = armarReporteBusquedas({
      ...base,
      terminos: [
        { eventName: 'no_results', termino: 'donde dormir en palermo', busquedas: 6, personas: 4 },
        { eventName: 'no_results', termino: 'el telefono de mi tia', busquedas: 1, personas: 1 },
        { eventName: 'no_results', termino: '(oculto)', busquedas: 2, personas: 2 },
        { eventName: 'site_search', termino: 'tango', busquedas: 9, personas: 7 },
      ],
    });
    expect(markdown).toContain('| donde dormir en palermo | 4 | 6 |');
    expect(markdown).toContain('| tango | 7 | 9 |');
    expect(markdown).not.toContain('mi tia');
    expect(markdown).toContain('Quedaron sin mostrar 1 búsquedas');
    expect(resumen).toMatchObject({ total: 18, sinResultado: 9 });
  });

  it('las facetas se suman y dicen cuántas quedaron sin resultado', () => {
    const { markdown } = armarReporteBusquedas({
      ...base,
      terminos: [],
      barrios: [
        { eventName: 'site_search', valor: 'villa-crespo', busquedas: 5 },
        { eventName: 'no_results', valor: 'villa-crespo', busquedas: 2 },
      ],
      cuando: [{ eventName: 'site_search', valor: 'finde', busquedas: 3 }],
    });
    expect(markdown).toContain('| villa crespo | 7 | 2 |');
    expect(markdown).toContain('| Este finde | 3 | 0 |');
  });
});
