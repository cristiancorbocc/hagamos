import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos (corre en Node, no en el sitio)
import { agrupar, fechaBing, porDia, sitioDeBing } from '../../scripts/lib/bing.mjs';

const fecha = (dia: string) => `/Date(${Date.parse(`${dia}T08:00:00Z`)}-0800)/`;

describe('reporte de Bing Webmaster', () => {
  it('lee la fecha en el huso que manda Bing (ejemplo de su documentación)', () => {
    expect(fechaBing('/Date(1316156400000-0700)/')).toBe('2011-09-16');
    expect(fechaBing(fecha('2026-12-20'))).toBe('2026-12-20');
    expect(fechaBing(null)).toBeNull();
  });

  it('elige nuestro sitio verificado, con www primero, y nunca uno ajeno', () => {
    const propio = { Url: 'https://www.chehagamos.com/', IsVerified: true };
    expect(sitioDeBing([{ Url: 'https://otro.com/' }, { Url: 'https://chehagamos.com/' }, propio])).toBe(propio.Url);
    expect(sitioDeBing([{ ...propio, IsVerified: false }, { Url: 'https://no-chehagamos.com/' }])).toBeNull();
  });

  it('ordena los días y deja afuera los viejos', () => {
    const filas = [{ Date: fecha('2026-12-20'), Impressions: 9, Clicks: 1 }, { Date: fecha('2026-12-19'), Impressions: 5, Clicks: 0 }, { Date: fecha('2026-10-01'), Impressions: 99, Clicks: 9 }];
    expect(porDia(filas, '2026-11-25')).toEqual([{ dia: '2026-12-19', impresiones: 5, clics: 0 }, { dia: '2026-12-20', impresiones: 9, clics: 1 }]);
  });

  it('junta las semanas de una búsqueda y pesa la posición por impresiones', () => {
    const q = (Query: string, dia: string, Impressions: number, Clicks: number, AvgImpressionPosition: number) => ({ Query, Date: fecha(dia), Impressions, Clicks, AvgImpressionPosition });
    const r = agrupar([q('a', '2026-12-12', 30, 0, 4), q('a', '2026-12-19', 10, 1, 8), q('b', '2026-12-19', 90, 0, -1), q('vieja', '2026-10-01', 500, 9, 1)], '2026-11-25');
    expect(r).toEqual([{ clave: 'a', impresiones: 40, clics: 1, posicion: 5 }, { clave: 'b', impresiones: 90, clics: 0, posicion: null }]);
  });
});
