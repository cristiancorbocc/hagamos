import { describe, expect, it } from 'vitest';
import { BOLETERIAS, elegirFichas, eventosDeFicha, FICHA_LEJANA, fechasDeGira, horaLocal, linksAFichas, lugarEnCaba, podarLeidas } from './boleterias';
import { validateEvent } from './importer';
import { robotsPermite } from './robots';

const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

// Bloques schema.org recortados de fichas reales (12/12/2026): Livepass trae hora con zona; AllAccess, en UTC.
const LIVEPASS = ld({
  '@context': 'https://schema.org',
  '@type': 'Event',
  url: 'https://livepass.com.ar/events/hilda-lizarazu-en-cafe-berlin-2027-01-21-20-45-00-0300',
  name: 'Hilda Lizarazu en Cafe Berlin',
  startDate: '2027-01-21T20:45-03:00',
  endDate: '2027-01-21T23:45-03:00',
  description: 'ENTRADAPRECIOPlanta Baja$50.000*Palcos$45.000',
  location: {
    '@type': 'Place',
    name: 'Café Berlín',
    address: { streetAddress: 'Avenida San Martín', addressLocality: 'Comuna 11', addressRegion: 'Buenos Aires', addressCountry: 'AR' },
    geo: { latitude: '-34.5929407', longitude: '-58.5082133' },
  },
  offers: { '@type': 'AggregateOffer', lowPrice: '50400.0', highPrice: '56000.0', priceCurrency: 'ARS' },
}) + ld({ '@context': 'https://schema.org', '@type': 'Product', name: 'Hilda Lizarazu en Cafe Berlin', offers: [{ price: '50400.0' }] });

const ALLACCESS = ld({
  location: { address: { streetAddress: 'Cnel. Niceto Vega 5542', addressLocality: 'CABA', postalCode: '1414' }, '@type': 'Place', name: 'The Roxy Live' },
  offers: [{ '@type': 'Offer', price: 26250, priceCurrency: 'ARS', url: 'https://www.allaccess.com.ar/event/kurz-amigos' }],
  '@context': 'http://schema.org/',
  '@type': 'Event',
  name: 'KURZ & AMIGOS',
  description: '12 de Diciembre 2026',
  url: 'https://www.allaccess.com.ar/event/kurz-amigos',
  startDate: '2026-12-12T22:00:00Z',
  endDate: '2026-12-12T22:45:00Z',
});

const LA_PLATA = ld({
  '@type': 'Event',
  name: 'Estelares',
  startDate: '2026-12-19T21:00-03:00',
  location: { name: 'Teatro Argentino', address: { addressLocality: 'La Plata', addressRegion: 'Buenos Aires' }, geo: { latitude: -34.9205, longitude: -57.9536 } },
});

const HOY = '2026-12-12';

describe('boleterías: links a fichas', () => {
  it('saca las fichas de un listado (relativas o absolutas), sin carritos ni repetidos', () => {
    const html = `<a href="/events/a-2026-12-20-21-00-00-0300">A</a><a href="https://livepass.com.ar/events/b">B</a>
      <a href="https://www.livepass.com.ar/events/b/">B otra vez</a><a href="/events/a-2026-12-20-21-00-00-0300/carts">comprar</a>
      <a href="https://otra.com/events/c">ajena</a><a href="/t/teatro">rubro</a>`;
    expect(linksAFichas(html, BOLETERIAS.livepass)).toEqual(['/events/a-2026-12-20-21-00-00-0300', '/events/b']);
    expect(linksAFichas('<a href="https://www.allaccess.com.ar/event/xuxa#picker">x</a><a href="/venue/vorterix">v</a>', BOLETERIAS.allaccess)).toEqual(['/event/xuxa']);
  });

  it('elige primero lo nunca leído, después lo más viejo; saltea lo pasado, lo lejano y lo leído hace poco', () => {
    const b = BOLETERIAS.livepass;
    const url = (c: string) => `${b.base}${c}`;
    const caminos = ['/events/pasada-2026-12-01-21-00-00-0300', '/events/lejana-2027-06-01-21-00-00-0300', '/events/nueva', '/events/vieja-ok', '/events/reciente', '/events/descartada'];
    const leidas = {
      [url('/events/vieja-ok')]: { leida: '2026-12-01', resultado: 'ok' },
      [url('/events/reciente')]: { leida: '2026-12-10', resultado: 'ok' },
      [url('/events/descartada')]: { leida: '2026-12-01', resultado: 'fuera de CABA (La Plata)' },
    };
    expect(elegirFichas(caminos, b, leidas, HOY)).toEqual([url('/events/nueva'), url('/events/vieja-ok')]);
    expect(elegirFichas(caminos, b, leidas, HOY, 1)).toEqual([url('/events/nueva')]);
  });

  it('el anotador suelta lo leído hace más de 60 días', () => {
    expect(Object.keys(podarLeidas({ a: { leida: '2026-10-01', resultado: 'ok' }, b: { leida: '2026-12-01', resultado: 'ok' } }, HOY))).toEqual(['b']);
  });
});

