import { describe, expect, it } from 'vitest';
import agendaFile from '../../content/events.json';
import {
  corregirErratas,
  importFromHtml,
  inWindow,
  dedupeDetallado,
  dedupeEvents,
  mergeEvents,
  normalizeItem,
  parseSchedule,
  parseSourceWeek,
  todayInBuenosAires,
  validateEvent,
  type AgendaEvent,
  type RawTurismoItem,
} from './importer';

// Semana real publicada por la fuente al relevar: lunes 26/10/2026 a domingo 1/11/2026.
const WEEK = { start: '2026-10-26', end: '2026-11-01' };

const ok = (text: string) => {
  const r = parseSchedule(text, WEEK);
  if (!r.ok) throw new Error(`esperaba ok: ${text} → ${r.reason}`);
  return r;
};

describe('semana publicada', () => {
  it('lee “Desde el lunes 26 de octubre al domingo 1 de noviembre”', () => {
    expect(parseSourceWeek('… Desde el lunes 26 de octubre al domingo 1 de noviembre …', '2026-11-10')).toEqual(WEEK);
  });

  it('cruce de año: diciembre → enero', () => {
    expect(parseSourceWeek('Desde el lunes 28 de diciembre al domingo 3 de enero', '2026-12-29')).toEqual({
      start: '2026-12-28',
      end: '2027-01-03',
    });
  });

  it('sin semana legible → null', () => {
    expect(parseSourceWeek('Qué hacer esta semana', '2026-11-10')).toBeNull();
  });
});

describe('fechas de cada actividad (casos reales de la fuente)', () => {
  it('rango con meses explícitos', () => {
    expect(ok('Del viernes 30 de octubre al domingo 1 de noviembre')).toEqual({
      ok: true,
      start: '2026-10-30',
      end: '2026-11-01',
    });
    expect(ok('Todos los días. Del 1 de octubre al 1 de noviembre, de 12 a 20 h.')).toMatchObject({
      start: '2026-10-01',
      end: '2026-11-01',
    });
  });

  it('día de la semana + número, resuelto contra la semana publicada', () => {
    expect(ok('Sábado 31, 20 h.')).toMatchObject({ start: '2026-10-31', end: '2026-10-31' });
    expect(ok('Domingo 1, 20:30 h.')).toMatchObject({ start: '2026-11-01', end: '2026-11-01' });
    expect(ok('Del martes 20 al sábado 31. Todos los días.')).toMatchObject({ start: '2026-10-20', end: '2026-10-31' });
  });

  it('días puntuales enumerados', () => {
    expect(ok('Miércoles 28 y jueves 29, 21 h.')).toEqual({
      ok: true,
      start: '2026-10-28',
      end: '2026-10-29',
      days: ['2026-10-28', '2026-10-29'],
    });
    expect(ok('Sábados 31 y domingo 1, 15 h.').days).toEqual(['2026-10-31', '2026-11-01']);
  });

  it('“viernes”, “lunes”, “martes” y “miércoles” no se confunden con plurales', () => {
    expect(ok('Viernes 30, 21 h.').start).toBe('2026-10-30');
    expect(ok('Miércoles 28, 20 h.').start).toBe('2026-10-28');
    expect(ok('Lunes 26, 19 h.').start).toBe('2026-10-26');
    expect(ok('Martes 27, 19 h.').start).toBe('2026-10-27');
  });

  it('los horarios nunca se leen como fechas', () => {
    expect(ok('Sábado 31, 21 y 23:15 h.')).toMatchObject({ start: '2026-10-31', end: '2026-10-31' });
    expect(ok('Sábado 31 y domingo 1, de 16 a 20 h.').days).toEqual(['2026-10-31', '2026-11-01']);
    expect(ok('Jueves 29 de octubre, 14.30 h.')).toMatchObject({ start: '2026-10-29', end: '2026-10-29' });
  });

  it('recurrentes sin fecha → válidas solo para la semana publicada', () => {
    expect(ok('Jueves a domingos, 20 h.')).toEqual({ ok: true, ...WEEK, recurring: true, weekdays: [0, 4, 5, 6] });
    expect(ok('Todos los días, de 10 a 18 h.')).toEqual({ ok: true, ...WEEK, recurring: true, weekdays: [0, 1, 2, 3, 4, 5, 6] });
  });

  it('“hasta” arranca en la semana publicada', () => {
    expect(ok('Hasta el 15 de noviembre, de 10 a 19 h.')).toMatchObject({ start: '2026-10-26', end: '2026-11-15' });
  });

  it('rechaza lo ambiguo o inconsistente', () => {
    expect(parseSchedule('Viernes 31, 20 h.', WEEK).ok).toBe(false); // el 31/10/2026 es sábado
    expect(parseSchedule('Jueves 30 de octubre', WEEK).ok).toBe(false); // el 30/10 es viernes
    expect(parseSchedule('31 de noviembre', WEEK).ok).toBe(false); // no existe
    expect(parseSchedule('Sábados, 20 y 22. Domingos, 20 h.', WEEK).ok).toBe(false); // números sin contexto
    expect(parseSchedule('', WEEK).ok).toBe(false);
  });
});

