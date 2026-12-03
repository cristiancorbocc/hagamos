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
