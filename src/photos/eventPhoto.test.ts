import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { POSTS } from '../blog/posts';
import { AGENDA_EVENTS } from '../events/agenda';
import { PLACE_GALLERY } from '../places/gallery';
import { PLACE_PHOTOS } from '../places/photos';
import { PLACES, placePhotoSrc } from '../places/places';
import { postCover } from './covers';
import { allocateEventPhotos, eventPhoto, fichaDeSala, poolSrc, VENUE_FICHAS } from './eventPhoto';
import { POOL_CREDITS } from './poolCredits';
import { crearAsignador } from './referencia';

const ev = (id: string, category: string, venue = '', start = '2026-12-10') => ({ id, category, venue, start });

describe('fotos de la agenda: relacionadas y nunca repetidas', () => {
  const index = { 'sala-teatro-colon': ['01'], teatro: ['01', '02'], musica: [] };

  it('foto exacta solo de la sala real, sin repetir; el resto va con foto de referencia', () => {
    const map = allocateEventPhotos([ev('a', 'Teatro', 'Teatro Colón'), ev('b', 'Teatro', 'Teatro Colón'), ev('c', 'Teatro')], index);
    expect(map.get('a')).toEqual({ src: poolSrc('sala-teatro-colon', '01'), illustrative: false });
    // La sala tiene una sola foto propia: la segunda función usa las de la ficha; una sala sin banco ni ficha, nada.
    expect(map.get('b')).toMatchObject({ src: '/lugares/teatro-colon.webp', illustrative: false });
    expect(map.get('b')!.opciones).toHaveLength(2);
    expect(map.has('c')).toBe(false);
  });

  it('un plan que se entiende por lo que se hace lleva la foto de su actividad, con aviso de ilustrativa (29/12/2026)', () => {
    const banco = { 'plan-rollers': ['01'], 'plan-inflables': ['01'], 'sala-la-rural': ['01'] };
    const map = allocateEventPhotos([ev('linda-patinday-de-blanco', 'Deporte', 'Puerto Madero'), ev('cur-blow-up-reloaded', 'Exposición', 'La Rural'), ev('z', 'Feria', 'La Rural')], banco);
    expect(map.get('linda-patinday-de-blanco')).toEqual({ src: poolSrc('plan-rollers', '01'), illustrative: true });
    expect(map.get('cur-blow-up-reloaded')).toEqual({ src: poolSrc('plan-inflables', '01'), illustrative: true });
    expect(map.get('z')).toMatchObject({ src: poolSrc('sala-la-rural', '01'), illustrative: false });
  });

  it('con la agenda real: cada foto existe y ninguna propia se repite', () => {
    const srcs = [...allocateEventPhotos(AGENDA_EVENTS).values()].filter((p) => !p.opciones).map((p) => p.src);
    expect(new Set(srcs).size).toBe(srcs.length);
    for (const s of srcs) expect(existsSync(`public${s}`), s).toBe(true);
  });
});

describe('ninguna foto se repite en todo el sitio', () => {
  it('lugares, actividades, portadas del blog y accesos del inicio usan imágenes distintas', () => {
    const all = [
      ...PLACES.filter((p) => p.photo !== false).map((p) => placePhotoSrc(p.id)),
      // Las de la ficha se comparten a propósito (dueño, 22/12/2026); que no se repitan en pantalla se prueba abajo.
      ...[...allocateEventPhotos(AGENDA_EVENTS).values()].filter((p) => !p.opciones).map((p) => p.src),
      ...POSTS.filter((p) => p.status === 'published').map((p) => postCover(p.slug)),
      poolSrc('home-familia', '01'),
      poolSrc('home-visita', '01'),
      poolSrc('home-lugares', '01'),
    ];
    const dupes = all.filter((s, i) => s !== null && all.indexOf(s) !== i);
    expect(dupes).toEqual([]);
  });

  it('cada guía publicada tiene su portada propia', () => {
    for (const p of POSTS.filter((x) => x.status === 'published')) expect(postCover(p.slug), p.slug).not.toBeNull();
  });

  it('tampoco se repite la imagen de origen (el mismo archivo de Commons con otro nombre)', () => {
    const files = [...Object.values(PLACE_PHOTOS), ...Object.values(POOL_CREDITS)].map((c) => c.file);
    expect(files.filter((f, i) => files.indexOf(f) !== i)).toEqual([]);
    const onDisk = readdirSync('public/fotos/pool').map((f) => f.replace('.webp', ''));
    expect(onDisk.sort()).toEqual(Object.keys(POOL_CREDITS).sort());
  });
});

