// Motor de Contexto Calendario y Realidad Porteña (dueño, 06/12/2026): nada de "after office" un domingo víspera de
// finde XL, lugares que abran el feriado y nada al aire libre con lluvia.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import * as ct from '../../scripts/social/contexto-temporal.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { contextoParaPieza, filtrarPorContexto } from '../../scripts/social/seleccionar.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { validatePost } from '../../scripts/social/validate.mjs';

type Dia = { fecha: string; nombre: string; tipo: string; confirmado: boolean };
const cal = JSON.parse(readFileSync('content/feriados-ar.json', 'utf8')) as { dias: Dia[] };
const SIN_CLIMA = { clima: null };
// Pieza de prueba con el contexto del turno ya puesto (como la deja seleccionar.mjs), salvo que el test lo pise.
const pieza = (o: Record<string, unknown>) => {
  const p: Record<string, unknown> = { date: '2026-12-06', publishAt: '20:30', slides: [], ...o };
  if (!('contexto' in o)) p.contexto = contextoParaPieza(ct.contextoTemporal({ fecha: p.date, hora: p.publishAt, clima: null }));
  return p;
};
const problemas = (p: unknown, extra: Record<string, unknown> = {}): string[] => ct.calendarioProblems(p, { ...SIN_CLIMA, siempre: true, ...extra });

describe('calendario de feriados', () => {
  it('trae el finde XL de diciembre, Navidad y el 2027, sin fechas repetidas y ordenado', () => {
    const f = cal.dias.map((d) => d.fecha);
    for (const x of ['2026-12-07', '2026-12-08', '2026-12-25', '2027-01-01', '2027-02-08', '2027-03-26', '2027-07-09', '2027-12-08']) expect(f).toContain(x);
    expect(new Set(f).size).toBe(f.length);
    expect([...f].sort()).toEqual(f);
    for (const d of cal.dias) {
      expect(['inamovible', 'trasladable', 'no_laborable']).toContain(d.tipo);
      expect(Number.isNaN(Date.parse(d.fecha))).toBe(false);
    }
  });

  it('el 7/12 es no laborable (puente) y los trasladables de 2027 sin decreto quedan sin confirmar', () => {
    expect(cal.dias.find((d) => d.fecha === '2026-12-07')?.tipo).toBe('no_laborable');
    expect(cal.dias.filter((d) => d.fecha.startsWith('2027') && d.tipo === 'trasladable').every((d) => d.confirmado === false)).toBe(true);
  });
});

describe('contexto_temporal', () => {
  it('domingo 6/12 a la noche: finde XL con lunes y martes libres, sin after office', () => {
    const c = ct.contextoTemporal({ fecha: '2026-12-06', hora: '20:30', clima: null });
    expect(c).toMatchObject({ dia_semana: 'domingo', franja: 'noche', vispera_feriado: true, manana_laborable: false, finde_largo: true, finde_xl: true, dias_libres_restantes: 2, after_office_ok: false, mood_calendario: 'finde-xl' });
    expect(c.bloque_libre).toEqual({ desde: '2026-12-05', hasta: '2026-12-08', dias: 4 });
    expect(c.angulo).toMatch(/quedan 2 días libres \(lunes y martes\)/);
  });

  it('cada caso tiene su mood', () => {
    const mood = (fecha: string, hora = '19:00') => ct.contextoTemporal({ fecha, hora, clima: null }).mood_calendario;
    expect(mood('2026-12-04')).toBe('arranca-finde-largo');
    expect(mood('2026-12-08')).toBe('finde-xl');
    expect(mood('2026-12-09')).toBe('semana');
    expect(mood('2026-12-11')).toBe('viernes');
    expect(mood('2026-12-12')).toBe('sabado');
    expect(mood('2026-12-13')).toBe('domingo');
    expect(mood('2027-12-08')).toBe('feriado');
    expect(mood('2027-03-24')).toBe('finde-xl'); // Memoria + Jueves y Viernes Santo + finde: 5 días
  });

  it('after office: solo días hábiles y sin feriado ese día ni el siguiente', () => {
    const ok = (fecha: string) => ct.contextoTemporal({ fecha, hora: '19:00', clima: null }).after_office_ok;
    expect(ok('2026-12-09')).toBe(true);
    expect(ok('2026-12-04')).toBe(true);
    expect(ok('2026-12-06')).toBe(false);
    expect(ok('2026-12-07')).toBe(false);
    expect(ok('2026-12-24')).toBe(false);
  });

  it('"esta mañana" es la franja, "mañana" es el día siguiente', () => {
    expect(ct.diasReferidos('Andá esta mañana al parque', '2026-12-06')).toEqual([]);
    expect(ct.diasReferidos('Mañana: museo', '2026-12-06')).toEqual(['2026-12-07']);
    expect(ct.diasReferidos('el after office del lunes', '2026-12-04')).toEqual(['2026-12-07']);
  });
});

