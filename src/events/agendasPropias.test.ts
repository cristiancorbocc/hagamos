import { describe, expect, it } from 'vitest';
import { fichasEntradasBa, horarioDeNotaBn, importBibliotecaNacional, importEntradasBa, importHoyMilonga, importKonex, paginasBn, paginasKonex, sinBajas, textoDeDias } from './agendasPropias';
import { BOLETERIAS, eventosDeFicha, fechaConPalabras } from './boleterias';
import { validateEvent } from './importer';

const HOY = '2026-12-21';

const milonga = (o: Record<string, unknown>) =>
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'http://schema.org', '@type': 'DanceEvent', name: 'Milonga X', description: 'milonga: entrada $5000', startDate: '2026-12-21T20:30:00',
    url: '/buenos-aires/es/milonga/1/X', eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: 'Club X', address: { streetAddress: 'Rivadavia 100', addressLocality: 'CABA' } }, ...o,
  })}</script>`;

describe('Hoy Milonga', () => {
  it('junta las fechas de la misma milonga en una ficha, sin precios ni textos de la fuente', () => {
    const { events } = importHoyMilonga(milonga({}) + milonga({ startDate: '2026-12-28T20:30:00' }) + milonga({ startDate: '2026-12-20T20:30:00' }), HOY);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ start: '2026-12-21', end: '2026-12-28', days: ['2026-12-21', '2026-12-28'], schedule: 'lun 21/12 y lun 28/12, 20:30 h. Confirmá en Hoy Milonga.', sourceUrl: 'https://www.hoy-milonga.com/buenos-aires/es/milongas' });
    expect(JSON.stringify(events)).not.toContain('5000');
    expect(validateEvent(events[0])).toEqual([]);
  });

  it('no entran las suspendidas ni las de afuera de la Ciudad', () => {
    const { events, report } = importHoyMilonga(
      milonga({ eventStatus: 'https://schema.org/EventCancelled' }) + milonga({ name: 'Otra', location: { name: 'Y', address: { addressLocality: 'Banfield' } } }), HOY);
    expect(events).toEqual([]);
    expect(report.rejected.map((r) => r.reason)).toEqual(['suspendida o reprogramada', 'fuera de CABA (Banfield)']);
  });

  it('conserva el id de una semana a la otra', () => {
    const id = (d: string) => importHoyMilonga(milonga({ startDate: `${d}T20:30:00` }), HOY).events[0]!.id;
    expect(id('2026-12-21')).toBe(id('2026-12-28'));
  });
});

const tarjeta = (dia: number, mes: string, sala: string) =>
  `<div class="fecha-card  "><div class="dia-numero ">${dia}</div><div class="dia-semana">X</div><div class="dia-nombre">${mes}</div><div class="horario-unico">09:00 h.</div><div class="sala-nombre">${sala}</div></div>`;
const ficha = (titulo: string, tarjetas: string) => `<h1>${titulo}</h1>${tarjetas}<strong>Ubicación</strong></p><p>Junín 1760<!-- --> <br/>Buenos Aires</p>`;
const URL_BA = 'https://entradasba.buenosaires.gob.ar/evento/a4e19328-5889-4c3e-9ca2-202c39f3e1f9';

describe('Entradas BA', () => {
  it('lee días, hora, sala y dirección; un mes que ya pasó es del año que viene', () => {
    const { events } = importEntradasBa(ficha('Visita Cementerio de la Recoleta  (Particular)', tarjeta(22, 'DICIEMBRE', 'Cementerio de la Recoleta') + tarjeta(3, 'ENERO', 'Cementerio de la Recoleta')), URL_BA, HOY);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ title: 'Visita Cementerio de la Recoleta', category: 'Paseo', address: 'Junín 1760', days: ['2026-12-22', '2027-01-03'], ticketUrl: URL_BA });
  });

  it('un título genérico suma el lugar; ni las escuelas ni la entrada general de un museo entran', () => {
    expect(importEntradasBa(ficha('Visita Guiada', tarjeta(23, 'DICIEMBRE', 'Mapa Museo Quinquela')), URL_BA, HOY).events[0]!.title).toBe('Visita Guiada en Museo Quinquela');
    expect(importEntradasBa(ficha('Visita Diaria', tarjeta(23, 'DICIEMBRE', 'Museo Luis Perlotti')), URL_BA, HOY).events).toEqual([]);
    expect(importEntradasBa(ficha('BALLET El Cascanueces', tarjeta(23, 'DICIEMBRE', 'Teatro Colón')), URL_BA, HOY).events[0]).toMatchObject({ title: 'El Cascanueces', category: 'Danza' });
    const rutas = importEntradasBa(`<a href="/espacios/12">Centro Cultural Recoleta</a>${ficha('Rutas salvajes', tarjeta(26, 'DICIEMBRE', 'Cine'))}`, URL_BA, HOY);
    expect(rutas.events[0]!.venue).toBe('Centro Cultural Recoleta');
    expect(importEntradasBa(ficha('Instituciones Educativas', tarjeta(23, 'DICIEMBRE', 'Museo')), URL_BA, HOY).events).toEqual([]);
  });

  it('del sitemap toma solo fichas de eventos', () => {
    expect(fichasEntradasBa(`<loc>https://entradasba.buenosaires.gob.ar/eventos</loc><loc>${URL_BA}</loc><loc>${URL_BA}</loc>`)).toEqual([URL_BA]);
  });
});

