// Lógica de la página Agenda: carga validada de content/events.json y filtros por momento.

import rawEvents from '../../content/events.json';
import { addDays, fromIso, validateEvent, type AgendaEvent } from './importer';

export type AgendaFilter = 'today' | 'weekend' | 'week' | 'all';

/** Solo eventos válidos llegan a la UI (doble control además del importador). */
export const AGENDA_EVENTS: readonly AgendaEvent[] = (rawEvents as unknown[]).filter(
  (e): e is AgendaEvent => validateEvent(e).length === 0,
);

/** Último día en que se actualizó la agenda (para mostrar “actualizado el…”). */
export function lastUpdated(events: readonly AgendaEvent[]): string | null {
  return events.reduce<string | null>((max, e) => (max === null || e.fetchedAt > max ? e.fetchedAt : max), null);
}

/** Rango [desde, hasta] del filtro. Finde: sábado y domingo próximos (o el actual si ya empezó). */
export function filterRange(filter: AgendaFilter, today: string): [string, string] {
  const weekday = fromIso(today).getUTCDay(); // 0 = domingo
  switch (filter) {
    case 'today':
      return [today, today];
    case 'weekend': {
      if (weekday === 0) return [today, today];
      const saturday = addDays(today, (6 - weekday + 7) % 7);
      return [saturday, addDays(saturday, 1)];
    }
    case 'week':
      return [today, addDays(today, 6)];
    case 'all':
      return [today, addDays(today, 90)];
  }
}

export function occursBetween(e: AgendaEvent, from: string, to: string): boolean {
  if (e.days) return e.days.some((d) => d >= from && d <= to);
  return e.end >= from && e.start <= to;
}

export function filterEvents(
  events: readonly AgendaEvent[],
  filter: AgendaFilter,
  today: string,
  onlyFree = false,
): AgendaEvent[] {
  const [from, to] = filterRange(filter, today);
  return events.filter((e) => occursBetween(e, from, to) && (!onlyFree || e.free === true));
}

const DAY_FMT = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export const formatDay = (iso: string) => DAY_FMT.format(fromIso(iso)).replace(/\./g, '');

/** “sáb 31 oct”, “mié 28 oct y jue 29 oct” o “Del vie 30 oct al dom 1 nov”. */
export function formatDates(e: Pick<AgendaEvent, 'start' | 'end' | 'days'>): string {
  if (e.days && e.days.length > 1) return e.days.map(formatDay).join(' y ');
  if (e.start === e.end) return formatDay(e.start);
  return `Del ${formatDay(e.start)} al ${formatDay(e.end)}`;
}

/** Enlace a mapas con coordenadas si las hay; si no, con la dirección en CABA. */
export function mapsUrl(e: Pick<AgendaEvent, 'lat' | 'lng' | 'address' | 'venue'>): string {
  const q = e.lat !== null && e.lng !== null ? `${e.lat},${e.lng}` : `${e.venue} ${e.address}, Ciudad de Buenos Aires`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
