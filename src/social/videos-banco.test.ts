import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { clipsFrom, searchUrl } from '../../scripts/social/videos-banco.mjs';

describe('banco de videos (Pixabay)', () => {
  it('arma la búsqueda en alta y sin contenido sensible', () => {
    const u = new URL(searchUrl('k', 'buenos aires'));
    expect(u.searchParams.get('q')).toBe('buenos aires');
    expect(u.searchParams.get('min_width')).toBe('1920');
    expect(u.searchParams.get('safesearch')).toBe('true');
  });
  it('se queda con el archivo más grande que alcanza para un vertical y suma el crédito', () => {
    const data = {
      hits: [
        { id: 1, pageURL: 'p1', tags: 'río', duration: 12, user: 'ana', videos: { large: { url: 'L', width: 3840, height: 2160 }, medium: { url: 'M', width: 1920, height: 1080 } } },
        { id: 2, pageURL: 'p2', tags: 'calle', duration: 8, user: 'beto', videos: { large: { url: '', width: 0, height: 0 }, medium: { url: 'M2', width: 1280, height: 720 } } },
      ],
    };
    expect(clipsFrom(data)).toEqual([{ id: 1, page: 'p1', tags: 'río', seconds: 12, url: 'L', width: 3840, height: 2160, thumb: undefined, credit: 'Video: ana / Pixabay' }]);
  });
});

describe('video con clips filmados', () => {
  it('recorta el clip a vertical desde su segundo de inicio y cuenta bien las entradas para la música', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { formatArgs } = await import('../../scripts/social/video.mjs');
    const segs = [
      { bg: 'a.jpg', clip: { start: 10.5 }, clipFile: 'c.mp4', overlay: 'a.png', seconds: 4, motion: 'in', slide: 0 },
      { bg: 'b.jpg', overlay: 'b.png', seconds: 4, motion: 'out', slide: 1 },
    ];
    const args: string[] = formatArgs(segs, 'out.mp4', { music: 'm.mp3' });
    expect(args.slice(1, 5)).toEqual(['-ss', '10.5', '-i', 'c.mp4']);
    const fc = args[args.indexOf('-filter_complex') + 1]!;
    expect(fc).toContain('crop=1080:1920');
    expect(fc).toContain('[4:a]');
  });
  it('la publicación con clip pide que el video sea de Pixabay (el crédito ya no va en pantalla)', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { formatoErrors } = await import('../../scripts/social/formatPlan.mjs');
    const item = (video: unknown) => ({ kind: 'item', title: 't', photo: '/lugares/x.webp', video });
    const post = (video: unknown) => ({ formato: 'paseo', instagram: { format: 'reel' }, slides: [item(video), { ...item(undefined), photo: '/lugares/y.webp' }, { ...item(undefined), photo: '/lugares/z.webp' }] });
    expect(formatoErrors(post({ url: 'https://otro.com/v.mp4', credit: 'x' })).join(' ')).toMatch(/Pixabay/);
    expect(formatoErrors(post({ url: 'https://cdn.pixabay.com/video/2018/11/12/19309-300877493_large.mp4', credit: 'Video: a / Pixabay' }))).toEqual([]);
  });
});
