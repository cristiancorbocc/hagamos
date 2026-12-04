// "Mi finde": lo guardado de la agenda y los lugares, ordenado para decidir rápido. Puro (sin React) para testearlo.
import { sortByNext } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import type { Place } from '../places/places';
import type { Bookmark, GuestData } from './guestStorage';

export interface MiFinde {
  /** Actividades que siguen: la próxima función primero. */
  proximas: AgendaEvent[];
  /** Las que terminan en los próximos 3 días (se marcan "Termina pronto"). */
  terminanPronto: Set<string>;
  /** Guardadas que ya pasaron o que la agenda sacó: quedan archivadas, se pueden quitar. */
  pasadas: Bookmark[];
  lugares: Place[];
}

const plus = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export function miFinde(data: GuestData, events: readonly AgendaEvent[], places: readonly Place[], today: string): MiFinde {
  const marks = Object.values(data.bookmarks ?? {});
  const byId = new Map(events.map((e) => [e.id, e]));
  const vivas: AgendaEvent[] = [];
  const pasadas: Bookmark[] = [];
  for (const b of marks.filter((m) => m.kind === 'evento')) {
    const e = byId.get(b.id);
    if (e && e.end >= today) vivas.push(e);
    else pasadas.push(b);
  }
  const proximas = sortByNext(vivas, today);
  const soon = plus(today, 3);
  const terminanPronto = new Set(proximas.filter((e) => !e.recurring && e.end <= soon).map((e) => e.id));
  const placeById = new Map(places.map((p) => [p.id, p]));
  const lugares = marks
    .filter((m) => m.kind === 'lugar')
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .map((m) => placeById.get(m.id))
    .filter((p): p is Place => p !== undefined);
  return { proximas, terminanPronto, pasadas: pasadas.sort((a, b) => b.savedAt.localeCompare(a.savedAt)), lugares };
}
