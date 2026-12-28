import { describe, expect, it } from 'vitest';
import { BOLETERIAS, eventosDeFicha, linksDeSitemap } from './boleterias.ts';
import { fechaIcs, conHoraDeFicha, horasDeFicha, importCartelera, importIcs, importTribe, importVenti, SALAS_ABIERTAS, urlTribe, type SalaAbierta } from './salas.ts';
import { ENABLED_SOURCES } from './sources.ts';

const HOY = '2026-12-17';
const sala: SalaAbierta = { id: 'sala-x', nombre: 'Sala X', formato: 'tribe', url: 'https://sala-x.test/', barrio: 'Palermo', direccion: 'Thames 1234', categoria: 'Teatro' };

describe('The Events Calendar (tribe)', () => {
  const json = {
    events: [
      {
        title: 'Obra &amp; Cía <b>estreno</b>',
        start_date: '2026-12-20 21:00:00',
        end_date: '2026-12-20 22:30:00',
        all_day: false,
        url: 'https://sala-x.test/evento/obra/',
        description: '<p>Texto largo que no se guarda</p>',
        cost: '$ 20000',
        venue: { venue: 'Sala Grande', address: 'Thames 1234', city: 'Buenos Aires' },
      },
      { title: 'Feria', start_date: '2026-12-27 00:00:00', end_date: '2026-12-28 23:59:59', all_day: true, url: 'https://sala-x.test/evento/feria/', venue: [] },
      { title: 'Show en La Plata', start_date: '2026-12-21 20:00:00', end_date: '2026-12-21 21:00:00', url: 'https://sala-x.test/evento/lp/', venue: { venue: 'Teatro', city: 'La Plata' } },
      { title: '', start_date: '2026-12-22 20:00:00', url: 'https://sala-x.test/', venue: {} },
    ],
    next_rest_url: 'https://sala-x.test/wp-json/tribe/events/v1/events?page=2',
  };

  it('toma solo hechos: título limpio, día, hora, sala, dirección, barrio y link a la ficha', () => {
    const { events, report, siguiente } = importTribe(json, sala, HOY);
    expect(events).toHaveLength(2);
    const e = events[0]!;
    expect(e).toMatchObject({ title: 'Obra & Cía estreno', start: '2026-12-20', end: '2026-12-20', venue: 'Sala Grande', address: 'Thames 1234', barrio: 'Palermo', category: 'Teatro', description: '', free: null });
    expect(e.schedule).toContain('21:00');
    expect(e.sourceUrl).toBe('https://sala-x.test/evento/obra/');
    expect(JSON.stringify(e)).not.toMatch(/20000|Texto largo/);
    expect(events[1]!).toMatchObject({ start: '2026-12-27', end: '2026-12-28' });
    expect(report.rejected.map((r) => r.reason)).toEqual(expect.arrayContaining([expect.stringContaining('fuera de CABA'), 'sin título']));
    expect(siguiente).toBe('https://sala-x.test/wp-json/tribe/events/v1/events?page=2');
  });

  it('arma la URL de la API desde hoy y no revienta con basura', () => {
    expect(urlTribe(sala, HOY)).toBe('https://sala-x.test/wp-json/tribe/events/v1/events?per_page=50&start_date=2026-12-17');
    expect(importTribe(null, sala, HOY).events).toEqual([]);
    expect(importTribe({ code: 'rest_no_route' }, sala, HOY).report.totalInSource).toBe(0);
  });
});

describe('iCalendar (.ics)', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'BEGIN:VEVENT',
    'SUMMARY:Jazz en vivo\\, noche de cierre',
    'DTSTART:20261222T233000Z',
    'DTEND:20261223T010000Z',
    'LOCATION:Sala Azul\\, Thames 500',
    'URL:https://sala-y.test/e/1',
    'DESCRIPTION:Texto que no se guarda',
    ' con línea doblada',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'SUMMARY:Muestra',
    'DTSTART;VALUE=DATE:20261226',
    'DTEND;VALUE=DATE:20261229',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'SUMMARY:Clase semanal',
    'DTSTART;TZID=America/Argentina/Buenos_Aires:20261218T190000',
    'RRULE:FREQ=WEEKLY',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const salaIcs: SalaAbierta = { ...sala, id: 'sala-y', nombre: 'Sala Y', formato: 'ics', url: 'https://sala-y.test/agenda.ics', categoria: 'Música' };

  it('lee fechas, convierte UTC a hora de Buenos Aires y toma lugar y link', () => {
    const { events, report } = importIcs(ics, salaIcs, HOY);
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({ title: 'Jazz en vivo, noche de cierre', start: '2026-12-22', venue: 'Sala Azul', address: 'Thames 500', sourceUrl: 'https://sala-y.test/e/1', description: '' });
    expect(events[0]!.schedule).toContain('20:30'); // 23:30Z = 20:30 ART
    // día completo: DTEND es exclusivo (29 → último día 28)
    expect(events[1]).toMatchObject({ start: '2026-12-26', end: '2026-12-28', sourceUrl: 'https://sala-y.test/agenda.ics' });
    expect(report.rejected).toEqual([{ title: 'Clase semanal', reason: 'evento recurrente sin fechas concretas' }]);
  });

  it('fechaIcs entiende los formatos de iCalendar', () => {
    expect(fechaIcs('20261220')).toBe('2026-12-20');
    expect(fechaIcs('20261220T210000')).toBe('2026-12-20T21:00:00');
    expect(fechaIcs('20261220T210000Z')).toBe('2026-12-20T21:00:00Z');
    expect(fechaIcs('mañana')).toBeNull();
  });
});

