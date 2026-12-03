// “Armá tu salida”: con la agenda real y los lugares del sitio arma una salida completa en una misma zona.
// Primero una actividad (de la agenda o, si no hay, un lugar) y después dónde comer o tomar algo cerca (o, si se
// pidió gratis, una caminata cerca). Determinístico y sin datos del visitante: misma elección, mismo resultado.
import type { Audience } from '../domain/types';
import { PLACES, type Place } from '../places/places';
import { addDays, type AgendaEvent } from './importer';
import { filterRange, occursBetween } from './agenda';
import { ZONES, zoneOf, type Zone } from './zones';

export type SalidaWhen = 'hoy' | 'manana' | 'finde';
export const SALIDA_WHEN: Record<SalidaWhen, string> = { hoy: 'Hoy', manana: 'Mañana', finde: 'Este finde' };
export const SALIDA_WHO: Record<Audience, string> = { couple: 'En pareja', friends: 'Con amigos', group: 'En grupo', family: 'Con chicos' };

export interface SalidaInput {
  when: SalidaWhen;
  who: Audience;
  zone: Zone | null;
  free: boolean;
}

export type SalidaStep = { kind: 'event'; event: AgendaEvent } | { kind: 'place'; place: Place };
export interface Salida {
  zone: Zone;
  first: SalidaStep;
  then: Place | null;
}

/** Para comer o tomar algo después. */
const FOOD_KINDS = new Set<Place['kind']>(['Bar notable', 'Café y bar', 'Restaurante', 'Coctelería', 'Feria y mercado']);
/** Para una caminata gratis después. */
const WALK_KINDS = new Set<Place['kind']>(['Paseo', 'Parque', 'Mirador']);
/** Lugares que pueden ser la actividad principal cuando la agenda no alcanza. */
const MAIN_KINDS = new Set<Place['kind']>(['Museo', 'Cultura', 'Paseo', 'Parque', 'Experiencia', 'Música en vivo', 'Milonga', 'Mirador', 'Parque temático']);
/** Actividades de la agenda que no van con cada público. */
const SKIP_CATEGORY: Partial<Record<Audience, ReadonlySet<string>>> = {
  family: new Set(['Fiesta']),
  couple: new Set(['Infantil']),
  friends: new Set(['Infantil']),
  group: new Set(['Infantil']),
};
/** Cursos, talleres y clases: están en la agenda pero no son una salida. */
const NOT_AN_OUTING = /(^|[^a-záéíóúñ])(taller|talleres|curso|cursos|escuela|clase|clases|seminario|capacitaci[oó]n|inscripci[oó]n)([^a-záéíóúñ]|$)/i;
/** Las ferias (no los mercados) abren solo algunos días, casi siempre el fin de semana: los lugares no tienen horarios cargados. */
const weekendOnly = (p: Place) => p.kind === 'Feria y mercado' && p.name.startsWith('Feria');
const NOT_FOR_KIDS = new Set<Place['kind']>(['Coctelería', 'Milonga', 'Bar notable']);

export function salidaRange(when: SalidaWhen, today: string): [string, string] {
  if (when === 'hoy') return [today, today];
  if (when === 'manana') return [addDays(today, 1), addDays(today, 1)];
  return filterRange('weekend', today);
}

const fitsWho = (p: Place, who: Audience) => (who === 'family' ? !NOT_FOR_KIDS.has(p.kind) : true);
/** Las zonas de los lugares coinciden con las de la agenda, salvo “Escapadas” (fuera de la Ciudad). */
const placeZone = (p: Place): Zone | null => ((ZONES as readonly string[]).includes(p.zone) ? (p.zone as Zone) : null);