describe('normalización', () => {
  const raw: RawTurismoItem = {
    nombre_actividad: 'Terror sinfónico',
    descripcion: '<p>Cine de terror y música en vivo.</p>',
    categoria_actividad_filtro: 'Música',
    proveedor: 'Usina del Arte',
    calle_altura: 'Av. Caffarena 1',
    barrio: 'La Boca',
    latitud: '-34.6285618',
    longitud: '-58.3569582',
    precio_filtro: '0',
    tags: 'Gratis',
    dias_horarios: 'Sábado 31, 20 h. ',
    url_boton: 'https://turismo.buenosaires.gob.ar/es/article/terror',
  };

  it('arma un evento válido, con fuente y licencia', () => {
    const r = normalizeItem(raw, WEEK, '2026-10-28');
    expect('event' in r).toBe(true);
    if (!('event' in r)) return;
    expect(r.event).toMatchObject({
      title: 'Terror sinfónico',
      description: 'Cine de terror y música en vivo.',
      start: '2026-10-31',
      free: true,
      lat: -34.6285618,
      sourceLicense: 'CC BY 2.5 AR',
    });
    expect(validateEvent(r.event)).toEqual([]);
  });

  it('precio no informado → free null (nunca se asume)', () => {
    const r = normalizeItem({ ...raw, precio_filtro: ' ', tags: '' }, WEEK, '2026-10-28');
    expect('event' in r && r.event.free).toBeNull();
  });

  it('links no http(s) se reemplazan por la página de la fuente', () => {
    const r = normalizeItem({ ...raw, url_boton: 'javascript:alert(1)' }, WEEK, '2026-10-28');
    expect('event' in r && r.event.sourceUrl).toMatch(/^https:\/\/turismo\.buenosaires\.gob\.ar/);
  });

  it('el id es estable para la misma actividad y fecha', () => {
    const a = normalizeItem(raw, WEEK, '2026-10-28');
    const b = normalizeItem(raw, WEEK, '2026-11-02');
    expect('event' in a && 'event' in b && a.event.id === b.event.id).toBe(true);
  });
});

const page = (items: RawTurismoItem[], week = 'Desde el lunes 26 de octubre al domingo 1 de noviembre') =>
  `<html><body><h2>Qué hacer esta semana</h2><p>${week}</p><script>const json = \`${JSON.stringify(items)}\`;</script></body></html>`;

