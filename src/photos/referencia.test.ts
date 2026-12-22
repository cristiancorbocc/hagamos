import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from '../events/agenda';
import { PLACES, placePhotoSrc } from '../places/places';
import { PLACE_PHOTOS } from '../places/photos';
import { ESCAPADAS } from '../escapadas/escapadas';
import { allocateEventPhotos } from './eventPhoto';
import { FOTOS_REVISADAS, personaSinRevisar, senalesDePersona } from './personas';
import { POOL_CREDITS } from './poolCredits';
import { POOL_INDEX, REAL_POOLS } from './poolIndex';
import { CATEGORY_POOL, FAMILY_POOLS, candidatos, crearAsignador, VENTANA_SIN_REPETIR, familiaDe } from './referencia';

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
      // Igual que `useCardImage`: la propia; si es de la ficha, una que no esté a la vista; si no, una de referencia.
      const srcs = list.map((e) => {
        const p = exact.get(e.id);
        const propia = p?.opciones ? a.tomarFicha(e.id, p.opciones) : p;
        return (propia ?? a.tomar(e.id, e.category))?.src;
      });
      expect(srcs.filter((s) => !s)).toEqual([]);
      // Sin repetir en pantalla: entre dos tarjetas con la misma foto hay al menos 48 (17/12/2026, agenda de +800).
      for (let i = 0; i < srcs.length; i++) {
        const otra = srcs.indexOf(srcs[i], i + 1);
        if (otra !== -1) expect(otra - i).toBeGreaterThanOrEqual(VENTANA_SIN_REPETIR);
      }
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

describe('fotos de referencia sin personas reconocibles (dueño, 09/12/2026; CON-01)', () => {
  // Los bancos "illustrative" de scripts/photo-pool.json (los mismos que revisa el robot) y los lugares con foto
  // ilustrativa: todas las fotos que el sitio muestra con el rótulo "Foto ilustrativa".
  const cfg = JSON.parse(readFileSync('scripts/photo-pool.json', 'utf8')) as { pools: Record<string, { illustrative?: boolean }> };
  const ilustrativos = Object.entries(cfg.pools)
    .filter(([, p]) => p.illustrative)
    .map(([k]) => k);
  const deReferencia: [string, string][] = [
    ...ilustrativos.flatMap((pool) =>
      (POOL_INDEX[pool] ?? []).flatMap((n): [string, string][] => {
        const c = POOL_CREDITS[`${pool}-${n}`];
        return c ? [[`${pool}-${n}`, c.file]] : [];
      }),
    ),
    ...PLACES.flatMap((p): [string, string][] => {
      const c = p.photoIllustrative ? PLACE_PHOTOS[p.id] : undefined;
      return c ? [[`lugar ${p.id}`, c.file]] : [];
    }),
  ];

  it('cada banco de referencia está marcado como ilustrativo, así el robot le aplica el control de personas', () => {
    for (const pool of new Set([...Object.values(FAMILY_POOLS).flat(), ...Object.values(CATEGORY_POOL)])) {
      expect(cfg.pools[pool]?.illustrative, pool).toBe(true);
    }
    expect(deReferencia.length).toBeGreaterThan(400);
  });

  it('ninguna foto de referencia nombra a una persona, salvo las revisadas a mano con su motivo', () => {
    const conSenales = deReferencia.map(([id, file]) => ({ id, file, senales: personaSinRevisar(file) })).filter((x) => x.senales.length);
    expect(conSenales).toEqual([]);
  });

  it('cada foto revisada a mano tiene su motivo con fecha', () => {
    // Una revisada que dejó de usarse no frena nada (si vuelve, la revisión sigue valiendo): así un curador que cambia
    // una ilustrativa por la foto exacta no rompe el check.
    for (const [file, motivo] of Object.entries(FOTOS_REVISADAS)) {
      expect(file).toMatch(/\.(jpe?g|png|webp|tiff?)$/i);
      expect(motivo, file).toMatch(/\S.{20,}\(\d{2}\/\d{2}\/\d{4}\)\.$/);
    }
  });

  it('el detector marca artistas y grupos, y deja pasar lugares y objetos', () => {
    const conPersona = [
      'Pitbull (7906563048).jpg',
      'Taio Cruz (7906545350).jpg',
      'Rammstein concert lights.jpg',
      'Sokolov recital.jpg',
      'Asyl en concert (3493849930).jpg',
      "Liberace's Steinway grand piano - Liberace Museum.jpg",
      "Drumstick Chang's drum kit.jpg",
      'Ana Pauls en "La decisión de Yanina".jpg',
      'Local rock band performs under vibrant stage lights.jpg',
      'Lady Docker at the races.jpg',
      'Dan & the Basses at the club.jpg',
      'Mirta Wons.jpg',
      'Madan moksham artists after drama performance.jpg',
      'Jazz band on the bandstand.jpg',
    ];
    for (const t of conPersona) expect(senalesDePersona(t), t).not.toEqual([]);
    const sinPersona = [
      "New Year's Eve fireworks.jpg",
      'Outdoor Concert Stage.jpg',
      'Hibiya Open-Air Concert Hall.JPG',
      "Saint Mary's Church.jpg",
      "Child's hand holding a spoon over a plate.jpg",
      'Plaza San Martín.jpg',
      'Museo José Hernández.jpg',
      'Paramount Theatre Seating View (empty).jpg',
      'Cedar Point Pinball Machines (14847892452).jpg',
      'Beer taps (2013)-01.jpg',
      // Glorietas: "band" es el edificio, no un grupo (09/12/2026).
      'Band Shell at the park.jpg',
      'Band Rotunda in the gardens.jpg',
      'Band-stand by the lake.jpg',
    ];
    for (const t of sinPersona) expect(senalesDePersona(t), t).toEqual([]);
  });
});
