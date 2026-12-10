// Qué hay esta semana, en inglés (/en/whats-on; auditoría PRO-04, 10/12/2026). Sale solo de la agenda de la semana: el
// título tal como lo publica la fuente, la categoría y el barrio traducidos, la fecha en inglés y el link a la ficha.
// Nada inventado: sin precios ni horarios (cambian y no los garantizamos); “Free” solo si la fuente dice que es gratis.
// Liviano a propósito: lo usan la página (que se baja aparte) y el build (meta.ts, llms.txt).

import { filterEvents, sortByNext, vigente } from './agenda';
import { addDays, fromIso, type AgendaEvent, type Category } from './importer';

export const EN_WHATS_ON_PATH = '/en/whats-on';
export const EN_WHATS_ON_TITLE = 'What’s on in Buenos Aires this week';

/** Categorías en inglés, como se buscan (plural). */
export const CATEGORY_EN: Record<Category, string> = {
  Teatro: 'Theater and comedy',
  Música: 'Live music',
  Cine: 'Film',
  Danza: 'Dance',
  Fiesta: 'Parties',
  Infantil: 'For kids',
  Exposición: 'Exhibitions',
  Feria: 'Fairs and markets',
  Gastronomía: 'Food and drink',
  Deporte: 'Sports',
  Paseo: 'Tours and walks',
  Otros: 'More to do',
};

/** Orden de las secciones para quien visita la ciudad: lo que más se busca primero, “More to do” al final. */
const ORDER: readonly Category[] = ['Música', 'Teatro', 'Exposición', 'Paseo', 'Feria', 'Danza', 'Cine', 'Gastronomía', 'Fiesta', 'Infantil', 'Deporte', 'Otros'];

/** Id de la sección de una categoría (para saltar a ella desde los chips): “live-music”. */
export const categoryAnchor = (c: Category) => CATEGORY_EN[c].toLowerCase().replace(/[^a-z]+/g, '-');

/**
 * Barrio en inglés. Los barrios son nombres propios y quedan como los escribe la fuente; lo genérico se traduce: “CABA”
 * (varias sedes o toda la ciudad) es “Buenos Aires”.
 */
export function barrioEn(barrio: string): string {
  const b = barrio.trim();
  return b === '' || /^(caba|ciudad( autónoma)? de buenos aires)$/i.test(b) ? 'Buenos Aires' : b;
}

const DAY = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
/** “Sat, Dec 12”. */
export const dayEn = (iso: string) => DAY.format(fromIso(iso));

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Días de función, de lunes a domingo: “Thu, Fri, Sat and Sun”. */
function weekdaysEn(weekdays: readonly number[]): string {
  if (weekdays.length === 7) return 'every day';
  const names = [...weekdays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => WEEKDAY[d]!);
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Fechas sueltas desde hoy, en una línea corta (como `formatDayList` en castellano). */
function dayListEn(all: readonly string[], today: string): string {
  const ahead = all.filter((d) => d >= today);
  const days = ahead.length ? ahead : [all[all.length - 1]!];
  const first = days[0]!;
  const last = days[days.length - 1]!;
  if (days.length === 1) return dayEn(first);
  const step = (k: number) => days.every((d, i) => i === 0 || d === addDays(days[i - 1]!, k));
  if (days.length >= 3 && step(7)) return `Every ${WEEKDAY_LONG[fromIso(first).getUTCDay()]} until ${dayEn(last)}`;
  if (days.length >= 3 && step(1)) return all[0]! < first || first <= today ? `Until ${dayEn(last)}` : `${dayEn(first)} to ${dayEn(last)}`;
  if (days.length === 2) return `${dayEn(first)} and ${dayEn(last)}`;
  const more = days.length - 2;
  return `${dayEn(first)}, ${dayEn(days[1]!)} and ${more} more ${more === 1 ? 'date' : 'dates'}`;
}

/**
 * Las fechas de la ficha en castellano (`formatDates`), en inglés: “Sat, Dec 12”, “Until Sun, Dec 20”, “Fri, Dec 11 to
 * Sun, Dec 13” u “On now · Thu, Fri, Sat and Sun”. Nunca la hora: cambia y está en la fuente.
 */
export function datesEn(e: Pick<AgendaEvent, 'start' | 'end' | 'days' | 'recurring' | 'weekdays'>, today: string): string {
  if (e.recurring) return e.weekdays ? `On now · ${weekdaysEn(e.weekdays)}` : 'On now';
  if (e.days && e.days.length > 1) return dayListEn(e.days, today);
  if (e.start === e.end) return dayEn(e.start);
  if (e.start < today) return `Until ${dayEn(e.end)}`;
  return `${dayEn(e.start)} to ${dayEn(e.end)}`;
}

export interface WhatsOnWeek {
  /** Hoy y el último día de la semana (AAAA-MM-DD). */
  from: string;
  to: string;
  total: number;
  /** Cuántas son gratis según su fuente. */
  free: number;
  /** Todas, por próxima función (para los datos estructurados). */
  events: AgendaEvent[];
  sections: Array<{ category: Category; label: string; anchor: string; events: AgendaEvent[] }>;
}

/** La semana (hoy y los 6 días que siguen), con página propia, por categoría y, dentro, por próxima función. */
export function whatsOnWeek(events: readonly AgendaEvent[], today: string): WhatsOnWeek {
  const week = sortByNext(filterEvents(events, 'week', today).filter((e) => vigente(e, today)), today);
  return {
    from: today,
    to: addDays(today, 6),
    total: week.length,
    events: week,
    free: week.filter((e) => e.free === true).length,
    sections: ORDER.map((category) => ({ category, label: CATEGORY_EN[category], anchor: categoryAnchor(category), events: week.filter((e) => e.category === category) })).filter(
      (s) => s.events.length > 0,
    ),
  };
}

/** Lo que hay de verdad esta semana, de las secciones que existen: “live music, theater and comedy, exhibitions and more”. */
export function whatsOnKinds(w: WhatsOnWeek): string {
  const labels = w.sections.slice(0, 3).map((s) => s.label.toLowerCase());
  if (w.sections.length > 3) return `${labels.join(', ')} and more`;
  if (labels.length < 2) return labels[0] ?? '';
  // Coma antes del último “and”: varias categorías ya traen el suyo (“theater and comedy”).
  return `${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}`;
}

/** Descripción para buscadores y llms.txt: cuántas actividades hay y de qué, de hoy al último día de la semana. */
export function whatsOnDescription(w: WhatsOnWeek): string {
  if (w.total === 0) return 'What’s on in Buenos Aires this week, from the city’s agenda, venues and ticket sites, updated every day.';
  return `${w.total} ${w.total === 1 ? 'thing' : 'things'} to do in Buenos Aires from ${dayEn(w.from)} to ${dayEn(w.to)}: ${whatsOnKinds(w)}, updated every day.`;
}
