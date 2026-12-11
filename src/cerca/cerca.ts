// Planes cerca tuyo (dueño, 11/12/2026): "pedir acceso a la ubicación para mostrar planes a menos de 2 km, pero no en
// su primera visita, recién en la segunda". La ubicación se usa una vez, en el navegador, para ordenar la lista: nunca
// se guarda ni se manda a ningún lado (ni a GA4). Lo único que se guarda es cuántas visitas hubo y si dijo "ahora no".
import { AGENDA_EVENTS, displayTitle, filterEvents } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { PLACE_COORDS } from '../places/coords';
import { distanceKm, walkMinutes, type LatLng } from '../places/nearby';
import { PLACES, type Place } from '../places/places';

export const CERCA_KM = 2;

const eventCoords = (e: AgendaEvent): LatLng | null =>
  e.lat !== null && e.lng !== null ? [e.lat, e.lng] : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null;

export interface Cercano {
  kind: 'evento' | 'lugar';
  id: string;
  title: string;
  /** Qué es: categoría del lugar o sala de la actividad. */
  sub: string;
  km: number;
  minutos: number;
  event?: AgendaEvent;
  place?: Place;
}

/** Cuadras aproximadas (100 m cada una) o km, para leer rápido. */
export function distanciaLabel(km: number): string {
  const cuadras = Math.max(1, Math.round(km * 10));
  if (km < 1) return `a ${cuadras} ${cuadras === 1 ? 'cuadra' : 'cuadras'}`;
  return `a ${km.toFixed(1).replace('.', ',')} km`;
}

/** Hasta `max` sin repetir más de dos veces la misma sala o barrio: que la lista tenga variedad. */
export function variados(lista: readonly Cercano[], max: number): Cercano[] {
  const usados = new Map<string, number>();
  const out: Cercano[] = [];
  for (const c of lista) {
    if (out.length >= max) break;
    const n = usados.get(c.sub) ?? 0;
    if (c.sub && n >= 2) continue;
    usados.set(c.sub, n + 1);
    out.push(c);
  }
  return out;
}

/** Actividades de esta semana y lugares de la guía a menos de 2 km, el más cerca primero. */
export function planesCerca(
  from: LatLng,
  today: string,
  opts: { km?: number; events?: readonly AgendaEvent[]; places?: readonly Place[] } = {},
): { eventos: Cercano[]; lugares: Cercano[] } {
  const { km = CERCA_KM, events = AGENDA_EVENTS, places = PLACES } = opts;
  const eventos = filterEvents(events, 'week', today)
    .flatMap((e) => {
      const c = eventCoords(e);
      if (!c) return [];
      const d = distanceKm(from, c);
      return d <= km ? [{ kind: 'evento' as const, id: e.id, title: displayTitle(e.title), sub: e.venue, km: d, minutos: walkMinutes(d), event: e }] : [];
    })
    .sort((a, b) => a.km - b.km);
  const lugares = places
    .flatMap((p) => {
      const c = PLACE_COORDS[p.id];
      if (!c || p.zone === 'Escapadas') return [];
      const d = distanceKm(from, c);
      return d <= km ? [{ kind: 'lugar' as const, id: p.id, title: p.name, sub: p.barrio, km: d, minutos: walkMinutes(d), place: p }] : [];
    })
    .sort((a, b) => a.km - b.km);
  return { eventos, lugares };
}
