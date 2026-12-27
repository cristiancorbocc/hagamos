// "Armá tu salida" como plan resuelto (18/12/2026): no una lista de opciones, sino la tarde o la noche armada, lista para
// mandar al grupo. Hasta tres pasos en la misma zona: Antes (un café, una previa o una caminata), El plan (una actividad
// de la agenda o, si no alcanza, un lugar) y Después (comer, merendar o caminar), con los minutos a pie entre pasos
// calculados con las coordenadas de la guía (src/places/coords.ts y src/events/venueCoords.ts; nunca Google Maps).
// Determinístico: los mismos filtros y los mismos pasos fijados dan el mismo plan, así el link reproduce el plan entero.
// Verdad: nada de horarios garantizados ("confirmalo en la fuente"); los feriados se miran en content/feriados-ar.json.
import type { Audience } from '../domain/types';
import { nextDate, occursBetween } from '../events/agenda';
import { normalize, type AgendaEvent } from '../events/importer';
import { salidaRange, type SalidaInput } from '../events/salida';
import { timeOn } from '../events/times';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { ZONES, zoneOf, type Zone } from '../events/zones';
import { INTENCIONES } from '../planes/planes';
import { PLACE_COORDS } from '../places/coords';
import { PASEO_CALLEJERO, PLACE_HOURS, esFeriado } from '../places/horarios';
import { distanceKm, walkMinutes, type LatLng } from '../places/nearby';
import { PLACES, groupOf, type Place, type PlaceKind } from '../places/places';
import { decodeVoto, encodeVoto, sameStop, type Stop } from './miSalida';

export type Momento = 'tarde' | 'noche';
export type Franja = 'antes' | 'principal' | 'despues';

export const MOMENTO_LABEL: Record<Momento, string> = { tarde: 'A la tarde', noche: 'A la noche' };
export const FRANJA_LABEL: Record<Franja, string> = { antes: 'Antes', principal: 'El plan', despues: 'Después' };
export const FRANJAS: readonly Franja[] = ['antes', 'principal', 'despues'];

export interface PlanInput extends SalidaInput {
  momento: Momento;
  /** Solo lugares y actividades bajo techo (lo sugiere el pronóstico si llueve, pero lo decide la persona). */
  techo: boolean;
}

export interface PlanPaso {
  franja: Franja;
  stop: Stop;
  coords: LatLng | null;
}

export interface Plan {
  zone: Zone;
  /** El día del plan (AAAA-MM-DD): hoy, mañana o el día del finde en que se puede hacer la actividad. */
  day: string;
  feriado: boolean;
  pasos: PlanPaso[];
}

/** Pasos fijados en el link (?antes=l-…&plan=e-…&despues=l-…): el plan que alguien armó o cambió, tal cual. */
export type Fijos = Partial<Record<Franja, Stop>>;

/** Con chicos, la salida es de tarde; el resto, de noche. El link solo lleva ?momento= si cambia esto. */
export const momentoPorDefecto = (who: Audience): Momento => (who === 'family' ? 'tarde' : 'noche');

/** Más de esto a pie entre un paso y el plan, no se propone: la idea es no cruzar la ciudad. */
export const PASO_MAX_MIN = 20;

/** Actividades de la agenda que no van con cada público. */
const SKIP_CATEGORY: Partial<Record<Audience, ReadonlySet<string>>> = {
  family: new Set(['Fiesta']),
  couple: new Set(['Infantil']),
  friends: new Set(['Infantil']),
  group: new Set(['Infantil']),
};
/** Cursos, talleres y clases: están en la agenda pero no son una salida. */
export const NOT_AN_OUTING = /(^|[^a-záéíóúñ])(taller|talleres|curso|cursos|escuela|clase|clases|seminario|capacitaci[oó]n|inscripci[oó]n)([^a-záéíóúñ]|$)/i;
/** Lugares que pueden ser el plan principal cuando la agenda no alcanza, según el momento. */
const MAIN_KINDS: Record<Momento, ReadonlySet<PlaceKind>> = {
  tarde: new Set(['Museo', 'Cultura', 'Paseo', 'Parque', 'Mirador', 'Experiencia', 'Parque temático', 'Juegos', 'Feria y mercado']),
  noche: new Set(['Música en vivo', 'Milonga', 'Peña', 'Stand-up', 'Teatro', 'Cultura']),
};
/** Antes y después, según el momento. Nunca el mismo tipo de paso en los dos lados (un café antes, comer después). */
const SIDE_KINDS: Record<Momento, Record<'antes' | 'despues', readonly PlaceKind[]>> = {
  tarde: {
    antes: ['Café de especialidad', 'Café y bar', 'Paseo', 'Feria y mercado'],
    despues: ['Heladería', 'Pizzería', 'Bodegón', 'Cervecería', 'Bar notable', 'Restaurante', 'Parrilla', 'Terraza'],
  },
  noche: {
    antes: ['Bar notable', 'Coctelería', 'Cervecería', 'Terraza', 'Café y bar'],
    despues: ['Pizzería', 'Bodegón', 'Parrilla', 'Restaurante', 'Heladería'],
  },
};
/** Gratis: caminatas por espacio público. De noche, solo la previa por las calles para recorrer a pie (abiertas hasta las 21). */
const FREE_SIDE_KINDS: Record<Momento, Record<'antes' | 'despues', readonly PlaceKind[]>> = {
  tarde: { antes: ['Paseo', 'Feria y mercado'], despues: ['Parque', 'Mirador', 'Paseo'] },
  noche: { antes: ['Paseo'], despues: [] },
};
const NOT_FOR_KIDS = new Set<PlaceKind>(['Coctelería', 'Milonga', 'Bar notable', 'Cervecería', 'Boliche', 'Peña', 'Stand-up']);

