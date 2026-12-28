// "Nos queda bien a todos" (dueño, 27/12/2026): cada uno marca su barrio y salen planes que no dejan a nadie lejos. Se
// ordena por la distancia del que queda más lejos, en línea recta y desde el centro del barrio: se dice así en la página.
// Nadie carga direcciones ni ubicación: solo barrios de una lista. El link compartido trae los mismos barrios.
import { displayTitle, nextDate, occursBetween } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { salidaRange, type SalidaWhen } from '../events/salida';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { barrioSlug } from '../events/zones';
import { barrioCentro, barrioPaginaDeSlug, km } from '../places/barrios';
import { PLACE_COORDS } from '../places/coords';
import type { LatLng } from '../places/nearby';
import { PLACES, inGroup, type Place } from '../places/places';
import { NOT_AN_OUTING } from './plan';

export const MITAD_PATH = '/nos-queda-bien';
export const MITAD_TITLE = 'Dónde juntarse si cada uno vive en un barrio distinto';
export const MITAD_DESCRIPTION = 'Marcá de qué barrio sale cada uno y te mostramos planes en Buenos Aires que no dejan a nadie lejos, con la distancia de cada barrio. Para mandar al grupo.';
export const MAX_BARRIOS = 5;

export const MITAD_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  { q: '¿Cómo se elige qué le queda bien a todos?', a: 'Miramos, para cada plan, cuánto tiene que viajar quien sale de más lejos, y ponemos primero los planes donde esa distancia es la más corta. Así nadie cruza toda la ciudad mientras otro baja a la esquina.' },
  { q: '¿Las distancias son exactas?', a: 'No: son aproximadas, en línea recta y desde el centro de cada barrio. El viaje real depende del transporte y del tránsito.' },
  { q: '¿Hay que registrarse o compartir la ubicación?', a: 'No. Solo se eligen barrios de una lista. El link que mandás al grupo abre la página con los mismos barrios.' },
];

export interface MitadInput {
  barrios: string[];
  when: SalidaWhen;
  free: boolean;
}

export function mitadFromQuery(search: string): MitadInput {
  const q = new URLSearchParams(search);
  const barrios = [...new Set((q.get('barrios') ?? '').split(',').slice(0, 20).map(barrioPaginaDeSlug))].filter((b): b is string => b !== null && barrioCentro(b) !== null);
  const when = q.get('cuando');
  return { barrios: barrios.slice(0, MAX_BARRIOS), when: when === 'hoy' || when === 'manana' ? when : 'finde', free: q.get('gratis') === '1' };
}

export function mitadToQuery(i: MitadInput): string {
  const p: string[] = [];
  if (i.barrios.length) p.push(`barrios=${i.barrios.map(barrioSlug).join(',')}`);
  if (i.when !== 'finde') p.push(`cuando=${i.when}`);
  if (i.free) p.push('gratis=1');
  return p.length ? `?${p.join('&')}` : '';
}

export interface Distancia {
  /** Kilómetros de quien sale de más lejos. */
  max: number;
  porBarrio: Array<{ barrio: string; km: number }>;
}

export function distanciaDe(barrios: readonly string[], punto: LatLng): Distancia {
  const porBarrio = barrios.map((barrio) => ({ barrio, km: km(barrioCentro(barrio)!, punto) }));
  return { max: Math.max(...porBarrio.map((x) => x.km)), porBarrio };
}

const kmCorto = (d: number) => (d < 1 ? 'menos de 1 km' : `${Math.round(d)} km`);
export const distanciaTexto = (d: Distancia) => d.porBarrio.map((x) => `${x.barrio}: ${kmCorto(x.km)}`).join(' · ');

const puntoDe = (e: AgendaEvent): LatLng | null => (e.lat !== null && e.lng !== null ? [e.lat, e.lng] : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null);

/** Actividades de esos días, de la más pareja a la más lejana, con variedad: hasta 1 por sala y 3 por tipo. */
export function planesAMitad(input: MitadInput, events: readonly AgendaEvent[], today: string, max = 9): Array<{ e: AgendaEvent; dia: string; d: Distancia }> {
  const [from, to] = salidaRange(input.when, today);
  const todos = events
    .filter((e) => e.end >= from && occursBetween(e, from, to) && (!input.free || e.free === true) && !NOT_AN_OUTING.test(e.title))
    .flatMap((e) => {
      const punto = puntoDe(e);
      return punto ? [{ e, dia: nextDate(e, from), d: distanciaDe(input.barrios, punto) }] : [];
    })
    // De a medio kilómetro: con distancias parecidas, primero lo que tiene fecha propia y no lo que está todo el mes.
    .sort((a, b) => Math.round(a.d.max * 2) - Math.round(b.d.max * 2) || Number(Boolean(a.e.recurring)) - Number(Boolean(b.e.recurring)) || a.dia.localeCompare(b.dia) || displayTitle(a.e.title).localeCompare(displayTitle(b.e.title), 'es'));
  const salas = new Set<string>();
  const tipos = new Map<string, number>();
  const out: typeof todos = [];
  for (const x of todos) {
    const sala = venueKey(x.e.venue || x.e.id);
    const n = tipos.get(x.e.category) ?? 0;
    if (salas.has(sala) || n >= 3) continue;
    salas.add(sala);
    tipos.set(x.e.category, n + 1);
    out.push(x);
    if (out.length === max) break;
  }
  return out;
}

/** Dónde comer o tomar algo a mitad de camino: hasta `max`, uno por tipo. */
export function lugaresAMitad(barrios: readonly string[], max = 3, places: readonly Place[] = PLACES): Array<{ p: Place; d: Distancia }> {
  const tipos = new Set<string>();
  return places
    .filter((p) => p.zone !== 'Escapadas' && inGroup(p, 'comer') && PLACE_COORDS[p.id])
    .map((p) => ({ p, d: distanciaDe(barrios, PLACE_COORDS[p.id]!) }))
    .sort((a, b) => a.d.max - b.d.max || a.p.id.localeCompare(b.p.id))
    .filter((x) => !tipos.has(x.p.kind) && Boolean(tipos.add(x.p.kind)))
    .slice(0, max);
}
