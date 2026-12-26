// Aparte de costo.ts: la frase larga solo la usa la ficha y no tiene que pesar en la primera carga del sitio.
import { costoDe, type EvCosto } from './costo';

/** La frase de la ficha y de las preguntas frecuentes. */
export function costoFrase(e: EvCosto): string {
  switch (costoDe(e)) {
    case 'gratis':
      return 'Gratis según la fuente';
    case 'gorra':
      return 'A la gorra: entrás y al final ponés lo que quieras';
    case 'entrada':
      return e.ticketUrl ? 'Con entrada: el precio está en la página de entradas' : 'Con entrada: consultá el precio en la fuente';
    default:
      return 'Costo sin confirmar: la fuente no dice si se paga. Consultalo antes de ir';
  }
}