describe('ventana de 90 días y combinación semanal', () => {
  const ev = (id: string, start: string, end = start) =>
    ({ id, start, end, title: id }) as unknown as AgendaEvent;

  it('inWindow: hoy a hoy+90, incluye lo que sigue en curso', () => {
    expect(inWindow(ev('a', '2026-10-01', '2026-11-15'), '2026-11-10')).toBe(true);
    expect(inWindow(ev('b', '2026-11-09'), '2026-11-10')).toBe(false);
    expect(inWindow(ev('c', '2027-02-08'), '2026-11-10')).toBe(true); // día 90
    expect(inWindow(ev('d', '2027-02-09'), '2026-11-10')).toBe(false); // día 91
  });

  it('merge: descarta vencidas, actualiza por id y ordena', () => {
    const merged = mergeEvents(
      [ev('viejo', '2026-11-01'), ev('sigue', '2026-11-20'), ev('cambia', '2026-11-12')],
      [ev('cambia', '2026-11-13'), ev('nuevo', '2026-11-11')],
      '2026-11-10',
    );
    expect(merged.map((e) => `${e.id}:${e.start}`)).toEqual(['nuevo:2026-11-11', 'cambia:2026-11-13', 'sigue:2026-11-20']);
  });
});

describe('proceso completo', () => {
  const items: RawTurismoItem[] = [
    { nombre_actividad: 'Concierto', dias_horarios: 'Sábado 31, 20 h.', precio_filtro: '0' },
    { nombre_actividad: 'Obra', dias_horarios: 'Jueves a domingos, 20 h.' },
    { nombre_actividad: 'Raro', dias_horarios: 'Viernes 31, 20 h.' },
  ];

  it('fuente al día: publica lo fechado y reporta descartes', () => {
    const { events, report } = importFromHtml(page(items), [], new Date('2026-10-28T15:00:00Z'));
    expect(report).toMatchObject({ stale: false, totalInSource: 3, accepted: 2, inWindow: 2 });
    expect(report.rejected).toHaveLength(1);
    expect(events.map((e) => e.title)).toEqual(['Obra', 'Concierto']);
    for (const e of events) expect(validateEvent(e)).toEqual([]);
  });

  it('fuente desactualizada: no suma nada vencido y lo informa', () => {
    const { events, report } = importFromHtml(page(items), [], new Date('2026-11-10T15:00:00Z'));
    expect(report.stale).toBe(true);
    expect(events).toEqual([]);
  });

  it('si la fuente cambia de formato, falla explícitamente (no publica basura)', () => {
    expect(() => importFromHtml('<html>sin datos</html>', [], new Date())).toThrow(/Formato de la fuente cambió/);
  });

  it('hora de Buenos Aires: 01:00 UTC del 11 todavía es el 10', () => {
    expect(todayInBuenosAires(new Date('2026-11-11T01:00:00Z'))).toBe('2026-11-10');
  });
});

describe('semana publicada: formato nuevo de Turismo BA (2026-11-12)', () => {
  it('“Desde el jueves 12 al domingo 15 de noviembre” (sin mes en el primer día)', () => {
    expect(parseSourceWeek('Desde el jueves 12 al domingo 15 de noviembre ¿Venís a Buenos Aires?', '2026-11-12')).toEqual({
      start: '2026-11-12',
      end: '2026-11-15',
    });
  });

  it('sin mes en el primer día y cruce de mes: “Desde el lunes 30 al domingo 6 de diciembre”', () => {
    expect(parseSourceWeek('Desde el lunes 30 al domingo 6 de diciembre', '2026-11-30')).toEqual({
      start: '2026-11-30',
      end: '2026-12-06',
    });
  });

  it('rechaza una semana cuyos días no coinciden con el calendario', () => {
    expect(parseSourceWeek('Desde el lunes 12 al domingo 15 de noviembre', '2026-11-12')).toBeNull();
  });
});

