// Memoria de publicaciones, pesos por pieza y fuente «ig» (auditoría del 21/12/2026: RED-48, RED-49 y RED-50). Sin red ni archivos.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { acumular, conHistorial } from '../../scripts/social/historial.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { obsPorPieza, pesosPorRed } from '../../scripts/lib/pesos-por-red.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { aprender } from '../../scripts/social/aprender-seguidores.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { buscarTikTok } from '../../scripts/social/analyze-learnings.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { SOCIAL_SOURCES, fuenteDe, redDeFuente } from '../../scripts/lib/fuentes-trafico.mjs';

// @ts-expect-error módulo JS de scripts sin tipos
import { problemasDeGratis } from '../../scripts/social/gratis-con-fecha.mjs';

type Pub = { id: string; insights?: { reach?: number; error?: string } };

describe('memoria de publicaciones (RED-48)', () => {
  const reel = (id: string, reach: number) => ({ id, timestamp: '2026-12-16T23:29:00+0000', caption: 'x', comments: [{ text: 'hola' }], insights: { reach } });
  it('una publicación que la red ya no devuelve sigue contando, con su último número', () => {
    let h = acumular({}, 'instagram', [reel('viejo', 10)], '2026-12-17T00:00:00Z');
    h = acumular(h, 'instagram', [reel('viejo', 1359)], '2026-12-18T00:00:00Z');
    h = acumular(h, 'instagram', [reel('nuevo', 50)], '2026-12-21T00:00:00Z');
    const todo = conHistorial('instagram', [reel('nuevo', 60)], h) as Pub[];
    expect(todo.map((x) => [x.id, x.insights?.reach])).toEqual([['nuevo', 60], ['viejo', 1359]]);
  });
  it('un error de la red no pisa el último dato bueno y no se guardan comentarios', () => {
    let h = acumular({}, 'instagram', [reel('a', 100)], '2026-12-18T00:00:00Z');
    const roto = { ...reel('a', 0), insights: { error: 'sin permiso' } };
    h = acumular(h, 'instagram', [roto], '2026-12-19T00:00:00Z');
    expect(h.instagram.a.insights.reach).toBe(100);
    expect((conHistorial('instagram', [roto], h) as Pub[])[0]?.insights?.reach).toBe(100);
    expect(JSON.stringify(h)).not.toContain('hola');
  });
});

describe('dos piezas con el mismo título en TikTok', () => {
  it('cada una encuentra su propio video', () => {
    const t = (d: string) => Date.parse(`${d}T20:31:00-03:00`) / 1000;
    const videos = [{ id: 'b', title: '3 planes gratis esta semana', create_time: t('2026-12-20') }, { id: 'a', title: '3 planes gratis esta semana', create_time: t('2026-12-15') }];
    const post = (date: string) => ({ date, publishAt: '20:30', tiktok: { title: '3 planes gratis esta semana' } });
    expect(buscarTikTok(post('2026-12-15'), videos).id).toBe('a');
    expect(buscarTikTok(post('2026-12-20'), videos).id).toBe('b');
    expect(buscarTikTok(post('2026-12-01'), videos)).toBeNull();
  });
});

describe('pesos por pieza (RED-49)', () => {
  const moldes = ['gratis-y-bueno', 'a-o-b'];
  const ig = (stem: string, molde: string, alcance: number, envios: number, guardados: number) => ({ stem, red: 'instagram', molde, vistas: alcance, alcance, envios, guardados });
  const tt = (stem: string, molde: string, vistas: number) => ({ stem, red: 'tiktok', molde, vistas });
  it('una pieza en varias redes cuenta una sola vez', () => {
    const o = obsPorPieza([ig('1', 'a-o-b', 100, 1, 1), tt('1', 'a-o-b', 100), ig('2', 'a-o-b', 100, 1, 1)], moldes);
    expect(o).toHaveLength(2);
  });
  it('en Instagram mandan alcance, envíos y guardados, aunque los seguidores del día digan otra cosa', () => {
    const filas = [...[1, 2, 3, 4].map((k) => ig(`g${k}`, 'gratis-y-bueno', 1300, 20, 20)), ...[1, 2, 3, 4, 5].map((k) => ig(`d${k}`, 'a-o-b', 110, 0, 1))];
    const obsSeguidores = [{ red: 'instagram', molde: 'a-o-b', tema: 't', turno: 'noche', ganancia: 9 }];
    const r = pesosPorRed({ obsSeguidores, filas, moldes, hoy: '2026-12-21' }).redes.instagram;
    expect(r.metrica).toBe('alcance, envíos y guardados');
    expect(r.moldes['gratis-y-bueno'].peso).toBeGreaterThan(r.moldes['a-o-b'].peso);
    const { salida } = aprender({ hist: { fechas: {} }, piezas: [], hoy: '2026-12-21', moldes, filas });
    expect(salida.moldes['gratis-y-bueno']).toMatchObject({ n: 4, estado: 'explotar' });
  });
});

describe('visitas de la bio de Instagram (RED-50)', () => {
  const re = new RegExp(`^${SOCIAL_SOURCES.replace('(?i)', '')}$`, 'i'); // GA4 compara la fuente entera (FULL_REGEXP)
  it('«ig» es Instagram en el filtro, en el reporte y en las fuentes', () => {
    for (const s of ['ig', 'l.instagram.com', 'fb', 'm.facebook.com', 'youtu.be', 'threads']) expect(re.test(s), s).toBe(true);
    expect(['ig', 'l.instagram.com', 'fb', 'whatsapp'].map(redDeFuente)).toEqual(['instagram', 'instagram', 'facebook', 'whatsapp']);
    expect(fuenteDe('ig')).toBe('redes');
  });
  it('no se lleva puestas otras fuentes que contienen «ig»', () => {
    for (const s of ['google', 'digital.com', 'bing']) expect(re.test(s), s).toBe(false);
  });
});

describe('«gratis este finde» solo con eventos (RED-51)', () => {
  const evento = { id: 'cur-cine', free: true, start: '2026-12-26', end: '2026-12-26', days: ['2026-12-26'] };
  const pieza = (linea: string, extra = {}) => ({ stem: '2026-12-24-3', molde: 'gratis-y-bueno', gancho: { lineas: ['3 PLANES GRATIS', linea] }, segmentos: [{ texto: 'Tres planes.' }], dias: [{ dia: 'SÁBADO', num: '26', lugar: 'Museo del Cine', ...extra }] });
  it('frena lugares de siempre, eventos pagos, de otro día o de meses', () => {
    expect(problemasDeGratis(pieza('ESTE FINDE'), [evento])[0]).toContain('falta "evento"');
    const con = pieza('ESTE FINDE', { evento: 'cur-cine' });
    expect(problemasDeGratis(con, [{ ...evento, free: false }])[0]).toContain('no figura gratis');
    expect(problemasDeGratis(con, [{ ...evento, days: ['2026-12-27'] }])[0]).toContain('no es ese día');
    expect(problemasDeGratis(con, [{ ...evento, days: undefined, start: '2026-06-01', end: '2027-03-01' }])[0]).toContain('más de un mes');
  });
  it('deja pasar eventos reales y los «3 paseos gratis»', () => {
    expect(problemasDeGratis(pieza('ESTA SEMANA', { evento: 'cur-cine' }), [evento])).toEqual([]);
    expect(problemasDeGratis(pieza('UNO POR DÍA'), [])).toEqual([]);
  });
});
