// «Plan según el cielo» y «La historia detrás» conectados al robot y al plan (dueño, 28/12/2026: «Dale, conectá también los dos moldes que faltan»). Sin red.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { MUNDOS_POR_MOLDE, armarPlan, controlar } from '../../scripts/social/plan-dia.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { cieloDelDia, motivoCielo, pastilla, problemasDeCielo, pronosticoGuardado } from '../../scripts/social/pronostico.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esReservaMolde, motivoReemplazo } from '../../scripts/social/reemplazo.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esHistoria } from '../../scripts/social/sin-repetir.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { problemasDeCortes } from '../../scripts/social/video-por-red.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';

type Turno = { hora: string; stem: string; molde: string; mundo?: string; cielo?: string; fecha: string };
const leer = (s: string) => JSON.parse(readFileSync(`remotion/moldes/auto/piezas/${s}.json`, 'utf8'));
const calor = { max: 34, min: 24, lluvia: 5, mm: 0 }, tormenta = { max: 33, min: 22, lluvia: 85, mm: 12 }, normal = { max: 28, min: 19, lluvia: 10, mm: 0 };

describe('en el plan', () => {
  const pesos = { moldes: { 'historia-detras': { indice: 9, n: 9 }, 'plan-segun-el-cielo': { indice: 9, n: 9 } } };
  const semanas = (cielo: string | null) => {
    const h: Turno[] = [];
    for (let i = 1; i <= 21; i++) {
      const fecha = `2027-01-${String(i).padStart(2, '0')}`;
      h.push(...(armarPlan({ fecha, pesos, historia: h, cielo }) as Turno[]).map((t) => ({ ...t, fecha })));
    }
    return h;
  };
  const dias = (h: Turno[], m: string) => h.filter((t) => t.molde === m).map((t) => Date.parse(t.fecha) / 864e5);
  const separados = (xs: number[], n: number) => xs.every((x, i) => i === 0 || x - xs[i - 1]! >= n);

  it('sin un cielo que sea noticia, «Plan según el cielo» no sale', () => {
    expect(dias(semanas(null), 'plan-segun-el-cielo')).toEqual([]);
  });
  it('con calor o tormenta sale a la mañana, con su clima, y descansa tres días', () => {
    const h = semanas('calor'), xs = dias(h, 'plan-segun-el-cielo');
    expect(xs.length).toBeGreaterThanOrEqual(5);
    expect(separados(xs, 3)).toBe(true);
    for (const t of h.filter((x) => x.molde === 'plan-segun-el-cielo')) expect([t.hora <= '12:30', t.cielo]).toEqual([true, 'calor']);
  });
  it('la historia va una vez por semana como mucho y nunca en la mitad de entretenimiento, aunque sea lo que más rinde', () => {
    const h = semanas(null), xs = dias(h, 'historia-detras');
    expect(xs.length).toBe(3);
    expect(separados(xs, 7)).toBe(true);
    expect(MUNDOS_POR_MOLDE['historia-detras']).toBeUndefined();
    expect(esHistoria({ molde: 'historia-detras' })).toBe(true); // cuenta para el tope de 2 por semana
    for (const f of new Set(h.map((t) => t.fecha))) expect(h.filter((t) => t.fecha === f && t.mundo).length).toBe(3); // 6 turnos por día en enero
  });
  it('no cambia lo ya planeado: antes del 02/01/2027 ninguno entra', () => {
    for (const fecha of ['2026-12-31', '2027-01-01']) expect((armarPlan({ fecha, pesos, cielo: 'calor' }) as Turno[]).some((t) => t.molde in pesos.moldes)).toBe(false);
  });
  it('el control pide el "cielo" en la cola', () => {
    const plan = { turnos: [{ stem: 'x', hora: '08:00', molde: 'plan-segun-el-cielo', cielo: 'calor' }] };
    expect(controlar(plan, { x: { molde: 'plan-segun-el-cielo' } }).join()).toContain('"cielo": "calor"');
    expect(controlar(plan, { x: { molde: 'plan-segun-el-cielo', cielo: 'calor' } })).toEqual([]);
  });
});

describe('pronóstico', () => {
  it('es noticia solo con tormenta, calor o frío fuertes; la lluvia manda', () => {
    expect([calor, tormenta, normal, { max: 10, min: 2, lluvia: 0, mm: 0 }, undefined].map((d) => cieloDelDia(d))).toEqual(['calor', 'lluvia', null, 'frio', null]);
  });
  it('la pastilla dice el día, el dato y de dónde sale', () => {
    expect(pastilla('2027-01-04', 'calor', calor, '2027-01-02')).toEqual({ dia: 'LUNES 04/01', valor: 34, sufijo: '°C DE MÁXIMA', fuente: 'Pronóstico CABA: Open-Meteo, consultado el 02/01' });
  });
  it('uno guardado hace más de un día no decide nada', () => {
    const f = join(mkdtempSync(join(tmpdir(), 'pron-')), 'p.json');
    writeFileSync(f, JSON.stringify({ fetchedAt: '2027-01-04T08:00:00Z', dias: { '2027-01-04': calor } }));
    expect(pronosticoGuardado(Date.parse('2027-01-04T11:00:00Z'), f)).toEqual({ '2027-01-04': calor });
    expect(pronosticoGuardado(Date.parse('2027-01-06T11:00:00Z'), f)).toEqual({});
  });
  it('si el tiempo cambió, la pieza se reemplaza en el turno; por un grado menos o sin pronóstico, no', () => {
    const post = { molde: 'plan-segun-el-cielo', cielo: 'calor', date: '2027-01-04', publishAt: '08:00', piezaDelDueno: true };
    expect(motivoReemplazo(post, [], { pronostico: { '2027-01-04': normal } })).toContain('el pronóstico cambió');
    expect(motivoCielo(post, { '2027-01-04': { ...calor, max: 31 } })).toBeNull();
    expect(motivoCielo(post, {})).toBeNull();
    expect(motivoCielo({ ...post, molde: 'a-o-b' }, { '2027-01-04': normal })).toBeNull();
  });
  it('nunca queda como reserva: su pronóstico es de un día', () => {
    expect(esReservaMolde({ molde: 'plan-segun-el-cielo', piezaDelDueno: true })).toBe(false);
  });
});

describe('las piezas modelo', () => {
  it('pasan enteras, con sus cortes de TikTok y YouTube', () => {
    for (const s of ['reserva-cielo-calor', 'reserva-historia-obelisco']) expect(problemasDeCortes(s, leer(s), conCorte)).toEqual([]);
  });
  it('frena un plan al aire libre con lluvia, un lugar que no existe y los grados dichos por la voz', () => {
    const lugares = [{ id: 'a', name: 'Rosedal', kind: 'Parque' }, { id: 'b', name: 'B', kind: 'Heladería' }];
    const e = problemasDeCielo({ cielo: { tipo: 'lluvia', planes: ['a', 'b', 'c'] }, corte: { clima: 'calor', planes: [1, 2, 3] }, segmentos: [{ texto: 'Hoy hacen 34 grados' }] }, lugares).join('\n');
    for (const x of ['Rosedal es al aire libre', '«c» no está', 'la voz no dice los grados', '"corte.clima"']) expect(e).toContain(x);
    expect(problemasDeCielo({ cielo: { tipo: 'niebla' } }, lugares)).toHaveLength(1);
  });
});
