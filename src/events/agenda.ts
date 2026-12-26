// Lógica de la página Agenda: carga validada de content/events.json (fuentes abiertas) y
// content/curated-events.json (agenda investigada y verificada), y filtros por momento.

import { costoDe } from './costo';
import { completarTitulo, sinGritos } from './titulos';
import { SITE_URL } from '../config/site';
import { addDays, armarAgenda, decodeEntities, diaPermitido, fromIso, inWindow, occursBetween, todayInBuenosAires, type AgendaEvent } from './importer';

export { diaPermitido, occursBetween };

export type AgendaFilter = 'today' | 'weekend' | 'week' | 'all';
/** Cuándo: un atajo (hoy, finde, 7 días, todo) o un día puntual elegido en el calendario (AAAA-MM-DD). */
export type When = AgendaFilter | string;

const PRESETS: readonly string[] = ['today', 'weekend', 'week', 'all'];
export const isPreset = (when: When): when is AgendaFilter => PRESETS.includes(when);

/** Días que dura una verificación de la agenda investigada: pasado ese plazo, la ficha pide confirmar en la fuente. */
export const CURATED_FRESH_DAYS = 14;

/**
 * Agenda investigada y verificada (content/curated-events.json): lo que no está en fuentes abiertas (recitales,
 * teatro independiente y comercial, fiestas, ferias, aperturas). Cada actividad se chequeó contra la página oficial
 * o de entradas (sourceUrl), con su fecha de verificación en fetchedAt. Se muestra todo lo que no terminó (dueño,
 * 06/12/2026: "no quiero descartar ninguna actividad o plan disponible"); lo que no se re-verificó en
 * CURATED_FRESH_DAYS sale con la leyenda de confirmar en la fuente (`needsReconfirm`).
 */
export function freshCurated(list: readonly AgendaEvent[], today: string): AgendaEvent[] {
  return list.filter((e) => e.end >= today);
}

/** Plan curado sin re-verificar hace más de CURATED_FRESH_DAYS: se muestra igual, pidiendo confirmar en la fuente. */
export const needsReconfirm = (e: Pick<AgendaEvent, 'id' | 'fetchedAt'>, today: string) =>
  e.id.startsWith('cur-') && e.fetchedAt < addDays(today, -CURATED_FRESH_DAYS);

/**
 * Solo eventos válidos llegan a la UI (doble control además del importador). Fuentes abiertas + agenda verificada.
 * Los datos viven en src/events/agendaData.ts, que se carga aparte (crecen todos los días y no pueden inflar el JS
 * inicial): el navegador lo importa antes de mostrar la página; el pre-render y los tests, al arrancar.
 */
export let AGENDA_EVENTS: readonly AgendaEvent[] = [];
/** Planes con título completado por nosotros: no van primeros en la portada. */
let TITULO_COMPLETADO: ReadonlySet<string> = new Set();

/**
 * `armada` (SA-08, 22/12/2026): el navegador recibe la lista ya validada y sin repetidos (vite.config.ts la arma con
 * `armarAgenda` en cada build). Rehacer esa cuenta en cada visita era un tercio del bloqueo en un celular lento; acá
 * solo se saca lo que terminó desde el build.
 */
export function setAgendaData(raw: readonly unknown[], curated: readonly unknown[], today: string = todayInBuenosAires(), armada = false): void {
  // Solo lo que tiene alguna función de hoy en adelante, el mismo criterio que las páginas que se generan
  // (CURRENT_EVENTS en entry-server): una obra de jueves a domingo que termina el martes ya no se lista el lunes
  // (07/12/2026: Familia y la barra de categorías linkeaban a fichas que el build ya no generaba). Un plan repetido
  // se ve una sola vez, la copia que dura más; la otra sigue en los datos (dueño, 09/12/2026; `armarAgenda`).
  // Un título que no dice qué es («22/12») se completa con el tipo y la sala (UX-14).
  const lista = armada ? (raw as readonly AgendaEvent[]).filter((e) => occursBetween(e, today, e.end)) : armarAgenda(raw, curated, today).kept;
  TITULO_COMPLETADO = new Set(lista.filter((e) => completarTitulo(e) !== e.title).map((e) => e.id));
  AGENDA_EVENTS = lista.map((e) => (TITULO_COMPLETADO.has(e.id) ? { ...e, title: completarTitulo(e) } : e));
}

