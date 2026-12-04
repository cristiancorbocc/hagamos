import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { commonsClipsFrom, commonsSearchUrl, coverrClipsFrom, coverrSearchUrl, rankClips } from '../../scripts/social/broll.mjs';

describe('B-roll (dynamic-media-fetcher)', () => {
  it('Commons: busca solo videos y pide tamaño, licencia y autor', () => {
    const u = new URL(commonsSearchUrl('tango'));
    expect(u.searchParams.get('gsrsearch')).toBe('filetype:video tango');
    expect(u.searchParams.get('gsrnamespace')).toBe('6');
    expect(u.searchParams.get('iiprop')).toContain('extmetadata');
  });

  it('Commons: descarta lo chico y lo que no es video, y arma el crédito con autor y licencia', () => {
    const info = (title: string, height: number, mediatype = 'VIDEO') => ({
      title,
      imageinfo: [{ mediatype, width: 1920, height, url: `https://upload.wikimedia.org/${title}`, descriptionurl: `https://commons.wikimedia.org/wiki/${title}`, duration: 12, extmetadata: { Artist: { value: '<a href="x">Ana</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }],
    });
    const clips = commonsClipsFrom({ query: { pages: { 1: info('File:a.webm', 1080), 2: info('File:b.webm', 480), 3: info('File:c.jpg', 2000, 'BITMAP') } } });
    expect(clips).toHaveLength(1);
    expect(clips[0].credit).toBe('Video: Ana / Wikimedia Commons (CC BY-SA 4.0)');
  });

  it('Coverr: pide las URLs y excluye videos hechos con IA y premium', () => {
    const u = new URL(coverrSearchUrl('asado'));
    expect(u.searchParams.get('urls')).toBe('true');
    expect(u.searchParams.get('filter')).toBe('is_ai_generated:false');
    const hit = (id: string, extra: object) => ({ id, max_width: 2048, max_height: 1152, duration: 11, urls: { mp4_download: `https://cdn/${id}.mp4` }, ...extra });
    const clips = coverrClipsFrom({ hits: [hit('ok', {}), hit('ia', { is_ai_generated: true }), hit('pago', { is_premium: true }), hit('chico', { max_height: 720 })] });
    expect(clips.map((c: { id: string }) => c.id)).toEqual(['ok']);
    expect(clips[0].credit).toBe('Video: Coverr');
  });

  it('ordena primero los de 5 a 30 segundos y, entre ellos, los más altos', () => {
    const ranked = rankClips([
      { id: 'largo', height: 2160, seconds: 120 },
      { id: 'bajo', height: 1080, seconds: 10 },
      { id: 'alto', height: 1440, seconds: 8 },
    ]);
    expect(ranked.map((c: { id: string }) => c.id)).toEqual(['alto', 'bajo', 'largo']);
  });
});
