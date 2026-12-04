import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { entryFrom, merge, pickVariant, rank, videoSearchUrl } from '../../scripts/social/banco-libre.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { LIBRE, SIN_CREDITOS, validatePost } from '../../scripts/social/validate.mjs';

const hit = (id: number, w: number, h: number, extra = {}) => ({
  id,
  pageURL: `https://pixabay.com/videos/x-${id}/`,
  tags: 'buenos aires, city',
  duration: 12,
  videos: { large: { url: `https://cdn.pixabay.com/video/a/${id}_large.mp4`, width: w * 2, height: h * 2, size: 90e6 }, medium: { url: `https://cdn.pixabay.com/video/a/${id}_medium.mp4`, width: w, height: h, size: 20e6 }, small: { url: 's', width: 640, height: 360, size: 3e6 } },
  ...extra,
});

describe('banco sin créditos (Pixabay)', () => {
  it('busca videos con alto mínimo y sin mostrar la clave en ningún lado más que la URL', () => {
    const u = new URL(videoSearchUrl('k', 'obelisco buenos aires'));
    expect(u.origin + u.pathname).toBe('https://pixabay.com/api/videos/');
    expect(u.searchParams.get('min_height')).toBe('1080');
    expect(u.searchParams.get('safesearch')).toBe('true');
  });
  it('elige la versión más liviana que todavía tiene 1080 px del lado corto', () => {
    expect(pickVariant(hit(1, 1920, 1080))!.url).toContain('_medium');
    expect(pickVariant(hit(2, 1280, 720))!.url).toContain('_large');
    expect(pickVariant({ videos: { small: { url: 's', width: 640, height: 360 } } })).toBeNull();
  });
  it('arma la entrada sin lugar confirmado, verticales primero y sin repetir clips entre búsquedas', () => {
    const h = entryFrom(hit(10, 1920, 1080), 'Puerto Madero');
    const v = entryFrom(hit(11, 1080, 1920), 'Puerto Madero');
    expect(h).toMatchObject({ id: 'px-10-puerto-madero', foto: '/fotos/libres/px-10-puerto-madero.jpg', lugar: null, vertical: false });
    expect(LIBRE.test(h.foto)).toBe(true);
    expect(rank([h, v])[0].id).toBe('px-11-puerto-madero');
    const again = entryFrom(hit(10, 1920, 1080), 'rio de la plata');
    expect(merge([h], [again, v]).map((e: { id: string }) => e.id)).toEqual(['px-10-puerto-madero', 'px-11-puerto-madero']);
  });
  it('desde el 05/12 las redes no usan fotos de Commons y las del banco no llevan crédito en pantalla', () => {
    const base = JSON.parse(readFileSync('content/social/ejemplos/cuenta.json', 'utf8'));
    const nueva = { ...base, date: SIN_CREDITOS, publishAt: '12:30' };
    expect(validatePost(nueva).join(' ')).toMatch(/sin créditos visibles/);
    const libres = {
      ...nueva,
      slides: nueva.slides.map((s: { kind: string; photo?: string }, i: number) => (s.kind === 'item' ? { ...s, photo: `/fotos/libres/px-${i}-x.jpg`, credit: undefined } : s)),
    };
    expect(validatePost(libres)).toEqual([]);
    const conCredito = { ...libres, slides: libres.slides.map((s: { kind: string }) => (s.kind === 'item' ? { ...s, credit: 'Foto: x' } : s)) };
    expect(validatePost(conCredito).join(' ')).toMatch(/no llevan crédito/);
  });
});
