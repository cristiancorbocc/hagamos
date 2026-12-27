// Qué planes se hacen en una sala (plan B por lluvia o calor, 27/12/2026). Ante la duda, no: mandar a alguien a una plaza
// con lluvia es peor que mostrar un plan menos.
import { normalize, type AgendaEvent } from './importer';

const EN_SALA: ReadonlySet<string> = new Set(['Teatro', 'Cine', 'Danza', 'Música', 'Exposición']);
const AFUERA = /aire libre|\b(plazas?|parques?|plazoleta|jardin(es)?|costanera|anfiteatro|terrazas?|patios?|rooftop|bosques?|reserva|estadios?|hipodromo|campo|playa|rio|calles?|avenida|peatonal|explanada|autocine|rosedal|velodromo|camping|quinta|cancha|vereda|barco|puerto|procesion|desfile|recorrido|caminata|visita guiada)\b/;
/** Nombres de salas que llevan una de esas palabras y son cerradas. */
const SALA_CON_NOMBRE = /^(paseo la plaza|teatro|cine|auditorio|museo|centro cultural)\b/;

export function esBajoTecho(e: Pick<AgendaEvent, 'category' | 'venue' | 'title' | 'description' | 'schedule'>): boolean {
  if (!EN_SALA.has(e.category) || !e.venue) return false;
  const sala = normalize(e.venue);
  if (!SALA_CON_NOMBRE.test(sala) && AFUERA.test(sala)) return false;
  return !AFUERA.test(normalize(e.title).replace('paseo la plaza', '')) && !/aire libre|\b(plaza seca|jardin|patio|terraza|explanada|vereda)\b/.test(normalize(`${e.description} ${e.schedule}`));
}