describe('boleterías: relectura semanal de AllAccess (dueño, 25/12/2026)', () => {
  const b = BOLETERIAS.allaccess;
  const u2 = 'https://www.allaccess.com.ar/event/u2';
  const lejana = (leida: string) => ({ [u2]: { leida, resultado: FICHA_LEJANA } });

  it('lo que estaba a más de 90 días vuelve a los 7, aunque ya no esté en la portada', () => {
    expect(elegirFichas(['/event/u2'], b, lejana('2026-12-15'), '2026-12-22')).toEqual([u2]);
    expect(elegirFichas([], b, lejana('2026-12-15'), '2026-12-22')).toEqual([u2]);
    expect(elegirFichas(['/event/u2'], b, lejana('2026-12-15'), '2026-12-21')).toEqual([]);
  });

  it('los otros descartes siguen a los 30 días y las otras boleterías no cambian', () => {
    expect(elegirFichas(['/event/u2'], b, { [u2]: { leida: '2026-12-15', resultado: 'fuera de CABA (Mar del Plata)' } }, '2026-12-22')).toEqual([]);
    const url = 'https://livepass.com.ar/events/x';
    expect(elegirFichas(['/events/x'], BOLETERIAS.livepass, { [url]: { leida: '2026-12-15', resultado: FICHA_LEJANA } }, '2026-12-22')).toEqual([]);
  });

  it('lo nunca leído va primero y se respeta el tope', () => {
    expect(elegirFichas(['/event/nueva'], b, lejana('2026-12-01'), '2026-12-22', 1)).toEqual(['https://www.allaccess.com.ar/event/nueva']);
  });

  it('una gira con varias fechas entra entera, aunque schema.org traiga solo la última', () => {
    const ficha = `${ld({ '@type': 'Event', name: 'U2', startDate: '2027-03-29T22:30:00Z', location: { name: 'Estadio River Plate', address: { streetAddress: 'Av. Pres. Figueroa Alcorta 7597', addressLocality: 'CABA' } } })}<p>23, 25, 27 y 29 DE MARZO 2027</p>`;
    const { events } = eventosDeFicha(ficha, u2, b, 'Música', '2026-12-25');
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ start: '2027-03-23', end: '2027-03-29', days: ['2027-03-23', '2027-03-25', '2027-03-27', '2027-03-29'] });
    expect(validateEvent(events[0]!)).toEqual([]);
  });

  it('las fechas de otra ciudad no se toman', () => {
    expect(fechasDeGira('<p>10 y 12 de marzo de 2027 en São Paulo</p>', '2027-03-29')).toEqual([]);
  });
});

describe('boleterías: CABA estricto', () => {
  it('Comuna, CABA, un barrio o coordenadas de la Ciudad; "Buenos Aires" como provincia no alcanza', () => {
    expect(lugarEnCaba({ address: { addressLocality: 'Comuna 11', addressRegion: 'Buenos Aires' } })).toEqual({ ok: true, barrio: '' });
    expect(lugarEnCaba({ address: { addressLocality: 'C.A.B.A.' } })).toEqual({ ok: true, barrio: '' });
    expect(lugarEnCaba({ address: { addressLocality: 'Palermo' } })).toEqual({ ok: true, barrio: 'Palermo' });
    expect(lugarEnCaba({ address: { addressLocality: 'La Plata', addressRegion: 'Buenos Aires' } })).toMatchObject({ ok: false });
    expect(lugarEnCaba({ address: { addressRegion: 'Buenos Aires' } })).toEqual({ ok: false, motivo: 'sin localidad' });
    expect(lugarEnCaba({ address: { addressLocality: 'CABA' }, geo: { latitude: -34.92, longitude: -57.95 } })).toMatchObject({ ok: false });
    expect(lugarEnCaba({ geo: { latitude: '-34.6037', longitude: '-58.3816' } })).toEqual({ ok: true, barrio: '' });
  });

  it('hora de Buenos Aires aunque venga en UTC; 00:00 o sin hora = sin hora', () => {
    expect(horaLocal('2026-12-12T22:00:00Z')).toBe('19:00');
    expect(horaLocal('2027-01-21T20:45-03:00')).toBe('20:45');
    expect(horaLocal('2026-12-31T23:59:00')).toBe('23:59');
    expect(horaLocal('2026-12-12T03:00:00Z')).toBeNull();
    expect(horaLocal('2026-12-12')).toBeNull();
  });
});

