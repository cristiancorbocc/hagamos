import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de scripts en JavaScript
import { contarNuevos, idsDePlanes } from '../../scripts/lib/planes-nuevos.mjs';
// @ts-expect-error módulo de scripts en JavaScript
import { armarReporte } from '../../scripts/lib/reporte-formato.mjs';

// Planes nuevos del día en el reporte diario (dueño, 15/12/2026).
const lugares = (...ids: string[]) => `export const PLACE_GROUPS = [\n  { id: 'comer', label: 'Comer' },\n];\n${ids.map((id) => `  { id: '${id}', name: 'X', barrio: 'Y' },`).join('\n')}`;
const escapadas = (...slugs: string[]) => slugs.map((s) => `  {\n    slug: '${s}',\n  },`).join('\n');
const agenda = (...ev: [string, string][]) => JSON.stringify(ev.map(([id, end]) => ({ id, end })));

describe('planes nuevos del día', () => {
  it('cuenta solo los ids que no estaban, sin los grupos de filtros ni la agenda ya terminada', () => {
    const antes = idsDePlanes({
      'content/curated-events.json': agenda(['cur-a', '2026-12-20']),
      'content/events.json': agenda(['ev-1', '2026-12-10']),
      'src/places/places.ts': lugares('colon'),
      'src/escapadas/escapadas.ts': escapadas('tigre'),
      'src/escapadas/avion.ts': '',
    });
    const despues = idsDePlanes({
      'content/curated-events.json': agenda(['cur-a', '2026-12-20'], ['cur-b', '2026-12-30'], ['cur-viejo', '2026-12-01']),
      'content/events.json': agenda(['ev-2', '2026-12-14']),
      'src/places/places.ts': lugares('colon', 'barolo', 'rosedal'),
      'src/escapadas/escapadas.ts': escapadas('tigre'),
      'src/escapadas/avion.ts': escapadas('mar-del-plata'),
    }, '2026-12-14');
    expect(contarNuevos(antes, despues)).toEqual({ agenda: 2, lugares: 2, escapadas: 1, total: 5 });
  });
});

describe('reporte diario con planes nuevos', () => {
  const base = {
    fecha: '2026-12-14',
    dia: { actual: { sesiones: 1, comprometidas: 1, usuarios: 1 }, previo: { sesiones: 1, comprometidas: 1, usuarios: 1 } },
    semana: { actual: { sesiones: 1, comprometidas: 1, usuarios: 1 }, previo: { sesiones: 1, comprometidas: 1, usuarios: 1 } },
    eventos: { dia: {}, semana: {} },
    canales: [],
    seo: { organicas: { dia: { actual: 0, previo: 0 }, semana: { actual: 0, previo: 0 } }, gsc: null },
    geo: { ia: { actual: 0, previo: 0, fuentes: [] }, bing: { actual: 0, previo: 0 } },
    meta: null,
  };
  it('muestra el total y el desglose; sin datos no muestra la línea', () => {
    expect(armarReporte({ ...base, planesNuevos: { total: 1315, agenda: 50, lugares: 1264, escapadas: 1 } })).toContain(
      '**Planes nuevos en la guía:** 1.315 (agenda 50 · lugares 1.264 · escapadas 1).',
    );
    expect(armarReporte({ ...base, planesNuevos: null })).not.toContain('Planes nuevos');
  });
});
