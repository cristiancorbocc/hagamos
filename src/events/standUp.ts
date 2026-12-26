// Stand-up (dueño, 25/12/2026: "me gustó lo de la oferta de stand up para tener también"): no es una categoría de la
// agenda (sigue siendo Teatro), sino un tema con página propia, /agenda/stand-up. Vale lo que su título nombra como
// stand-up y, en la descripción, solo si la actividad es de teatro (una muestra de humor gráfico no lo es).
import type { AgendaEvent } from './importer';

const RE = /\bstand[\s-]?up\b/i;
export const STAND_UP_PATH = '/agenda/stand-up';
/** Con menos shows que esto la página existe, pero no se ofrece a los buscadores (nada de páginas flacas). */
export const MINIMO_STAND_UP = 6;
export const esStandUp = (e: Pick<AgendaEvent, 'title' | 'description' | 'category'>) => RE.test(e.title) || (e.category === 'Teatro' && RE.test(e.description));
