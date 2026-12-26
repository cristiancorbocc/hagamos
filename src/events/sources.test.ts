import { describe, expect, it } from 'vitest';
import { extractCtCards, importComplejoTeatral } from './complejoTeatral';
import { normalizeCategory, parseSchedule, validateEvent } from './importer';
import { findJsonLdEvents, localDate, normalizeJsonLdEvent } from './jsonld';
import { ENABLED_SOURCES, LECTORES_SOLO_HECHOS, SOURCES } from './sources';

describe('registro de fuentes', () => {
  it('solo se habilitan fuentes con licencia abierta o permiso escrito, con evidencia', () => {
    for (const s of ENABLED_SOURCES) {
      expect(s.permission).not.toBe('none');
      expect(s.evidence.trim().length).toBeGreaterThan(10);
      expect(s.license.trim().length).toBeGreaterThan(0);
    }
  });

  it('una fuente privada solo se habilita con permiso escrito o, solo para hechos, con la decisión del dueño anotada', () => {
    for (const s of SOURCES.filter((x) => x.kind === 'privada')) {
      if (s.permission === 'written') continue;
      if (s.permission !== 'public-facts') {
        expect(ENABLED_SOURCES).not.toContain(s);
        continue;
      }
      // Solo hechos (dueño, 12/12/2026): un lector que no copia textos ni precios, con el robots.txt relevado.
      expect(LECTORES_SOLO_HECHOS, s.id).toContain(s.reader);
      expect(s.evidence, s.id).toMatch(/Dueño, 12\/12\/2026/);
      expect(s.evidence, s.id).toMatch(/robots\.txt/);
    }
  });

  it('hoy: las oficiales (LINDA última, porque suma solo lo que falta) y, solo para hechos, Teatrina, las boleterías, las salas con datos propios, Hoy Milonga y Konex', () => {
    expect(ENABLED_SOURCES.map((s) => s.id)).toEqual(['tba', 'ct', 'pl', 'teatrina', 'livepass', 'allaccess', 'venti', 'salas-abiertas', 'flashpass', 'hoy-milonga', 'konex', 'bn', 'entradas-ba', 'linda']);
    expect(ENABLED_SOURCES.filter((s) => s.kind === 'privada').every((s) => s.permission === 'public-facts')).toBe(true);
  });

  it('ids únicos', () => {
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
  });
});

const WEEK = { start: '2026-11-10', end: '2026-11-16' };

describe('fechas: casos nuevos del Complejo Teatral', () => {
  it('“Del 12 al 25 de noviembre”: el mes vale para ambos días', () => {
    expect(parseSchedule('Del 12 al 25 de noviembre', WEEK)).toMatchObject({ ok: true, start: '2026-11-12', end: '2026-11-25' });
  });

  it('“A partir del 5 de noviembre”: sigue vigente esta semana', () => {
    expect(parseSchedule('A partir del 5 de noviembre', WEEK)).toEqual({ ok: true, start: '2026-11-05', end: '2026-11-16', recurring: true });
  });

  it('“El viernes 20 y el domingo 22 de noviembre”: días puntuales', () => {
    expect(parseSchedule('El viernes 20 y el domingo 22 de noviembre, 21 horas', WEEK)).toMatchObject({
      ok: true,
      days: ['2026-11-20', '2026-11-22'],
    });
  });

  it('“Martes a viernes, 14 a 21 horas”: recurrente de esta semana, horarios ignorados', () => {
    expect(parseSchedule('Martes a viernes, 14 a 21 horas', WEEK)).toEqual({ ok: true, ...WEEK, recurring: true, weekdays: [2, 3, 4, 5] });
  });
});

const card = (cat: string, place: string, title: string, date: string, buy = true) => `
<div class="small_item on_view">
  <span class="category semi_bold italic">${cat}</span>
  <span class="place"> / ${place} </span>
  <h2 class="mango-grotesque semi_bold">${title}</h2>
  <span class="date medium barlow">${date}</span>
  <div class="buttons barlow medium">
    ${buy ? '<a href="https://www.ticketek.com.ar/obra" class="button buy">Comprar localidades</a>' : ''}
    <a href="https://complejoteatral.gob.ar/produccion/obra/" title="Más información" class="button">+ info</a>
  </div>
</div>`;

describe('lector del Complejo Teatral', () => {
  const html = `<html>${card('teatro', 'Teatro Regio', 'OBRA DE PRUEBA', 'Jueves a domingos, 20 horas')}${card(
    'música',
    'Sala Martín Coronado / Teatro San Martín',
    'CONCIERTO',
    'Martes 24 de noviembre, 20 horas',
    false,
  )}${card('cine', 'Sala Lugones', 'CICLO', 'Viernes 31, 20 h.', false)}</html>`;

  it('extrae tarjetas con sala, título, fecha y links', () => {
    const cards = extractCtCards(html);
    expect(cards).toHaveLength(3);
    expect(cards[0]).toMatchObject({
      category: 'teatro',
      place: 'Teatro Regio',
      title: 'OBRA DE PRUEBA',
      ticketUrl: 'https://www.ticketek.com.ar/obra',
      infoUrl: 'https://complejoteatral.gob.ar/produccion/obra/',
    });
  });

  it('convierte en eventos válidos y descarta lo ambiguo', () => {
    const { events, report } = importComplejoTeatral(html, new Date('2026-11-10T15:00:00Z'));
    expect(events.map((e) => [e.title, e.category, e.start, e.end])).toEqual([
      ['OBRA DE PRUEBA', 'Teatro', '2026-11-10', '2026-11-16'],
      ['CONCIERTO', 'Música', '2026-11-24', '2026-11-24'],
    ]);
    expect(report.rejected).toHaveLength(1); // “Viernes 31”: el 31/12 cae jueves y no hay otro viernes 31 cerca
    expect(events[0]!.ticketUrl).toBe('https://www.ticketek.com.ar/obra');
    expect(events[1]!.ticketUrl).toBeUndefined();
    for (const e of events) expect(validateEvent(e)).toEqual([]);
  });

  it('si cambia el formato de la página, lo reporta sin publicar nada', () => {
    const { events, report } = importComplejoTeatral('<html>rediseño</html>', new Date());
    expect(events).toEqual([]);
    expect(report.rejected[0]!.reason).toMatch(/cambió el formato/);
  });
});

