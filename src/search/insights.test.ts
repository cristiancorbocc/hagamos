import { describe, expect, it } from 'vitest';
import { MUESTRA_MINIMA, TIPO_NOMBRE, armarReporteBusquedas, esSenalFirme, wilsonPiso } from './insights';
import { TIPOS } from './interpretar';

it('los nombres de tipo del reporte coinciden con los del intérprete', () => {
  expect(TIPO_NOMBRE).toEqual(Object.fromEntries(TIPOS.map((t) => [t.clave, t.etiqueta])));
});

const base = { desde: '2026-11-23', hasta: '2026-12-20', tipos: [], barrios: [], cuando: [], idiomas: [], combinaciones: [] };

describe('reporte de búsquedas (dueño, 21/12/2026)', () => {
  it('muestra solo lo que buscaron 3 personas o más; lo demás se cuenta sin mostrarse', () => {
    const { markdown, resumen } = armarReporteBusquedas({
      ...base,
      personasQueBuscaron: 50,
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

  it('las facetas se suman, dicen cuántas quedaron sin resultado y usan el nombre del tipo', () => {
    const { markdown } = armarReporteBusquedas({
      ...base,
      personasQueBuscaron: 50,
      terminos: [],
      tipos: [{ eventName: 'site_search', valor: 'comer', busquedas: 4 }],
      barrios: [
        { eventName: 'site_search', valor: 'villa-crespo', busquedas: 5 },
        { eventName: 'no_results', valor: 'villa-crespo', busquedas: 2 },
      ],
      cuando: [{ eventName: 'site_search', valor: 'finde', busquedas: 3 }],
    });
    expect(markdown).toContain('| villa crespo | 7 | 2 |');
    expect(markdown).toContain('| Este finde | 3 | 0 |');
    expect(markdown).toContain('| Para comer | 4 | 0 |');
  });
});

describe('significancia estadística (dueño, 21/12/2026)', () => {
  it('piso de Wilson al 95 %: valores conocidos', () => {
    expect(wilsonPiso(0, 100)).toBe(0);
    expect(wilsonPiso(50, 100)).toBeCloseTo(0.4038, 3);
    expect(wilsonPiso(20, 400)).toBeCloseTo(0.0326, 3);
  });

  it('señal firme: 10 personas como mínimo y piso de 2 % o más', () => {
    expect(esSenalFirme(9, 100)).toBe(false); // pocas personas
    expect(esSenalFirme(10, 400)).toBe(false); // 2,5 % observado, piso 1,4 %
    expect(esSenalFirme(20, 400)).toBe(true); // 5 % observado, piso 3,3 %
  });

  it('con muestra chica nada se marca para armar guías, aunque una búsqueda sea muy repetida', () => {
    const { markdown, resumen } = armarReporteBusquedas({
      ...base,
      personasQueBuscaron: 120,
      terminos: [{ eventName: 'no_results', termino: 'hoteles en palermo', busquedas: 40, personas: 30 }],
    });
    expect(markdown).toContain(`TODAVÍA NO ALCANZA** (120 de ${MUESTRA_MINIMA} personas)`);
    expect(markdown).toContain('_Esperando muestra suficiente._');
    expect(resumen).toMatchObject({ muestraLista: false, senalFirme: { combinaciones: [], sinResultado: [] } });
  });

  it('con muestra lista, solo las filas firmes pasan a "Para armar guías y páginas"', () => {
    const { markdown, resumen } = armarReporteBusquedas({
      ...base,
      personasQueBuscaron: 600,
      terminos: [
        { eventName: 'no_results', termino: 'hoteles en palermo', busquedas: 45, personas: 30 },
        { eventName: 'no_results', termino: 'kayak', busquedas: 6, personas: 5 },
      ],
      combinaciones: [
        { eventName: 'site_search', tipo: 'parrilla', barrio: 'palermo', busquedas: 50, personas: 35 },
        { eventName: 'no_results', tipo: 'parrilla', barrio: 'palermo', busquedas: 4, personas: 3 },
      ],
    });
    expect(markdown).toContain('**Muestra: LISTA**');
    expect(markdown).toContain('- **Parrilla en palermo**: 35 personas (4 búsquedas sin resultado).');
    expect(markdown).toContain('- **"hoteles en palermo"** sin resultado: 30 personas.');
    expect(markdown).not.toContain('**"kayak"**');
    expect((resumen.senalFirme as { sinResultado: unknown[] }).sinResultado).toHaveLength(1);
  });
});
