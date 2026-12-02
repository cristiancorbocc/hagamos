// Respuesta primero para /agenda/hoy y /agenda/este-finde (AEO/GEO): un párrafo que responde "qué hacer hoy / este
// finde en Buenos Aires" con números y ejemplos reales de la agenda, más preguntas frecuentes (también en JSON-LD).
// Todo sale de la agenda verificada del día del build; nada inventado.
import { displayTitle, filterEvents, formatLongDay, whenRange } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';
import type { Landing } from './landings';

export interface LandingSummary {
  text: string;
  faq: Array<{ q: string; a: string }>;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const join = (items: string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);
const label = (e: AgendaEvent) => {
  const title = displayTitle(e.title);
  return e.venue && !title.toLowerCase().includes(e.venue.toLowerCase()) ? `${title} (${e.venue})` : title;
};
/** “Otras actividades” no dice nada: no entra en el resumen por tipo. */
const specific = (c: Category) => !/^otr/i.test(CATEGORY_INFO[c]?.label ?? String(c));

/** Solo para las páginas de hoy y del fin de semana; null si no aplica o no hay actividades. */
export function landingSummary(landing: Landing, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  if (landing.zone || landing.free || (landing.when !== 'today' && landing.when !== 'weekend')) return null;
  const list = filterEvents(events, landing.when, today);
  if (list.length === 0) return null;
  const [from, to] = whenRange(landing.when, today);
  const year = from.slice(0, 4);
  const when =
    landing.when === 'today'
      ? `Hoy, ${formatLongDay(from)} de ${year},`
      : from === to
        ? `Este fin de semana, ${formatLongDay(from)} de ${year},`
        : `Este fin de semana, del ${formatLongDay(from)} al ${formatLongDay(to)} de ${year},`;
  const byCat = new Map<Category, number>();
  for (const e of list) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const top = [...byCat.entries()].filter(([c]) => specific(c)).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const free = list.filter((e) => e.free === true);
  const cats = join(top.map(([c, n]) => `${n} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`));
  const freeText = free.length > 0 ? ` ${plural(free.length, 'es gratis', 'son gratis')}, por ejemplo ${join(free.slice(0, 3).map(label))}.` : '';
  const text = `${when} hay ${plural(list.length, 'actividad', 'actividades')} en la Ciudad de Buenos Aires${cats ? `, entre ellas ${cats}` : ''}.${freeText} Abajo están todas, con horario, lugar y enlace a la fuente oficial.`;

  const span = landing.when === 'today' ? 'hoy' : 'este fin de semana';
  const faq: LandingSummary['faq'] = [];
  if (free.length > 0)
    faq.push({
      q: `¿Qué hay gratis ${span} en Buenos Aires?`,
      a: `${plural(free.length, 'actividad gratis', 'actividades gratis')}, entre ellas ${join(free.slice(0, 5).map(label))}.`,
    });
  const [first] = top;
  if (first) {
    const [cat] = first;
    const sample = list.filter((e) => e.category === cat).slice(0, 4);
    faq.push({
      q: `¿Qué hay de ${(CATEGORY_INFO[cat]?.label ?? cat).toLowerCase()} ${span} en Buenos Aires?`,
      a: `${join(sample.map(label))}, entre otras. La lista completa está en esta página, con horarios y enlace a cada fuente.`,
    });
  }
  faq.push({
    q: `¿De dónde salen estas actividades?`,
    a: 'De fuentes oficiales: Turismo BA, el Complejo Teatral de Buenos Aires y el Palacio Libertad, entre otras. La agenda se actualiza los lunes, miércoles y viernes; antes de ir, confirmá el horario en la fuente.',
  });
  return { text, faq };
}
