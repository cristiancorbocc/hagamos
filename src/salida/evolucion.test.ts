// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from '../events/agenda';
import { buildIcs } from '../events/calendar';
import { addDays, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { PLACE_COORDS } from '../places/coords';
import { PLACE_HOURS } from '../places/horarios';
import { distanceKm, walkMinutes } from '../places/nearby';
import { MAX_BARRIOS, lugaresAMitad, mitadFromQuery, mitadToQuery, planesAMitad } from './aMitad';
import { cierraEseDia, misDias, misDiasFromQuery, repartir } from './misDias';
import { VISTA_KEY, anotarVista, contarNovedades, leerVista, novedadDe } from './novedades';
import { alrededorDe, momentoDe } from './plan';

// Las funciones nuevas del 27/12/2026: armá la noche, Mi lista al día, Nos queda bien a todos y Mis días.
const hoy = todayInBuenosAires();
const base = AGENDA_EVENTS[0]!;
const ev = (x: Partial<AgendaEvent>): AgendaEvent => {
  const e = { ...base, id: 'x', title: 'Recital', category: 'Música', start: '2026-12-29', end: '2026-12-29', schedule: '21:00', venue: 'Sala', barrio: 'San Telmo', lat: -34.6203, lng: -58.3717, free: null, ...x } as AgendaEvent;
  for (const k of ['days', 'recurring', 'weekdays', 'cierre'] as const) if (!(k in x)) delete e[k];
  return e;
};

describe('Armá la noche con este plan', () => {
  it('propone a pie, sin repetir la sala y sin lugares que ese día no abren', () => {
    const p = alrededorDe(ev({}), '2026-12-28', ['cafe-tortoni'])!;
    expect(p.momento).toBe('noche');
    expect(p.antes.length + p.despues.length).toBeGreaterThan(1);
    for (const l of [...p.antes, ...p.despues]) {
      expect(l.id).not.toBe('cafe-tortoni');
      expect(walkMinutes(distanceKm([-34.6203, -58.3717], PLACE_COORDS[l.id]!))).toBeLessThanOrEqual(20);
      if (PLACE_HOURS[l.id]) expect(PLACE_HOURS[l.id]!.dias[2]).toBeTruthy();
    }
    const antes = new Set(p.antes.map((x) => x.id));
    expect(p.despues.some((x) => antes.has(x.id))).toBe(false);
  });
  it('si arranca muy tarde, solo propone comer antes', () => {
    expect(alrededorDe(ev({ schedule: '23:30' }), '2026-12-28')!.despues).toEqual([]);
    expect(momentoDe(ev({ schedule: '16:00' }), '2026-12-29')).toEqual({ momento: 'tarde', tarde: false });
  });
  it('sin coordenadas no inventa cercanía', () => {
    expect(alrededorDe(ev({ lat: null, lng: null, venue: 'Sala que no existe' }), '2026-12-28')).toBeNull();
  });
});

describe('Mi lista al día', () => {
  beforeEach(() => localStorage.clear());
  it('avisa hoy, mañana y lo que cambió; no lo que solo avanza de función', () => {
    const e = ev({});
    expect(novedadDe(e, undefined, '2026-12-29')?.tipo).toBe('hoy');
    expect(novedadDe(e, undefined, '2026-12-28')?.tipo).toBe('manana');
    expect(novedadDe(e, undefined, '2026-12-20')).toBeNull();
    anotarVista(['x'], [e], '2026-12-20');
    const antes = leerVista().x;
    expect(novedadDe(e, antes, '2026-12-20')).toBeNull();
    expect(novedadDe(ev({ venue: 'Otra sala' }), antes, '2026-12-20')?.texto).toContain('Otra sala');
    expect(novedadDe(ev({ schedule: '20:00' }), antes, '2026-12-20')?.tipo).toBe('cambio');
    expect(novedadDe(ev({ start: '2026-12-30', end: '2026-12-30' }), antes, '2026-12-20')?.texto).toContain('Cambió la fecha');
    expect(novedadDe(ev({ start: '2026-12-29', end: '2027-01-05', days: ['2026-12-29', '2027-01-05'] }), antes, '2027-01-02')).toBeNull();
  });
  it('recuerda el nombre de lo que terminó y olvida lo que se sacó de la lista', () => {
    const e = ev({});
    anotarVista(['x'], [e], '2026-12-28');
    anotarVista(['x'], [], '2026-12-31');
    expect(leerVista().x?.t).toBe('Recital');
    anotarVista([], [], '2026-12-31');
    expect(leerVista()).toEqual({});
  });
  it('con datos rotos arranca de cero', () => {
    localStorage.setItem(VISTA_KEY, '{"a":3,"b":{"t":1}}');
    expect(leerVista()).toEqual({});
    localStorage.setItem(VISTA_KEY, 'no');
    expect(contarNovedades(['x'], [ev({})], '2026-12-29')).toBe(1);
  });
  it('agenda varias en un solo archivo', () => {
    const ics = buildIcs([ev({}), ev({ id: 'y', title: 'Teatro' })]);
    expect(ics.match(/BEGIN:VCALENDAR/g)).toHaveLength(1);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  });
});

describe('Nos queda bien a todos', () => {
  it('lee el link contra la lista de barrios y lo vuelve a escribir igual', () => {
    const i = mitadFromQuery('?barrios=palermo,boedo,palermo,<script>&cuando=hoy&gratis=1');
    expect(i).toEqual({ barrios: ['Palermo', 'Boedo'], when: 'hoy', free: true });
    expect(mitadFromQuery(mitadToQuery(i))).toEqual(i);
    expect(mitadFromQuery('?barrios=palermo,boedo,almagro,flores,recoleta,belgrano').barrios).toHaveLength(MAX_BARRIOS);
    expect(mitadFromQuery('?cuando=x').when).toBe('finde');
  });
  it('ordena por quien viaja más y no repite sala', () => {
    const r = planesAMitad({ barrios: ['Belgrano', 'San Telmo'], when: 'finde', free: false }, AGENDA_EVENTS, hoy);
    expect(r.length).toBeGreaterThan(3);
    for (let i = 1; i < r.length; i++) expect(r[i]!.d.max).toBeGreaterThanOrEqual(r[i - 1]!.d.max - 0.5);
    expect(new Set(r.map((x) => x.e.venue)).size).toBe(r.length);
    expect(lugaresAMitad(['Belgrano', 'San Telmo'])).toHaveLength(3);
  });
});

describe('Mis días en Buenos Aires', () => {
  it('valida el link', () => {
    expect(misDiasFromQuery('?desde=2026-02-31&dias=99', '2026-12-27')).toEqual({ desde: '2026-12-27', dias: 3 });
    expect(misDiasFromQuery('?desde=2025-01-01', '2026-12-27').desde).toBe('2026-12-27');
    expect(misDiasFromQuery('?desde=2027-01-10&dias=5', '2026-12-27')).toEqual({ desde: '2027-01-10', dias: 5 });
  });
  it('pone San Telmo el domingo y no repite recorridos', () => {
    for (let i = 0; i < 7; i++) {
      const desde = addDays('2027-01-04', i);
      for (const dias of [1, 4, 7]) {
        const r = repartir(desde, dias);
        expect(new Set(r.map((x) => x.slug)).size).toBe(dias);
        r.forEach((x, j) => {
          if (x.slug === 'san-telmo-y-la-boca' && dias === 7) expect(new Date(`${addDays(desde, j)}T12:00:00Z`).getUTCDay()).toBe(0);
        });
      }
    }
    expect(cierraEseDia('feria-san-telmo', '2027-01-04')).toBe(true);
  });
  it('cada noche tiene actividades de ese día, sin repetir', () => {
    const d = misDias({ desde: hoy, dias: 4 }, AGENDA_EVENTS);
    const ids = d.flatMap((x) => x.noches.map((e) => e.id));
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
