// "Elegí por mí" (dueño, 06/12/2026): para indecisos, arma una salida de 2 paradas cercanas que cumplen los filtros
// (con quién, presupuesto, barrio y el clima de hoy) y explica en una línea por qué conviene hoy.
// Determinístico: misma entrada y mismo `seed` → misma propuesta ("Otra combinación" sube el seed).
// Regla de verdad: una actividad entra como "hoy" solo si la fuente da su horario de hoy y todavía no empezó (o el
// horario de apertura no terminó). Nada de horarios inventados para los lugares: se dice "confirmalo en la fuente".

import { AGENDA_EVENTS, filterEvents } from '../events/agenda';
import { normalize, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { timeLabel, timeOn } from '../events/times';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import type { Audience } from '../domain/types';
import { INTENCIONES } from '../planes/planes';
import { PLACE_COORDS } from '../places/coords';
import { abiertoAhora, ahoraEnBA, esFeriado } from '../places/horarios';
import { distanceKm, walkMinutes, type LatLng } from '../places/nearby';
import { PLACES, groupOf, type Place, type PlaceGroup } from '../places/places';
import type { ClimaKind } from '../weather/clima';
import { resolveStop, type ResolvedStop } from './resolve';
import type { Stop } from './miSalida';

export interface DecisorInput {
  audience: Audience | 'any';
  gratis: boolean;
  /** Barrio tal como figura en la guía ("San Telmo"); null = cualquiera. */
  barrio: string | null;
  clima: ClimaKind | null;
  now: Date;
  seed: number;
  /** Solo actividades que empiezan antes de esta hora ("14:00"): las franjas de /hoy/<barrio> no mezclan la noche con la mañana. */
  hasta?: string;
}

export interface Decision {
  stops: [ResolvedStop, ResolvedStop];
  minutes: number;
  why: string;
}

/** Hasta esta caminata entre las dos paradas (lo mismo que "Combinar con algo cerca", con algo de margen). */
const MAX_MIN = 20;
/** A menos de esto (en línea recta) es el mismo lugar: "Viva Frida" en el MALBA + el MALBA. */
const MISMO_LUGAR_KM = 0.15;

const VERBO: Record<PlaceGroup, string> = {
  comer: 'comer algo',
  noche: 'seguir la noche',
  cultura: 'sumar algo de cultura',
  'aire-libre': 'caminar al aire libre',
  actividades: 'hacer algo distinto',
};

/** Hash corto y estable para mezclar sin azar (FNV-1a). */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

const eventCoords = (e: AgendaEvent): LatLng | null => (e.lat !== null && e.lng !== null ? [e.lat, e.lng] : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null);

/** Barrios de la guía con al menos 3 lugares ubicados (para el selector). */
export function decisorBarrios(): string[] {
  const n = new Map<string, number>();
  for (const p of PLACES) if (p.zone !== 'Escapadas' && PLACE_COORDS[p.id]) n.set(p.barrio, (n.get(p.barrio) ?? 0) + 1);
  return [...n.entries()]
    .filter(([, c]) => c >= 3)
    .map(([b]) => b)
    .sort((a, b) => a.localeCompare(b, 'es'));
}

function placeOk(p: Place, i: DecisorInput, hora: string, feriado: boolean): boolean {
  if (p.zone === 'Escapadas' || !PLACE_COORDS[p.id]) return false;
  // Con horario confirmado en la fuente: si a esa hora está cerrado, no se propone.
  if (abiertoAhora(p.id, i.now, feriado) === false) return false;
  if (i.gratis && !p.free) return false;
  if (i.audience === 'family' && !p.kids) return false;
  if (i.clima === 'lluvia' && !INTENCIONES.lluvia.place(p)) return false;
  const g = groupOf(p.kind);
  // De día no se proponen bares, boliches ni milongas; de noche, ni parques ni paseos (no sabemos si están abiertos).
  if (g === 'noche' && hora < '18:00') return false;
  if (g === 'aire-libre' && (hora >= '20:00' || hora < '08:00')) return false;
  if (i.audience === 'family' && g === 'noche') return false;
  return true;
}

/** Hora de hoy de una actividad que todavía se alcanza ("21 h"); null si no hay hora o ya pasó. */
function stillToday(e: AgendaEvent, today: string, hora: string, hasta?: string): string | null {
  const info = timeOn(e, today);
  if (!info) return null;
  if (info.kind === 'range') return info.to > hora && (!hasta || info.from < hasta) ? timeLabel(info) : null;
  const left = info.times.filter((t) => t >= hora && (!hasta || t < hasta));
  return left.length ? timeLabel({ kind: 'times', times: left }) : null;
}

function eventOk(e: AgendaEvent, i: DecisorInput): boolean {
  if (!eventCoords(e)) return false;
  if (i.gratis && e.free !== true) return false;
  if (i.audience === 'family' && !INTENCIONES['con-chicos'].event(e)) return false;
  if (i.clima === 'lluvia' && !INTENCIONES.lluvia.event(e)) return false;
  return true;
}

const sameBarrio = (a: string | undefined, b: string | null) => !b || (a !== undefined && normalize(a) === normalize(b));

interface Anchor {
  stop: Stop;
  coords: LatLng;
  group: PlaceGroup | null;
  time: string | null;
}

/** Arma la salida; null si con esos filtros no hay dos paradas cerca (la interfaz propone aflojar un filtro). */
export function decidir(i: DecisorInput, events: readonly AgendaEvent[] = AGENDA_EVENTS): Decision | null {
  const today = todayInBuenosAires(i.now);
  const { hhmm, fecha } = ahoraEnBA(i.now);
  const feriado = esFeriado(fecha);
  const places = PLACES.filter((p) => placeOk(p, i, hhmm, feriado));
  const anchors: Anchor[] = [
    // Primero lo que pasa hoy: es lo que hace que "hoy" valga la pena.
    ...filterEvents(events, 'today', today)
      .filter((e) => eventOk(e, i) && sameBarrio(e.barrio, i.barrio))
      .map((e) => ({ e, time: stillToday(e, today, hhmm, i.hasta) }))
      .filter((x) => x.time)
      .sort((a, b) => hash(`${a.e.id}${today}`) - hash(`${b.e.id}${today}`))
      .map(({ e, time }) => ({ stop: { k: 'evento' as const, id: e.id }, coords: eventCoords(e)!, group: null, time })),
    ...places
      .filter((p) => sameBarrio(p.barrio, i.barrio))
      .sort((a, b) => hash(`${a.id}${today}`) - hash(`${b.id}${today}`))
      .map((p) => ({ stop: { k: 'lugar' as const, id: p.id }, coords: PLACE_COORDS[p.id]!, group: groupOf(p.kind), time: null })),
  ];
  if (!anchors.length) return null;
  for (let n = 0; n < anchors.length; n++) {
    const a = anchors[(i.seed + n) % anchors.length]!;
    // Mejor si la segunda parada es de otro tipo (un museo y un café, no dos museos); si no hay, del mismo.
    const all = places
      .filter((p) => p.id !== a.stop.id)
      .map((p) => ({ p, km: distanceKm(a.coords, PLACE_COORDS[p.id]!) }))
      // Una actividad y la sala donde pasa son la misma salida: la segunda parada tiene que ser otro lugar.
      .filter((x) => a.stop.k !== 'evento' || x.km >= MISMO_LUGAR_KM)
      .map(({ p, km }) => ({ p, minutes: walkMinutes(km) }))
      .filter((x) => x.minutes <= MAX_MIN)
      .sort((x, y) => x.minutes - y.minutes || x.p.id.localeCompare(y.p.id));
    const otros = all.filter((x) => groupOf(x.p.kind) !== a.group);
    const near = otros.length ? otros : all;
    if (!near.length) continue;
    const pick = near[Math.floor(i.seed / anchors.length) % Math.min(3, near.length)]!;
    const first = resolveStop(a.stop, i.now, events);
    const second = resolveStop({ k: 'lugar', id: pick.p.id }, i.now, events);
    if (!first || !second) continue;
    return { stops: [first, second], minutes: pick.minutes, why: porQue(first, a, pick.p, pick.minutes, i) };
  }
  return null;
}

function porQue(first: ResolvedStop, a: Anchor, second: Place, minutes: number, i: DecisorInput): string {
  const uno = a.stop.k === 'evento' ? `“${first.title}” es hoy (${a.time})` : `${first.title} (${first.kind.toLowerCase()} en ${first.where})`;
  const dos = `y a ${minutes} min a pie tenés ${second.name} para ${VERBO[groupOf(second.kind)]}`;
  const extra: string[] = [];
  const afuera = groupOf(second.kind) === 'aire-libre' || a.group === 'aire-libre';
  if (i.clima === 'lluvia') extra.push('Con lluvia, las dos son bajo techo.');
  else if (i.clima === 'calor' && afuera) extra.push('Con calor, la parte al aire libre conviene a última hora.');
  else if (i.clima === 'lindo' && afuera) extra.push('Hoy el día acompaña para estar afuera.');
  if (i.gratis) extra.push('Las dos son gratis según su fuente.');
  return `${uno} ${dos}. ${extra.join(' ')}`.trim();
}
