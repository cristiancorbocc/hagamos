// Datos de la agenda (content/events.json + content/curated-events.json), en su propio trozo de JS: crecen todos los
// días y no pueden inflar el JS inicial. Al importarlo, deja cargada AGENDA_EVENTS (src/events/agenda.ts).
import rawEvents from '../../content/events.json';
import curatedEvents from '../../content/curated-events.json';
import { setAgendaData } from './agenda';

/** Los datos tal como están, para el pre-render: las copias ocultas de planes repetidos y su 301 (entry-server.tsx). */
export const AGENDA_CRUDA = { raw: rawEvents as unknown[], curated: curatedEvents as unknown[] };

setAgendaData(AGENDA_CRUDA.raw, AGENDA_CRUDA.curated);
