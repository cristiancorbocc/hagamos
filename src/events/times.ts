// Hora de inicio: se lee del texto de horarios que publica la fuente
// (“Jueves, 21:30 h. Viernes, 21 h. Sábados, 22 h.”). Regla: ante la duda, no se inventa una hora.
import { formatDay } from './agenda';
import { fromIso, normalize, parseWeekdays, type AgendaEvent } from './importer';

export type TimeInfo =
  /** Funciones: una o más horas de inicio (“19:00”, “21:30”). */
  | { kind: 'times'; times: string[] }
  /** Horario de apertura (“de 14 a 19 h”). */
  | { kind: 'range'; from: string; to: string };

interface Segment {
  /** 0 = domingo … 6 = sábado; undefined = el texto no dice qué días. */
  weekdays: number[] | undefined;
  info: TimeInfo;
}

const pad = (n: string) => n.padStart(2, '0');
const hhmm = (h: string, m?: string) => `${pad(h)}:${m ?? '00'}`;
const CLOCK = '(?<!\\d)(2[0-3]|[01]?\\d)(?:[:.]([0-5]\\d))?(?!\\d)';
/** Un texto tiene hora si hay un número seguido de h/hs/horas, o con formato 20:30. */
const HAS_TIME = /\d\s*(?:h|hs|horas?)\b|\b\d{1,2}:[0-5]\d\b/;

