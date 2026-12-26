// Lo que viene en una sala con ficha en Lugares (dueño, 25/12/2026): lo muestra la ficha y lo cuentan sus preguntas.
import { AGENDA_EVENTS, filterEvents, sortByNext } from './agenda';
import { todayInBuenosAires, type AgendaEvent } from './importer';
import { lugarDeSala } from './lugarDeSala';

/** Una sola pasada por la agenda para todas las fichas (el pre-render arma cientos). */
let indice: { today: string; de: readonly AgendaEvent[]; porLugar: Map<string, AgendaEvent[]> } | null = null;

export function agendaDeLugar(id: string, events: readonly AgendaEvent[] = AGENDA_EVENTS, today: string = todayInBuenosAires()): { today: string; list: AgendaEvent[] } {
  if (indice?.today !== today || indice.de !== events) {
    const porLugar = new Map<string, AgendaEvent[]>();
    for (const e of sortByNext(filterEvents(events, 'all', today), today)) {
      const p = lugarDeSala(e.venue);
      if (p) porLugar.set(p.id, [...(porLugar.get(p.id) ?? []), e]);
    }
    indice = { today, de: events, porLugar };
  }
  return { today, list: indice.porLugar.get(id) ?? [] };
}
