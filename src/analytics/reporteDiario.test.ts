import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de scripts en JavaScript
import { armarReporte, armarReporteSemanal, rangoSemana, variacion } from '../../scripts/lib/reporte-formato.mjs';

const cero = { sesiones: 0, comprometidas: 0, usuarios: 0 };
const base = {
  fecha: '2026-12-04',
  dia: { actual: { sesiones: 56, comprometidas: 51, usuarios: 47 }, previo: { sesiones: 31, comprometidas: 27, usuarios: 23 } },
  semana: { actual: { sesiones: 126, comprometidas: 112, usuarios: 100 }, previo: cero },
  eventos: { dia: { guardar: { actual: 1, previo: 0 } }, semana: {} },
  canales: [{ canal: 'Redes sociales', actual: 42, previo: 0 }],
  seo: {
    organicas: { dia: { actual: 9, previo: 1 }, semana: { actual: 10, previo: 0 } },
    gsc: { rango: '2026-11-27 a 2026-12-03', actual: { clics: 2, impresiones: 232, posicion: 25.8 }, previo: { clics: 0, impresiones: 0, posicion: 0 }, consultas: [{ query: 'rosedal', impresiones: 1, posicion: 7, clics: 1 }] },
  },
  geo: { ia: { actual: 0, previo: 0, fuentes: [] }, bing: { actual: 0, previo: 0 } },
  meta: { mes: 126, objetivo: 100000, diasRestantes: 27 },
};

describe('reporte diario', () => {
  it('compara contra el período anterior', () => {
    expect(variacion(56, 31)).toBe('▲ +81 % (56 vs 31)');
    expect(variacion(20, 40)).toBe('▼ -50 % (20 vs 40)');
    expect(variacion(3, 0)).toBe('nuevo (3 vs 0)');
    expect(variacion(0, 0)).toBe('sin cambios (0 vs 0)');
  });

  it('tiene sesiones, acciones clave, SEO y GEO, en castellano', () => {
    const md = armarReporte(base);
    for (const t of ['## Sesiones', '## Acciones clave', 'Guardar un plan', 'Compartir por WhatsApp', 'Agregar a la pantalla de inicio', '## SEO (Google)', '## GEO (inteligencias artificiales)'])
      expect(md).toContain(t);
    expect(md).toContain('viernes, 4 de diciembre');
    expect(md).toContain('(0,1 %)');
    expect(md).toContain('"rosedal": 1 aparición, posición 7,0, 1 clic');
    expect(md).not.toMatch(/\bapp\b/i);
  });

  it('muestra los clicks del patrocinio de /juegos solo si hay patrocinio', () => {
    expect(armarReporte(base)).not.toContain('Patrocinio');
    const x = (a: number, p: number) => ({ actual: a, previo: p });
    const md = armarReporte({
      ...base,
      patrocinio: {
        marca: 'Boardbuster',
        dia: { clicks: x(3, 0), personas: x(2, 0), vistas: x(40, 5) },
        semana: { clicks: x(3, 0), personas: x(2, 0), vistas: x(45, 0) },
      },
    });
    expect(md).toContain('## Patrocinio en /juegos (Boardbuster)');
    expect(md).toContain('| Clicks en la tarjeta | nuevo (3 vs 0) |');
    expect(md).toContain('| Clicks cada 100 visitas | 7,5 % | 6,7 % |');
  });

  it('avisa si el reporte del anunciante está frenado; los lunes también dice que cerró (29/12/2026)', () => {
    const x = { actual: 1, previo: 0 };
    const p = { marca: 'Boardbuster', dia: { clicks: x, personas: x, vistas: x }, semana: { clicks: x, personas: x, vistas: x } };
    const con = (controlAnunciante: object) => armarReporte({ ...base, patrocinio: p, controlAnunciante });
    expect(con({ lunes: false, semana: 's', problemas: ['las filas suman 3'] })).toMatch(/frenado[^]*- las filas suman 3/);
    expect(con({ lunes: true, semana: 'del 28/12 al 03/01', problemas: [] })).toContain('Reporte de Boardbuster (del 28/12 al 03/01):** los números cierran');
    expect(con({ lunes: false, semana: 's', problemas: [] })).not.toContain('Reporte de Boardbuster (');
  });

  it('muestra los clics por partner y dónde tocaron, también en cero (28/12/2026)', () => {
    const md = armarReporte({
      ...base,
      partners: [
        { nombre: 'Civitatis', dia: { actual: 2, previo: 0 }, semana: { actual: 3, previo: 0 }, donde: [{ id: 'lugar_tigre', clics: 3 }] },
        { nombre: 'GetYourGuide', dia: { actual: 0, previo: 0 }, semana: { actual: 0, previo: 0 }, donde: [] },
      ],
    });
    expect(md).toContain('| Civitatis | nuevo (2 vs 0) | nuevo (3 vs 0) | lugar_tigre (3) |');
    expect(md).toContain('| GetYourGuide | sin cambios (0 vs 0) | sin cambios (0 vs 0) | — |');
  });
});

describe('reporte semanal', () => {
  it('cubre la semana día por día, con acciones clave, SEO y GEO', () => {
    expect(rangoSemana('2026-11-30', '2026-12-06')).toBe('del lunes 30/11 al domingo 6/12');
    const md = armarReporteSemanal({
      desde: '2026-11-30',
      hasta: '2026-12-06',
      semana: base.semana,
      dias: [
        { fecha: '2026-11-30', actual: 1, previo: 0 },
        { fecha: '2026-12-04', actual: 56, previo: 0 },
      ],
      eventos: { compartir_whatsapp: { actual: 2, previo: 1 } },
      canales: base.canales,
      paginas: [{ pagina: 'Inicio (/)', sesiones: 40 }],
      seo: { organicas: { actual: 10, previo: 2 }, gsc: base.seo.gsc },
      geo: base.geo,
      meta: base.meta,
    });
    for (const t of ['## Día por día', '| lun 30/11 |', '## Acciones clave', 'Compartir por WhatsApp | ▲ +100 % (2 vs 1)', '## Por dónde entran', '## SEO (Google)', '## GEO (inteligencias artificiales)'])
      expect(md).toContain(t);
    expect(md).toContain('El mejor día fue el viernes, 4 de diciembre, con 56 sesiones.');
    expect(md).not.toMatch(/\bapp\b/i);
  });
});