describe('JSON-LD de la cartelera de una sala', () => {
  const html = `<html><script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'MusicEvent', name: 'Trío | Noche de jazz', url: 'https://ticketera.sala.test/evento/abc', startDate: '2026-12-20', location: { '@type': 'Place', name: 'Bebop Club', address: 'Uriarte 1658, Palermo Soho, Buenos Aires' }, description: 'texto largo' },
      { '@type': 'MusicEvent', name: 'Ya terminó con fin raro', startDate: '2026-12-30', endDate: '2026-12-29', location: { name: 'Bebop Club' } },
    ],
  })}</script></html>`;

  it('lee cada función con su link y dirección fija de la sala', () => {
    const bebop = SALAS_ABIERTAS.find((s) => s.id === 'bebop-club')!;
    const { events } = importCartelera(html, bebop, HOY);
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({ title: 'Trío | Noche de jazz', barrio: 'Palermo', address: 'Uriarte 1658', sourceUrl: 'https://ticketera.sala.test/evento/abc', category: 'Música', description: '' });
    expect(events[1]!.end >= events[1]!.start).toBe(true);
  });

  it('lee las funciones listadas dentro de la ficha del lugar (MusicVenue.event)', () => {
    const venue = `<script type="application/ld+json">${JSON.stringify({ '@type': 'MusicVenue', name: 'Bebop Club', event: [{ '@type': 'MusicEvent', name: 'Show', url: 'https://t.test/e/1', startDate: '2026-12-21', location: { name: 'Bebop Club', address: 'Uriarte 1658' } }] })}</script>`;
    const { events } = importCartelera(venue, SALAS_ABIERTAS[0]!, HOY);
    expect(events.map((e) => e.title)).toEqual(['Show']);
  });

  it('sin siempreCaba exige localidad de la Ciudad', () => {
    const lejos = `<script type="application/ld+json">${JSON.stringify({ '@type': 'Event', name: 'X', startDate: '2026-12-20', location: { name: 'Y', address: { addressLocality: 'Córdoba' } } })}</script>`;
    const { events, report } = importCartelera(lejos, { ...sala, formato: 'jsonld' }, HOY);
    expect(events).toHaveLength(0);
    expect(report.rejected[0]!.reason).toContain('fuera de CABA');
  });
});

describe('Venti (API pública)', () => {
  const api = {
    status: 'ok',
    totalPages: 3,
    events: [
      { id: 1, name: 'Fiesta en Niceto', placeName: '', startDate: '2026-12-18T23:00:00.000Z', urlName: 'fiesta-en-niceto', bannerImg: 'https://x/y.jpg', venue: { placeName: 'Niceto Club', readableAddress: 'Cnel. Niceto Vega 5510', latitude: -34.5872, longitude: -58.4383 } },
      { id: 2, name: 'Sin lugar', startDate: '2026-12-18T23:00:00.000Z', urlName: 'sin-lugar', venue: null },
      { id: 3, name: 'En Rosario', startDate: '2026-12-18T23:00:00.000Z', urlName: 'rosario', venue: { placeName: 'X', latitude: -32.9, longitude: -60.6 } },
      { id: 4, name: 'Link raro', startDate: '2026-12-18T23:00:00.000Z', urlName: '../x', venue: { placeName: 'X', latitude: -34.6, longitude: -58.4 } },
    ],
  };

  it('deja solo lo de la Ciudad, con hora de Buenos Aires y link a la ficha', () => {
    const { events, report, paginas } = importVenti(api, HOY);
    expect(paginas).toBe(3);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ title: 'Fiesta en Niceto', start: '2026-12-18', venue: 'Niceto Club', address: 'Cnel. Niceto Vega 5510', sourceUrl: 'https://venti.live/evento/fiesta-en-niceto', category: 'Fiesta' });
    expect(events[0]!.schedule).toContain('20:00'); // 23:00Z = 20:00 ART
    expect(report.rejected).toHaveLength(3);
  });

  it('no revienta con una respuesta vacía', () => {
    expect(importVenti({}, HOY)).toMatchObject({ events: [], paginas: 1 });
  });
});

