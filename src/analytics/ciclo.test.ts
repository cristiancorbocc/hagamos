import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { anotarPendiente, aplicarEnMd, cerrarVencidas, decidir, medir, proponer } from '../../scripts/lib/ciclo.mjs';
import cicloJson from '../../context/ciclo-semanal.json';

const gsc = (position: number, impressions: number) => ({
  generatedAt: '2026-12-14T09:00:00Z',
  searchConsole: { range: '2026-11-15 a 2026-12-12', pages: [{ page: 'https://www.chehagamos.com/blog/x', position, impressions }] },
});
const pBaja = { id: 'PA', numero: 'N2', metrica: { tipo: 'gsc_pagina', ruta: '/blog/x' }, base: 8.2, umbral: { dir: 'baja', valor: 7, impresionesMin: 391 }, cierre: '2026-12-14', estado: 'abierta', aplicada: '2026-12-11' };
const pSube = { id: 'PB', numero: 'N3', metrica: { tipo: 'tablero', numero: 'N3' }, base: 10, umbral: { dir: 'sube', valor: 25 }, cierre: '2026-12-14', estado: 'abierta' };
const tab = (n3: number) => ({ numeros: [{ id: 'N3', nombre: 'Personas desde redes', actual: n3, meta: 565 }] });

describe('ciclo semanal: veredictos', () => {
  it('se queda cuando pasa el umbral (y las impresiones)', () => {
    expect(decidir(pBaja, medir(pBaja, { analytics: gsc(6.5, 420) }))).toBe('se_queda');
    expect(decidir(pSube, medir(pSube, { tablero: tab(30) }))).toBe('se_queda');
  });
  it('no se queda si mejora la posición pero bajaron las impresiones: se repite', () => {
    expect(decidir(pBaja, medir(pBaja, { analytics: gsc(6.5, 100) }))).toBe('se_repite');
  });
  it('se repite una semana si mejoró sin llegar', () => {
    expect(decidir(pBaja, medir(pBaja, { analytics: gsc(7.6, 500) }))).toBe('se_repite');
    expect(decidir(pSube, medir(pSube, { tablero: tab(18) }))).toBe('se_repite');
  });
  it('se descarta si no mejoró o ya se repitió', () => {
    expect(decidir(pBaja, medir(pBaja, { analytics: gsc(8.9, 500) }))).toBe('descartada');
    expect(decidir(pSube, medir(pSube, { tablero: tab(10) }))).toBe('descartada');
    expect(decidir({ ...pSube, repeticiones: 1 }, medir(pSube, { tablero: tab(18) }), { maxRepeticiones: 1 })).toBe('descartada');
  });
  it('usa el piso de descarte cuando no hay línea base', () => {
    const p = { ...pSube, base: null, umbral: { dir: 'sube', valor: 10, descarteBajo: 3 } };
    expect(decidir(p, { valor: 5 })).toBe('se_repite');
    expect(decidir(p, { valor: 2 })).toBe('descartada');
  });
  it('sin dato: no inventa', () => {
    expect(decidir(pBaja, medir(pBaja, { analytics: {} }))).toBe('sin_dato');
    expect(decidir(pSube, medir(pSube, { tablero: null }))).toBe('sin_dato');
    expect(decidir({ ...pSube, metrica: { tipo: 'manual' } }, medir({ ...pSube, metrica: { tipo: 'manual' } }, {}))).toBe('sin_dato');
  });
  it('un dato anterior al cambio no cuenta', () => {
    const viejo = { ...gsc(6, 500), generatedAt: '2026-12-11T09:00:00Z' };
    expect(medir(pBaja, { analytics: viejo }).valor).toBeNull();
    const rangoViejo = { ...gsc(6, 500), searchConsole: { ...gsc(6, 500).searchConsole, range: '2026-11-11 a 2026-12-09' } };
    expect(medir(pBaja, { analytics: rangoViejo }).valor).toBeNull();
  });
});