/** Hasta `max` salidas distintas (actividad y lugar no se repiten), de la más concreta a la más general. */
export function buildSalidas(input: SalidaInput, events: readonly AgendaEvent[], today: string, places: readonly Place[] = PLACES, max = 3): Salida[] {
  const [from, to] = salidaRange(input.when, today);
  const skip = SKIP_CATEGORY[input.who];
  const pool = places.filter((p) => placeZone(p) && fitsWho(p, input.who));
  const used = new Set<string>();
  const afterIn = (zone: Zone, k: number): Place | null => {
    const fits = (kinds: ReadonlySet<Place['kind']>) =>
      pool.filter((p) => placeZone(p) === zone && kinds.has(p.kind) && (!input.free || p.free) && (input.when === 'finde' || !weekendOnly(p)) && !used.has(p.id));
    // Si en la zona no quedan lugares para comer, una caminata cerca antes que nada.
    const first = fits(input.free ? WALK_KINDS : FOOD_KINDS);
    const options = first.length ? first : fits(WALK_KINDS);
    const pick = options[k % Math.max(1, options.length)] ?? null;
    if (pick) used.add(pick.id);
    return pick;
  };

  // 1) Actividades de la agenda en el rango y la zona: primero las de fecha concreta, una por categoría.
  const evs = events
    .filter((e) => occursBetween(e, from, to) && (!input.free || e.free === true) && !skip?.has(e.category) && !NOT_AN_OUTING.test(e.title))
    .map((e) => ({ e, zone: zoneOf(e) }))
    .filter((x): x is { e: AgendaEvent; zone: Zone } => x.zone !== null && (!input.zone || x.zone === input.zone))
    .sort((a, b) => Number(Boolean(a.e.recurring)) - Number(Boolean(b.e.recurring)) || a.e.start.localeCompare(b.e.start) || a.e.title.localeCompare(b.e.title, 'es'));
  const seenCategory = new Set<string>();
  const out: Salida[] = [];
  for (const pass of [true, false]) {
    for (const { e, zone } of evs) {
      if (out.length >= max) break;
      if (out.some((s) => s.first.kind === 'event' && s.first.event.id === e.id)) continue;
      if (pass && seenCategory.has(e.category)) continue;
      seenCategory.add(e.category);
      out.push({ zone, first: { kind: 'event', event: e }, then: afterIn(zone, out.length) });
    }
  }

  // 2) Si la agenda no alcanza: un lugar del sitio como actividad principal.
  const mains = pool.filter((p) => MAIN_KINDS.has(p.kind) && (!input.free || p.free) && (!input.zone || placeZone(p) === input.zone) && (input.who !== 'family' || p.kids));
  for (const p of mains) {
    if (out.length >= max) break;
    if (used.has(p.id)) continue;
    used.add(p.id);
    const zone = placeZone(p)!;
    out.push({ zone, first: { kind: 'place', place: p }, then: afterIn(zone, out.length) });
  }
  return out;
}

const SLUG_ZONE: Record<string, Zone> = { centro: 'Centro', palermo: 'Palermo y Chacarita', norte: 'Norte', sur: 'Sur', oeste: 'Oeste' };
const WHO_SLUG: Record<Audience, string> = { couple: 'pareja', friends: 'amigos', group: 'grupo', family: 'chicos' };
export const zoneSlug = (z: Zone | null) => (z ? Object.entries(SLUG_ZONE).find(([, v]) => v === z)![0] : null);

/** Elección ↔ query string (?cuando=finde&con=amigos&zona=sur&gratis=1): la salida se puede compartir tal cual. */
export function salidaFromQuery(search: string): SalidaInput {
  const q = new URLSearchParams(search);
  const when = q.get('cuando');
  const who = Object.entries(WHO_SLUG).find(([, s]) => s === q.get('con'))?.[0] as Audience | undefined;
  return {
    when: when === 'manana' || when === 'finde' ? when : 'hoy',
    who: who ?? 'couple',
    zone: SLUG_ZONE[q.get('zona') ?? ''] ?? null,
    free: q.get('gratis') === '1',
  };
}

export function salidaQuery(input: SalidaInput): string {
  const q = new URLSearchParams();
  if (input.when !== 'hoy') q.set('cuando', input.when);
  if (input.who !== 'couple') q.set('con', WHO_SLUG[input.who]);
  const z = zoneSlug(input.zone);
  if (z) q.set('zona', z);
  if (input.free) q.set('gratis', '1');
  const s = q.toString();
  return s ? `?${s}` : '';
}
