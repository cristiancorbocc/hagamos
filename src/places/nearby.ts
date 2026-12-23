// "Combinar con algo cerca": lugares de la guía a menos de 15 minutos a pie de un lugar o de una actividad.
// Usa las coordenadas que ya tenemos (src/places/coords.ts y src/events/venueCoords.ts). La caminata se estima:
// distancia en línea recta × 1,3 (las calles no van en línea recta) a 4,8 km/h. Es aproximada y así se dice.
import { PLACE_COORDS } from './coords';
import { PLACES, groupOf, type Place } from './places';

export type LatLng = readonly [number, number];

/** Paso de una persona caminando tranquila. */
const WALK_KMH = 4.8;
/** Cuánto más larga es la caminata real que la línea recta, en promedio, en una cuadrícula como la de Buenos Aires. */
const DETOUR = 1.3;
export const MAX_WALK_MINUTES = 15;

/** Distancia en km entre dos puntos (fórmula de haversine). */
export function distanceKm(a: LatLng, b: LatLng): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Minutos a pie estimados (mínimo 1). */
export const walkMinutes = (km: number) => Math.max(1, Math.round(((km * DETOUR) / WALK_KMH) * 60));

export interface Combo {
  place: Place;
  minutes: number;
}

/**
 * Hasta `max` lugares de la Ciudad a menos de 15 minutos a pie, el más cerca primero. Si hay para elegir, el segundo
 * es de otro tipo de salida que el primero (un museo y un café, no dos museos): así la combinación suma.
 */
export function nearbyCombos(from: LatLng, opts: { excludeId?: string | readonly (string | undefined)[]; max?: number; maxMinutes?: number; places?: readonly Place[] } = {}): Combo[] {
  const { excludeId, max = 2, maxMinutes = MAX_WALK_MINUTES, places = PLACES } = opts;
  const fuera = typeof excludeId === 'string' ? [excludeId] : (excludeId ?? []);
  const all = places
    .filter((p) => !fuera.includes(p.id) && p.zone !== 'Escapadas' && PLACE_COORDS[p.id])
    .map((p) => ({ place: p, minutes: walkMinutes(distanceKm(from, PLACE_COORDS[p.id]!)) }))
    .filter((c) => c.minutes <= maxMinutes)
    .sort((a, b) => a.minutes - b.minutes || a.place.name.localeCompare(b.place.name));
  const picked: Combo[] = [];
  for (const c of all) {
    if (picked.length >= max) break;
    const groups = new Set(picked.map((x) => groupOf(x.place.kind)));
    if (groups.has(groupOf(c.place.kind)) && all.some((o) => !picked.includes(o) && o !== c && !groups.has(groupOf(o.place.kind)))) continue;
    picked.push(c);
  }
  return picked;
}

/** Coordenadas de un lugar de la guía, si las tenemos. */
export const placeCoords = (id: string): LatLng | null => PLACE_COORDS[id] ?? null;
