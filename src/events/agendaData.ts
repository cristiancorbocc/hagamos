// Datos de la agenda (content/events.json + content/curated-events.json), en su propio trozo de JS: crecen todos los
// días y no pueden inflar el JS inicial. Al importarlo, deja cargada AGENDA_EVENTS (src/events/agenda.ts).
import rawEvents from '../../content/events.json';
import curatedEvents from '../../content/curated-events.json';
import terminadasArchivo from '../../content/curaduria/terminadas.json';
import { AGENDA_EVENTS, setAgendaData } from './agenda';
import { todayInBuenosAires } from './importer';
import { setTerminadasData } from './terminadas';

/** Los datos tal como están, para el pre-render: las copias ocultas de planes repetidos y su 301 (entry-server.tsx). */
export const AGENDA_CRUDA = { raw: rawEvents as unknown[], curated: curatedEvents as unknown[] };

// En el navegador, content/events.json llega ya armado y la curada vacía (vite.config.ts, `agendaArmadaPlugin`).
setAgendaData(AGENDA_CRUDA.raw, AGENDA_CRUDA.curated, undefined, typeof __AGENDA_ARMADA__ === 'boolean' && __AGENDA_ARMADA__);
// Fichas de lo que terminó hace poco (propuesta #14): siguen abiertas con aviso y links a lo vigente.
setTerminadasData(terminadasArchivo as unknown[], AGENDA_EVENTS, todayInBuenosAires());
