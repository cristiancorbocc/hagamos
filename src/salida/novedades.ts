// "Mi lista" al día (dueño, 27/12/2026): al volver, qué es hoy o mañana, qué termina y qué cambió desde la última vez.
// Todo en el navegador: se guarda cómo estaba cada actividad la última vez que se abrió la lista. Sin cuentas ni avisos.
import { AGENDA_EVENTS, displayTitle, formatDay, nextDate, porCerrar, textoCierre } from '../events/agenda';
import { addDays, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { eventTimeLine } from '../events/times';
import { store } from './miSalida';

export const VISTA_KEY = 'hagamos:lista-vista';
const MAX = 60;

/** Cómo estaba una actividad la última vez: título, próxima fecha, hora y sala. */
export interface Vista {
  t: string;
  d: string;
  h: string;
  v: string;
}

export interface Novedad {
  tipo: 'cambio' | 'hoy' | 'manana' | 'cierra';
  texto: string;
}

const esVista = (x: unknown): x is Vista => ['t', 'd', 'h', 'v'].every((k) => typeof (x as Record<string, unknown> | null)?.[k] === 'string');

export function leerVista(): Record<string, Vista> {
  try {
    const raw: unknown = JSON.parse(store()?.getItem(VISTA_KEY) ?? '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter((x): x is [string, Vista] => esVista(x[1])));
  } catch {
    return {};
  }
}

const vistaDe = (e: AgendaEvent, today: string): Vista => {
  const d = nextDate(e, today);
  return { t: displayTitle(e.title).slice(0, 120), d, h: eventTimeLine(e, d, today) ?? '', v: e.venue };
};

/** Anota cómo están ahora las guardadas. Lo que ya no está en la agenda conserva su título (para preguntar qué tal estuvo). */
export function anotarVista(guardadas: readonly string[], events: readonly AgendaEvent[], today: string): void {
  const antes = leerVista();
  const porId = new Map(events.map((e) => [e.id, e]));
  const out: Record<string, Vista> = {};
  for (const id of guardadas.slice(0, MAX)) {
    const e = porId.get(id);
    if (e && e.end >= today) out[id] = vistaDe(e, today);
    else if (antes[id]) out[id] = antes[id];
  }
  try {
    store()?.setItem(VISTA_KEY, JSON.stringify(out));
  } catch {
    // Sin lugar o en incógnito: la lista funciona igual, sin novedades.
  }
}

/** La novedad de una actividad: primero lo que cambió, después lo que se viene. */
export function novedadDe(e: AgendaEvent, antes: Vista | undefined, today: string): Novedad | null {
  const ahora = vistaDe(e, today);
  // Solo se compara una fecha que todavía no pasó: que avance a la función siguiente no es un cambio.
  if (antes && !e.recurring && antes.d > today) {
    if (antes.d !== ahora.d) return { tipo: 'cambio', texto: `Cambió la fecha: ahora es ${formatDay(ahora.d)}` };
    if (antes.v && ahora.v && antes.v !== ahora.v) return { tipo: 'cambio', texto: `Cambió el lugar: ahora es en ${ahora.v}` };
    if (antes.h && ahora.h && antes.h !== ahora.h) return { tipo: 'cambio', texto: `Cambió el horario: ${ahora.h}` };
  }
  if (porCerrar(e, today)) return { tipo: 'cierra', texto: textoCierre(e, today) };
  // Lo que está en cartelera todos los días no es "hoy": solo lo que tiene fecha propia.
  if (e.recurring || (e.start !== e.end && !e.days)) return null;
  if (ahora.d === today) return { tipo: 'hoy', texto: 'Es hoy' };
  if (ahora.d === addDays(today, 1)) return { tipo: 'manana', texto: 'Es mañana' };
  return null;
}

/** Cuántas guardadas tienen algo para mirar ahora (para el botón de Mi lista). */
export function contarNovedades(ids: readonly string[], events: readonly AgendaEvent[] = AGENDA_EVENTS, today = todayInBuenosAires()): number {
  const vista = leerVista();
  return ids.filter((id) => {
    const e = events.find((x) => x.id === id);
    return e && e.end >= today && novedadDe(e, vista[id], today) !== null;
  }).length;
}
