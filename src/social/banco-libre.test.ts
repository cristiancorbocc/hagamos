import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { entryFrom, merge, pickVariant, rank, videoSearchUrl } from '../../scripts/social/banco-libre.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { LIBRE, fotoLibreApta, validatePost } from '../../scripts/social/validate.mjs';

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
  it('las fotos del banco van sin crédito y solo si alguien las miró y marcó "apto"', () => {
    const base = JSON.parse(readFileSync('content/social/ejemplos/cuenta.json', 'utf8'));
    const banco = JSON.parse(readFileSync('content/social/banco/libre.json', 'utf8')).medios;
    const apta = banco.find((m: { apto: boolean }) => m.apto).foto;
    const noApta = banco.find((m: { apto: boolean }) => !m.apto).foto;
    expect(fotoLibreApta(apta)).toBe(true);
    const con = (foto: string, credit?: string) => ({ ...base, slides: base.slides.map((s: { kind: string }) => (s.kind === 'item' ? { ...s, photo: foto, credit } : s)) });
    expect(validatePost(con(apta)).join(' ')).not.toMatch(/apto|crédito/);
    expect(validatePost(con(noApta)).join(' ')).toMatch(/no está marcada "apto"/);
    expect(validatePost(con(apta, 'Foto: x')).join(' ')).toMatch(/no llevan crédito/);
    // Ninguna toma de Pixabay se presenta como un lugar de Buenos Aires.
    expect(banco.every((m: { lugar: unknown }) => m.lugar === null)).toBe(true);
  });
});
