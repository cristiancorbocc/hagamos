import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { agruparYt, conMomento, franjaYt, observacionesYt, renderDe, tipoDeTitulo, youtubeMd } from '../../scripts/social/youtube-learnings.mjs';

describe('Qué funciona en YouTube Shorts (dueño, 07/12/2026)', () => {
  it('clasifica render, duración y título', () => {
    expect(renderDe({ estilo: 'noche' })).toBe('placas');
    expect(renderDe({ remotion: { plantilla: 'versus' } })).toBe('remotion-versus');
    expect(renderDe({ formato: 'paseo', estilo: 'naranja' })).toBe('paseo');
    expect(franjaYt(9)).toBe('menos de 15 s');
    expect(franjaYt(20)).toBe('15 a 25 s');
    expect(tipoDeTitulo('3 mercados de Buenos Aires')).toMatch(/^número/);
    expect(tipoDeTitulo('Qué hacer hoy')).toBe('"Qué hacer…"');
    expect(conMomento('para un sábado a la mañana')).toBe('con momento');
    expect(conMomento('5 bares escondidos')).toBe('sin momento');
  });
  it('solo cuenta Shorts con 24 h y arma reglas con grupos de 3 o más', () => {
    const videos = [
      ...[900, 800, 700].map((v, i) => ({ id: `p${i}`, title: `3 planes para el sábado ${i}`, publishedAt: '2026-12-01T12:00:00Z', viewCount: String(v), likeCount: '1' })),
      ...[100, 120, 110].map((v, i) => ({ id: `r${i}`, title: `Bares escondidos ${i}`, publishedAt: '2026-12-01T12:00:00Z', viewCount: String(v), likeCount: '0' })),
      { id: 'nuevo', title: 'Recién subido', publishedAt: '2026-12-05T11:00:00Z', viewCount: '3', likeCount: '0' },
    ];
    const porId = Object.fromEntries(videos.map((v) => [v.id, v.id]));
    const piezas = { p0: { estilo: 'noche' }, p1: { estilo: 'noche' }, p2: { estilo: 'noche' }, r0: { remotion: {} }, r1: { remotion: {} }, r2: { remotion: {} } };
    const obs = observacionesYt({ videos, fetchedAt: '2026-12-05T12:00:00Z', porId, piezas, segundos: {} });
    expect(obs).toHaveLength(6);
    expect(agruparYt(obs, 'render')[0]).toMatchObject({ valor: 'placas', n: 3, vistas: 800 });
    const md = youtubeMd(obs, '2026-12-05');
    expect(md).toContain('más **placas** (800 vistas, n=3); menos **remotion-lista** (110, n=3)');
    expect(md).toContain('más **número + categoría');
  });
});
