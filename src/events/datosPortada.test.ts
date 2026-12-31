import { describe, expect, it } from 'vitest';
import interes from '../../content/agenda/interes.json';
import analytics from '../../content/analytics/latest.json';
import { interesDePortada, vistasDePortada } from './datosPortada';
import { vistasPorEvento } from './destacados';
import { interesPorEvento, type InteresArchivo } from './interes';

describe('datos de la portada achicados al armar el sitio', () => {
  it('el interés por actividad da lo mismo que con el archivo entero', () => {
    const a = interes as InteresArchivo;
    expect([...interesPorEvento(interesDePortada(a), a.actualizado)]).toEqual([...interesPorEvento(a, a.actualizado)]);
    expect(JSON.stringify(interesDePortada(a)).length).toBeLessThanOrEqual(JSON.stringify(a).length);
  });

  it('las vistas por actividad dan lo mismo que con el archivo entero', () => {
    const ids = new Set(analytics.pages.flatMap((p) => /^\/agenda\/([^/?#]+)\/?$/.exec(p.pagePath)?.[1] ?? []));
    expect([...vistasPorEvento(vistasDePortada(analytics).pages, ids)]).toEqual([...vistasPorEvento(analytics.pages, ids)]);
  });

  it('con los ids de la agenda, saca las páginas que no son fichas y las vistas dan lo mismo', () => {
    const pages = [
      { pagePath: '/agenda/hoy', screenPageViews: 177 },
      { pagePath: '/agenda/cur-uno', screenPageViews: 8 },
      { pagePath: '/agenda/cur-terminado', screenPageViews: 5 },
      { pagePath: '/agenda/categoria/musica', screenPageViews: 155 },
    ];
    const ids = new Set(['cur-uno']);
    expect(vistasDePortada({ pages }, ids).pages).toEqual([{ pagePath: '/agenda/cur-uno', screenPageViews: 8 }]);
    expect([...vistasPorEvento(vistasDePortada({ pages }, ids).pages, ids)]).toEqual([...vistasPorEvento(pages, ids)]);
  });

  it('aguanta archivos vacíos', () => {
    expect(vistasDePortada({})).toEqual({ pages: [] });
    expect(interesDePortada({ actualizado: '', ventanaDias: 14, posts: {} }).posts).toEqual({});
  });
});
