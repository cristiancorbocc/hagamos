import { describe, expect, it } from 'vitest';
import { datedLanding, dayLabel, landingFromPath, LANDINGS, nextFullWeekendLabel, weekendLabel } from '../events/landings';
import { matchRoute } from '../router';
import { seoPages } from '../seo/meta';
import { glanceTable } from '../blog/glance';
import { POSTS } from '../blog/posts';
import { PLACES } from '../places/places';
import { distanceKm, nearbyCombos, placeCoords, walkMinutes } from '../places/nearby';
import { placeWhatsappText } from '../pages/PlaceDetailPages';
import { eventWhatsappText } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { MIN_PLANES, planCount, planFromSlug, planPath, planSet, planSets } from './planes';

const ev = (over: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id: 'x',
  title: 'Una obra',
  description: '',
  category: 'Teatro',
  venue: 'Teatro Regio · Sala 1',
  address: 'Av. Córdoba 6056',
  barrio: 'Chacarita',
  lat: null,
  lng: null,
  free: true,
  start: '2026-12-10',
  end: '2026-12-10',
  schedule: 'Jueves 10, 20 h',
  sourceUrl: 'https://ejemplo.test/obra',
  sourceName: 'Ejemplo',
  sourceLicense: 'CC BY',
  fetchedAt: '2026-12-01',
  ...over,
});

describe('agenda con la fecha real en el título', () => {
  it('días sin coma y fines de semana', () => {
    expect(dayLabel('2026-12-06')).toBe('domingo 6 de diciembre');
    expect(weekendLabel('2026-12-09')).toBe('12 y 13 de diciembre');
    expect(weekendLabel('2026-12-06')).toBe('domingo 6 de diciembre');
    expect(nextFullWeekendLabel('2026-12-06')).toBe('12 y 13 de diciembre');
    expect(weekendLabel('2027-01-27')).toBe('30 y 31 de enero');
    expect(weekendLabel('2027-07-28')).toBe('31 de julio y 1 de agosto');
  });

  it('hoy, finde y gratis llevan la fecha en el h1 y el título; las zonas no cambian', () => {
    const [hoy, finde, gratis, zona] = LANDINGS.map((l) => datedLanding(l, '2026-12-09'));
    expect(hoy!.title).toBe('Qué hacer hoy en Buenos Aires: miércoles 9 de diciembre');
    expect(finde!.title).toBe('Qué hacer este finde en Buenos Aires: 12 y 13 de diciembre');
    expect(gratis!.seoTitle).toBe('Planes gratis en Buenos Aires: finde del 12 y 13 de diciembre');
    expect(zona).toBe(LANDINGS[3]);
  });

  it('/hoy, /finde y /gratis abren la página de la agenda', () => {
    expect(matchRoute('/hoy')).toEqual({ name: 'landing', path: '/hoy' });
    expect(landingFromPath('/finde', '2026-12-09')?.path).toBe('/agenda/este-finde');
    expect(landingFromPath('/gratis', '2026-12-09')?.free).toBe(true);
  });
});

describe('planes por barrio e intención', () => {
  it('solo publica combinaciones con 4 planes o más', () => {
    const sets = planSets([], '2026-12-06');
    expect(sets.length).toBeGreaterThan(0);
    for (const s of sets) expect(planCount(s)).toBeGreaterThanOrEqual(MIN_PLANES);
  });

  it('suma la agenda del barrio que cumple la intención', () => {
    const base = planSet('Chacarita', 'gratis', [], '2026-12-06');
    const withEvents = planSet('Chacarita', 'gratis', [ev(), ev({ id: 'y', free: null })], '2026-12-06');
    expect(withEvents.events.map((e) => e.id)).toEqual(['x']);
    expect(planCount(withEvents)).toBe(planCount(base) + 1);
  });

  it('la ruta ida y vuelta', () => {
    expect(planPath('San Telmo', 'lluvia')).toBe('/planes/san-telmo-lluvia');
    expect(planFromSlug('san-telmo-lluvia')).toEqual({ barrio: 'San Telmo', intencion: 'lluvia' });
    expect(planFromSlug('villa-crespo-con-chicos')).toEqual({ barrio: 'Villa Crespo', intencion: 'con-chicos' });
    expect(planFromSlug('narnia-gratis')).toBeNull();
    expect(matchRoute('/planes/palermo-gratis')).toEqual({ name: 'planes', slug: 'palermo-gratis' });
  });

  it('cada página tiene ItemList, FAQPage y migas, y un título que entra en Google', () => {
    const pages = seoPages([], [], '2026-12-06').filter((p) => p.path.startsWith('/planes'));
    expect(pages.length).toBe(planSets([], '2026-12-06').length + 2);
    for (const p of pages) {
      expect(p.title.length).toBeLessThanOrEqual(70);
      const types = p.jsonLd.map((x) => (x as { '@type': string })['@type']);
      expect(types).toContain('BreadcrumbList');
      if (p.path === '/planes/gratis-por-barrio') expect(types).toEqual(['Dataset', 'BreadcrumbList']);
      else if (p.path !== '/planes') expect(types).toEqual(['CollectionPage', 'FAQPage', 'BreadcrumbList']);
    }
  });
});

describe('combinar con algo cerca', () => {
  it('estima la caminata con desvío y paso tranquilo', () => {
    expect(distanceKm([-34.6037, -58.3816], [-34.6037, -58.3816])).toBe(0);
    expect(walkMinutes(1)).toBe(16);
  });

  it('1 o 2 lugares a menos de 15 minutos, sin repetir el de origen', () => {
    const from = placeCoords('teatro-colon')!;
    const combos = nearbyCombos(from, { excludeId: 'teatro-colon' });
    expect(combos.length).toBeGreaterThan(0);
    expect(combos.length).toBeLessThanOrEqual(2);
    for (const c of combos) {
      expect(c.place.id).not.toBe('teatro-colon');
      expect(c.minutes).toBeLessThanOrEqual(15);
    }
  });
});

describe('mandar al grupo por WhatsApp', () => {
  it('lugar: nombre, barrio, GRATIS solo si es espacio público, horario a confirmar y link', () => {
    const free = PLACES.find((p) => p.free && p.zone !== 'Escapadas')!;
    const text = placeWhatsappText(free);
    expect(text).toContain(free.name);
    expect(text).toContain(free.barrio);
    expect(text).toContain('GRATIS');
    expect(text).toContain('confirmalo');
    expect(text).toContain('https://www.chehagamos.com/lugares/');
    expect(placeWhatsappText(PLACES.find((p) => !p.free)!)).not.toContain('GRATIS');
  });

  it('actividad: precio según la fuente y horario de la fuente', () => {
    expect(eventWhatsappText(ev())).toContain('💸 GRATIS');
    expect(eventWhatsappText(ev({ free: null }))).toContain('Confirmalo en la fuente');
    expect(eventWhatsappText(ev())).toContain('🕒 Jueves 10, 20 h (según la fuente)');
    expect(eventWhatsappText(ev())).toContain('📍 Teatro Regio, Chacarita');
  });
});

describe('guías: tabla "De un vistazo"', () => {
  it('solo en las guías sin tabla propia, con los lugares que la guía ya recomienda', () => {
    for (const p of POSTS) {
      const t = glanceTable(p);
      if (p.blocks.some((b) => b.type === 'table')) expect(t).toBeNull();
      if (t) {
        expect(t.rows.length).toBeGreaterThanOrEqual(3);
        for (const r of t.rows) expect(r).toHaveLength(t.head.length);
      }
    }
  });
});