describe('sin duplicados', () => {
  const base = {
    description: '', category: 'Teatro' as const, venue: 'Teatro San Martín', address: '', barrio: '', lat: null, lng: null,
    free: null, schedule: 'x', sourceUrl: 'https://x', sourceLicense: 'CC BY 2.5 AR',
  };
  const mk = (id: string, title: string, sourceName: string, fetchedAt: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
    ...base, id, title, sourceName, fetchedAt, start: '2026-11-12', end: '2026-11-18', ...extra,
  });

  it('misma fuente con horario reescrito: queda la lectura más reciente', () => {
    const out = dedupeEvents([mk('a', 'La poesía de lo cotidiano', 'CT', '2026-11-11'), mk('b', 'LA POESIA DE LO COTIDIANO', 'CT', '2026-11-12')]);
    expect(out.map((e) => e.id)).toEqual(['b']);
  });

  it('la curada suma "en <sala>" al título: mismo plan, queda uno', () => {
    const out = dedupeEvents([
      mk('tba-x', 'Fiesta Back to the 80s', 'Turismo', '2026-12-10'),
      mk('cur-x', 'Fiesta Back to the 80s en Teatro San Martín', 'AllAccess', '2026-12-08', { ticketUrl: 'https://e' }),
    ]);
    expect(out).toHaveLength(1);
  });

  it('mismo lugar y un título con todas las palabras del otro: mismo plan, una sola ficha (Search Console, 11/12/2026)', () => {
    const dia = { start: '2026-12-12', end: '2026-12-12' };
    const arbol = dedupeEvents([
      mk('tba-a', 'Árbol', 'Turismo', '2026-12-10', { ...dia, venue: 'Ciudad Cultural Konex' }),
      mk('cur-a', 'Árbol: último show del año', 'Konex', '2026-12-09', { ...dia, venue: 'Ciudad Cultural Konex' }),
    ]);
    expect(arbol).toHaveLength(1);
    // La sala después de "·" y el nombre largo del lugar no lo separan.
    const colon = dedupeEvents([
      mk('tba-c', 'Atardecer en el Colón', 'Turismo', '2026-12-10', { ...dia, venue: 'Teatro Colón' }),
      mk('cur-c', 'Atardecer en el Teatro Colón', 'Colón', '2026-12-09', { ...dia, venue: 'Teatro Colón · Salón Dorado' }),
    ]);
    expect(colon).toHaveLength(1);
    const cine = dedupeEvents([
      mk('cur-p', 'El prisionero de Zenda', 'CCR', '2026-12-09', { ...dia, venue: 'Cine del Centro Cultural Recoleta' }),
      mk('cur-q', 'El prisionero de Zenda en Sábados de superacción', 'CCR', '2026-12-10', { ...dia, venue: 'Centro Cultural Recoleta' }),
    ]);
    expect(cine).toHaveLength(1);
  });

  it('títulos parecidos que no son el mismo plan siguen separados', () => {
    const dia = { start: '2026-12-12', end: '2026-12-12' };
    // Otro lugar.
    expect(dedupeEvents([
      mk('a', 'Candlelight: clásicos de Navidad', 'Fever', '2026-12-10', { ...dia, venue: 'Centro Asturiano' }),
      mk('b', 'Candlelight: clásicos de Navidad y más', 'Fever', '2026-12-10', { ...dia, venue: 'Automóvil Club Argentino' }),
    ])).toHaveLength(2);
    // Mismo lugar, pero cada título tiene palabras que el otro no.
    expect(dedupeEvents([
      mk('c', 'Explosivo: stand up', 'Paseo', '2026-12-10', { ...dia, venue: 'The Cavern Club (Paseo La Plaza)' }),
      mk('d', 'Ataque de risa: stand up', 'Paseo', '2026-12-10', { ...dia, venue: 'The Cavern Club (Paseo La Plaza)' }),
    ])).toHaveLength(2);
    // Una muestra de meses y la feria de un fin de semana con su nombre: empiezan lejos, son dos planes.
    expect(dedupeEvents([
      mk('e', 'Joyeros argentinos', 'PL', '2026-12-10', { start: '2026-08-19', end: '2026-12-13', venue: 'Palacio Libertad · Salas 9 y 10' }),
      mk('f', 'Joyeros argentinos: feria y DJ set', 'PL', '2026-12-10', { ...dia, venue: 'Palacio Libertad · Salas 9 y 10' }),
    ])).toHaveLength(2);
    // Un título corto suelto no alcanza.
    expect(dedupeEvents([
      mk('g', 'Jazz', 'X', '2026-12-10', { ...dia, venue: 'Usina del Arte' }),
      mk('h', 'Jazz para chicos', 'Y', '2026-12-10', { ...dia, venue: 'Usina del Arte' }),
    ])).toHaveLength(2);
  });

  it('dos fuentes: queda la ficha con entradas', () => {
    const out = dedupeEvents([mk('t', 'Esperando a Godot', 'Turismo', '2026-11-12'), mk('c', 'Esperando a Godot', 'CT', '2026-11-12', { ticketUrl: 'https://e' })]);
    expect(out.map((e) => e.id)).toEqual(['c']);
  });

  it('mismo título en fechas que no se tocan son dos actividades', () => {
    const out = dedupeEvents([mk('a', 'Feria', 'CT', '2026-11-12'), mk('b', 'Feria', 'CT', '2026-11-12', { start: '2026-12-20', end: '2026-12-20' })]);
    expect(out).toHaveLength(2);
  });

  it('dos copias que terminan distinto: queda la que dura más, aunque la otra sea más completa (dueño, 09/12/2026)', () => {
    const semanal = mk('t', 'Mafalda Inmersiva', 'Turismo', '2026-11-12', { ticketUrl: 'https://e', end: '2026-11-15' });
    const larga = mk('cur-m', 'Mafalda Inmersiva', 'Centro Cultural Recoleta', '2026-11-10', { end: '2027-02-28' });
    expect(dedupeEvents([semanal, larga]).map((e) => e.id)).toEqual(['cur-m']);
    expect(dedupeEvents([larga, semanal]).map((e) => e.id)).toEqual(['cur-m']);
    // Una curada con el mismo nombre de fuente que el robot no es una relectura: también gana la que dura más.
    const ct = mk('ct-1', 'Ciclo', 'CT', '2026-11-12', { end: '2026-11-13' });
    expect(dedupeEvents([ct, mk('cur-c', 'Ciclo', 'CT', '2026-11-05')]).map((e) => e.id)).toEqual(['cur-c']);
  });

  it('el mismo id dos veces es un solo plan, y cada copia oculta apunta a la que se ve', () => {
    const a = mk('cur-x', 'Muestra', 'Sala', '2026-11-10', { end: '2026-11-20' });
    const b = mk('cur-x', 'Muestra (nuevo título)', 'Sala', '2026-11-11', { end: '2026-12-31' });
    const { kept, ocultas } = dedupeDetallado([a, b]);
    expect(kept).toEqual([b]);
    expect(ocultas).toEqual([{ oculta: a, visible: b }]);
    // En cadena (A se pisa con B y B con C, pero A no con C): las dos ocultas apuntan a C, que es la que se ve.
    const c = mk('cur-z', 'Muestra', 'Otra sala', '2026-11-12', { start: '2026-11-25', end: '2027-01-31' });
    const cadena = dedupeDetallado([a, { ...b, id: 'cur-y', title: 'Muestra' }, c]);
    expect(cadena.kept.map((e) => e.id)).toEqual(['cur-z']);
    expect(cadena.ocultas.map((o) => `${o.oculta.id}→${o.visible.id}`)).toEqual(['cur-x→cur-z', 'cur-y→cur-z']);
  });
});