describe('bloqueos duros (validate.mjs)', () => {
  it('frena el after office publicado el domingo 6/12 (lo que pasó en producción)', () => {
    const p = JSON.parse(readFileSync('content/social/cola/2026-12-06-8.json', 'utf8'));
    expect(problemas(p).join()).toMatch(/after office" no va: el domingo/);
    expect(validatePost(p, { calendario: { siempre: true } }).some((x: string) => x.startsWith('contexto:'))).toBe(true);
    // Ya publicada antes de la regla: la cola histórica no se rompe.
    expect(validatePost(p).some((x: string) => x.startsWith('contexto:'))).toBe(false);
  });

  it('frena "after office del lunes" un viernes si el lunes es no laborable, y lo deja un miércoles común', () => {
    const t = { kind: 'cover', title: 'Bares para el after office del lunes' };
    expect(problemas(pieza({ date: '2026-12-04', publishAt: '18:30', slides: [t] })).join()).toMatch(/lunes 2026-12-07/);
    expect(problemas(pieza({ date: '2026-12-09', publishAt: '18:30', slides: [{ kind: 'cover', title: 'Bares para el after office' }] }))).toEqual([]);
  });

  it('frena "mañana se labura" en víspera de feriado y "finde largo" inventado', () => {
    expect(problemas(pieza({ slides: [{ kind: 'cover', title: 'Mañana se labura: plan corto' }] })).join()).toMatch(/mañana se trabaja/);
    expect(problemas(pieza({ date: '2026-12-14', publishAt: '12:30', slides: [{ kind: 'cover', title: 'Planes para el finde largo' }] })).join()).toMatch(/finde largo/);
  });

  it('en feriado: parque público gratis sí; bar o Ecoparque solo con fuente de apertura', () => {
    const base = { date: '2026-12-07', publishAt: '10:30' };
    const item = (title: string, extra = {}) => ({ kind: 'item', title, ...extra });
    expect(problemas(pieza({ ...base, slides: [item('Parque Centenario')] }))).toEqual([]);
    expect(problemas(pieza({ ...base, slides: [item('Café Tortoni')] })).join()).toMatch(/Café Tortoni.*abreFeriado/);
    expect(problemas(pieza({ ...base, slides: [item('Ecoparque de Buenos Aires')] })).join()).toMatch(/Ecoparque/);
    expect(problemas(pieza({ ...base, slides: [item('Café Tortoni', { abreFeriado: 'https://turismo.buenosaires.gob.ar/es/gastronomico/cafe-tortoni' })] }))).toEqual([]);
  });

  it('una parada con "fecha" solo se controla para su día', () => {
    const p = pieza({ publishAt: '22:00', slides: [{ kind: 'cover', title: 'Hoy y mañana' }, { kind: 'item', title: 'Güerrín', fecha: '2026-12-06' }, { kind: 'item', title: 'Café Tortoni', fecha: '2026-12-07' }] });
    const e = problemas(p);
    expect(e).toHaveLength(1);
    expect(e[0]).toMatch(/Café Tortoni/);
  });

  it('nada al aire libre con lluvia a la hora del plan', () => {
    const clima = { horas: [{ hora: '18:00', temp: 22, lluvia: 80, tormenta: false }] };
    const p = pieza({ date: '2026-12-10', publishAt: '15:30', remotion: { paradas: [{ nombre: 'Parque Centenario', lugar: 'parque-centenario', hora: '18:00' }, { nombre: 'Güerrín', lugar: 'guerrin', hora: '18:00' }] } });
    const e = problemas(p, { clima });
    expect(e).toHaveLength(1);
    expect(e[0]).toMatch(/Parque Centenario.*80 % de lluvia/);
  });

  it('desde el 08/12 la pieza lleva el contexto del turno y tiene que coincidir', () => {
    const c = ct.contextoTemporal({ fecha: '2026-12-08', hora: '12:30', clima: null });
    expect(problemas(pieza({ date: '2026-12-08', publishAt: '12:30', contexto: undefined })).join()).toMatch(/falta "contexto"/);
    expect(problemas(pieza({ date: '2026-12-08', publishAt: '12:30', contexto: contextoParaPieza(c) }))).toEqual([]);
    expect(problemas(pieza({ date: '2026-12-08', publishAt: '12:30', contexto: { mood_calendario: 'semana' } })).join()).toMatch(/finde-xl/);
  });

  it('las piezas de mañana lunes 7 (rehechas con el motor) pasan', () => {
    for (const s of ['2026-12-07-3', '2026-12-07-5']) expect(validatePost(JSON.parse(readFileSync(`content/social/cola/${s}.json`, 'utf8')))).toEqual([]);
  });
});

describe('selector', () => {
  const lugares = [
    { id: 'parque-centenario', name: 'Parque Centenario', barrio: 'Caballito', kind: 'Parque' },
    { id: 'ecoparque', name: 'Ecoparque', barrio: 'Palermo', kind: 'Parque' },
    { id: 'guerrin', name: 'Güerrín', barrio: 'San Nicolás', kind: 'Pizzería' },
  ];
  it('en feriado deja solo los espacios públicos gratis', () => {
    const c = ct.contextoTemporal({ fecha: '2026-12-07', hora: '15:30', clima: null });
    expect(filtrarPorContexto(lugares, c).ok.map((l: { id: string }) => l.id)).toEqual(['parque-centenario']);
  });
  it('con lluvia saca lo de aire libre y a la noche propone comida y bares', () => {
    const c = ct.contextoTemporal({ fecha: '2026-12-10', hora: '20:30', clima: { horas: [{ hora: '20:00', temp: 20, lluvia: 90, tormenta: true }] } });
    expect(filtrarPorContexto(lugares, c).ok.map((l: { id: string }) => l.id)).toEqual(['guerrin']);
  });
});
