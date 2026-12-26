// La agenda de un día por horario (dueño, 25/12/2026): lo que tiene hora de inicio ese día, de la primera función a la
// última; aparte, lo que sigue en cartel (muestras, ferias, paseos: se puede ir en cualquier momento o la fuente no
// publica la hora) y, al final, lo de ese solo día sin hora publicada. Nunca se adivina una hora.
import type { AgendaEvent } from './importer';
import { timeLabel, timeOn } from './times';

export interface ConHora {
  event: AgendaEvent;
  /** Hora de inicio, "HH:MM". */
  hora: string;
  /** Minutos desde la medianoche de ese día; la trasnoche ("viernes, 1:30 h") suma 24 horas. */
  orden: number;
}
export interface EnCartel {
  event: AgendaEvent;
  /** "de 11 a 19 h" si la fuente publica el horario de apertura. */
  horario: string | null;
}
export interface DiaPorHora {
  conHora: ConHora[];
  enCartel: EnCartel[];
  sinHora: AgendaEvent[];
}

/**
 * De madrugada hay dos maneras de escribirlo: una sala dice "viernes, 1:30 h" por la noche del viernes, y una boletería
 * da la fecha exacta ("vie 25/12, 00:45 h"), que es la madrugada de ese día y a la mañana ya pasó.
 */
const FECHA_EXACTA = /\d{2}\/\d{2},\s*0[0-4]:/;
const minutosDe = (hora: string, exacta: boolean) => {
  const m = Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
  return m < 5 * 60 && !exacta ? m + 24 * 60 : m;
};
const porTitulo = (a: AgendaEvent, b: AgendaEvent) => a.title.localeCompare(b.title, 'es');

export function diaPorHora(eventosDelDia: readonly AgendaEvent[], day: string): DiaPorHora {
  const conHora: ConHora[] = [];
  const enCartel: EnCartel[] = [];
  const sinHora: AgendaEvent[] = [];
  for (const event of eventosDelDia) {
    const info = timeOn(event, day);
    const exacta = FECHA_EXACTA.test(event.schedule);
    const sumar = (hora: string) => conHora.push({ event, hora, orden: minutosDe(hora, exacta) });
    const variosDias = event.start < event.end;
    if (info?.kind === 'times' && info.times[0]) sumar([...info.times].sort((a, b) => minutosDe(a, exacta) - minutosDe(b, exacta))[0]!);
    else if (info?.kind === 'range' && !variosDias) sumar(info.from);
    else if (variosDias) enCartel.push({ event, horario: info ? timeLabel(info) : null });
    else sinHora.push(event);
  }
  conHora.sort((a, b) => a.orden - b.orden || porTitulo(a.event, b.event));
  // Lo que termina antes, primero: es lo que se pierde.
  enCartel.sort((a, b) => a.event.end.localeCompare(b.event.end) || porTitulo(a.event, b.event));
  sinHora.sort(porTitulo);
  return { conHora, enCartel, sinHora };
}

/** ¿Ya empezó? `minutos` desde la medianoche en Buenos Aires. */
export const yaEmpezo = (x: Pick<ConHora, 'orden'>, minutos: number) => x.orden < minutos;
