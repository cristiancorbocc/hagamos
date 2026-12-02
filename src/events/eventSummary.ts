// Respuesta primero en /agenda/<id> (AEO/GEO): una frase con qué es, dónde, cuándo y cuánto, y tres preguntas
// frecuentes (también como FAQPage en JSON-LD). Todo sale del dato de la fuente oficial; nada inventado.
import { displayTitle, formatLongDay } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';

type Ev = Pick<AgendaEvent, 'title' | 'category' | 'venue' | 'address' | 'barrio' | 'start' | 'end' | 'schedule' | 'free' | 'ticketUrl' | 'sourceName' | 'recurring'>;

const year = (iso: string) => iso.slice(0, 4);
const longDate = (iso: string) => `${formatLongDay(iso)} de ${year(iso)}`;

/** "del sábado 5 de diciembre al domingo 6 de diciembre de 2026" / "el sábado 5 de diciembre de 2026" / "hasta el …". */
export function eventWhen(e: Ev, today: string): string {
  // En cartelera: la fecha de fin es la del listado de la fuente, no el final real.
  if (e.recurring) return 'en cartelera';
  if (e.start === e.end) return `el ${longDate(e.start)}`;
  // Ya empezó: la fuente publica fechas hasta tal día (Turismo BA, por ejemplo, publica semana a semana).
  if (e.start <= today) return `con fechas publicadas hasta el ${longDate(e.end)}`;
  return `del ${formatLongDay(e.start)} al ${longDate(e.end)}`;
}

export function eventPrice(e: Ev): string {
  if (e.free === true) return 'La entrada es gratis según la fuente.';
  if (e.ticketUrl) return 'Es con entrada: el precio está en la página de entradas.';
  return 'La fuente no informa el precio: conviene consultarlo antes de ir.';
}

const where = (e: Ev) => [e.venue || e.address, e.barrio].filter(Boolean).join(', ');

export function eventSummary(e: Ev, today: string): { text: string; faq: Array<{ q: string; a: string }> } {
  const title = displayTitle(e.title);
  const cat = (CATEGORY_INFO[e.category as Category]?.label ?? e.category).toLowerCase();
  const place = where(e);
  const schedule = e.schedule.trim().replace(/\.$/, '');
  const text = `${title} es una propuesta de ${cat}${place ? ` en ${place}` : ''}, en la Ciudad de Buenos Aires, ${eventWhen(e, today)}. ${schedule ? `Días y horarios: ${schedule}. ` : ''}${eventPrice(e)}`;
  return {
    text,
    faq: [
      { q: `¿Cuándo es ${title}?`, a: `${eventWhen(e, today).replace(/^./, (c) => c.toUpperCase())}.${schedule ? ` Días y horarios: ${schedule}.` : ''}` },
      ...(place ? [{ q: `¿Dónde es ${title}?`, a: `En ${[e.venue, e.address, e.barrio].filter(Boolean).join(', ')}, Ciudad de Buenos Aires.` }] : []),
      { q: `¿Cuánto cuesta ${title}?`, a: `${eventPrice(e)} Dato de ${e.sourceName}; antes de ir, confirmalo en la fuente.` },
    ],
  };
}