describe('lector genérico schema.org (para socios con permiso)', () => {
  const source = { id: 'socio', name: 'Socio', license: 'Autorización escrita', pageUrl: 'https://socio.test', defaultCategory: 'Fiesta' };
  const html = `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: 'X' },
      {
        '@type': 'MusicEvent',
        name: 'Fiesta de prueba',
        startDate: '2026-11-14T23:30:00-03:00',
        endDate: '2026-11-15T05:00:00-03:00',
        url: 'https://socio.test/fiesta',
        location: {
          '@type': 'Place',
          name: 'Club',
          address: { streetAddress: 'Calle 123', addressLocality: 'Ciudad Autónoma de Buenos Aires' },
          geo: { latitude: -34.6, longitude: -58.4 },
        },
        offers: [{ price: '5000', url: 'https://socio.test/entradas' }],
      },
      { '@type': 'Event', name: 'En Córdoba', startDate: '2026-11-20', location: { address: { addressLocality: 'Córdoba' } } },
    ],
  })}</script><script type="application/ld+json">{roto</script>`;

  it('encuentra eventos dentro de @graph e ignora JSON roto', () => {
    expect(findJsonLdEvents(html).map((n) => n.name)).toEqual(['Fiesta de prueba', 'En Córdoba']);
  });

  it('normaliza fecha local, lugar, entradas; precio no se declara gratis', () => {
    const [fiesta, cordoba] = findJsonLdEvents(html);
    const r = normalizeJsonLdEvent(fiesta!, source, '2026-11-10');
    expect('event' in r && r.event).toMatchObject({
      title: 'Fiesta de prueba',
      start: '2026-11-14',
      end: '2026-11-14', // termina a las 5 de la mañana: sigue siendo la noche del 14 (26/12/2026)
      venue: 'Club',
      free: null,
      ticketUrl: 'https://socio.test/entradas',
      category: 'Fiesta',
    });
    expect(normalizeJsonLdEvent(cordoba!, source, '2026-11-10')).toEqual({ rejected: 'fuera de CABA' });
  });

  it('fecha local de Buenos Aires aunque venga en UTC', () => {
    expect(localDate('2026-11-15T02:00:00Z')).toBe('2026-11-14');
    expect(localDate('2026-11-15')).toBe('2026-11-15');
    expect(localDate('mañana')).toBeNull();
  });
});

describe('tipos de actividad normalizados', () => {
  it.each([
    ['teatro', 'Teatro'],
    ['FIBA', 'Teatro'],
    ['Microteatro', 'Teatro'],
    ['Opera rock', 'Música'],
    ['música', 'Música'],
    ['MusicEvent', 'Música'],
    ['TheaterEvent', 'Teatro'],
    ['títeres', 'Infantil'],
    ['fotogalería', 'Exposición'],
    ['Artes visuales', 'Exposición'],
    ['Visita guiada', 'Paseo'],
    ['Gastronomía', 'Gastronomía'],
    ['Fiesta electrónica', 'Fiesta'],
    ['actividades especiales', 'Otros'],
    ['', 'Otros'],
  ])('%s → %s', (raw, expected) => {
    expect(normalizeCategory(raw)).toBe(expected);
  });

  it('una categoría fuera del conjunto no pasa la validación', () => {
    const { events } = importComplejoTeatral(
      `<div class="small_item"><span class="category x">fiba</span><h2>X</h2><span class="date y">Martes 24 de noviembre, 20 horas</span></div>`,
      new Date('2026-11-10T15:00:00Z'),
    );
    expect(events[0]!.category).toBe('Teatro');
    expect(validateEvent({ ...events[0]!, category: 'Fiba' })).toContain('category fuera del conjunto fijo');
  });
});

describe('sin duplicados entre ejecuciones', () => {
  it('una función recurrente importada dos días seguidos conserva el mismo id', () => {
    const html = `<div class="small_item"><span class="category x">teatro</span><span class="place"> / Sala </span><h2>OBRA</h2><span class="date y">Jueves a domingos, 20 horas</span></div>`;
    const a = importComplejoTeatral(html, new Date('2026-11-10T15:00:00Z')).events[0]!;
    const b = importComplejoTeatral(html, new Date('2026-11-11T15:00:00Z')).events[0]!;
    expect(a.id).toBe(b.id);
    expect(b.start).toBe('2026-11-11');
  });
});
