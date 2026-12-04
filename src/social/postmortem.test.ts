import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { matchByTime, observations, parseCsv, patterns, postmortemMarkdown, verdict } from '../../scripts/social/postmortem.mjs';

const post = (date: string, publishAt: string, formato: string, title: string) => ({ date, publishAt, formato, tiktok: { title }, slides: [{ title }] });
const now = new Date('2026-12-06T12:00:00-03:00');

describe('post-mortem de redes (analytics-postmortem)', () => {
  it('lee CSV con comillas y columnas en cualquier orden', () => {
    const rows = parseCsv('Fecha,Red,Vistas,"Comentarios"\n2026-12-02,tiktok,455,"3"\n');
    expect(rows).toEqual([{ fecha: '2026-12-02', red: 'tiktok', vistas: '455', comentarios: '3' }]);
  });

  it('solo cuenta publicaciones con 48 h y usa el CSV cuando la API no trae el video', () => {
    const entries = [
      { stem: 'a', post: post('2026-12-02', '12:30', 'placas', 'Cinco planes') },
      { stem: 'b', post: post('2026-12-03', '08:00', 'versus', 'A o B') },
      { stem: 'c', post: post('2026-12-05', '12:30', 'paseo', 'Muy nueva') },
    ];
    const tt = [{ title: 'Cinco planes que no son un museo', view_count: 500, like_count: 20, comment_count: 2, share_count: 3 }];
    const csv = [{ fecha: '2026-12-03', hora: '08:00', red: 'TikTok', vistas: '100', likes: '1', comentarios: '0', compartidos: '0', guardados: '1' }];
    const obs = observations(entries, tt, csv, now);
    expect(obs.map((o: { stem: string; views: number }) => [o.stem, o.views])).toEqual([
      ['a', 500],
      ['b', 100],
    ]);
  });

  it('compara cada formato contra el promedio y no saca conclusiones con pocas publicaciones', () => {
    const obs = [
      ...[600, 500, 700].map((views) => ({ post: { formato: 'placas' }, views, inter: 10 })),
      ...[100, 200, 150].map((views) => ({ post: { formato: 'versus' }, views, inter: 2 })),
      { post: { formato: 'paseo' }, views: 900, inter: 30 },
    ];
    const { out } = patterns(obs);
    const byValue = Object.fromEntries(out.formato.map((g: { value: string }) => [g.value, g]));
    expect(verdict(byValue.placas)).toBe('gana: repetir y escalar');
    expect(verdict(byValue.versus)).toBe('pierde: probar otra cosa');
    expect(verdict(byValue.paseo)).toBe('pista (pocas publicaciones)');
    expect(postmortemMarkdown(patterns(obs), now)).toContain('| placas | 3 | 600 |');
  });

  it('une por la hora los videos de TikTok que llegan sin título', () => {
    const at = Date.parse('2026-12-03T17:30:00-03:00') / 1000;
    const videos = [
      { title: '', create_time: at + 2 * 3600, view_count: 90 },
      { title: '', create_time: at + 20 * 60, view_count: 150 },
      { title: '', create_time: at + 5 * 3600, view_count: 1 },
    ];
    expect(matchByTime(post('2026-12-03', '17:30', 'paseo', 'x'), videos)?.view_count).toBe(150);
    expect(matchByTime(post('2026-12-03', '08:00', 'paseo', 'x'), videos)).toBeNull();
  });
});

describe('tablero diario por red', () => {
  it('une cada publicación con lo publicado en cada red cerca de su turno y lo compara con el promedio de la red', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { byNetwork, networkMarkdown } = await import('../../scripts/social/postmortem.mjs');
    const entries = [
      { stem: '2026-12-01', post: { date: '2026-12-01', publishAt: '12:30', slides: [{ title: 'A' }] } },
      { stem: '2026-12-01-2', post: { date: '2026-12-01', publishAt: '17:30', slides: [{ title: 'B' }] } },
      { stem: '2026-12-04', post: { date: '2026-12-04', publishAt: '12:30', slides: [{ title: 'Nueva' }] } },
    ];
    const ts = (d: string) => Math.floor(Date.parse(d) / 1000);
    const data = {
      tiktok: { videos: [{ create_time: ts('2026-12-01T15:40:00Z'), view_count: 300, like_count: 1 }, { create_time: ts('2026-12-01T20:35:00Z'), view_count: 100 }] },
      facebook: { posts: [{ createdAt: '2026-12-01T15:31:00Z', reactions: 4, comments: 1, shares: 1 }] },
    };
    const nets = byNetwork(entries, data, new Date('2026-12-04T16:00:00Z'));
    expect(nets.tiktok.rows.map((r: { stem: string }) => r.stem)).toEqual(['2026-12-01-2', '2026-12-01']);
    expect(nets.tiktok.avg).toBe(200);
    expect(nets.tiktok.rows[1].vsAvg).toBeCloseTo(0.5);
    expect(nets.facebook.metric).toBe('interacciones');
    expect(nets.youtube.rows).toEqual([]);
    expect(networkMarkdown(nets)).toContain('### TikTok · promedio 200 vistas');
  });
});