describe('Sitemaps de boleterías (Alpogo y Eventbrite)', () => {
  const xml = `<urlset><url><loc>https://alpogo.com/@organizador</loc></url>
    <url><loc>https://alpogo.com/evento/fiesta-30431</loc></url>
    <url><loc>https://alpogo.com/evento/fiesta-30431</loc></url>
    <url><loc>https://otro.com/evento/ajeno</loc></url>
    <url><loc>https://alpogo.com/evento/con-query?x=1</loc></url></urlset>`;

  it('saca solo los caminos de ficha del dominio, sin repetir', () => {
    expect(linksDeSitemap(xml, BOLETERIAS.alpogo)).toEqual(['/evento/fiesta-30431', '/evento/con-query']);
    const eb = '<loc>https://www.eventbrite.com.ar/e/vinos-en-verano-tickets-2006855598117</loc><loc>https://www.eventbrite.com.ar/o/organizador-1</loc>';
    expect(linksDeSitemap(eb, BOLETERIAS.eventbrite)).toEqual(['/e/vinos-en-verano-tickets-2006855598117']);
  });

  it('una ficha de Eventbrite en CABA da solo hechos y la de otra ciudad se descarta', () => {
    const ficha = (ciudad: string) =>
      `<script type="application/ld+json">${JSON.stringify({
        '@type': 'EducationEvent',
        name: 'Vinos en verano',
        description: 'Texto largo',
        url: 'https://www.eventbrite.com.ar/e/vinos-tickets-1',
        startDate: '2027-01-21T19:30:00-03:00',
        endDate: '2027-01-21T21:30:00-03:00',
        location: { '@type': 'Place', name: 'Gurruchaga 1060', address: { addressLocality: ciudad, addressRegion: 'Buenos Aires', streetAddress: '1060 Gurruchaga' } },
        offers: [{ '@type': 'AggregateOffer', lowPrice: '42000.0', url: 'https://www.eventbrite.com.ar/e/vinos-tickets-1' }],
      })}</script>`;
    const url = 'https://www.eventbrite.com.ar/e/vinos-tickets-1';
    const ok = eventosDeFicha(ficha('Villa Crespo'), url, BOLETERIAS.eventbrite, 'Otros', HOY);
    expect(ok.events).toHaveLength(1);
    expect(ok.events[0]).toMatchObject({ barrio: 'Villa Crespo', description: '', sourceUrl: url, start: '2027-01-21' });
    expect(JSON.stringify(ok.events[0])).not.toContain('42000');
    expect(eventosDeFicha(ficha('Rosario'), url, BOLETERIAS.eventbrite, 'Otros', HOY).events).toHaveLength(0);
  });
});

describe('Registro de fuentes', () => {
  it('Venti y las salas quedan habilitadas; Alpogo y Eventbrite, apagadas (17/12/2026: fuera de CABA y eventos chicos)', () => {
    const ids = ENABLED_SOURCES.map((s) => s.id);
    expect(ids).toEqual(expect.arrayContaining(['venti', 'salas-abiertas']));
    expect(ids).not.toContain('alpogo');
    expect(ids).not.toContain('eventbrite');
  });
});

describe('Bebop Club: la hora está en el texto de la ficha', () => {
  const tarjeta = (dia: string, mes: string, hora: string) =>
    `<div class="font-bold">Dom<!-- --> <!-- -->${dia}</div><div class="text-xs">${mes}</div></div><div><div>HORARIOS</div><div><span>${hora} hs<br/><span class="text-xs">Show</span></span></div></div>`;
  const bebop = SALAS_ABIERTAS.find((s) => s.id === 'bebop-club')!;
  const cartelera = `<script type="application/ld+json">${JSON.stringify({ '@type': 'MusicEvent', name: 'Elis & Tom', url: 'https://ticketera.bebopclub.com.ar/evento/505afab5', startDate: '2027-02-07', location: { name: 'Bebop Club' } })}</script>`;
  const sinHora = importCartelera(cartelera, bebop, HOY).events[0]!;

  it('toma la hora de la tarjeta de ese día, no la de otro', () => {
    expect(sinHora.schedule).toContain('Hora a confirmar');
    expect(horasDeFicha(tarjeta('07', 'Febrero', '19:00') + tarjeta('17', 'Febrero', '22:00'), '2027-02-07')).toEqual(['19:00']);
    expect(conHoraDeFicha(sinHora, tarjeta('07', 'Febrero', '19:00'), 'Bebop Club').schedule).toBe('dom 07/02, 19:00 h. Entradas en Bebop Club.');
  });

  it('si la ficha no la muestra, queda a confirmar', () => {
    expect(conHoraDeFicha(sinHora, tarjeta('08', 'Febrero', '19:00'), 'Bebop Club')).toBe(sinHora);
  });
});
