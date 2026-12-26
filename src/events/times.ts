// Hora de inicio: se lee del texto de horarios que publica la fuente
// (“Jueves, 21:30 h. Viernes, 21 h. Sábados, 22 h.”). Regla: ante la duda, no se inventa una hora.
import { formatDay } from './agenda';
import { fromIso, normalize, type AgendaEvent } from './importer';
import { scheduleSegments, type TimeInfo } from './horario.ts';

export { scheduleSegments, sinHora, type TimeInfo } from './horario.ts';


const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA_CON_NUMERO = /\b(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)\s+(\d{1,2})\b/g;

/** Los días puntuales que nombra una frase ("jueves 24 y jueves 31 de diciembre" → 24/12 y 31/12). Un rango o una frase sin fechas, null. */
function diasPuntuales(frase: string): string[] | null {
  if (/\b(?:del|al|desde|hasta)\b/.test(frase)) return null;
  const mes = MESES.findIndex((m) => new RegExp(`\\d de ${m}\\b`).test(frase)) + 1;
  const dias = [...frase.matchAll(DIA_CON_NUMERO)].map((m) => `${String(mes).padStart(2, '0')}-${m[1]!.padStart(2, '0')}`);
  return mes > 0 && dias.length > 0 ? dias : null;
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
  if (match.length > 1) {
    // Una frase con la fecha exacta gana ese día y no cuenta los demás (24/12/2026): "Jueves a lunes de 12 a 20 h. Jueves
    // 24 y jueves 31 de diciembre de 12 a 18 h" daba dos horarios para todos los jueves y ninguno salía.
    const frases = e.schedule.split(/\.(?!\d)\s*/).map((texto) => ({ texto, dias: diasPuntuales(normalize(texto)) }));
    if (!frases.some((x) => x.dias)) return null;
    const deEseDia = frases.filter((x) => x.dias?.includes(iso.slice(5)));
    const quedan = deEseDia.length > 0 ? deEseDia : frases.filter((x) => !x.dias);
    return quedan.length < frases.length ? timeOn({ schedule: quedan.map((x) => x.texto).join('. ') }, iso) : null;
  }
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

/** ¿Es de tarde? Para que "Armá la salida con esto" arranque en el momento justo. */
export function esDeTarde(e: Pick<AgendaEvent, 'schedule' | 'category'>, day: string): boolean {
  const info = timeOn(e, day);
  if (!info) return e.category === 'Infantil' || e.category === 'Exposición';
  return info.kind === 'range' ? info.from < '18:00' && info.to < '20:30' : info.times.every((t) => t < '19:00');
}
