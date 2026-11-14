// Lector de la agenda del Palacio Libertad (ex CCK), centro cultural del Estado nacional.
// La página lista una tarjeta por función (título, texto de días y horarios, fecha, hora, sala y categoría)
// y un bloque schema.org Event por actividad (fechas de inicio y fin). Se toman solo hechos: qué, cuándo y dónde.

import { findJsonLdEvents, localDate } from './jsonld.ts';
import {
  addDays,
  parseWeekdays,
  todayInBuenosAires,
  validateEvent,
  type AgendaEvent,
  type Category,
  type ImportReport,
} from './importer.ts';

export const PL_NAME = 'Palacio Libertad';
export const PL_URL = 'https://palaciolibertad.gob.ar/agenda/';
export const PL_LICENSE = 'información pública, Ley 27.275';
const PL_ADDRESS = 'Sarmiento 151';
const PL_BARRIO = 'San Nicolás';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Categorías de la fuente → conjunto fijo de la app. Lo que no encaja va a “Otros”. */
const PL_CATEGORY: Array<[RegExp, Category]> = [
  [/ni[nñ]ez|infancia/i, 'Infantil'],
  [/m[uú]sica/i, 'Música'],
  [/danza/i, 'Danza'],
  [/cine/i, 'Cine'],
  [/teatro/i, 'Teatro'],
  [/artes visuales|arte y tecnolog/i, 'Exposición'],
];

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;|&#8216;|&rsquo;|&lsquo;/g, '’')
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '-')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&');

/** Texto plano: entidades resueltas (dos veces: la fuente las escapa doble), sin etiquetas ni espacios de más. */
export const plainText = (s: string) =>
  decode(decode(s))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function hashId(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export interface PlCard {
  url: string;
  title: string;
  /** Texto de la fuente: “Viernes 13 y sábado 14 de noviembre, 20 h - Sala Argentina”. */
  text: string;
  /** Día de esta función (AAAA-MM-DD) o null si la fecha no se pudo leer. */
  date: string | null;
  /** “20:00” o ''. */
  time: string;
  endTime: string;
  room: string;
  category: string;
}

const pick = (html: string, re: RegExp) => plainText(re.exec(html)?.[1] ?? '');

/** “14 noviembre 2026” → 2026-11-14. */
export function parsePlDate(label: string): string | null {
  const m = /^(\d{1,2})\s+([a-záéíóú]+)\s+(\d{4})$/i.exec(label.trim());
  if (!m) return null;
  const month = MONTHS.indexOf(m[2]!.toLowerCase());
  if (month === -1) return null;
  const iso = `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1]!.padStart(2, '0')}`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}

export function extractPlCards(html: string): PlCard[] {
  const cards: PlCard[] = [];
  for (const m of html.matchAll(/<article class="[^"]*mec-event-article[\s\S]*?<\/article>/g)) {
    const a = m[0];
    const url = /<h3 class="mec-event-title"><a[^>]*href="([^"]+)"/.exec(a)?.[1] ?? '';
    const title = pick(a, /<h3 class="mec-event-title"><a[^>]*>([\s\S]*?)<\/a>/);
    if (!url || !title) continue;
    cards.push({
      url,
      title,
      text: pick(a, /<div class="mec-event-description">([\s\S]*?)(?:<span>|<\/div>)/),
      date: parsePlDate(pick(a, /class="mec-start-date-label"[^>]*>([^<]*)/)),
      time: pick(a, /class="mec-start-time">([^<]*)/),
      endTime: pick(a, /class="mec-end-time">([^<]*)/),
      room: pick(a, /<div class="mec-venue-details">\s*<span>([^<]*)/),
      category: pick(a, /mec-category\/[^"]+"[^>]*>([^<]+)/),
    });
  }
  return cards;
}

/**
 * Días y horarios para mostrar: los tramos del texto de la fuente que hablan de días u horas
 * (sin el nombre del ciclo ni la sala). Si no hay, se arma con la fecha y la hora de la tarjeta.
 */
