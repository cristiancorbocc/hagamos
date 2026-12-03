// Datos de la agenda (content/events.json + content/curated-events.json), en su propio trozo de JS: crecen todos los
// días y no pueden inflar el JS inicial. Al importarlo, deja cargada AGENDA_EVENTS (src/events/agenda.ts).
import rawEvents from '../../content/events.json';
import curatedEvents from '../../content/curated-events.json';
import { setAgendaData } from './agenda';

setAgendaData(rawEvents as unknown[], curatedEvents as unknown[]);
