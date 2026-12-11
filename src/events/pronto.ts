// "Empieza pronto" (dueño, 07/12/2026): lo de hoy que arranca en las próximas horas, ordenado por hora de inicio.
// Solo funciones con hora de inicio publicada por la fuente (no horarios de apertura "de 14 a 19 h"): nada inventado.
import type { AgendaEvent } from './importer';
import { timeOn } from './times';
import { ahoraBA } from '../lib/fechaBA';

export interface Pronto {
  event: AgendaEvent;
  /** Hora de inicio, "HH:MM". */
  hora: string;
  /** Minutos que faltan (0 = empieza ahora). */
  faltan: number;
}

/** Minutos desde la medianoche en Buenos Aires (UTC-3, sin horario de verano). */
export function minutosBA(now: Date): number {
  return ahoraBA(now).minutos;
}

const aMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** De la lista de hoy (ya filtrada), las que empiezan dentro de `ventana` minutos, de la más próxima a la más lejana. */
export function empiezanPronto(eventsHoy: readonly AgendaEvent[], today: string, now: Date, ventana = 180, max = 8): Pronto[] {
  const ahora = minutosBA(now);
  const out: Pronto[] = [];
  for (const e of eventsHoy) {
    const t = timeOn(e, today);
    if (!t || t.kind !== 'times') continue;
    const hora = t.times.find((h) => aMin(h) >= ahora && aMin(h) - ahora <= ventana);
    if (hora) out.push({ event: e, hora, faltan: aMin(hora) - ahora });
  }
  return out.sort((a, b) => a.faltan - b.faltan || a.event.title.localeCompare(b.event.title, 'es')).slice(0, max);
}

/** "Empieza ahora", "En 40 min", "En 1 h", "En 2 h 15 min". */
export function faltanLabel(min: number): string {
  if (min <= 5) return 'Empieza ahora';
  if (min < 60) return `En ${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `En ${h} h` : `En ${h} h ${m} min`;
}
