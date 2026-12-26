// Respuesta primero en /agenda/<id> (AEO/GEO): una frase con qué es, dónde, cuándo y cuánto, y tres preguntas
// frecuentes (también como FAQPage en JSON-LD). Todo sale del dato de la fuente oficial; nada inventado.
import { displayTitle, formatLongDay } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';
import { costoDe } from './costo';
import { timeLabel, timeOn } from './times';

type Ev = Pick<AgendaEvent, 'title' | 'category' | 'venue' | 'address' | 'barrio' | 'start' | 'end' | 'schedule' | 'free' | 'ticketUrl' | 'sourceName' | 'recurring'> & Partial<Pick<AgendaEvent, 'pago' | 'gorra' | 'description'>>;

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
  switch (costoDe(e)) {
    case 'gratis':
      return 'La entrada es gratis según la fuente.';
    case 'gorra':
      return 'Es a la gorra: entrás y al final ponés lo que quieras.';
    case 'entrada':
      return e.ticketUrl ? 'Es con entrada: el precio está en la página de entradas.' : 'Es con entrada: consultá el precio en la fuente.';
    default:
      return 'El costo está sin confirmar: conviene consultarlo en la fuente antes de ir.';
  }
}

const where = (e: Ev) => [e.venue || e.address, e.barrio].filter(Boolean).join(', ');

export function eventSummary(e: Ev, today: string): { text: string; faq: Array<{ q: string; a: string }> } {
  const title = displayTitle(e.title);
  const cat = (CATEGORY_INFO[e.category as Category]?.label ?? e.category).toLowerCase();
  const place = where(e);
  const schedule = e.schedule.trim().replace(/\.$/, '');
  const hora = !e.recurring && e.start === e.end ? timeOn(e, e.start) : null;
  const text = `${title} es una propuesta de ${cat}${place ? ` en ${place}` : ''}, en la Ciudad de Buenos Aires, ${eventWhen(e, today)}. ${schedule ? `Días y horarios: ${schedule}. ` : ''}${eventPrice(e)}`;
  return {
    text,
    faq: [
      { q: `¿Cuándo es ${title}?`, a: `${eventWhen(e, today).replace(/^./, (c) => c.toUpperCase())}.${schedule ? ` Días y horarios: ${schedule}.` : ''}` },
      // "¿A qué hora es…?" (18/12/2026): 4 de las 5 búsquedas con más impresiones preguntaban la hora (final de polo).
      // Solo con un día y una hora que la fuente publica sin ambigüedad (timeOn); si no, la pregunta no va.
      ...(hora ? [{ q: `¿A qué hora es ${title}?`, a: `${hora.kind === 'range' ? 'Es' : hora.times.length > 1 ? 'Hay funciones a las' : 'Empieza a las'} ${timeLabel(hora)}, según ${e.sourceName}. Antes de ir, confirmá el horario en la fuente.` }] : []),
      ...(place ? [{ q: `¿Dónde es ${title}?`, a: `En ${[e.venue, e.address, e.barrio].filter(Boolean).join(', ')}, Ciudad de Buenos Aires.` }] : []),
      { q: `¿Cuánto cuesta ${title}?`, a: `${eventPrice(e)} Dato de ${e.sourceName}; antes de ir, confirmalo en la fuente.` },
    ],
  };
}

/**
 * Descripción para buscadores (≤160): primero la búsqueda ("qué es, dónde, cuándo"), sin el relleno de la frase larga.
 * Prueba de la más completa a la más corta y, si ninguna entra, devuelve null para que quien llame use el resumen
 * cortado de siempre. Todo sale del dato de la fuente (12/12/2026: 381 descripciones cortadas con "…").
 */
/**
 * Versiones más cortas de un título armado por tramos con " | " (salas y boleterías: "Crooners | Sinatra · Nat King
 * Cole | BA Jazz Experience | …"), de la más larga a la más corta. Sirven para el título y la descripción de Google sin
 * cortar con "…" (17/12/2026). Un título sin tramos no tiene versiones cortas.
 */
export function titulosCortos(title: string): string[] {
  const tramos = title.split(/\s+\|\s+/).filter(Boolean);
  const out: string[] = [];
  for (let n = tramos.length - 1; n >= 1; n--) out.push(tramos.slice(0, n).join(' | '));
  return out;
}

export function eventMetaDescription(e: Ev, today: string, max = 160): string | null {
  for (const title of [displayTitle(e.title), ...titulosCortos(displayTitle(e.title))]) {
    const d = metaDescriptionCon(e, title, today, max);
    if (d) return d;
  }
  return null;
}

function metaDescriptionCon(e: Ev, title: string, today: string, max: number): string | null {
  const cat = (CATEGORY_INFO[e.category as Category]?.label ?? e.category).toLowerCase();
  const price = e.free === true ? ' Entrada gratis según la fuente.' : '';
  const tail = ' Datos y fuente oficial en Che, hagamos.';
  // De la más completa a la más corta: primero con barrio, después solo la sala y, al final, sin el año (13/12/2026: 253 cortadas).
  const places = [where(e), e.venue || e.address || e.barrio || ''].filter((x, i, a) => a.indexOf(x) === i);
  for (const noYear of [false, true]) {
    for (const place of places) {
      // "otros" no dice nada en una búsqueda: sin categoría concreta, el dato útil es dónde y cuándo.
      const tipo = cat === 'otras actividades' ? '' : `${cat}${place ? ' ' : ''}`;
      const when = noYear ? eventWhen(e, today).replace(/ de \d{4}/g, '') : eventWhen(e, today);
      const head = `${title}${!tipo && place ? ' ' : ': '}${tipo}${place ? `en ${place}` : ''}${tipo || place ? ', ' : ''}${when}.`;
      for (const t of [head + price + tail, head + price, head + tail, head]) {
        if (t.length >= 50 && t.length <= max) return t;
      }
    }
  }
  return null;
}