export function plSchedule(card: Pick<PlCard, 'text' | 'time' | 'room'>, fallbackDay: string, lastDay: string = fallbackDay): string {
  const parts = card.text
    .split(/\s+-\s+/)
    .map((p) => p.trim())
    .filter((p) => p && p !== card.room && /\d/.test(p) && /\bh\b|hs\b|horas?\b|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|\bde (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/i.test(p));
  if (parts.length > 0) return parts.join('. ');
  const long = (iso: string) => {
    const [y, mo, d] = iso.split('-');
    return `${Number(d)} de ${MONTHS[Number(mo) - 1]} de ${y}`;
  };
  // Sin texto de horarios: se dice el período, no una fecha suelta que parezca función única.
  if (lastDay !== fallbackDay) return `Del ${long(fallbackDay)} al ${long(lastDay)}`;
  const day = long(fallbackDay);
  const short = card.time.endsWith(':00') ? String(Number(card.time.slice(0, 2))) : card.time.replace(/^0/, '');
  return card.time ? `${day}, ${short} h` : day;
}

export function importPalacioLibertad(html: string, now: Date = new Date()): { events: AgendaEvent[]; report: ImportReport } {
  const today = todayInBuenosAires(now);
  const cards = extractPlCards(html);
  // Fechas de inicio y fin por actividad, del bloque schema.org de la misma página.
  const ranges = new Map<string, { start: string; end: string }>();
  for (const node of findJsonLdEvents(html)) {
    const url = typeof node.url === 'string' ? node.url : '';
    const start = localDate(node.startDate);
    if (!url || !start) continue;
    const end = localDate(node.endDate) ?? start;
    const prev = ranges.get(url);
    // Una actividad con varias funciones trae un bloque por función: vale del primer al último día.
    ranges.set(url, prev ? { start: start < prev.start ? start : prev.start, end: end > prev.end ? end : prev.end } : { start, end });
  }
  const byUrl = new Map<string, PlCard[]>();
  for (const c of cards) byUrl.set(c.url, [...(byUrl.get(c.url) ?? []), c]);

  const report: ImportReport = {
    fetchedAt: today,
    sourceWeek: null,
    stale: false,
    totalInSource: byUrl.size,
    accepted: 0,
    inWindow: 0,
    rejected: [],
  };
  if (cards.length === 0) {
    report.rejected.push({ title: '(página)', schedule: '', reason: 'no se encontraron funciones: ¿cambió el formato?' });
    return { events: [], report };
  }

  const events: AgendaEvent[] = [];
  for (const [url, group] of byUrl) {
    const first = group[0]!;
    const dates = [...new Set(group.map((c) => c.date).filter((d): d is string => d !== null))].sort();
    const range = ranges.get(url);
    const start = range?.start ?? dates[0];
    if (!start) {
      report.rejected.push({ title: first.title, schedule: first.text, reason: 'sin fecha legible' });
      continue;
    }
    let end = range?.end ?? dates[dates.length - 1] ?? start;
    // Una función que termina después de medianoche no es una actividad de dos días.
    // (La fuente marca el fin al día siguiente; la tarjeta lista un solo día.)
    if (end === addDays(start, 1) && dates.length <= 1) end = start;
    const days = dates.filter((d) => d >= start && d <= end);
    const schedule = plSchedule(first, start, end);
    // “Miércoles a domingos”: los lunes y martes no hay nada, aunque la muestra siga en cartel.
    const weekdays = days.length > 1 || end === start ? undefined : parseWeekdays(schedule);
    const label = PL_CATEGORY.find(([re]) => re.test(first.category))?.[1];
    const category: Category =
      label ??
      (/^cine\b/i.test(first.title)
        ? 'Cine'
        : /visita|safari|recorrido/i.test(first.title)
          ? 'Paseo'
          : // Abierta varias semanas en horario de sala: es una muestra.
            end >= addDays(start, 14) && /\d\s+a\s+\d+\s*h/.test(schedule)
            ? 'Exposición'
            : 'Otros');
    const event: AgendaEvent = {
      id: `pl-${hashId(url)}`,
      title: first.title,
      description: '',
      category,
      venue: first.room ? `${PL_NAME} · ${first.room}` : PL_NAME,
      address: PL_ADDRESS,
      barrio: PL_BARRIO,
      lat: null,
      lng: null,
      free: null,
      start,
      end,
      ...(days.length > 1 ? { days } : {}),
      ...(weekdays && weekdays.length > 0 && weekdays.length < 7 ? { weekdays } : {}),
      schedule,
      sourceUrl: url,
      sourceName: PL_NAME,
      sourceLicense: PL_LICENSE,
      fetchedAt: today,
    };
    const errors = validateEvent(event);
    if (errors.length > 0) {
      report.rejected.push({ title: first.title, schedule: first.text, reason: errors.join('; ') });
      continue;
    }
    report.accepted += 1;
    events.push(event);
  }
  report.inWindow = events.filter((e) => e.end >= today).length;
  return { events, report };
}
