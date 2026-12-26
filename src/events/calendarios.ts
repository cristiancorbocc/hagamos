// Calendarios para suscribirse (dueño, 26/12/2026, segunda tanda de la auditoría: que la gente vuelva sin cuentas ni
// mails). Se rehacen con cada publicación del sitio. El finde entero tiene cientos de planes y taparía el calendario de
// cualquiera: van los 5 elegidos; chicos y música llevan pocos por día. Las rutas viven acá y el contenido en el build.
import { filterEvents } from './agenda';
import type { AgendaEvent } from './importer';
import { NO_ES_SALIDA } from './destacados';
import { timeOn } from './times';

export type TemaCalendario = 'gratis' | 'finde' | 'chicos' | 'musica';

/** Cuántos planes por día en los calendarios de chicos y de música. */
export const POR_DIA = 8;

export const CALENDARIOS: Record<TemaCalendario, { path: string; nombre: string; texto: string }> = {
  gratis: { path: '/agenda/gratis-este-finde.ics', nombre: 'Gratis este finde en Buenos Aires', texto: 'Los planes gratis del finde' },
  finde: { path: '/agenda/elegidos-del-finde.ics', nombre: 'Los 5 elegidos del finde en Buenos Aires', texto: 'Los 5 elegidos del finde' },
  chicos: { path: '/agenda/finde-con-chicos.ics', nombre: 'Finde con chicos en Buenos Aires', texto: `Hasta ${POR_DIA} planes con chicos por día del finde` },
  musica: { path: '/agenda/musica-del-finde.ics', nombre: 'Música en vivo del finde en Buenos Aires', texto: `Hasta ${POR_DIA} shows de música por día del finde` },
};

/** Los de un tipo que van ese día: primero lo de fecha propia y con hora; una sala, un plan. Mismos datos, misma lista. */
export function planesDelDia(events: readonly AgendaEvent[], categoria: AgendaEvent['category'], dia: string, today: string, max = POR_DIA): AgendaEvent[] {
  const peso = (e: AgendaEvent) => (e.start === e.end || e.days ? 0 : 2) + (timeOn(e, dia) ? 0 : 1);
  const salas = new Set<string>();
  return filterEvents(events, dia, today)
    .filter((e) => e.category === categoria && !NO_ES_SALIDA.test(e.title))
    .sort((a, b) => peso(a) - peso(b) || a.end.localeCompare(b.end) || a.id.localeCompare(b.id))
    .filter((e) => !e.venue || (!salas.has(e.venue) && salas.add(e.venue)))
    .slice(0, max);
}
