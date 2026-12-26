import { agendaPath, displayTitle, formatDates, sortByNext, vigente } from './agenda';
import type { AgendaEvent } from './importer';

/** Lo que viene en una sala, lo más próximo primero: lista de shows de las guías "cómo ir a…" (página y Markdown). */
export function enSala(events: readonly AgendaEvent[], sala: string, today: string): Array<{ to: string; titulo: string; cuando: string }> {
  return sortByNext(
    events.filter((e) => e.venue === sala && vigente(e, today)),
    today,
  ).map((e) => ({ to: agendaPath(e.id), titulo: displayTitle(e.title), cuando: formatDates(e, today) }));
}