describe('foto de la ficha de la sala en los planes (dueño, 22/12/2026)', () => {
  it('cada ficha existe, tiene foto exacta con crédito y sus fotos de galería también', () => {
    for (const [, id, galeria] of VENUE_FICHAS) {
      const p = PLACES.find((x) => x.id === id);
      expect(p && p.photo !== false && !p.photoIllustrative && PLACE_PHOTOS[id], id).toBeTruthy();
      expect(existsSync(`public${placePhotoSrc(id)}`), id).toBe(true);
      for (const n of galeria) {
        const src = placePhotoSrc(`galeria/${id}-${n}`);
        expect(PLACE_GALLERY[id]?.some((g) => g.src === src) && existsSync(`public${src}`), src).toBe(true);
      }
    }
  });

  it('no confunde salas parecidas y deja afuera las fichas con otra banda en la foto', () => {
    expect(fichaDeSala('Teatro Vorterix')).toBe('teatro-vorterix');
    for (const v of ['The Cavern Club (Paseo La Plaza)', 'Colón Fábrica', 'Teatro Flores', 'Teatro San Martín', 'Bar Plaza Dorrego', '', undefined]) expect(fichaDeSala(v), v).toBeUndefined();
  });

  it('en una misma pantalla ninguna foto de ficha se repite, ni con la de un lugar ya mostrado', () => {
    const a = crearAsignador();
    a.marcar(placePhotoSrc('konex'));
    const vistas = AGENDA_EVENTS.flatMap((e) => {
      const p = eventPhoto(e, AGENDA_EVENTS);
      return p?.opciones ? [a.tomarFicha(e.id, p.opciones)?.src] : [];
    }).filter(Boolean);
    expect(vistas.length).toBeGreaterThan(0);
    expect(new Set(vistas).size).toBe(vistas.length);
    expect(vistas).not.toContain(placePhotoSrc('konex'));
  });

  it('una sala sin ficha comparte su banco cuando no alcanza, y nunca repite en pantalla (23/12/2026)', () => {
    const plan = (n: number) => ({ id: `m${n}`, venue: 'Movistar Arena', category: 'Música' as const, start: `2027-01-0${n}` });
    const m = allocateEventPhotos([1, 2, 3, 4].map(plan), { 'sala-movistar': ['01', '02'] });
    expect([1, 2, 3, 4].every((n) => m.get(`m${n}`)?.opciones?.length === 2)).toBe(true);
    const a = crearAsignador();
    const vistas = [1, 2, 3, 4].map((n) => a.tomarFicha(`m${n}`, m.get(`m${n}`)!.opciones!)?.src).filter(Boolean);
    expect(new Set(vistas).size).toBe(2);
    expect(vistas).toHaveLength(2);
  });

  it('la misma tarjeta conserva su foto y una lista de adentro mira lo que ya se ve afuera', () => {
    const afuera = crearAsignador();
    const adentro = crearAsignador(undefined, afuera);
    expect(afuera.tomarFicha('a', ['1', '2'])!.src).toBe('1');
    expect(afuera.tomarFicha('a', ['1', '2'])!.src).toBe('1');
    expect(adentro.tomarFicha('b', ['1', '2'])!.src).toBe('2');
    expect(adentro.tomarFicha('c', ['1', '2'])).toBeNull();
  });
});

describe('la imagen principal del inicio', () => {
  it('se arma con fotos propias del banco, no con las de los lugares', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('scripts/hero-image.mjs', 'utf8');
    expect(src).toContain('public/fotos/pool/');
    expect(src).not.toContain('public/lugares/');
  });
});

describe('foto del organizador (dueño, 08/12/2026)', () => {
  it('gana sobre la foto de sala y no es ilustrativa', () => {
    const ev = { id: 'x', venue: 'Teatro Colón', category: 'Música', start: '2026-12-10', foto: '/fotos/agenda/x.webp', sourceName: 'Galería X' };
    expect(allocateEventPhotos([ev], { 'sala-teatro-colon': ['1'] }).get('x')).toEqual({ src: '/fotos/agenda/x.webp', illustrative: false, credito: 'Imagen: Galería X' });
  });
});