describe('entidades HTML de las fuentes', () => {
  it('se convierten en texto común', async () => {
    const { decodeEntities } = await import('./importer');
    const { displayTitle } = await import('./agenda');
    expect(decodeEntities('Exposición &#34;Bosques Umbral&#34;')).toBe('Exposición "Bosques Umbral"');
    expect(decodeEntities('Rock &amp; tango &#x2013; en vivo')).toBe('Rock & tango – en vivo');
    expect(decodeEntities('&nada;')).toBe('&nada;');
    expect(displayTitle('Exposición &#34;Luis Camnitzer&#34;')).toBe('Exposición "Luis Camnitzer"');
  });
});

describe('erratas de las fuentes', () => {
  it('corrige palabras sueltas y respeta la mayúscula inicial', () => {
    expect(corregirErratas('Visitas guieadas y una gran catidad de puestos')).toBe('Visitas guiadas y una gran cantidad de puestos');
    expect(corregirErratas('Turísiticos. Vení a reirte')).toBe('Turísticos. Vení a reírte');
    expect(corregirErratas('El Dr. Sigmud Freud')).toBe('El Dr. Sigmund Freud');
  });

  it('no toca palabras que solo contienen la errata', () => {
    expect(corregirErratas('catidades recatidad')).toBe('catidades recatidad');
  });

  it('la agenda publicada no tiene erratas conocidas', () => {
    for (const e of agendaFile) {
      expect(corregirErratas(e.title)).toBe(e.title);
      expect(corregirErratas(e.description)).toBe(e.description);
    }
  });
});