/** Último día en que se actualizó la agenda (para mostrar “actualizado el…”). */
export function lastUpdated(events: readonly AgendaEvent[]): string | null {
  return events.reduce<string | null>((max, e) => (max === null || e.fetchedAt > max ? e.fetchedAt : max), null);
}

/** Próxima fecha según sus días o su temporada, sin mirar cierres ni las fechas especiales. */
function proximoDia(e: AgendaEvent, today: string): string {
  if (e.days) return e.days.find((d) => d >= today) ?? e.days[e.days.length - 1]!;
  let d = e.start > today ? e.start : today;
  if (e.weekdays) {
    for (let i = 0; i < 7 && d <= e.end; i += 1, d = addDays(d, 1)) {
      if (e.weekdays.includes(fromIso(d).getUTCDay())) return d;
    }
    return e.start > today ? e.start : today;
  }
  return d;
}

/** Próxima fecha con función desde hoy (para ordenar por “lo que viene primero”); saltea cierres y días sin confirmar. */
export function nextDate(e: AgendaEvent, today: string): string {
  const d = proximoDia(e, today);
  if (diaPermitido(e, d)) return d;
  for (let x = addDays(d, 1), i = 0; x <= e.end && i < 31; x = addDays(x, 1), i += 1) if (occursBetween(e, x, x)) return x;
  return d;
}

/** Orden de la agenda: próxima función primero; a igual fecha, lo puntual antes que lo que está en cartelera. */
export function sortByNext(events: readonly AgendaEvent[], today: string): AgendaEvent[] {
  return [...events].sort(
    (a, b) =>
      nextDate(a, today).localeCompare(nextDate(b, today)) ||
      Number(Boolean(a.recurring)) - Number(Boolean(b.recurring)) ||
      a.title.localeCompare(b.title, 'es'),
  );
}

/** Filtro inicial: “Hoy” si hay algo hoy; si no, “Este finde”; si no, “Todo”. */
export function defaultFilter(events: readonly AgendaEvent[], today: string): AgendaFilter {
  if (filterEvents(events, 'today', today).length > 0) return 'today';
  if (filterEvents(events, 'weekend', today).length > 0) return 'weekend';
  return 'all';
}

/** Rango [desde, hasta] del filtro. Finde: sábado y domingo próximos (o el actual si ya empezó). */
export function filterRange(filter: AgendaFilter, today: string): [string, string] {
  const weekday = fromIso(today).getUTCDay(); // 0 = domingo
  switch (filter) {
    case 'today':
      return [today, today];
    case 'weekend': {
      if (weekday === 0) return [today, today];
      const saturday = addDays(today, (6 - weekday + 7) % 7);
      return [saturday, addDays(saturday, 1)];
    }
    case 'week':
      return [today, addDays(today, 6)];
    case 'all':
      return [today, addDays(today, 90)];
  }
}

/** Un finde entero de una página de fecha: "2027-01-02..2027-01-03" (sábado y domingo). */
export const isRango = (when: When): boolean => /^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(when);

/** Rango de un “cuándo”: el del atajo, el día elegido o el finde de una página de fecha. */
export function whenRange(when: When, today: string): [string, string] {
  if (isPreset(when)) return filterRange(when, today);
  if (isRango(when)) return [when.slice(0, 10), when.slice(12)];
  return [when, when];
}

export function filterEvents(
  events: readonly AgendaEvent[],
  filter: When,
  today: string,
  onlyFree = false,
): AgendaEvent[] {
  const [from, to] = whenRange(filter, today);
  return events.filter((e) => occursBetween(e, from, to) && (!onlyFree || e.free === true));
}

/** Primer día después del rango mirado con actividades que cumplan el filtro (para no dejar la lista vacía sin salida). */
export function nextDayWithEvents(
  events: readonly AgendaEvent[],
  when: When,
  today: string,
  keep: (e: AgendaEvent) => boolean = () => true,
): { iso: string; count: number } | null {
  const [, to] = whenRange(when, today);
  const limit = lastSelectableDay(today);
  const pool = events.filter(keep);
  for (let d = addDays(to, 1); d <= limit; d = addDays(d, 1)) {
    const count = pool.filter((e) => occursBetween(e, d, d)).length;
    if (count > 0) return { iso: d, count };
  }
  return null;
}

