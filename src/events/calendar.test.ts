import { describe, expect, it } from 'vitest';
import { displayTitle, formatDates, formatWeekdays, highlights, eventWhatsappUrl, occursBetween } from './agenda';
import { buildIcs, canAddToCalendar, icsEscape, icsFileName } from './calendar';
import { parseWeekdays, type AgendaEvent } from './importer';

const base: AgendaEvent = {
  id: 'ct-abc',
  title: 'Obra, con coma; y punto',
  description: '',
  category: 'Teatro',
  venue: 'Teatro Regio',
  address: 'Av. Córdoba 6056',
  barrio: '',
  lat: null,
  lng: null,
  free: null,
  start: '2026-11-21',
  end: '2026-11-22',
  schedule: 'Sábado 21 y domingo 22 de noviembre, 19 horas',
  sourceUrl: 'https://complejoteatral.gob.ar/produccion/obra/',
  sourceName: 'Complejo Teatral de Buenos Aires',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-11',
};

describe('agendar (.ics)', () => {
  it('días puntuales → un evento de día completo por día', () => {
    const ics = buildIcs({ ...base, days: ['2026-11-21', '2026-11-22'] }, new Date('2026-11-11T12:00:00Z'));
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261121');
    expect(ics).toContain('DTEND;VALUE=DATE:20261122');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261122');
    expect(ics).toContain('SUMMARY:Obra\\, con coma\\; y punto');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('\r\nEND:VCALENDAR');
  });

  it('rango → un solo evento con fin exclusivo', () => {
    const ics = buildIcs({ ...base, start: '2026-11-26', end: '2026-12-10' });
    expect(ics).toContain('DTSTART;VALUE=DATE:20261126');
    expect(ics).toContain('DTEND;VALUE=DATE:20261211');
  });

  it('las funciones “en cartelera” no se agendan (no tienen fecha concreta)', () => {
    expect(canAddToCalendar({ ...base, recurring: true })).toBe(false);
    expect(canAddToCalendar(base)).toBe(true);
  });

  it('escape y nombre de archivo', () => {
    expect(icsEscape('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne');
    expect(icsFileName({ ...base, title: 'Ópera: ¡La Bohème!' })).toBe('opera-la-boheme.ics');
  });
});

describe('funciones recurrentes', () => {
  const rec: AgendaEvent = {
    ...base,
    start: '2026-11-11',
    end: '2026-11-17',
    recurring: true,
    weekdays: parseWeekdays('Jueves a domingos, 20 horas'),
    schedule: 'Jueves a domingos, 20 horas',
  };

  it('“Hoy” un miércoles no muestra una obra de jueves a domingo', () => {
    expect(occursBetween(rec, '2026-11-11', '2026-11-11')).toBe(false); // miércoles
    expect(occursBetween(rec, '2026-11-12', '2026-11-12')).toBe(true); // jueves
    expect(occursBetween(rec, '2026-11-14', '2026-11-15')).toBe(true); // finde
  });

  it('se muestra como “En cartelera” con sus días, no como un rango engañoso', () => {
    expect(formatDates(rec)).toBe('En cartelera · jue, vie, sáb y dom');
    expect(formatDates({ ...rec, weekdays: undefined })).toBe('En cartelera');
    expect(formatWeekdays([0, 1, 2, 3, 4, 5, 6])).toBe('todos los días');
  });

  it('destacados: primero lo que tiene fecha concreta y lo más próximo', () => {
    const picks = highlights(
      [rec, { ...base, id: 'b', start: '2026-11-15', end: '2026-11-15' }, { ...base, id: 'a', start: '2026-11-13', end: '2026-11-13' }],
      '2026-11-11',
    );
    expect(picks.map((e) => e.id)).toEqual(['a', 'b', 'ct-abc']);
  });
});

describe('WhatsApp para eventos', () => {
  it('mensaje con título, fecha, sala y fuente', () => {
    const text = decodeURIComponent(eventWhatsappUrl(base).split('text=')[1]!);
    expect(text).toMatch(/^Che, ¿hagamos esto\? Obra, con coma; y punto · Del sáb.*21.*al dom.*22.* · Teatro Regio\n/);
    expect(text).toContain('https://complejoteatral.gob.ar/produccion/obra/');
  });
});

describe('títulos y fechas para mostrar', () => {
  it.each([
    ['LA ISLA EL TEATRO SAN MARTÍN EN DICTADURAS', 'La Isla el Teatro San Martín en Dictaduras'],
    ['CHRISTIAN SANDS QUARTET', 'Christian Sands Quartet'],
    ['INVASIONES I', 'Invasiones I'],
    ['ESPERANDO A GODOT', 'Esperando a Godot'],
    ['“EL JOVEN FRANKENSTEIN”', '“El Joven Frankenstein”'],
    ['Museo de la subversión', 'Museo de la subversión'],
    ['FIBA', 'FIBA'],
  ])('%s → %s', (raw, expected) => {
    expect(displayTitle(raw)).toBe(expected);
  });

  it('lo que ya empezó se muestra como “Hasta el…”', () => {
    expect(formatDates({ start: '2026-09-15', end: '2026-11-28' }, '2026-11-11')).toMatch(/^Hasta el sáb.*28.*nov/);
    expect(formatDates({ start: '2026-11-26', end: '2026-12-10' }, '2026-11-11')).toMatch(/^Del jue/);
  });

  it('destacados: lo que tiene fecha por venir antes que lo que ya está en curso', () => {
    const ongoing = { ...base, id: 'ongoing', start: '2026-09-15', end: '2026-11-28' };
    const upcoming = { ...base, id: 'upcoming', start: '2026-11-14', end: '2026-11-14' };
    expect(highlights([ongoing, upcoming], '2026-11-11').map((e) => e.id)).toEqual(['upcoming', 'ongoing']);
  });
});
