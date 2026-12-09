import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { comparar, esPrueba, informe, rechazoDePrueba } from '../../scripts/social/reels-prueba.mjs';

const reel = (over: object = {}) => ({ instagram: { format: 'reel' }, motor: { modo: 'exploracion' }, ...over });

describe('Reels de prueba: cuáles', () => {
  it('el reel de exploración sin fecha sale como prueba; uno por día', () => {
    expect(esPrueba(reel(), { env: {} })).toBe(true);
    expect(esPrueba(reel(), { env: {}, pruebasHoy: 1 })).toBe(false);
  });

  it('nunca carruseles, planes con fecha, explotación ni con el experimento apagado', () => {
    expect(esPrueba(reel({ instagram: { format: 'carousel' } }), { env: {} })).toBe(false);
    expect(esPrueba(reel(), { env: {}, eventos: 2 })).toBe(false);
    expect(esPrueba(reel({ motor: { modo: 'explotacion' } }), { env: {} })).toBe(false);
    expect(esPrueba(reel(), { env: { IG_PRUEBA: 'off' } })).toBe(false);
  });

  it('la cola puede forzarlo o prohibirlo', () => {
    expect(esPrueba(reel({ instagram: { format: 'reel', prueba: true }, motor: { modo: 'explotacion' } }), { env: {} })).toBe(true);
    expect(esPrueba(reel({ instagram: { format: 'reel', prueba: false } }), { env: {} })).toBe(false);
  });

  it('si Instagram la rechazó, no se reintenta en 7 días', () => {
    const now = Date.UTC(2026, 11, 10);
    expect(esPrueba(reel(), { env: {}, nowMs: now, state: { igPruebaRechazadaAt: new Date(now - 2 * 864e5).toISOString() } })).toBe(false);
    expect(esPrueba(reel(), { env: {}, nowMs: now, state: { igPruebaRechazadaAt: new Date(now - 8 * 864e5).toISOString() } })).toBe(true);
    expect(rechazoDePrueba('Invalid parameter trial_params')).toBe(true);
    // 09/12/2026, 20:30: el primer reel de prueba volvió así y la pieza no salió en Instagram (no se reintentó normal).
    expect(rechazoDePrueba('POST https://graph.facebook.com/v23.0/***/media → Application does not have permission for this action')).toBe(true);
    expect(rechazoDePrueba('Media upload failed')).toBe(false);
  });
});

describe('Reels de prueba: comparación', () => {
  const m = (id: string, reach: number) => ({ id, media_type: 'VIDEO', insights: { reach, views: reach * 2, saved: 1, shares: 0 } });

  it('no concluye con pocos datos', () => {
    const r = comparar([m('p1', 300), m('n1', 100)], new Set(['p1']));
    expect(r.veredicto).toMatch(/Todavía no alcanza/);
  });

  it('con 5 de cada lado decide por alcance', () => {
    const media = [...[1, 2, 3, 4, 5].map((i) => m(`p${i}`, 300)), ...[1, 2, 3, 4, 5].map((i) => m(`n${i}`, 100))];
    const pruebas = new Set(['p1', 'p2', 'p3', 'p4', 'p5']);
    const r = comparar(media, pruebas);
    expect(r.prueba.alcance).toBe(300);
    expect(r.normal.alcance).toBe(100);
    expect(r.veredicto).toMatch(/3,0 veces más lejos/);
    expect(informe(r, '2026-12-14')).toContain('| De prueba | 5 | 300 |');
  });
});
