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

  it('aguanta archivos vacíos', () => {
    expect(vistasDePortada({})).toEqual({ pages: [] });
    expect(interesDePortada({ actualizado: '', ventanaDias: 14, posts: {} }).posts).toEqual({});
  });
});