const DAY_FMT = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export const formatDay = (iso: string) => DAY_FMT.format(fromIso(iso)).replace(/\./g, '');

/** A partir de cuántos días de distancia con hoy la fecha lleva el año. */
const DIAS_CON_ANIO = 180;

/**
 * Como `formatDay`, pero con el año cuando la fecha queda lejos de hoy (dueño, 16/12/2026). Sin el año, una muestra que
 * sigue hasta el 12/12/2027 se leía «Hasta el dom 12 dic» el 13/12/2026: parecía vencida y con el día de la semana
 * cambiado (el 12/12/2026 fue sábado). Sin `today`, el año va si el plan dura más que eso (`hasta`: la otra punta).
 */
export function formatDayFrom(iso: string, today?: string, otraPunta?: string): string {
  const ref = today ?? otraPunta;
  const lejos = ref !== undefined && Math.abs(fromIso(iso).getTime() - fromIso(ref).getTime()) > DIAS_CON_ANIO * 86400000;
  return lejos ? `${formatDay(iso)} ${fromIso(iso).getUTCFullYear()}` : formatDay(iso);
}

const WEEKDAY_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

const LONG_DAY_FMT = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
/** “sábado 14 de noviembre”. */
export const formatLongDay = (iso: string) => LONG_DAY_FMT.format(fromIso(iso)).replace(',', '');

export interface CalendarDay {
  iso: string;
  /** “vie”. */
  weekday: string;
  /** “13”. */
  day: string;
  /** Actividades con función ese día. */
  count: number;
  /** Cuántas de esas son gratis (punto en la tira, 07/12/2026). */
  free: number;
}

/** Tira de días del calendario: desde hoy, `length` días, con cuántas actividades hay cada día. */
export function calendarDays(events: readonly AgendaEvent[], today: string, length = 14): CalendarDay[] {
  return Array.from({ length }, (_, i) => {
    const iso = addDays(today, i);
    return {
      iso,
      weekday: WEEKDAY_SHORT[fromIso(iso).getUTCDay()]!,
      day: String(fromIso(iso).getUTCDate()),
      ...(() => {
        const dia = events.filter((e) => occursBetween(e, iso, iso));
        return { count: dia.length, free: dia.filter((e) => e.free === true).length };
      })(),
    };
  });
}

const QUERY_PRESET: Record<string, AgendaFilter> = { hoy: 'today', finde: 'weekend', semana: 'week', todo: 'all' };

/** Último día que se puede elegir: la agenda cubre 90 días. */
export const lastSelectableDay = (today: string) => addDays(today, 90);

/** Lee “?fecha=2026-11-20” o “?cuando=finde” (links compartidos y botón Atrás). Fuera de rango → null. */
export function parseWhen(search: string, today: string): When | null {
  const params = new URLSearchParams(search);
  const date = params.get('fecha');
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))) {
    return date >= today && date <= lastSelectableDay(today) ? date : null;
  }
  return QUERY_PRESET[params.get('cuando') ?? ''] ?? null;
}

/** Inverso de parseWhen: “fecha=2026-11-20” o “cuando=finde”. */
export function whenQuery(when: When): string {
  if (!isPreset(when)) return `fecha=${when}`;
  return `cuando=${Object.keys(QUERY_PRESET).find((k) => QUERY_PRESET[k] === when)}`;
}