describe('boleterías: fichas', () => {
  it('Livepass: hechos con hora, link a la ficha; nunca la descripción ni el precio', () => {
    const url = 'https://livepass.com.ar/events/hilda-lizarazu-en-cafe-berlin-2027-01-21-20-45-00-0300';
    const { events, motivos } = eventosDeFicha(LIVEPASS, url, BOLETERIAS.livepass, 'Música', HOY);
    expect(motivos).toEqual([]);
    expect(events).toHaveLength(1);
    const e = events[0]!;
    expect(e).toMatchObject({
      title: 'Hilda Lizarazu en Cafe Berlin',
      category: 'Música',
      venue: 'Café Berlín',
      start: '2027-01-21',
      end: '2027-01-21',
      description: '',
      free: null,
      schedule: 'jue 21/01, 20:45 h. Entradas en Livepass.',
      sourceUrl: url,
      ticketUrl: url,
      sourceName: 'Livepass',
    });
    expect(JSON.stringify(e)).not.toMatch(/50\.?000|\$/);
    expect(e.id).toMatch(/^livepass-/);
    expect(validateEvent(e)).toEqual([]);
  });

  it('AllAccess: la hora en UTC pasa a la de Buenos Aires y el rubro sale del listado', () => {
    const url = 'https://www.allaccess.com.ar/event/kurz-amigos';
    const { events } = eventosDeFicha(ALLACCESS, url, BOLETERIAS.allaccess, 'Fiesta', HOY);
    expect(events[0]).toMatchObject({ title: 'KURZ & AMIGOS', category: 'Fiesta', venue: 'The Roxy Live', start: '2026-12-12', schedule: 'sáb 12/12, 19:00 h. Entradas en AllAccess.' });
  });

  it('fuera de CABA o sin datos: no entra y dice por qué', () => {
    expect(eventosDeFicha(LA_PLATA, 'https://livepass.com.ar/events/x', BOLETERIAS.livepass, 'Música', HOY)).toEqual({ events: [], motivos: ['fuera de CABA (coordenadas)'] });
    expect(eventosDeFicha('<html>sin datos</html>', 'https://livepass.com.ar/events/x', BOLETERIAS.livepass, 'Música', HOY).motivos).toEqual(['sin datos schema.org Event']);
  });

  it('el mismo show leído dos veces conserva su id', () => {
    const url = 'https://www.allaccess.com.ar/event/kurz-amigos';
    const a = eventosDeFicha(ALLACCESS, url, BOLETERIAS.allaccess, 'Música', HOY).events[0]!;
    const b = eventosDeFicha(ALLACCESS, url, BOLETERIAS.allaccess, 'Música', '2026-12-19').events[0]!;
    expect(a.id).toBe(b.id);
  });
});

describe('robots.txt', () => {
  const livepass = 'User-agent: *\nDisallow: /api\nDisallow: /events/*/carts\nDisallow: /eventos\n';
  const teatrina = 'User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /api/v1/obras\nDisallow: /api/\nDisallow: /teatro/\n';

  it('respeta Disallow con comodines y deja lo demás', () => {
    expect(robotsPermite(livepass, '/events/hilda-2027-01-21-20-45-00-0300')).toBe(true);
    expect(robotsPermite(livepass, '/events/hilda/carts')).toBe(false);
    expect(robotsPermite(livepass, '/eventos')).toBe(false);
    expect(robotsPermite(livepass, '/api/x')).toBe(false);
  });

  it('el grupo de otro robot no aplica; gana la regla más larga', () => {
    expect(robotsPermite(teatrina, '/obras/todas')).toBe(true);
    expect(robotsPermite(teatrina, '/teatro/x')).toBe(false);
    expect(robotsPermite(teatrina, '/api/v1/obras')).toBe(true);
    expect(robotsPermite(teatrina, '/api/v2')).toBe(false);
    expect(robotsPermite(teatrina, '/obras/todas', 'GPTBot')).toBe(false);
  });

  it('sin reglas o con Disallow vacío, todo permitido; "$" ancla el final', () => {
    expect(robotsPermite('', '/lo-que-sea')).toBe(true);
    expect(robotsPermite('User-agent: *\nDisallow:\n', '/x')).toBe(true);
    expect(robotsPermite('User-agent: *\nDisallow: /*.pdf$\n', '/a.pdf')).toBe(false);
    expect(robotsPermite('User-agent: *\nDisallow: /*.pdf$\n', '/a.pdf?x')).toBe(true);
    expect(robotsPermite('User-agent: Googlebot\nDisallow: /\n', '/x')).toBe(true);
  });
});