const fitsWho = (p: Place, who: Audience) => (who === 'family' ? !NOT_FOR_KIDS.has(p.kind) && groupOf(p.kind) !== 'noche' : true);
/** Las zonas de los lugares coinciden con las de la agenda, salvo “Escapadas” (fuera de la Ciudad). */
const placeZone = (p: Place): Zone | null => ((ZONES as readonly string[]).includes(p.zone) ? (p.zone as Zone) : null);
const eventCoords = (e: AgendaEvent): LatLng | null => (e.lat !== null && e.lng !== null ? [e.lat, e.lng] : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null);
/** Día de la semana (0 = domingo) de una fecha AAAA-MM-DD. */
const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
/** Las ferias (no los mercados) abren casi siempre el fin de semana o el feriado: los lugares no tienen horarios cargados. */
const feriaDeFinde = (p: Place) => p.kind === 'Feria y mercado' && p.name.startsWith('Feria');
const abreEseDia = (p: Place, day: string) => {
  const feriado = esFeriado(day);
  if (feriado && PLACE_HOURS[p.id]?.feriados === 'cierra') return false;
  return !feriaDeFinde(p) || feriado || weekday(day) === 0 || weekday(day) === 6;
};

/** Hash corto y estable para ordenar sin azar (FNV-1a). */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** ¿La actividad va con el momento? Según el horario de la fuente para ese día; sin horario, por su tipo. */
export function fitsMomento(e: Pick<AgendaEvent, 'schedule' | 'category'>, day: string, momento: Momento): boolean {
  const info = timeOn(e, day);
  if (!info) {
    if (e.category === 'Fiesta') return momento === 'noche';
    if (e.category === 'Infantil' || e.category === 'Exposición') return momento === 'tarde';
    return true;
  }
  if (info.kind === 'range') return momento === 'tarde' ? info.from < '18:00' : info.to >= '20:30';
  return info.times.some((t) => (momento === 'tarde' ? t < '19:00' : t >= '19:00'));
}

interface Principal {
  stop: Stop;
  zone: Zone;
  coords: LatLng | null;
  day: string;
  category: string;
  barrio: string;
}

function principalDeEvento(e: AgendaEvent, from: string): Principal | null {
  const zone = zoneOf(e);
  if (!zone) return null;
  return { stop: { k: 'evento', id: e.id }, zone, coords: eventCoords(e), day: nextDate(e, from), category: e.category, barrio: e.barrio };
}

function principalDeLugar(p: Place, day: string): Principal | null {
  const zone = placeZone(p);
  if (!zone) return null;
  return { stop: { k: 'lugar', id: p.id }, zone, coords: PLACE_COORDS[p.id] ?? null, day, category: p.kind, barrio: p.barrio };
}