/** Días de función en orden lunes→domingo: “jue, vie, sáb y dom”. */
export function formatWeekdays(weekdays: number[]): string {
  if (weekdays.length === 7) return 'todos los días';
  const names = [...weekdays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => WEEKDAY_SHORT[d]!);
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

const MONTH_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const WEEKDAY_PLURAL = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

/**
 * Lista de funciones en una línea corta (dueño, 07/12/2026: “sáb 5 · dom 6 · lun 7 · mar 8…” ocupaba tres renglones
 * y mostraba días pasados). Solo cuenta desde hoy:
 *   - semanal (cada 7 días): “Todos los lunes de diciembre” o “Todos los lunes hasta el lun, 11 ene”;
 *   - días seguidos: “Hasta el jue, 10 dic” (si ya empezó) o “Del vie, 11 dic al dom, 13 dic”;
 *   - uno o dos: “sáb, 12 dic y dom, 13 dic”; más: “sáb, 12 dic, dom, 20 dic y 3 fechas más”.
 */
export function formatDayList(all: readonly string[], today?: string): string {
  const ahead = today ? all.filter((d) => d >= today) : [...all];
  const days = ahead.length ? ahead : [all[all.length - 1]!];
  const first = days[0]!;
  const last = days[days.length - 1]!;
  if (days.length === 1) return formatDayFrom(first, today);
  const step = (k: number) => days.every((d, i) => i === 0 || d === addDays(days[i - 1]!, k));
  if (days.length >= 3 && step(7)) {
    const wd = WEEKDAY_PLURAL[fromIso(first).getUTCDay()]!;
    const m = fromIso(last).getUTCMonth();
    // “de diciembre” solo si la serie cubre el mes desde hoy: no hay otro igual antes (por delante) ni después.
    const prev = addDays(first, -7);
    const fromStart = fromIso(prev).getUTCMonth() !== m || (today !== undefined && prev < today);
    const wholeMonth = fromIso(first).getUTCMonth() === m && fromIso(addDays(last, 7)).getUTCMonth() !== m && fromStart;
    return wholeMonth ? `Todos los ${wd} de ${MONTH_LONG[m]}` : `Todos los ${wd} hasta el ${formatDayFrom(last, today)}`;
  }
  if (days.length >= 3 && step(1)) {
    const started = all[0]! < first || (today !== undefined && first <= today);
    return started ? `Hasta el ${formatDayFrom(last, today)}` : `Del ${formatDayFrom(first, today)} al ${formatDayFrom(last, today)}`;
  }
  if (days.length === 2) return `${formatDayFrom(first, today)} y ${formatDayFrom(last, today)}`;
  return `${formatDayFrom(first, today)}, ${formatDayFrom(days[1]!, today)} y ${days.length - 2} ${days.length - 2 === 1 ? 'fecha' : 'fechas'} más`;
}

/**
 * “sáb 31 oct”, “mié 28 oct y jue 29 oct”, “Del vie 30 oct al dom 1 nov”, “Hasta el sáb 28 nov”
 * (si ya empezó) o “En cartelera · jue, vie, sáb y dom”.
 */
export function formatDates(
  e: Pick<AgendaEvent, 'start' | 'end' | 'days' | 'recurring' | 'weekdays'>,
  today?: string,
): string {
  if (e.recurring) return e.weekdays ? `En cartelera · ${formatWeekdays(e.weekdays)}` : 'En cartelera';
  if (e.days && e.days.length > 1) return formatDayList(e.days, today);
  if (e.start === e.end) return formatDayFrom(e.start, today);
  // Ya empezó: lo que importa es hasta cuándo (y si es hoy, que es el último día, no «Del 5 ago al 13 dic»).
  if (today && e.start < today && e.end === today) return 'Termina hoy';
  if (today && e.start < today && e.end > today) return `Hasta el ${formatDayFrom(e.end, today)}`;
  return `Del ${formatDayFrom(e.start, today, e.end)} al ${formatDayFrom(e.end, today, e.start)}`;
}

/** Título para mostrar: entidades HTML convertidas y sin gritos (`titulos.ts`). El dato original no se toca. */
export const displayTitle = (raw: string): string => sinGritos(decodeEntities(raw));

/** Ruta de la página propia de una actividad. */
export const agendaPath = (id: string) => `/agenda/${encodeURIComponent(id)}`;

/** Mensaje de WhatsApp: lleva a la página de la actividad en Che, hagamos (no a la fuente). */
/**
 * Mensaje para mandar al grupo: nombre, dónde, precio (GRATIS solo si la fuente lo dice), días y horario según la
 * fuente, y el link al sitio (trae gente; la fuente está en la página). Nunca un precio inventado.
 */
export function eventWhatsappText(e: AgendaEvent, today?: string): string {
  const where = [e.venue ? e.venue.split(' · ')[0] : '', e.barrio].filter(Boolean).join(', ');
  const price = e.free === true ? 'GRATIS' : costoDe(e) === 'gorra' ? 'A la gorra' : e.ticketUrl ? 'Con entrada (el precio está en la página de entradas)' : e.pago ? 'Con entrada' : 'Confirmalo en la fuente';
  return [
    `Che, ¿hagamos esto? ${displayTitle(e.title)} · ${formatDates(e, today)}${e.venue ? ` · ${e.venue}` : ''}`,
    ...(where ? [`📍 ${where}`] : []),
    `💸 ${price}`,
    ...(e.schedule ? [`🕒 ${e.schedule} (según la fuente)`] : []),
    `${SITE_URL}${agendaPath(e.id)}`,
  ].join('\n');
}

export function eventWhatsappUrl(e: AgendaEvent, today?: string): string {
  return `https://wa.me/?text=${encodeURIComponent(eventWhatsappText(e, today))}`;
}

/** Destacados para la portada: próximos 7 días; primero funciones con fecha por venir, luego en curso, al final recurrentes. */
export function highlights(events: readonly AgendaEvent[], today: string, max = 3): AgendaEvent[] {
  const rank = (e: AgendaEvent) => (TITULO_COMPLETADO.has(e.id) ? 3 : e.recurring ? 2 : e.start < today ? 1 : 0);
  const next = (e: AgendaEvent) => (e.start < today ? today : e.start);
  return filterEvents(events, 'week', today)
    .slice()
    .sort((a, b) => rank(a) - rank(b) || next(a).localeCompare(next(b)))
    .slice(0, max);
}

/** Enlace a mapas con coordenadas si las hay; si no, con la dirección en CABA. */
export function mapsUrl(e: Pick<AgendaEvent, 'lat' | 'lng' | 'address' | 'venue'>): string {
  const q = e.lat !== null && e.lng !== null ? `${e.lat},${e.lng}` : `${e.venue} ${e.address}, Ciudad de Buenos Aires`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/**
 * ¿Tiene página propia hoy? Dentro de la ventana y con alguna función por delante (una obra de sábados que termina el
 * martes ya no). Es el mismo criterio que usa el build para generar las páginas de la agenda: todo link a una actividad
 * o a una categoría tiene que pasar por acá (07/12/2026: entre las 0 y la importación de las 03:30 quedaban links rotos).
 */
export const vigente = (e: AgendaEvent, today: string) => inWindow(e, today) && occursBetween(e, today, e.end);

/**
 * Próximas funciones (dueño, 07/12/2026: “Otras funciones” en la ficha): hasta `max` fechas desde hoy de lo que va en
 * días sueltos o en días de la semana. Lo que va todos los días de corrido no lleva lista (ya dice “hasta el …”).
 */
export function proximasFunciones(e: AgendaEvent, today: string, max = 6): string[] {
  if (e.days) return e.days.filter((d) => d >= today && diaPermitido(e, d)).slice(0, max);
  if (!e.weekdays) return [];
  const out: string[] = [];
  for (let d = e.start > today ? e.start : today; d <= e.end && out.length < max; d = addDays(d, 1)) {
    if (e.weekdays.includes(fromIso(d).getUTCDay()) && diaPermitido(e, d)) out.push(d);
  }
  return out;
}

/** ¿Cierra de verdad (`cierre`, confirmado por la fuente) entre hoy y dentro de 14 días? */
export const porCerrar = (e: AgendaEvent, today: string) => !!e.cierre && e.start <= today && e.cierre >= today && e.cierre <= addDays(today, 14);

/** "Cierra hoy" o "Hasta el dom, 17 ene". */
export const textoCierre = (e: AgendaEvent, today: string) => (e.end === today ? 'Cierra hoy' : `Hasta el ${formatDayFrom(e.end, today)}`);

/**
 * Últimos días (07/12/2026; desde el 26/12/2026, solo cierres confirmados por la fuente): por fecha de cierre.
 * Si no entran todos, primero uno por tipo y día: tres mercados iguales no tapan el resto.
 */
export function ultimosDias(events: readonly AgendaEvent[], today: string, max = 4, excluir: ReadonlySet<string> = new Set()): AgendaEvent[] {
  const l = events.filter((e) => porCerrar(e, today) && !excluir.has(e.id)).sort((a, b) => a.end.localeCompare(b.end) || a.title.localeCompare(b.title));
  const primero = (e: AgendaEvent) => l.find((x) => x.end === e.end && x.category === e.category) === e;
  const van = new Set([...l.filter(primero), ...l.filter((e) => !primero(e))].slice(0, max));
  return l.filter((e) => van.has(e));
}
