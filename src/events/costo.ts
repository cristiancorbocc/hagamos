// El costo de un plan en cuatro carteles, sin montos (dueño, 26/12/2026): antes un show a la gorra salía "Con entrada" y uno
// pago con la entrada en otro sitio decía "la fuente no informa el precio". Un solo lugar para tarjeta, ficha y listas.
import type { AgendaEvent } from './importer.ts';

export type Costo = 'gratis' | 'gorra' | 'entrada' | 'sin-confirmar';
export type EvCosto = Pick<AgendaEvent, 'free' | 'ticketUrl'> & Partial<Pick<AgendaEvent, 'pago' | 'gorra' | 'description' | 'schedule'>>;

const A_LA_GORRA = /\ba la gorra\b/i;

export function costoDe(e: EvCosto): Costo {
  if (e.free === true) return 'gratis';
  if (e.gorra === true || A_LA_GORRA.test(`${e.description ?? ''} ${e.schedule ?? ''}`)) return 'gorra';
  return e.pago === true || e.ticketUrl ? 'entrada' : 'sin-confirmar';
}

/** El cartel corto. Sin confirmar no lleva cartel: se dice solo en la ficha (costoFrase.ts). */
export const COSTO_LABEL: Readonly<Record<Costo, string>> = {
  gratis: 'Gratis',
  gorra: 'A la gorra',
  entrada: 'Con entrada',
  'sin-confirmar': '',
};