describe('Konex', () => {
  it('pide el mes en curso y los dos que siguen, también al cambiar de año', () => {
    expect(paginasKonex(HOY).slice(1)).toEqual(['https://www.cckonex.org/agenda/fecha/01-2027', 'https://www.cckonex.org/agenda/fecha/02-2027']);
  });

  it('un show por ficha, con todos sus días', () => {
    const dia = (d: string) => `<li class="fecha fecha_shows_si" data-fecha="${d}"><ul><li>\n<a href="https://entradas.cckonex.org/event/bomba" class="musica"><span class="nombre">La Bomba de Tiempo</span><span class="hora">20:00 hs.</span></a></li></ul></li>`;
    const { events } = importKonex([dia('2026-12-05') + dia('2027-01-04'), dia('2027-01-11')], HOY);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ title: 'La Bomba de Tiempo', category: 'Música', days: ['2027-01-04', '2027-01-11'], barrio: 'Balvanera' });
  });
});

describe('Biblioteca Nacional', () => {
  const panel = (slug: string, label: string, cuando: string) =>
    `<a href="https://www.bn.gov.ar/agenda-cultural/${slug}" class="panel"><span class="label bg-events">${label}</span><h3>Título ${slug}</h3><time class="text-muted"><i></i>&nbsp;${cuando}</time></a>`;

  it('muestras vigentes una sola vez; afuera talleres y lo terminado', () => {
    const html = panel('a', 'BN | Exposiciones', '7/12/24 - 31/03/27 <br>14:00 - 19:00 hs.') + panel('b', 'BN | Talleres', '16/04/26 - 4/12/27') + panel('c', 'MLL | Música', '4/12/26 19:00 hs.');
    const { events, report } = importBibliotecaNacional([html, html], HOY);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ start: '2024-12-07', end: '2027-03-31', category: 'Exposición', schedule: 'Hasta el 31/03/2027. Días y horarios en Biblioteca Nacional.' });
    expect(report.totalInSource).toBe(3);
  });

  // El texto de la ficha manda: el encabezado dice 09:00 - 21:00 y los fines de semana es de 12 a 19 (28/12/2026).
  const nota = '<p>Se puede visitar del 21 de agosto al 31 de marzo de 2027 de lunes a viernes de 9 a 21 hs. y sábados y domingos de 12 a 19 hs. en las salas.</p>';
  const lista = panel('v', 'BN | Exposiciones', '21/08/26 - 31/03/27 <br>09:00 - 21:00 hs.');
  const url = 'https://www.bn.gov.ar/agenda-cultural/v';

  it('una muestra lleva los días y horas del texto', () => {
    expect(importBibliotecaNacional([lista], HOY, new Map([[url, nota]])).events[0]!.schedule).toBe(
      'Hasta el 31/03/2027, de lunes a viernes de 9 a 21 h y sábados y domingos de 12 a 19 h. Días de apertura en Biblioteca Nacional.',
    );
    expect(horarioDeNotaBn('<p>se puede visitar de martes a domingos de 14 a 19 hs. en el Centro</p>')).toBe('de martes a domingos de 14 a 19 h');
  });

  it('sin la ficha, o sin días en el texto, no publica horario', () => {
    expect(importBibliotecaNacional([lista], HOY).events[0]!.schedule).toBe('Hasta el 31/03/2027. Días y horarios en Biblioteca Nacional.');
    expect(horarioDeNotaBn('<p>Abre de 9 a 21 hs.</p>')).toBeNull();
  });

  it('pide tres meses', () => expect(paginasBn(HOY)[1]).toBe('https://www.bn.gov.ar/agenda-cultural?mes=01%2F2027'));
});

describe('bajas y horario', () => {
  const ev = (n: number) => importHoyMilonga(milonga({ name: `M${n}` }), HOY).events[0]!;
  it('lo que la fuente sacó se va, salvo que la lectura venga a medias', () => {
    const [a, b, c] = [ev(1), ev(2), ev(3)];
    expect(sinBajas([a, b, c], [a, b], 'hoy-milonga', HOY)).toEqual([a, b]);
    expect(sinBajas([a, b, c], [a], 'hoy-milonga', HOY)).toEqual([a, b, c]);
    expect(sinBajas([a, b], [], 'livepass', HOY)).toEqual([a, b]);
  });
  it('sin hora lo dice', () => expect(textoDeDias(['2026-12-26'], null, 'X')).toBe('sáb 26/12. Hora a confirmar en X.'));
});

describe('Flashpass', () => {
  it('entiende la fecha con palabras', () => {
    expect(fechaConPalabras('SÁB, 26 DE DIC 2026 | 23:55 - 06:00')).toBe('2026-12-26T23:55:00-03:00');
    expect(fechaConPalabras('a confirmar')).toBeNull();
  });
  it('una fiesta con coordenadas en la Ciudad entra con el título limpio; la de la costa no', () => {
    const html = (lat: number, lng: number) =>
      `<script type="application/ld+json">${JSON.stringify({ '@type': 'Event', name: 'Moscu Garden | Sabado 26 Diciembre', startDate: 'SÁB 26 DE DIC 2026 | 23:55 - 06:00', location: { name: 'Moscu', address: { streetAddress: 'Av. Costanera' }, geo: { latitude: lat, longitude: lng } } })}</script>`;
    const leer = (h: string) => eventosDeFicha(h, 'https://events.flashpass.com.ar/eventos/x-1', BOLETERIAS.flashpass, 'Fiesta', HOY).events;
    expect(leer(html(-34.55, -58.43))[0]).toMatchObject({ title: 'Moscu Garden', start: '2026-12-26', category: 'Fiesta', schedule: 'sáb 26/12, 23:55 h. Entradas en Flashpass.' });
    expect(leer(html(-37.12, -56.86))).toEqual([]);
  });
});
