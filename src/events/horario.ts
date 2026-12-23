// Detector único de "hora de inicio" (auditoría CUR-04): lo usan el sitio (times.ts), el Quality Gate y las redes.
// Autocontenido con extensiones .ts para que Node lo ejecute directo (scripts/import-events.ts). Regla: ante la
// duda, no se inventa una hora. Reconoce "20 h", "20:30", "de 14 a 19 h", "a las 20", "desde las 15.30" y "11 a 19.30".
import { normalize, parseWeekdays, type AgendaEvent } from './importer.ts';

export type TimeInfo =
  /** Funciones: una o más horas de inicio (“19:00”, “21:30”). */
  | { kind: 'times'; times: string[] }
  /** Horario de apertura (“de 14 a 19 h”). */
  | { kind: 'range'; from: string; to: string };

export interface Segment {
  /** 0 = domingo … 6 = sábado; undefined = el texto no dice qué días. */
  weekdays: number[] | undefined;
  info: TimeInfo;
}

const pad = (n: string) => n.padStart(2, '0');
const hhmm = (h: string, m?: string) => `${pad(h)}:${m ?? '00'}`;
const CLOCK = '(?<!\\d)(2[0-3]|[01]?\\d)(?:[:.]([0-5]\\d))?(?!\\d)';
/** Un texto tiene hora si hay un número seguido de h/hs/horas, o con formato 20:30. */
const HAS_TIME = /\d\s*(?:h|hs|horas?)\b|\b\d{1,2}:[0-5]\d\b|\blas\s+\d{1,2}\b|(?:\bde|:)\s*\d{1,2}(?:[:.]\d{2})?\s+a\s+\d{1,2}(?:[:.]\d{2})?/;

function parseTimeInfo(text: string): TimeInfo | null {
  if (!HAS_TIME.test(text)) return null;
  // Fuera fechas (“del 12 al 25 de noviembre”) para no confundir días con horas.
  const t = text
    // “jue 11/03, 21:00 h”: el 03 es el mes, no una hora (18/12/2026, salía “a las 3 y 21 h”).
    .replace(/(?<![\d:.])\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?![\d:])/g, ' ')
    // “sábado 14, 20 h”: el 14 es el día, no una hora.
    .replace(/\b(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\s+\d{1,2}\b(?!\s*(?:h\b|hs\b|horas?\b|[:.]\d|a\s+\d))/g, '$1')
    .replace(/\b(?:del|al|el)\s+\d{1,2}(?:\s+de\s+[a-z]+)?/g, ' ').replace(/\b\d{1,2}\s+de\s+[a-z]+/g, ' ');
  const range = new RegExp(`${CLOCK}\\s*(?:h|hs|horas?)?\\.?\\s+a\\s+(?:las\\s+)?${CLOCK}\\s*(?:h|hs|horas?)\\b`).exec(t);
  if (range) return { kind: 'range', from: hhmm(range[1]!, range[2]), to: hhmm(range[3]!, range[4]) };
  // Rango sin "h" final: "Horario del museo: 11 a 19.30", "de 20 a 2" (los "del 12 al 25" ya no están).
  const rangoSinH = new RegExp(`(?:\\bde\\s+|:\\s*)${CLOCK}\\s+a\\s+${CLOCK}(?![\\d:.]|\\s*(?:de\\b|/))`).exec(t);
  if (rangoSinH) return { kind: 'range', from: hhmm(rangoSinH[1]!, rangoSinH[2]), to: hhmm(rangoSinH[3]!, rangoSinH[4]) };
  const times: string[] = [];
  // Horas sueltas: “20 h”, “20:30”, “19 y 21 h”, “10:30, 13, 15 y 17:30 h”.
  const list = new RegExp(`((?:${CLOCK}\\s*(?:,|y)\\s*)*${CLOCK})\\s*(?:h|hs|horas?)\\b`, 'g');
  for (const m of t.matchAll(list)) {
    for (const one of m[1]!.matchAll(new RegExp(CLOCK, 'g'))) times.push(hhmm(one[1]!, one[2]));
  }
  if (times.length === 0) {
    for (const m of t.matchAll(/(?<!\d)(2[0-3]|[01]?\d):([0-5]\d)(?!\d)/g)) times.push(hhmm(m[1]!, m[2]));
  }
  // "a las 20", "desde las 15.30", "a las 17 y a las 18", "puertas a las 19, show a las 20" (la gente escribe así, sin "h").
  if (times.length === 0) {
    for (const m of t.matchAll(new RegExp(`\\blas\\s+${CLOCK}`, 'g'))) times.push(hhmm(m[1]!, m[2]));
  }
  // En el orden de la fuente: “19, 20, 21, 22, 23 y 0 h” (la medianoche va al final, no primera).
  const unique = [...new Set(times)];
  return unique.length > 0 ? { kind: 'times', times: unique } : null;
}

/** Los horarios ya leídos: una lista pregunta por el mismo texto muchas veces (SA-08, 22/12/2026). */
const LEIDOS = new Map<string, readonly Segment[]>();

/** Parte el texto en tramos (“Jueves, 21:30 h.” | “Sábados, 22 h.”) con sus días y horas. */
export function scheduleSegments(schedule: string): readonly Segment[] {
  const leido = LEIDOS.get(schedule);
  if (leido) return leido;
  const segmentos = leerTramos(schedule);
  LEIDOS.set(schedule, segmentos);
  return segmentos;
}

function leerTramos(schedule: string): Segment[] {
  const text = normalize(schedule);
  const parts = text
    // Punto que cierra un tramo (no el de “20.30”).
    .split(/\.(?!\d)\s*/)
    // Un tramo puede traer varios días con distinta hora separados por coma: se parte donde empieza otro día.
    .flatMap((p) => p.split(/(?<=\b(?:h|hs|horas?)|\blas\s+\d{1,2}(?:[:.]\d{2})?)\s*(?:,|;| y )\s*(?=(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|fines))/))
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
