import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { occursBetween } from './agenda';
import { normalizeJsonLdEvent } from './jsonld';
import { extractPlCards, importPalacioLibertad, parsePlDate, plSchedule, plainText } from './palacioLibertad';
import { ENABLED_SOURCES } from './sources';
import { timeLabel, timeOn } from './times';

// Marcado real de la fuente al 2026-11-14, reducido a nueve tarjetas.
const HTML = readFileSync(join(process.cwd(), 'src/events/fixtures/palacio-libertad.html'), 'utf8');
const NOW = new Date('2026-11-14T15:00:00Z');
const read = () => importPalacioLibertad(HTML, NOW);
const byTitle = (t: string) => read().events.find((e) => e.title.startsWith(t))!;

describe('lector del Palacio Libertad', () => {
  it('lee una tarjeta por función con título limpio, fecha, hora, sala y categoría', () => {
    const cards = extractPlCards(HTML);
    expect(cards).toHaveLength(9);
    expect(cards[0]).toMatchObject({ title: 'Casa Matriz', date: '2026-11-14', time: '20:00', room: 'Sala Argentina', category: 'Teatro' });
    expect(plainText('&lt;i&gt;La calle &amp;amp; el fado&lt;/i&gt;')).toBe('La calle & el fado');
    expect(parsePlDate('3 noviembre 2026')).toBe('2026-11-03');
    expect(parsePlDate('ayer')).toBeNull();
  });

  it('una actividad con varias funciones es una sola, con sus días', () => {
    const e = byTitle('Crepusculares');
    expect(read().events.filter((x) => x.title.startsWith('Crepusculares'))).toHaveLength(1);
    expect(e).toMatchObject({ start: '2026-11-14', end: '2026-11-15', days: ['2026-11-14', '2026-11-15'], category: 'Danza' });
    expect(e.title).toBe('Crepusculares: La pisada / L’empreinte');
    expect(e.venue).toBe('Palacio Libertad · La Cúpula');
    expect(e.schedule).toBe('Sábado 14 y domingo 15 de noviembre, 19 h');
    expect(timeLabel(timeOn(e, '2026-11-15')!)).toBe('19 h');
  });

  it('lo que termina después de medianoche sigue siendo de un solo día', () => {
    expect(byTitle('La Noche de los Museos')).toMatchObject({ start: '2026-11-14', end: '2026-11-14', category: 'Otros' });
  });

  it('muestras largas: categoría, días de la semana y nada los lunes', () => {
    const e = byTitle('Mercedes Sosa');
    expect(e).toMatchObject({ category: 'Exposición', weekdays: [0, 3, 4, 5, 6], schedule: 'Miércoles a domingos, 14 a 20 h' });
    expect(occursBetween(e, '2026-11-16', '2026-11-16')).toBe(false); // lunes
    expect(occursBetween(e, '2026-11-18', '2026-11-18')).toBe(true); // miércoles
    // Sin categoría en la fuente, pero abierta meses en horario de sala: es una muestra.
    expect(byTitle('Joyeros').category).toBe('Exposición');
    expect(byTitle('Títeres').category).toBe('Infantil');
  });

  it('sin texto de horarios se dice el período, no una fecha suelta', () => {
    const e = byTitle('Visitas guiadas');
    expect(e.category).toBe('Paseo');
    expect(e.schedule).toBe('Del 5 de agosto de 2026 al 13 de diciembre de 2026');
    expect(plSchedule({ text: '', time: '20:30', room: '' }, '2026-11-14')).toBe('14 de noviembre de 2026, 20:30 h');
  });

  it('solo hechos: nunca copia descripciones ni afirma que es gratis; cita la fuente', () => {
    const { events, report } = read();
    expect(report).toMatchObject({ totalInSource: 8, accepted: 8, inWindow: 7 });
    for (const e of events) {
      expect(e.description).toBe('');
      expect(e.free).toBeNull();
      expect(e.sourceName).toBe('Palacio Libertad');
      expect(e.sourceUrl).toMatch(/^https:\/\/palaciolibertad\.gob\.ar\/events\//);
      expect(e.address).toBe('Sarmiento 151');
    }
    // Estable: la misma página da los mismos ids.
    expect(read().events.map((e) => e.id)).toEqual(events.map((e) => e.id));
  });

  it('si la página cambia de formato, avisa en vez de publicar vacío', () => {
    const { events, report } = importPalacioLibertad('<html><body>Otra cosa</body></html>', NOW);
    expect(events).toEqual([]);
    expect(report.rejected[0]!.reason).toMatch(/cambió el formato/);
  });

  it('la fuente está habilitada con su evidencia asentada', () => {
    const source = ENABLED_SOURCES.find((s) => s.id === 'pl')!;
    expect(source.permission).toBe('public-info');
    expect(source.evidence).toMatch(/Ley 27\.275/);
  });

  it('lector genérico: un precio vacío no es gratis', () => {
    const base = { '@type': 'Event', name: 'X', startDate: '2026-11-20', location: { name: 'Sala' } };
    const src = { id: 's', name: 'S', license: 'L', pageUrl: 'https://s.example', defaultCategory: 'Teatro' };
    const empty = normalizeJsonLdEvent({ ...base, offers: { price: '' } }, src, '2026-11-14');
    const zero = normalizeJsonLdEvent({ ...base, offers: { price: '0' } }, src, '2026-11-14');
    expect('event' in empty && empty.event.free).toBeNull();
    expect('event' in zero && zero.event.free).toBe(true);
  });
});
