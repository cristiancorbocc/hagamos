// Lector de la agenda del Complejo Teatral de Buenos Aires (organismo del GCBA).
// Cada función es una tarjeta `.small_item` con categoría, sala, título y una línea de fecha.

import {
  addDays,
  normalizeCategory,
  parseSchedule,
  todayInBuenosAires,
  validateEvent,
  type AgendaEvent,
  type ImportReport,
} from './importer.ts';
import { barrioForVenue } from './zones.ts';

export const CT_URL = 'https://complejoteatral.gob.ar/agenda/';
export const CT_NAME = 'Complejo Teatral de Buenos Aires';
export const CT_LICENSE = 'CC BY 2.5 AR (contenido del GCBA)';

export interface CtCard {
  category: string;
  place: string;
  title: string;
  date: string;
  infoUrl: string | null;
  ticketUrl: string | null;
}

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const first = (block: string, re: RegExp) => {
  const m = re.exec(block);
  return m?.[1] !== undefined ? decode(m[1]) : '';
};

const httpUrl = (u: string | undefined) => (u && /^https?:\/\//.test(u) ? u : null);

/** Tarjetas de la página de agenda. Si la estructura cambia, devuelve [] y el importador lo reporta. */
export function extractCtCards(html: string): CtCard[] {
  return html
    .split('<div class="small_item')
    .slice(1)
    .map((block) => ({
      category: first(block, /<span class="category[^"]*">([\s\S]*?)<\/span>/),
      place: first(block, /<span class="place">([\s\S]*?)<\/span>/).replace(/^\/\s*/, ''),
      title: first(block, /<h2[^>]*>([\s\S]*?)<\/h2>/),
      date: first(block, /<span class="date[^"]*">([\s\S]*?)<\/span>/),
      infoUrl: httpUrl(/<a href="([^"]+)"[^>]*title="Más información"/.exec(block)?.[1]),
      ticketUrl: httpUrl(/<a href="([^"]+)"[^>]*class="button buy"/.exec(block)?.[1]),
    }))
    .filter((c) => c.title.length > 0);
}

function hashId(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/**
 * Convierte tarjetas en eventos. Las funciones recurrentes sin fecha (“Jueves a domingos, 20 horas”)
 * se toman como vigentes para los próximos 7 días (están en cartelera hoy); el lunes siguiente se renuevan.
 */
export function importComplejoTeatral(
  html: string,
  now: Date = new Date(),
): { events: AgendaEvent[]; report: ImportReport } {
  const today = todayInBuenosAires(now);
  const week = { start: today, end: addDays(today, 6) };
  const cards = extractCtCards(html);
  const report: ImportReport = {
    fetchedAt: today,
    sourceWeek: week,
    stale: false,
    totalInSource: cards.length,
    accepted: 0,
    inWindow: 0,
    rejected: [],
  };
  if (cards.length === 0) {
    report.rejected.push({ title: '(página)', schedule: '', reason: 'no se encontraron funciones: ¿cambió el formato?' });
    return { events: [], report };
  }

  const events: AgendaEvent[] = [];
  for (const c of cards) {
    const parsed = parseSchedule(c.date, week);
    if (!parsed.ok) {
      report.rejected.push({ title: c.title, schedule: c.date, reason: parsed.reason });
      continue;
    }
    // Título tal cual lo publica la fuente (pasar de MAYÚSCULAS rompe nombres propios).
    const title = c.title;
    const event: AgendaEvent = {
      // Estable entre semanas: título + sala + horario publicado (no la fecha calculada, que se mueve).
      id: `ct-${hashId(`${c.title}|${c.place}|${c.date}`)}`,
      title,
      description: '',
      category: normalizeCategory(c.category),
      venue: c.place,
      address: '',
      barrio: barrioForVenue(c.place),
      lat: null,
      lng: null,
      free: null,
      start: parsed.start,
      end: parsed.end,
      schedule: c.date,
      sourceUrl: c.infoUrl ?? CT_URL,
      sourceName: CT_NAME,
      sourceLicense: CT_LICENSE,
      fetchedAt: today,
    };
    if (parsed.days) event.days = parsed.days;
    if (parsed.recurring) event.recurring = true;
    if (parsed.weekdays) event.weekdays = parsed.weekdays;
    if (c.ticketUrl) event.ticketUrl = c.ticketUrl;
    if (validateEvent(event).length > 0) {
      report.rejected.push({ title: c.title, schedule: c.date, reason: 'evento inválido' });
      continue;
    }
    report.accepted += 1;
    events.push(event);
  }
  return { events, report };
}