describe('días cerrados (23/12/2026: Grand Splendid figuraba abierto el 25)', () => {
  const navidad = { start: '2026-12-21', end: '2026-12-27' };
  const leer = (s: string) => parseSchedule(s, navidad);

  it('un día cerrado fuera de sus fechas no invalida la actividad (cortaba la importación entera)', () => {
    const r = normalizeItem({ nombre_actividad: 'Experiencia Grand Splendid', dias_horarios: 'Jueves 24, de 10 a 16 h. Viernes 25, cerrado', categoria_actividad_filtro: 'Paseos' } as RawTurismoItem, navidad, '2026-12-23');
    expect('event' in r && validateEvent(r.event).filter((x) => x.startsWith('cierra'))).toEqual([]);
  });

  it('el día que el horario da cerrado no cuenta', () => {
    const r = leer('Lunes a sábados, de 11 a 19 h. Domingos, de 13 a 19 h. (Jueves 24, de 10 a 16 h. Viernes 25, cerrado)');
    expect(r).toEqual({ ok: true, start: '2026-12-24', end: '2026-12-24', cierra: ['2026-12-25'] });
  });
  it('“cerrado el 25” no corta el rango ni los días de la semana', () => {
    expect(leer('Del 18 al 30 de diciembre (cerrado el 25), de 16 a 22 h.')).toMatchObject({ start: '2026-12-18', end: '2026-12-30', cierra: ['2026-12-25'] });
    expect(leer('Martes a domingos, de 10 a 20 h. Viernes 25, cerrado.')).toMatchObject({ recurring: true, cierra: ['2026-12-25'] });
  });
  it('si no queda ningún día, el plan no sale', () => {
    expect(leer('Viernes 25, cerrado.').ok).toBe(false);
    expect(leer('Jueves 24 y viernes 25, cerrado').ok).toBe(false);
  });
  it('el “0” de precio no es gratis si el enlace vende entradas y la fuente no lo dice', () => {
    const base = { nombre_actividad: 'Recorrido', dias_horarios: 'Jueves 24, 10 h.', precio_filtro: '0', url_boton: 'https://www.passline.com/eventos/x' };
    const free = (extra: Partial<RawTurismoItem>) => {
      const r = normalizeItem({ ...base, ...extra }, navidad, '2026-12-23');
      return 'event' in r ? r.event.free : 'rechazado';
    };
    expect(free({})).toBeNull();
    expect(free({ tags: 'gratis' })).toBe(true);
    expect(free({ url_boton: 'https://turismo.buenosaires.gob.ar/x' })).toBe(true);
  });
});
