// Página del 31 de diciembre (/agenda/fin-de-ano; SA-01, 23/12/2026, dueño: «Hacelos y publicalos»): la noche ordenada
// por hora, bien arriba. Solo la hora que publica la fuente; sin hora, el plan va al final como "hora a confirmar".
import type { AgendaEvent } from './importer';
import { filterEvents } from './agenda';
import { normalize } from './importer';
import { timeOn } from './times';

export interface PlanConHora {
  event: AgendaEvent;
  /** "07:30" o null si la fuente no publica la hora. */
  hora: string | null;
  /** Sin hora publicada, pero la fuente dice que es una cena o que es a la noche: va con las cenas, como "Noche". */
  deNoche: boolean;
}
export interface TramoDelDia {
  id: 'dia' | 'cena' | 'brindis' | 'sin-hora';
  titulo: string;
  planes: PlanConHora[];
}

/** Minutos desde las 5 de la mañana: la 1:30 de esa noche va después de las 23:59. */
const orden = (hora: string) => (Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3)) + 19 * 60) % (24 * 60);
const DESDE_CENA = orden('19:00');
const DESDE_BRINDIS = orden('23:00');

/** Los planes confirmados de ese día, por tramo y por hora de inicio. Los tramos vacíos no salen. */
export function planesPorHora(events: readonly AgendaEvent[], day: string, today: string): TramoDelDia[] {
  const tramos: TramoDelDia[] = [
    { id: 'dia', titulo: 'Durante el día', planes: [] },
    { id: 'cena', titulo: 'Para recibir el año: cenas y shows', planes: [] },
    { id: 'brindis', titulo: 'Después del brindis: fiestas', planes: [] },
    { id: 'sin-hora', titulo: 'Hora a confirmar en la fuente', planes: [] },
  ];
  for (const event of filterEvents(events, day, today)) {
    const info = timeOn(event, day);
    const hora = !info ? null : info.kind === 'range' ? info.from : (info.times[0] ?? null);
    const deNoche = hora === null && /\bcenas?\b|a la noche/.test(normalize(`${event.title} ${event.schedule}`));
    const i = deNoche ? 1 : hora === null ? 3 : orden(hora) < DESDE_CENA ? 0 : orden(hora) < DESDE_BRINDIS ? 1 : 2;
    tramos[i]!.planes.push({ event, hora, deNoche });
  }
  for (const t of tramos)
    t.planes.sort((a, b) => ((a.hora ? orden(a.hora) : 9999) - (b.hora ? orden(b.hora) : 9999)) || a.event.title.localeCompare(b.event.title, 'es'));
  return tramos.filter((t) => t.planes.length > 0);
}