function parseTimeInfo(text: string): TimeInfo | null {
  if (!HAS_TIME.test(text)) return null;
  // Fuera fechas (“del 12 al 25 de noviembre”) para no confundir días con horas.
  const t = text
    // “sábado 14, 20 h”: el 14 es el día, no una hora.
    .replace(/\b(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\s+\d{1,2}\b(?!\s*(?:h\b|hs\b|horas?\b|[:.]\d|a\s+\d))/g, '$1')
    .replace(/\b(?:del|al|el)\s+\d{1,2}(?:\s+de\s+[a-z]+)?/g, ' ').replace(/\b\d{1,2}\s+de\s+[a-z]+/g, ' ');
  const range = new RegExp(`${CLOCK}\\s*(?:h|hs|horas?)?\\.?\\s+a\\s+(?:las\\s+)?${CLOCK}\\s*(?:h|hs|horas?)\\b`).exec(t);
  if (range) return { kind: 'range', from: hhmm(range[1]!, range[2]), to: hhmm(range[3]!, range[4]) };
  const times: string[] = [];
  // Horas sueltas: “20 h”, “20:30”, “19 y 21 h”, “10:30, 13, 15 y 17:30 h”.
  const list = new RegExp(`((?:${CLOCK}\\s*(?:,|y)\\s*)*${CLOCK})\\s*(?:h|hs|horas?)\\b`, 'g');
  for (const m of t.matchAll(list)) {
    for (const one of m[1]!.matchAll(new RegExp(CLOCK, 'g'))) times.push(hhmm(one[1]!, one[2]));
  }
  if (times.length === 0) {
    for (const m of t.matchAll(/(?<!\d)(2[0-3]|[01]?\d):([0-5]\d)(?!\d)/g)) times.push(hhmm(m[1]!, m[2]));
  }
  // En el orden de la fuente: “19, 20, 21, 22, 23 y 0 h” (la medianoche va al final, no primera).
  const unique = [...new Set(times)];
  return unique.length > 0 ? { kind: 'times', times: unique } : null;
}

/** Parte el texto en tramos (“Jueves, 21:30 h.” | “Sábados, 22 h.”) con sus días y horas. */
export function scheduleSegments(schedule: string): Segment[] {
  const text = normalize(schedule);
  const parts = text
    // Punto que cierra un tramo (no el de “20.30”).
    .split(/\.(?!\d)\s*/)
    // Un tramo puede traer varios días con distinta hora separados por coma: se parte donde empieza otro día.
    .flatMap((p) => p.split(/(?<=\b(?:h|hs|horas?))\s*(?:,|;| y )\s*(?=(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|fines))/))
    .map((p) => p.trim())
    .filter(Boolean);
  const segments: Segment[] = [];
  for (const part of parts) {
    const info = parseTimeInfo(part);
    if (!info) continue;
    const weekdays = /fines de semana/.test(part) ? [0, 6] : parseWeekdays(part);
    segments.push({ weekdays: weekdays && weekdays.length > 0 ? weekdays : undefined, info });
  }
  return segments;
}

/** Sin ninguna hora en el texto (dueño, 09/12/2026: el plan se publica igual con el día y "hora a confirmar"). */
export function sinHora(e: Pick<AgendaEvent, 'schedule'>): boolean {
  return scheduleSegments(e.schedule).length === 0;
}

/**
 * Hora de un día puntual. Si el texto distingue días, usa el tramo de ese día de la semana;
 * si no los distingue y hay un solo tramo, vale para todos. Sin certeza → null.
 */
export function timeOn(e: Pick<AgendaEvent, 'schedule'>, iso: string): TimeInfo | null {
  const segments = scheduleSegments(e.schedule);
  if (segments.length === 0) return null;
  const weekday = fromIso(iso).getUTCDay();
  const match = segments.filter((s) => s.weekdays?.includes(weekday));
  if (match.length === 1) return match[0]!.info;
  if (match.length > 1) return null;
  const generic = segments.filter((s) => !s.weekdays);
  return segments.length === 1 && generic.length === 1 ? generic[0]!.info : null;
}

const short = (t: string) => (t.endsWith(':00') ? String(Number(t.slice(0, 2))) : `${Number(t.slice(0, 2))}:${t.slice(3)}`);

/** “20 h”, “19 y 21:30 h”, “de 14 a 19 h”. */
export function timeLabel(info: TimeInfo): string {
  if (info.kind === 'range') return `de ${short(info.from)} a ${short(info.to)} h`;
  const t = info.times.map(short);
  return `${t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} y ${t[t.length - 1]}`} h`;
}

/**
 * Inicio con hora para datos estructurados (“2026-11-14T20:00:00-03:00”, hora de Buenos Aires).
 * Solo si ese día hay una única función; si no, la fecha sola.
 */
export function startDateTime(e: Pick<AgendaEvent, 'schedule' | 'start'>): string {
  const info = timeOn(e, e.start);
  return info?.kind === 'times' && info.times.length === 1 ? `${e.start}T${info.times[0]}:00-03:00` : e.start;
}

/** “Hoy: 21:30 h”, “sáb 14 nov: 19 y 21 h” o, si es un solo día, “20 h”. Sin certeza, nada. */
export function eventTimeLine(e: Pick<AgendaEvent, 'schedule' | 'start' | 'end'>, day: string, today: string): string | null {
  const info = timeOn(e, day);
  if (!info) return null;
  const label = timeLabel(info);
  if (e.start === e.end) return label;
  return `${day === today ? 'Hoy' : formatDay(day)}: ${label}`;
}

export type Momento = 'tarde' | 'noche';
const hour = (t: string) => Number(t.slice(0, 2));
/**
 * Momento del día de una actividad ese día (dueño, 07/12/2026: filtro “Tarde / Noche” de la agenda). Tarde: empieza
 * entre las 12 y las 19:59; noche: a las 20 o más (o pasada la medianoche). Un horario de apertura (“de 14 a 22 h”)
 * cuenta para los dos si los cruza. Sin hora en la fuente, ninguno: no se adivina.
 */
export function momentosDe(e: Pick<AgendaEvent, 'schedule'>, day: string): Momento[] {
  const info = timeOn(e, day);
  if (!info) return [];
  const out = new Set<Momento>();
  if (info.kind === 'times') {
    for (const t of info.times) {
      const h = hour(t);
      if (h >= 12 && h < 20) out.add('tarde');
      if (h >= 20 || h < 5) out.add('noche');
    }
  } else {
    const from = hour(info.from);
    const to = hour(info.to) || 24;
    if (from < 20 && to > 12) out.add('tarde');
    if (to > 20 || to < from) out.add('noche');
  }
  return [...out];
}