describe('ciclo semanal: cierre y registro', () => {
  const config = { maxRepeticiones: 1, pruebas: [pBaja, pSube, { ...pSube, id: 'PC', cierre: '2026-12-26' }, { ...pSube, id: 'PD', estado: 'sin_arrancar', cierre: null }] };
  it('cierra solo las vencidas y mueve el cierre de las que se repiten o no tienen dato', () => {
    const r = cerrarVencidas({ config, analytics: gsc(6.5, 420), tablero: tab(18), hoy: '2026-12-14' });
    expect(r.cierres.map((c: { id: string; veredicto: string }) => `${c.id}:${c.veredicto}`)).toEqual(['PA:se_queda', 'PB:se_repite']);
    const [a, b, c, d] = r.config.pruebas;
    expect(a.estado).toBe('se_queda');
    expect(b.estado).toBe('abierta');
    expect(b.cierre).toBe('2026-12-21');
    expect(c.cierre).toBe('2026-12-26');
    expect(d.estado).toBe('sin_arrancar');
    const sin = cerrarVencidas({ config, analytics: {}, tablero: null, hoy: '2026-12-14' });
    expect(sin.cierres.every((x: { veredicto: string }) => x.veredicto === 'sin_dato')).toBe(true);
    expect(sin.config.pruebas[0].estado).toBe('abierta');
    expect(sin.cierres[0].resultado).toContain('sin dato, se mira el lunes siguiente');
  });
  it('escribe el resultado en la línea de ciclo-semanal.md sin romper el formato', () => {
    const md = '- PB · número: N3 · hipótesis: x · cierre: 2026-12-14 · resultado: pendiente\n- PZ · cierre: 2026-12-15 · resultado: pendiente';
    const r = cerrarVencidas({ config, analytics: {}, tablero: tab(18), hoy: '2026-12-14' });
    const out = aplicarEnMd(md, r.cierres[1]);
    expect(out).toContain('cierre: 2026-12-21 · resultado: SE REPITE');
    expect(out).toContain('- PZ · cierre: 2026-12-15 · resultado: pendiente');
  });
  it('anota la regla como pendiente una sola vez', () => {
    const c = { id: 'P1', regla: { texto: 'Regla nueva.' } };
    const una = anotarPendiente('# Doc\n', c, '2026-12-14');
    expect(una).toContain('[PENDIENTE DE APLICAR · P1] 14/12/2026: Regla nueva.');
    expect(anotarPendiente(una, c, '2026-12-21')).toBe(una);
  });
});

describe('ciclo semanal: propuestas y datos', () => {
  it('propone una prueba por número bajo la meta sin prueba abierta', () => {
    const tablero = { numeros: [{ id: 'N1', nombre: 'a', actual: 10, meta: 100 }, { id: 'N2', nombre: 'b', actual: 10, meta: 100 }, { id: 'N3', nombre: 'c', actual: 200, meta: 100 }, { id: 'N4', nombre: 'd', actual: null, meta: 100 }] };
    const p = proponer(tablero, { pruebas: [{ numero: 'N2', estado: 'abierta' }] });
    expect(p.map((x: { numero: string }) => x.numero)).toEqual(['N1']);
  });
  it('context/ciclo-semanal.json tiene las 5 pruebas con id, número, umbral y estado válidos', () => {
    expect(cicloJson.pruebas.map((p) => p.id)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5']);
    for (const p of cicloJson.pruebas) {
      expect(p.numero).toMatch(/^N[1-5]$/);
      // El cierre de cada lunes deja las pruebas vencidas en se_queda o descartada (14/12 fue el primero).
      expect(['abierta', 'sin_arrancar', 'se_queda', 'descartada']).toContain(p.estado);
      expect(p.umbral.valor).toBeTypeOf('number');
      expect(p.reglaSiSeQueda.archivo).toBeTruthy();
    }
  });
});
