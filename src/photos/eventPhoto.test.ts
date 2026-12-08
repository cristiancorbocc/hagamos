import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { POSTS } from '../blog/posts';
import { AGENDA_EVENTS } from '../events/agenda';
import { PLACE_PHOTOS } from '../places/photos';
import { PLACES, placePhotoSrc } from '../places/places';
import { postCover } from './covers';
import { allocateEventPhotos, poolSrc } from './eventPhoto';
import { POOL_CREDITS } from './poolCredits';

const ev = (id: string, category: string, venue = '', start = '2026-12-10') => ({ id, category, venue, start });

describe('fotos de la agenda: relacionadas y nunca repetidas', () => {
  const index = { 'sala-teatro-colon': ['01'], teatro: ['01', '02'], musica: [] };

  it('foto exacta solo de la sala real, sin repetir; el resto va con foto de referencia', () => {
    const map = allocateEventPhotos([ev('a', 'Teatro', 'Teatro Colón'), ev('b', 'Teatro', 'Teatro Colón'), ev('c', 'Teatro')], index);
    expect(map.get('a')).toEqual({ src: poolSrc('sala-teatro-colon', '01'), illustrative: false });
    // La sala tiene una sola foto: la segunda función y la de una sala sin banco no tienen foto exacta.
    expect(map.has('b')).toBe(false);
    expect(map.has('c')).toBe(false);
  });

  it('con la agenda real: cada foto existe y ninguna se repite', () => {
    const srcs = [...allocateEventPhotos(AGENDA_EVENTS).values()].map((p) => p.src);
    expect(new Set(srcs).size).toBe(srcs.length);
    for (const s of srcs) expect(existsSync(`public${s}`), s).toBe(true);
  });
});

describe('ninguna foto se repite en todo el sitio', () => {
  it('lugares, actividades, portadas del blog y accesos del inicio usan imágenes distintas', () => {
    const all = [
      ...PLACES.filter((p) => p.photo !== false).map((p) => placePhotoSrc(p.id)),
      ...[...allocateEventPhotos(AGENDA_EVENTS).values()].map((p) => p.src),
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
