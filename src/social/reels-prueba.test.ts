import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { SEGUIDORES_MINIMOS, comparar, esPrueba, informe, rechazoDePrueba, seguidoresInstagram } from '../../scripts/social/reels-prueba.mjs';

const reel = (over: object = {}) => ({ instagram: { format: 'reel' }, motor: { modo: 'exploracion' }, ...over });
// Una cuenta que ya llega a lo que pide Instagram para reels de prueba.
const cuenta = { env: {}, seguidores: 250 };

describe('Reels de prueba: cuáles', () => {
  it('el reel de exploración sin fecha sale como prueba; uno por día', () => {
    expect(esPrueba(reel(), cuenta)).toBe(true);
    expect(esPrueba(reel(), { ...cuenta, pruebasHoy: 1 })).toBe(false);
  });

  it('nunca carruseles, planes con fecha, explotación ni con el experimento apagado', () => {
    expect(esPrueba(reel({ instagram: { format: 'carousel' } }), cuenta)).toBe(false);
    expect(esPrueba(reel(), { ...cuenta, eventos: 2 })).toBe(false);
    expect(esPrueba(reel({ motor: { modo: 'explotacion' } }), cuenta)).toBe(false);
    expect(esPrueba(reel(), { ...cuenta, env: { IG_PRUEBA: 'off' } })).toBe(false);
  });

  it('la cola puede forzarlo o prohibirlo', () => {
    expect(esPrueba(reel({ instagram: { format: 'reel', prueba: true }, motor: { modo: 'explotacion' } }), cuenta)).toBe(true);
    expect(esPrueba(reel({ instagram: { format: 'reel', prueba: false } }), cuenta)).toBe(false);
  });

  it('si Instagram la rechazó, no se reintenta en 7 días', () => {
    const now = Date.UTC(2026, 11, 10);
    expect(esPrueba(reel(), { ...cuenta, nowMs: now, state: { igPruebaRechazadaAt: new Date(now - 2 * 864e5).toISOString() } })).toBe(false);
    expect(esPrueba(reel(), { ...cuenta, nowMs: now, state: { igPruebaRechazadaAt: new Date(now - 8 * 864e5).toISOString() } })).toBe(true);
    expect(rechazoDePrueba('Invalid parameter trial_params')).toBe(true);
    // 09/12/2026, 20:30: el primer reel de prueba volvió así y la pieza no salió en Instagram (no se reintentó normal).
    expect(rechazoDePrueba('POST https://graph.facebook.com/v23.0/***/media → Application does not have permission for this action')).toBe(true);
    expect(rechazoDePrueba('Media upload failed')).toBe(false);
  });
});

describe('Reels de prueba: lo que pide Instagram (200 seguidores)', () => {
  // 09/12/2026: con 11 seguidores Instagram rechazó las dos primeras pruebas (20:30 y 22:00). Centro de ayuda:
  // una cuenta profesional necesita 200 seguidores; no es un permiso de Meta.
  it('con menos de 200 seguidores, o sin el dato, ni se intenta: sale como reel normal', () => {
    expect(SEGUIDORES_MINIMOS).toBe(200);
    expect(esPrueba(reel(), { env: {}, seguidores: 11 })).toBe(false);
    expect(esPrueba(reel(), { env: {}, seguidores: 199 })).toBe(false);
    expect(esPrueba(reel(), { env: {} })).toBe(false);
    expect(esPrueba(reel({ instagram: { format: 'reel', prueba: true } }), { env: {}, seguidores: 11 })).toBe(false);
  });

  it('al llegar a 200 arranca sola, sin tocar nada', () => {
    expect(esPrueba(reel(), { env: {}, seguidores: 200 })).toBe(true);
  });

  it('lee los seguidores del último dato del robot', () => {
    const dir = mkdtempSync(join(tmpdir(), 'reels-prueba-'));
    const f = join(dir, 'instagram.json');
    writeFileSync(f, JSON.stringify({ fetchedAt: '2026-12-10T01:13:39.388Z', account: { followers_count: 11, media_count: 52 } }));
    expect(seguidoresInstagram(f)).toBe(11);
    writeFileSync(f, '{ roto');
    expect(seguidoresInstagram(f)).toBeNull();
    expect(seguidoresInstagram(join(dir, 'no-existe.json'))).toBeNull();
  });

  it('el informe dice que la prueba espera los seguidores, y deja de decirlo al llegar', () => {
    const r = comparar([], new Set());
    expect(informe(r, '2026-12-14', { seguidores: 11 })).toMatch(/pide 200 seguidores.*tiene 11/);
    expect(informe(r, '2026-12-14', { seguidores: 250 })).not.toMatch(/En espera/);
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
