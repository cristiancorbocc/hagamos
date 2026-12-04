// Vista previa propia de /agenda/este-finde (#3, 04/12/2026): al mandar el link por WhatsApp, el grupo ve los planes
// gratis del finde antes de tocar. Esto elige qué va en la imagen; la dibuja scripts/og-finde.mjs en cada build.
import { displayTitle, filterEvents, formatLongDay, sortByNext, whenRange } from './agenda';
import type { AgendaEvent } from './importer';

export const FINDE_OG_PATH = '/og/este-finde.png';

export interface FindeOg {
  /** "sábado 5 y domingo 6 de diciembre". */
  label: string;
  /** Hasta 3 planes gratis, de lugares distintos: lo puntual antes que lo que está siempre en cartelera. */
  picks: Array<{ id: string; title: string; venue: string }>;
}

export function findeOg(events: readonly AgendaEvent[], today: string): FindeOg {
  const [from, to] = whenRange('weekend', today);
  const a = formatLongDay(from);
  const b = formatLongDay(to);
  // "sábado 5 de diciembre" + "domingo 6 de diciembre" → "sábado 5 y domingo 6 de diciembre" si es el mismo mes.
  const month = / de [a-záéíóú]+$/.exec(a)?.[0];
  const label = from === to ? a : month && b.endsWith(month) ? `${a.slice(0, -month.length)} y ${b}` : `${a} al ${b}`;
  const free = sortByNext(filterEvents(events, 'weekend', today, true), today).sort((x, y) => Number(Boolean(x.recurring)) - Number(Boolean(y.recurring)));
  const picks: FindeOg['picks'] = [];
  const venues = new Set<string>();
  for (const e of free) {
    if (picks.length === 3) break;
    if (venues.has(e.venue)) continue;
    venues.add(e.venue);
    picks.push({ id: e.id, title: displayTitle(e.title), venue: e.venue });
  }
  return { label, picks };
}
