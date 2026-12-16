import { describe, expect, it } from 'vitest';
import { displayTitle, formatDates, formatDayFrom, formatDayList, formatWeekdays, highlights, eventWhatsappUrl, occursBetween } from './agenda';
import { buildIcs, calendarSlots, canAddToCalendar, googleCalendarUrl, icsEscape, icsFileName } from './calendar';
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
  it('días puntuales → un evento por día, con la hora de la función (19 h de Buenos Aires = 22 UTC) y aviso 1 h antes', () => {
    const ics = buildIcs({ ...base, days: ['2026-11-21', '2026-11-22'] }, new Date('2026-11-11T12:00:00Z'));
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain('DTSTART:20261121T220000Z');
    expect(ics).toContain('DTEND:20261122T000000Z');
    expect(ics).toContain('DTSTART:20261122T220000Z');
    expect(ics).toContain('TRIGGER:-PT1H');
    // Sin hora en el texto: día completo, con aviso a la mañana.
    const sinHora = buildIcs({ ...base, schedule: 'Sábado y domingo', days: ['2026-11-21'] }, new Date('2026-11-11T12:00:00Z'));
    expect(sinHora).toContain('DTSTART;VALUE=DATE:20261121');
    expect(sinHora).toContain('DTEND;VALUE=DATE:20261122');
    expect(sinHora).toContain('TRIGGER:PT9H');
    expect(ics).toContain('SUMMARY:Obra\\, con coma\\; y punto');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('\r\nEND:VCALENDAR');
  });

  it('rango → un solo evento con fin exclusivo', () => {
    const ics = buildIcs({ ...base, start: '2026-11-26', end: '2026-12-10' }, new Date('2026-11-11T12:00:00Z'));
    expect(ics).toContain('DTSTART;VALUE=DATE:20261126');
    expect(ics).toContain('DTEND;VALUE=DATE:20261211');
  });

  it('lo que está en cartelera se agenda en su próxima función, con su hora', () => {
    const obra = { ...base, start: '2026-11-01', end: '2026-12-31', recurring: true as const, weekdays: [4], schedule: 'Jueves, 21:30 h' };
    expect(canAddToCalendar(obra)).toBe(true);
    // Miércoles 11/11 → jueves 12/11 a las 21:30 (00:30 UTC del viernes).
    expect(calendarSlots(obra, '2026-11-11')).toEqual([{ start: '2026-11-12', end: '2026-11-12', timed: ['20261113T003000Z', '20261113T023000Z'] }]);
    const ics = buildIcs(obra, new Date('2026-11-11T12:00:00Z'));
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).toContain('DTSTART:20261113T003000Z');
  });

  it('horario de apertura (“de 14 a 19 h”) y días que ya pasaron', () => {
    const muestra = { ...base, schedule: 'Sábado de 14 a 19 h', days: ['2026-11-07', '2026-11-14'] };
    expect(calendarSlots(muestra, '2026-11-11')).toEqual([{ start: '2026-11-14', end: '2026-11-14', timed: ['20261114T170000Z', '20261114T220000Z'] }]);
  });

  it('Google Calendar: link con título, fechas, lugar y la página del sitio', () => {
    const url = new URL(googleCalendarUrl({ ...base, days: ['2026-11-21'] }, 'https://www.chehagamos.com', new Date('2026-11-11T12:00:00Z')));
    expect(url.origin).toBe('https://calendar.google.com');
    expect(url.searchParams.get('dates')).toBe('20261121T220000Z/20261122T000000Z');
    expect(url.searchParams.get('text')).toBe(displayTitle(base.title));
    expect(url.searchParams.get('location')).toContain('Teatro Regio');
    expect(url.searchParams.get('details')).toContain('https://www.chehagamos.com/agenda/ct-abc');
    const rango = new URL(googleCalendarUrl({ ...base, start: '2026-11-26', end: '2026-12-10' }, 'https://x', new Date('2026-11-11T12:00:00Z')));
    expect(rango.searchParams.get('dates')).toBe('20261126/20261211');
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
    expect(text).toContain('https://www.chehagamos.com/agenda/ct-abc');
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

  it('el último día dice «Termina hoy» y una fecha lejana lleva el año (bug de Armá tu salida, 13/12/2026)', () => {
    // Muestra del Palacio Libertad que sigue hasta el 12/12/2027: sin el año se leía «Hasta el dom 12 dic» el 13/12/2026,
    // como si hubiera terminado el día anterior y con el día de la semana cambiado (el 12/12/2026 fue sábado).
    expect(formatDates({ start: '2026-02-11', end: '2027-12-12' }, '2026-12-13')).toBe('Hasta el dom, 12 dic 2027');
    // Su último día ya no dice «Del mié 5 ago al dom 13 dic», que parece un plan viejo.
    expect(formatDates({ start: '2026-08-05', end: '2026-12-13' }, '2026-12-13')).toBe('Termina hoy');
    // Cerca de hoy, sin año aunque cambie el año.
    expect(formatDates({ start: '2026-12-20', end: '2027-01-03' }, '2026-12-16')).toBe('Del dom, 20 dic al dom, 3 ene');
    expect(formatDates({ start: '2027-07-10', end: '2027-07-10' }, '2026-12-16')).toBe('sáb, 10 jul 2027');
    // Sin hoy: el año va si el plan dura más de medio año.
    expect(formatDates({ start: '2026-02-11', end: '2027-12-12' })).toBe('Del mié, 11 feb 2026 al dom, 12 dic 2027');
    expect(formatDayList(['2027-12-11', '2027-12-12'], '2026-12-13')).toBe('sáb, 11 dic 2027 y dom, 12 dic 2027');
    expect(formatDayFrom('2026-12-19', '2026-12-16')).toBe('sáb, 19 dic');
  });

  it('destacados: lo que tiene fecha por venir antes que lo que ya está en curso', () => {
    const ongoing = { ...base, id: 'ongoing', start: '2026-09-15', end: '2026-11-28' };
    const upcoming = { ...base, id: 'upcoming', start: '2026-11-14', end: '2026-11-14' };
    expect(highlights([ongoing, upcoming], '2026-11-11').map((e) => e.id)).toEqual(['upcoming', 'ongoing']);
  });
});
