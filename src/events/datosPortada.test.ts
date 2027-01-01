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
    // Con la lista de actividades del armado: lo mismo para cada una de ellas, sin las que ya no existen.
    const ids = new Set(Object.values(a.posts).flatMap((p) => p.ids).filter((_, i) => i % 2 === 0));
    const entero = interesPorEvento(a, a.actualizado);
    const chico = interesPorEvento(interesDePortada(a, undefined, ids), a.actualizado);
    expect([...chico.keys()].sort()).toEqual([...entero.keys()].filter((id) => ids.has(id)).sort());
    for (const [id, v] of chico) expect(v).toEqual(entero.get(id));
    expect(JSON.stringify(interesDePortada(a)).length).toBeLessThanOrEqual(JSON.stringify(a).length);
  });

  it('las vistas por actividad dan lo mismo que con el archivo entero', () => {
    const ids = new Set(analytics.pages.flatMap((p) => /^\/agenda\/([^/?#]+)\/?$/.exec(p.pagePath)?.[1] ?? []));
    expect([...vistasPorEvento(vistasDePortada(analytics).pages, ids)]).toEqual([...vistasPorEvento(analytics.pages, ids)]);
  });

  it('con la lista de actividades solo quedan las páginas de esas actividades', () => {
    const pages = [{ pagePath: '/agenda/a-1', screenPageViews: 3 }, { pagePath: '/agenda/fin-de-ano', screenPageViews: 9 }, { pagePath: '/lugares/x', screenPageViews: 1 }];
    expect(vistasDePortada({ pages }, new Set(['a-1'])).pages).toEqual([{ pagePath: '/agenda/a-1', screenPageViews: 3 }]);
  });

  it('aguanta archivos vacíos', () => {
    expect(vistasDePortada({})).toEqual({ pages: [] });
    expect(interesDePortada({ actualizado: '', ventanaDias: 14, posts: {} }).posts).toEqual({});
  });
});