/** Candidatos a plan principal, del más concreto al más general: la agenda primero (una por categoría), después lugares. */
export function principales(input: PlanInput, events: readonly AgendaEvent[], today: string, places: readonly Place[] = PLACES): Principal[] {
  const [from, to] = salidaRange(input.when, today);
  const skip = SKIP_CATEGORY[input.who];
  const evs = events
    .filter((e) => e.end >= from && occursBetween(e, from, to) && (!input.free || e.free === true) && !skip?.has(e.category) && !NOT_AN_OUTING.test(e.title))
    .filter((e) => !input.techo || INTENCIONES.lluvia.event(e))
    .map((e) => ({ e, m: principalDeEvento(e, from) }))
    .filter((x): x is { e: AgendaEvent; m: Principal } => x.m !== null && (!input.zone || x.m.zone === input.zone) && x.m.day <= to && fitsMomento(x.e, x.m.day, input.momento))
    .sort(
      (a, b) =>
        Number(Boolean(a.e.recurring)) - Number(Boolean(b.e.recurring)) ||
        // Primero lo que tiene horario de la fuente para ese día (sabemos que va con el momento), después lo que no.
        Number(!timeOn(a.e, a.m.day)) - Number(!timeOn(b.e, b.m.day)) ||
        Number(!a.m.coords) - Number(!b.m.coords) ||
        a.m.day.localeCompare(b.m.day) ||
        a.e.start.localeCompare(b.e.start) ||
        a.e.title.localeCompare(b.e.title, 'es'),
    );
  // Variedad: primero una por categoría, después el resto.
  const seen = new Set<string>();
  const primero: Principal[] = [];
  const resto: Principal[] = [];
  for (const { m } of evs) {
    if (seen.has(m.category)) resto.push(m);
    else primero.push(m);
    seen.add(m.category);
  }

  const lugares = places
    .filter((p) => MAIN_KINDS[input.momento].has(p.kind) && fitsWho(p, input.who) && (input.who !== 'family' || p.kids) && (!input.free || p.free))
    .filter((p) => !input.techo || INTENCIONES.lluvia.place(p))
    .filter((p) => PLACE_COORDS[p.id] && abreEseDia(p, from))
    .map((p) => principalDeLugar(p, from))
    .filter((x): x is Principal => x !== null && (!input.zone || x.zone === input.zone));
  return [...primero, ...resto, ...lugares];
}

/** Lugares para el paso de antes o de después, del más cercano al más lejano (hasta PASO_MAX_MIN a pie). */
export function vecinos(franja: 'antes' | 'despues', main: Principal, input: PlanInput, places: readonly Place[] = PLACES): Place[] {
  const kinds = (input.free ? FREE_SIDE_KINDS : SIDE_KINDS)[input.momento][franja];
  const rank = (p: Place) => kinds.indexOf(p.kind);
  const ok = places.filter(
    (p) =>
      rank(p) >= 0 &&
      !(main.stop.k === 'lugar' && main.stop.id === p.id) &&
      placeZone(p) !== null &&
      fitsWho(p, input.who) &&
      (!input.free || p.free) &&
      (!input.techo || INTENCIONES.lluvia.place(p)) &&
      // Gratis de noche: solo las calles para recorrer a pie, que no cierran (de 8 a 21 es la franja que recomendamos).
      (!(input.free && input.momento === 'noche') || PASEO_CALLEJERO.includes(p.id)) &&
      abreEseDia(p, main.day),
  );
  if (main.coords) {
    const from = main.coords;
    return ok
      .filter((p) => PLACE_COORDS[p.id])
      .map((p) => ({ p, km: distanceKm(from, PLACE_COORDS[p.id]!) }))
      .filter((x) => walkMinutes(x.km) <= PASO_MAX_MIN)
      .sort((a, b) => a.km - b.km || a.p.id.localeCompare(b.p.id))
      .map((x) => x.p);
  }
  // Sin coordenadas del plan: mismo barrio primero, después la misma zona (sin minutos a pie: se dice "sin calcular").
  const barrio = normalize(main.barrio);
  return ok
    .filter((p) => placeZone(p) === main.zone)
    .sort((a, b) => Number(normalize(b.barrio) === barrio) - Number(normalize(a.barrio) === barrio) || hash(main.stop.id + a.id) - hash(main.stop.id + b.id));
}

const pasoDeLugar = (franja: Franja, p: Place): PlanPaso => ({ franja, stop: { k: 'lugar', id: p.id }, coords: PLACE_COORDS[p.id] ?? null });

