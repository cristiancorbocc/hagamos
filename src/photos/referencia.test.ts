import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from '../events/agenda';
import { PLACES, placePhotoSrc } from '../places/places';
import { ESCAPADAS } from '../escapadas/escapadas';
import { allocateEventPhotos } from './eventPhoto';
import { POOL_INDEX, REAL_POOLS } from './poolIndex';
import { CATEGORY_POOL, FAMILY_POOLS, candidatos, crearAsignador, familiaDe } from './referencia';

describe('fotos de referencia por categoría (dueño, 06/12/2026)', () => {
  it('cada tipo de plan cae en su familia', () => {
    expect(familiaDe('Museo')).toBe('museos');
    expect(familiaDe('Exposición')).toBe('museos');
    expect(familiaDe('Música')).toBe('escena');
    expect(familiaDe('Teatro')).toBe('escena');
    expect(familiaDe('Bodegón')).toBe('gastronomia');
    expect(familiaDe('Coctelería')).toBe('gastronomia');
    expect(familiaDe('Café y bar')).toBe('gastronomia');
    expect(familiaDe('Feria y mercado')).toBe('aire-libre');
    expect(familiaDe('Parque')).toBe('aire-libre');
    expect(familiaDe('Escapada')).toBe('escapadas');
  });

  it('cada familia tiene al menos 8 fotos propias del catálogo ref-*, y todas existen', () => {
    for (const fam of ['museos', 'escena', 'gastronomia', 'aire-libre', 'escapadas'] as const) {
      expect(POOL_INDEX[`ref-${fam}`]?.length ?? 0, fam).toBeGreaterThanOrEqual(8);
      for (const pool of FAMILY_POOLS[fam]) for (const n of POOL_INDEX[pool] ?? []) expect(existsSync(`public/fotos/pool/${pool}-${n}.webp`)).toBe(true);
    }
  });

  it('una foto de referencia nunca es una foto exacta (sala, lugar o escapada)', () => {
    const refPools = new Set([...Object.values(FAMILY_POOLS).flat(), ...Object.values(CATEGORY_POOL)]);
    for (const p of REAL_POOLS) expect(refPools.has(p), p).toBe(false);
  });

  it('primero el banco del tipo de actividad, después el resto de su familia', () => {
    const c = candidatos('x', 'Música');
    expect(c[0]).toMatch(/^\/fotos\/pool\/musica-/);
    expect(c.some((s) => s.includes('/ref-escena-'))).toBe(true);
    expect(new Set(c).size).toBe(c.length);
  });

  it('en una misma pantalla no se repite: 6 museos sin foto propia, 6 fotos distintas', () => {
    const a = crearAsignador({ 'ref-museos': ['01', '02', '03'], exposicion: ['01', '02', '03'] });
    const srcs = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => a.tomar(id, 'Museo')!.src);
    expect(new Set(srcs).size).toBe(6);
    // Pedirla de nuevo devuelve la misma (la tarjeta no cambia de foto al volver a dibujarse).
    expect(a.tomar('a', 'Museo')!.src).toBe(srcs[0]);
    expect(a.tomar('a', 'Museo')!.illustrative).toBe(true);
  });

  it('si la familia se agota, sigue por otra antes que repetir', () => {
    const a = crearAsignador({ 'ref-museos': ['01'], otros: ['01'] });
    expect(a.tomar('a', 'Museo')!.src).toBe('/fotos/pool/ref-museos-01.webp');
    expect(a.tomar('b', 'Museo')!.src).toBe('/fotos/pool/otros-01.webp');
    expect(a.tomar('c', 'Museo')).toBeNull();
  });

  it('con los datos reales: la vista más cargada de cada tipo tiene foto en todas las tarjetas, sin repetir', () => {
    const exact = allocateEventPhotos(AGENDA_EVENTS);
    const cats = [...new Set(AGENDA_EVENTS.map((e) => e.category))];
    // Una categoría entera en pantalla (/agenda/categoria/…, la vista más larga: Música) y la agenda general (4 por
    // categoría). Una búsqueda que traiga casi toda la agenda (más de ~225) es lo único que podría llegar a la placa.
    const general = cats.flatMap((c) => AGENDA_EVENTS.filter((e) => e.category === c).slice(0, 4));
    for (const list of [...cats.map((c) => AGENDA_EVENTS.filter((e) => e.category === c)), general]) {
      const a = crearAsignador();
      const srcs = list.map((e) => exact.get(e.id)?.src ?? a.tomar(e.id, e.category)?.src);
      expect(srcs.filter((s) => !s)).toEqual([]);
      expect(new Set(srcs).size).toBe(srcs.length);
    }
    // Todos los lugares en una sola pantalla (/lugares).
    const a = crearAsignador();
    const places = PLACES.map((p) => (p.photo !== false ? placePhotoSrc(p.id) : a.tomar(p.id, p.kind)?.src));
    expect(places.filter((s) => !s)).toEqual([]);
    expect(new Set(places).size).toBe(places.length);
    // Todas las escapadas sin foto propia, en /escapadas.
    const b = crearAsignador();
    const esc = ESCAPADAS.map((e) => b.tomar(e.slug, 'Escapada')?.src);
    expect(esc.filter((s) => !s)).toEqual([]);
  });
});
