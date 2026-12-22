// Datos de cada parada de "Mi salida" y de la votación: título, tipo, barrio, foto, cuándo y coordenadas.
// Se baja aparte (lo usan el panel de "Mi salida" y /votar), porque necesita lugares, agenda y escapadas.
// Sin precios ni horarios garantizados: "Gratis" solo si la fuente lo dice; el horario de una actividad sale de la
// fuente y siempre con "confirmalo en la fuente".

import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates, mapsUrl, nextDate } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { eventTimeLine } from '../events/times';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { ESCAPADAS, escapadaPath, tiempoLabel } from '../escapadas/escapadas';
import { fotoEscapada } from '../escapadas/foto';
import { eventPhoto } from '../photos/eventPhoto';
import type { CardImage } from '../photos/referencia';
import { PLACE_COORDS } from '../places/coords';
import { distanceKm, walkMinutes, type LatLng } from '../places/nearby';
import { PLACES, placeImage, placeMapUrl, placePath } from '../places/places';
import type { Stop } from './miSalida';

export interface ResolvedStop {
  stop: Stop;
  title: string;
  /** Tipo de salida: "Museo", "Teatro", "Escapada". */
  kind: string;
  /** Clave para la foto de referencia si no tiene propia. */
  clave: string;
  where: string;
  path: string;
  /** Cuándo (solo actividades y escapadas): "Sáb 12/12 · 21 h", "1 h 30 min en auto". */
  when: string | null;
  /**
   * Solo actividades. `day`: la fecha (ISO) si es de un día puntual, para agrupar la lista por día al mandarla por WhatsApp
   * (dueño, 15/12/2026: "qué viernes o qué sábado"). `dates`: cuándo, sin la hora ("Hasta el dom 20/12", "En cartelera").
   */
  day?: string | null;
  dates?: string | null;
  free: boolean;
  photo: CardImage | null;
  coords: LatLng | null;
  mapsHref: string;
}

const eventCoords = (e: AgendaEvent): LatLng | null => (e.lat !== null && e.lng !== null ? [e.lat, e.lng] : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null);

/** Resuelve una parada; null si ya no existe (una actividad que terminó o un lugar que salió de la guía). */
export function resolveStop(stop: Stop, now: Date = new Date(), events: readonly AgendaEvent[] = AGENDA_EVENTS): ResolvedStop | null {
  if (stop.k === 'lugar') {
    const p = PLACES.find((x) => x.id === stop.id);
    if (!p) return null;
    return {
      stop,
      title: p.name,
      kind: p.kind,
      clave: p.kind,
      where: p.barrio,
      path: placePath(p.id),
      when: null,
      free: Boolean(p.free),
      photo: placeImage(p),
      coords: PLACE_COORDS[p.id] ?? null,
      mapsHref: placeMapUrl(p),
    };
  }
  if (stop.k === 'evento') {
    const today = todayInBuenosAires(now);
    const e = events.find((x) => x.id === stop.id);
    if (!e || e.end < today) return null;
    const day = nextDate(e, today);
    const time = eventTimeLine(e, day, today);
    const photo = eventPhoto(e, events);
    // Puntual: una sola fecha o una lista de días sueltos (se toma la próxima). Lo que está en cartelera o dura varias
    // semanas va aparte, con su rango ("Hasta el …"), para no ubicarlo en un día que no eligió nadie.
    const puntual = !e.recurring && (e.start === e.end || (e.days?.length ?? 0) > 1);
    const dates = formatDates(e, today);
    return {
      stop,
      title: displayTitle(e.title),
      kind: e.category,
      clave: e.category,
      where: [e.venue, e.barrio].filter(Boolean).join(' · '),
      path: agendaPath(e.id),
      when: [dates, time].filter(Boolean).join(' · '),
      day: puntual ? day : null,
      dates,
      free: e.free === true,
      photo: photo ? { src: photo.src, illustrative: photo.illustrative, ...(photo.opciones ? { opciones: photo.opciones } : {}) } : null,
      coords: eventCoords(e),
      mapsHref: mapsUrl(e),
    };
  }
  const x = ESCAPADAS.find((e) => e.slug === stop.id);
  if (!x) return null;
  const own = fotoEscapada(x);
  return {
    stop,
    title: x.nombre,
    kind: 'Escapada',
    clave: 'Escapada',
    where: x.partido,
    path: escapadaPath(x.slug),
    when: `${tiempoLabel(x.minutos)} en auto`,
    free: false,
    photo: own ? { src: own, illustrative: false } : null,
    coords: x.coords,
    mapsHref: `https://www.google.com/maps/search/?api=1&query=${x.coords[0]},${x.coords[1]}`,
  };
}

export interface Leg {
  km: number;
  /** Minutos a pie estimados; null si no tenemos las coordenadas de alguna de las dos paradas. */
  minutes: number | null;
}

/** Más de esto, la caminata no se propone: se sugiere ir en transporte. */
export const WALK_LIMIT_MIN = 30;

/** Tramos entre paradas seguidas (distancia en línea recta × 1,3 a paso tranquilo; aproximado y así se dice). */
export function legs(stops: readonly ResolvedStop[]): Leg[] {
  return stops.slice(1).map((s, i) => {
    const a = stops[i]!.coords;
    const b = s.coords;
    if (!a || !b) return { km: 0, minutes: null };
    const km = distanceKm(a, b);
    return { km, minutes: walkMinutes(km) };
  });
}

/** "12 min a pie", "1,8 km: mejor en bondi o taxi". */
export function legLabel(l: Leg): string {
  if (l.minutes === null) return 'Distancia sin calcular';
  const km = (l.km * 1.3).toLocaleString('es-AR', { maximumFractionDigits: 1 });
  // Menos de 100 m no se dice "0 km" (18/12/2026): está a la vuelta.
  if (l.km * 1.3 < 0.1) return `${l.minutes} min a pie (a la vuelta)`;
  if (l.minutes <= WALK_LIMIT_MIN) return `${l.minutes} min a pie (${km} km)`;
  return `${km} km: mejor en bondi, subte o taxi`;
}

/** Recorrido en Google Maps con todas las paradas en orden (a pie si todo es caminable). */
export function routeUrl(stops: readonly ResolvedStop[]): string | null {
  const pts = stops.filter((s) => s.coords);
  if (pts.length < 2) return null;
  const all = legs(stops);
  const walk = all.every((l) => l.minutes !== null && l.minutes <= WALK_LIMIT_MIN);
  const u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1');
  const ll = (s: ResolvedStop) => `${s.coords![0]},${s.coords![1]}`;
  u.searchParams.set('origin', ll(pts[0]!));
  u.searchParams.set('destination', ll(pts[pts.length - 1]!));
  if (pts.length > 2) u.searchParams.set('waypoints', pts.slice(1, -1).map(ll).join('|'));
  u.searchParams.set('travelmode', walk ? 'walking' : 'transit');
  return u.toString();
}