/** Arma el plan alrededor del principal. `fijos`: pasos que ya eligió la persona (si siguen sirviendo, quedan). */
function armar(main: Principal, input: PlanInput, places: readonly Place[], fijos: Fijos = {}): Plan {
  const usados = new Set<string>([`${main.stop.k}:${main.stop.id}`]);
  const elegir = (franja: 'antes' | 'despues'): PlanPaso | null => {
    const lista = vecinos(franja, main, input, places).filter((p) => !usados.has(`lugar:${p.id}`));
    const fijo = fijos[franja];
    const p = (fijo?.k === 'lugar' ? lista.find((x) => x.id === fijo.id) : undefined) ?? lista[0];
    if (!p) return null;
    usados.add(`lugar:${p.id}`);
    return pasoDeLugar(franja, p);
  };
  // Después primero: comer (o merendar) es el paso que más importa; el de antes es un extra.
  const despues = elegir('despues');
  const antes = elegir('antes');
  const pasos = [antes, { franja: 'principal' as const, stop: main.stop, coords: main.coords }, despues].filter((x): x is PlanPaso => x !== null);
  return { zone: main.zone, day: main.day, feriado: esFeriado(main.day), pasos };
}

/** Un plan necesita al menos dos pasos: el principal y algo antes o después. */
const completo = (p: Plan) => p.pasos.length >= 2;

/** Hasta `max` planes distintos (cada uno con otro principal): las opciones para elegir o mandar al grupo. */
export function buildPlanes(input: PlanInput, events: readonly AgendaEvent[], today: string, places: readonly Place[] = PLACES, max = 3): Plan[] {
  const out: Plan[] = [];
  for (const main of principales(input, events, today, places)) {
    if (out.length >= max) break;
    const plan = armar(main, input, places);
    if (completo(plan)) out.push(plan);
  }
  return out;
}

/** El principal fijado en el link: tiene que existir (y, si es una actividad, no haber terminado). */
function principalFijo(stop: Stop, input: PlanInput, events: readonly AgendaEvent[], today: string, places: readonly Place[]): Principal | null {
  const [from] = salidaRange(input.when, today);
  if (stop.k === 'evento') {
    const e = events.find((x) => x.id === stop.id);
    return e && e.end >= from ? principalDeEvento(e, from) : null;
  }
  if (stop.k === 'lugar') {
    const p = places.find((x) => x.id === stop.id);
    return p ? principalDeLugar(p, from) : null;
  }
  return null;
}

/**
 * El plan que se muestra: el de los pasos fijados en el link (si el principal sigue en la guía) o la opción elegida.
 * Si un paso fijado ya no está (una actividad que terminó, un lugar que salió), se completa solo.
 */
export function planElegido(input: PlanInput, opcion: number, fijos: Fijos | null, events: readonly AgendaEvent[], today: string, places: readonly Place[] = PLACES): { plan: Plan | null; opciones: Plan[] } {
  const opciones = buildPlanes(input, events, today, places);
  if (fijos?.principal) {
    const main = principalFijo(fijos.principal, input, events, today, places);
    if (main) return { plan: armar(main, input, places, fijos), opciones };
  }
  return { plan: opciones[Math.min(opcion, opciones.length - 1)] ?? null, opciones };
}

/**
 * "Cambiar este paso": el siguiente candidato de esa franja, sin tocar los otros pasos. Si se cambia el plan principal,
 * los de antes y después se rearman alrededor del nuevo (si no, quedarían lejos). null: no hay otra opción.
 */
export function cambiarPaso(plan: Plan, franja: Franja, input: PlanInput, events: readonly AgendaEvent[], today: string, places: readonly Place[] = PLACES): Plan | null {
  const actual = plan.pasos.find((p) => p.franja === 'principal')!;
  const mains = principales(input, events, today, places);
  if (franja === 'principal') {
    const i = mains.findIndex((m) => sameStop(m.stop, actual.stop));
    for (let n = 1; n < mains.length + 1; n++) {
      const m = mains[(i + n) % mains.length]!;
      if (sameStop(m.stop, actual.stop)) continue;
      const nuevo = armar(m, input, places);
      if (completo(nuevo)) return nuevo;
    }
    return null;
  }
  const main = mains.find((m) => sameStop(m.stop, actual.stop)) ?? principalFijo(actual.stop, input, events, today, places);
  if (!main) return null;
  const otros = new Set(plan.pasos.filter((p) => p.franja !== franja).map((p) => `${p.stop.k}:${p.stop.id}`));
  const lista = vecinos(franja, main, input, places).filter((p) => !otros.has(`lugar:${p.id}`));
  const este = plan.pasos.find((p) => p.franja === franja);
  const i = este ? lista.findIndex((p) => p.id === este.stop.id) : -1;
  const next = lista[(i + 1) % Math.max(1, lista.length)];
  if (!next || (este && next.id === este.stop.id)) return null;
  const pasos = FRANJAS.map((f) => (f === franja ? pasoDeLugar(f, next) : plan.pasos.find((p) => p.franja === f))).filter((x): x is PlanPaso => x !== undefined);
  return { ...plan, pasos };
}

