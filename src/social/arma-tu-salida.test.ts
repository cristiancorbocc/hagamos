// «Armá tu salida» conectado al robot y al plan, solo de noche (dueño, 28/12/2026: «Dale, conectalo»). Sin red.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { armarPlan, diasPorArmar } from '../../scripts/social/plan-dia.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { problemasDeSalida } from '../../scripts/social/salida.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { problemasDeCortes } from '../../scripts/social/video-por-red.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { distanciaEnPantalla, prepararSalida, recuadroDeSalida } from '../../remotion/moldes/herramientas/mapa-salida.mjs';

type Turno = { hora: string; stem: string; molde: string; mundo?: string; fecha: string };
const modelo = JSON.parse(readFileSync('remotion/moldes/auto/piezas/reserva-salida-villa-crespo.json', 'utf8'));

describe('Armá tu salida en el plan', () => {
  const n = 9;
  const pesos = {
    moldes: {
      'sin-sufrir': { indice: 1.4, n }, 'a-o-b': { indice: 1.3, n }, 'barrio-que-no': { indice: 1.2, n }, 'ciudad-numeros': { indice: 1.1, n }, 'gratis-y-bueno': { indice: 0.7, n },
      'se-termina': { indice: 0.6, n }, 'mito-o-verdad': { indice: 0.8, n }, 'escapada-sin-auto': { indice: 0.8, n }, 'de-que-barrio': { indice: 0.7, n }, 'arma-tu-salida': { indice: 0.9, n: 1 },
    },
  };
  const historia: Turno[] = [];
  for (let i = 1; i <= 12; i++) {
    const fecha = `2027-01-${String(i).padStart(2, '0')}`;
    historia.push(...(armarPlan({ fecha, pesos, historia }) as Turno[]).map((t) => ({ ...t, fecha })));
  }
  const salidas = historia.filter((t) => t.molde === 'arma-tu-salida');
  it('sale, siempre de noche y con su mundo', () => {
    expect(salidas.length).toBeGreaterThanOrEqual(3);
    for (const t of salidas) expect([t.hora >= '20:00', t.mundo]).toEqual([true, 'noche']);
  });
  it('deja al menos tres días entre una y otra (cada una usa tres lugares)', () => {
    const dias = salidas.map((t) => Date.parse(t.fecha) / 864e5);
    for (let i = 1; i < dias.length; i++) expect(dias[i]! - dias[i - 1]!).toBeGreaterThanOrEqual(3);
  });
  it('no cambia lo ya planeado: antes del 02/01/2027 no entra', () => {
    for (const fecha of ['2026-12-30', '2026-12-31', '2027-01-01']) expect((armarPlan({ fecha, pesos: { moldes: { 'arma-tu-salida': { indice: 9, n: 0 } } } }) as Turno[]).some((t) => t.molde === 'arma-tu-salida')).toBe(false);
    expect(diasPorArmar({}, {}, '2026-12-31')).toEqual(['2027-01-02', '2027-01-03']);
  });
  it('aunque sea lo que más rinde, los otros turnos siguen completos y los mundos no se repiten', () => {
    for (const fecha of ['2027-01-02', '2026-12-29']) {
      const p = armarPlan({ fecha, pesos: { moldes: { 'arma-tu-salida': { indice: 9, n: 9 } } } }) as Turno[];
      expect(new Set(p.map((t) => t.hora)).size).toBe(p.length);
      const m = p.filter((t) => t.mundo).map((t) => t.mundo);
      expect(new Set(m).size).toBe(p.length / 2);
    }
  });
});

describe('Armá tu salida: controles de la pieza', () => {
  const con = (extra: object) => ({ ...modelo, ...extra });
  it('el modelo pasa entero, con sus cortes de TikTok y YouTube', () => {
    expect(problemasDeCortes(modelo.stem, modelo, conCorte)).toEqual([]);
  });
  it('frena paradas que no existen, repetidas, de otro barrio, culturales o lejos', () => {
    const p = (paradas: string[]) => problemasDeSalida(con({ salida: { paradas } })).join('\n');
    expect(p(['bar-878', 'los-bohemios'])).toContain('3 ids distintos');
    expect(p(['bar-878', 'los-bohemios', 'no-existe'])).toContain('no está en src/places');
    expect(p(['bar-878', 'los-bohemios', 'doppelganger'])).toMatch(/queda en San Telmo[\s\S]*no es una salida a pie/);
    expect(p(['bar-878', 'los-bohemios', 'plaza-de-mayo'])).toContain('de tipo «Paseo»');
  });
  it('la voz no dice minutos ni cuadras: los pone el mapa', () => {
    const segmentos = [{ k: 'p2', texto: 'A trece minutos cenás en Los Bohemios.' }];
    expect(problemasDeSalida(con({ segmentos })).join()).toContain('los pone el robot');
  });
});

describe('Armá tu salida: mapa', () => {
  it('el recorrido entra entre el título y los subtítulos, sea largo o corto', () => {
    const cos = Math.cos((-34.6 * Math.PI) / 180);
    for (const puntos of [[[-34.5928, -58.439], [-34.594, -58.4469], [-34.6013, -58.4409]], [[-34.6, -58.43], [-34.6005, -58.4302], [-34.601, -58.43]], [[-34.59, -58.45], [-34.591, -58.44], [-34.59, -58.425]]]) {
      const [s, o, n, e] = recuadroDeSalida(puntos);
      const esc = 1080 / ((e - o) * cos);
      expect(n).toBeGreaterThan(s);
      for (const [la, lo] of puntos as [number, number][]) {
        const x = (lo - o) * cos * esc, y = 300 + (n - la) * esc;
        expect(x > 180 && x < 900 && y > 570 && y < 1230).toBe(true);
      }
    }
  });
  it('la distancia es la del recorrido y siempre hay tiempo de leer los minutos', () => {
    expect(distanciaEnPantalla([{ m: 1000 }, { m: 1090 }])).toBe('2,1 KM A PIE');
    expect(distanciaEnPantalla([{ m: 300 }, { m: 420 }])).toBe('700 M A PIE');
    const c = prepararSalida({ gancho: {}, planes: [{ t: 9, tFoto: 9, fin: 16 }, { t: 16, tFoto: 16.2, fin: 23 }, { t: 23, tFoto: 26, fin: 30 }] }, { tramos: [{ m: 500 }, { m: 600 }] });
    expect(c.planes.map((p: { tFoto: number }) => p.tFoto)).toEqual([9, 17.3, 26]);
  });
});
