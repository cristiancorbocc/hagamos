import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from './importer';
import { FECHAS, MINIMO_ACTIVIDADES, fechaChip, fechaLanding, fechasCercanas, proximaFecha } from './fechas';
import { landingFromPath } from './landings';
import { landingSummary } from './landingSummary';
import { matchRoute } from '../router';
import { seoPages } from '../seo/meta';

// Feriados inamovibles (día y mes fijos) del calendario oficial: argentina.gob.ar/feriados.
const FIJAS: Record<string, string> = {
  'feriado-8-de-diciembre': '12-08',
  nochebuena: '12-24',
  navidad: '12-25',
  'fin-de-ano': '12-31',
  'ano-nuevo': '01-01',
  'dia-de-reyes': '01-06',
  'feriado-24-de-marzo': '03-24',
  'feriado-2-de-abril': '04-02',
};

const ev = (id: string, start: string, end = start, free = true): AgendaEvent =>
  ({
    id,
    title: `Actividad ${id}`,
    description: 'Descripción de prueba con detalle suficiente.',
    category: 'Teatro',
    venue: `Sala ${id}`,
    address: 'Corrientes 1530',
    barrio: 'San Nicolás',
    lat: -34.6,
    lng: -58.38,
    free,
    start,
    end,
    schedule: 'A las 20 h.',
    sourceUrl: 'https://www.buenosaires.gob.ar/',
    sourceName: 'Gobierno de la Ciudad de Buenos Aires',
    sourceLicense: 'Verificado',
    fetchedAt: '2026-12-01',
  }) as AgendaEvent;

describe('páginas por fecha especial', () => {
  it('la tabla no inventa fechas: cada una cae en su día y mes, en orden y con ruta única', () => {
    expect(new Set(FECHAS.map((f) => f.slug)).size).toBe(FECHAS.length);
    for (const f of FECHAS) {
      expect(FIJAS[f.slug], f.slug).toBeDefined();
      for (const d of f.dates) expect(d.slice(5), `${f.slug} ${d}`).toBe(FIJAS[f.slug]);
      expect([...f.dates].sort()).toEqual(f.dates);
    }
  });

  it('cada ruta muestra la próxima fecha y el texto del botón es corto', () => {
    const f = FECHAS.find((x) => x.slug === 'feriado-8-de-diciembre')!;
    expect(proximaFecha(f, '2026-12-04')).toBe('2026-12-08');
    expect(proximaFecha(f, '2026-12-09')).toBe('2027-12-08');
    expect(fechaChip(f)).toBe('8 de diciembre');
    const l = fechaLanding(f, '2026-12-04')!;
    expect(l.title).toBe('Qué hacer el 8 de diciembre en Buenos Aires');
    expect(l.when).toBe('2026-12-08');
    expect(landingFromPath('/agenda/navidad', '2026-12-04')?.title).toBe('Qué hacer en Navidad en Buenos Aires: viernes 25 de diciembre');
    expect(matchRoute('/agenda/feriado-8-de-diciembre')).toEqual({ name: 'landing', path: '/agenda/feriado-8-de-diciembre' });
    expect(fechasCercanas('2026-12-04', 14).map((x) => x.fecha.slug)).toEqual(['feriado-8-de-diciembre']);
  });

  it('respuesta directa con feriado, cantidad y gratis; FAQ con la pregunta de la fecha', () => {
    const l = fechaLanding(FECHAS[0]!, '2026-12-04')!;
    const events = [ev('a', '2026-12-08'), ev('b', '2026-12-01', '2026-12-31', false), ev('c', '2026-12-09')];
    const s = landingSummary(l, events, '2026-12-04')!;
    expect(s.text).toMatch(/^El 8 de diciembre \(martes 8 de diciembre de 2026\) es feriado nacional por Día de la Inmaculada Concepción de María\. Ese día hay 2 actividades/);
    expect(s.text).toContain('1 es gratis');
    expect(s.faq[0]!.q).toBe('¿Qué hacer el 8 de diciembre en Buenos Aires?');
    expect(s.faq.at(-1)!.a).toMatch(/^Sí: es feriado nacional/);
    expect(s.text).not.toMatch(/undefined|NaN/);
  });

  it('SEO: se indexa solo cerca de la fecha y con agenda suficiente', () => {
    const muchas = Array.from({ length: MINIMO_ACTIVIDADES }, (_, i) => ev(`x${i}`, '2026-12-08'));
    const cerca = seoPages([], muchas, '2026-12-04').find((p) => p.path === '/agenda/feriado-8-de-diciembre')!;
    expect(cerca.listed).toBe(true);
    expect(cerca.noindex).toBeFalsy();
    expect(cerca.title).toMatch(/^Qué hacer el 8 de diciembre de 2026 en Buenos Aires/);
    const pocas = seoPages([], muchas.slice(1), '2026-12-04').find((p) => p.path === '/agenda/feriado-8-de-diciembre')!;
    expect(pocas.noindex).toBe(true);
    const lejos = seoPages([], muchas, '2026-12-04').find((p) => p.path === '/agenda/feriado-2-de-abril')!;
    expect(lejos.listed).toBe(false);
  });
});