// ── La dirección: filtros + opción o pasos fijados ───────────────────────────────────────────────────────────────

const PARAM: Record<Franja, string> = { antes: 'antes', principal: 'plan', despues: 'despues' };

/** Lee ?momento=, ?techo=1, ?opcion=N y los pasos fijados (ids validados: letras, números y guiones; nada más). */
export function planFromQuery(search: string, input: SalidaInput): { input: PlanInput; opcion: number; fijos: Fijos | null } {
  const q = new URLSearchParams(search);
  const m = q.get('momento');
  const momento: Momento = m === 'tarde' || m === 'noche' ? m : momentoPorDefecto(input.who);
  const n = Number(q.get('opcion'));
  const opcion = Number.isInteger(n) && n >= 2 && n <= 3 ? n - 1 : 0;
  const fijos: Fijos = {};
  for (const f of FRANJAS) {
    const s = decodeVoto(q.get(PARAM[f]), 1)[0];
    // Antes y después son siempre lugares; el plan puede ser una actividad o un lugar (nunca una escapada).
    if (s && (s.k === 'lugar' || (f === 'principal' && s.k === 'evento'))) fijos[f] = s;
  }
  return { input: { ...input, momento, techo: q.get('techo') === '1' }, opcion, fijos: fijos.principal ? fijos : null };
}

/** Lo propio del plan en la dirección (se suma a salidaQuery): momento si no es el de siempre, techo, opción o pasos. */
export function planQueryExtra(input: PlanInput, opcion: number, plan: Plan | null, fijado: boolean): string[] {
  const out: string[] = [];
  if (input.momento !== momentoPorDefecto(input.who)) out.push(`momento=${input.momento}`);
  if (input.techo) out.push('techo=1');
  if (fijado && plan) for (const p of plan.pasos) out.push(`${PARAM[p.franja]}=${encodeVoto([p.stop], 1)}`);
  else if (opcion > 0) out.push(`opcion=${opcion + 1}`);
  return out;
}

// ── "Armá la noche con este plan" (dueño, 27/12/2026) ────────────────────────────────────────────────────────────

export interface Alrededor {
  momento: Momento;
  day: string;
  /** Lugares a pie para antes y para después, del más cercano al más lejano. */
  antes: Place[];
  despues: Place[];
}

/** ¿De tarde o de noche? Según el horario de la fuente para ese día; sin horario, por el tipo de plan. */
export function momentoDe(e: Pick<AgendaEvent, 'schedule' | 'category'>, day: string): { momento: Momento; tarde: boolean } {
  const info = timeOn(e, day);
  if (info?.kind === 'range') return { momento: info.from >= '18:00' ? 'noche' : 'tarde', tarde: false };
  if (info) {
    const t = info.times[0]!;
    return { momento: t >= '18:00' || t < '06:00' ? 'noche' : 'tarde', tarde: t >= '22:30' || t < '06:00' };
  }
  const noche = ['Fiesta', 'Música', 'Teatro'].includes(e.category);
  return { momento: noche ? 'noche' : 'tarde', tarde: e.category === 'Fiesta' };
}

/**
 * Qué hacer antes y después de una actividad, a pie. Si empieza muy tarde (o es una fiesta) solo se propone comer
 * antes: a la salida no sabemos qué está abierto. No entra un lugar que, según su fuente, ese día no abre.
 */
export function alrededorDe(e: AgendaEvent, today: string, excluir: readonly (string | undefined)[] = [], places: readonly Place[] = PLACES): Alrededor | null {
  const main = principalDeEvento(e, today);
  if (!main?.coords) return null;
  const { momento, tarde } = momentoDe(e, main.day);
  const input: PlanInput = { when: 'hoy', who: e.category === 'Infantil' ? 'family' : 'friends', zone: null, free: false, momento, techo: false };
  const dia = weekday(main.day) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const abren = places.filter((p) => !excluir.includes(p.id) && (!PLACE_HOURS[p.id] || Boolean(PLACE_HOURS[p.id]!.dias[dia])));
  const lado = (f: 'antes' | 'despues') => vecinos(f, main, input, abren).slice(0, 6);
  const comer = lado('despues');
  const out = { momento, day: main.day, antes: tarde ? comer : lado('antes'), despues: tarde ? [] : comer };
  return out.antes.length + out.despues.length > 0 ? out : null;
}
