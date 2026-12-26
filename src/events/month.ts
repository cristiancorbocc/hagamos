// Una página por mes: “Qué hacer en diciembre 2026 en Buenos Aires” (lo que más muestran Google y las IA de la
// competencia; prioridades SEO del 03/12/2026). Todo sale de la agenda verificada del día del build: nada inventado.
import { displayTitle, occursBetween, sortByNext, vigente } from './agenda';
import { CATEGORY_INFO } from './categories';
import { addDays, type AgendaEvent, type Category } from './importer';

export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** '2026-12' → 'diciembre-2026'. */
export const monthSlug = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]}-${ym.slice(0, 4)}`;
export const monthPath = (ym: string) => `/agenda/${monthSlug(ym)}`;
/** 'diciembre 2026'. */
export const monthName = (ym: string) => monthSlug(ym).replace('-', ' ');

/** 'diciembre-2026' → '2026-12' (null si no es un mes). */
export function monthFromSlug(slug: string): string | null {
  const m = /^([a-z]+)-(\d{4})$/.exec(slug);
  if (!m) return null;
  const i = MONTHS.indexOf(m[1]!);
  return i < 0 ? null : `${m[2]}-${String(i + 1).padStart(2, '0')}`;
}

export const lastDay = (ym: string) => {
  const [y, m] = ym.split('-').map(Number) as [number, number];
  return `${ym}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`;
};

/** Del día de hoy (o el 1°, si el mes todavía no empezó) al último día del mes. */
export function monthRange(ym: string, today: string): [string, string] {
  const first = `${ym}-01`;
  return [first > today ? first : today, lastDay(ym)];
}

/** Meses con "Los elegidos" escritos (`meses` de content/agenda/elegidos.json): la portada los anuncia sin bajar el archivo. */
export const MESES_CON_ELEGIDOS = ['2027-01'];

/** Con menos planes que estos, un mes lejano todavía no tiene página: sería una lista flaca. */
export const MINIMO_DEL_MES = 20;

/**
 * Los meses con página: el actual, el siguiente y los que ya tienen planes de sobra (26/12/2026: febrero tenía 91 y marzo
 * 57 sin página propia, justo cuando la gente saca entradas). Van seguidos: el primero flaco corta la lista.
 */
export function monthsFor(today: string, events: readonly AgendaEvent[] = []): string[] {
  const despues = (ym: string) => addDays(lastDay(ym), 1).slice(0, 7);
  const ym = today.slice(0, 7);
  const out = [ym, despues(ym)];
  for (let m = despues(out[1]!); out.length < 4 && monthEvents(events, m, today).length >= MINIMO_DEL_MES; m = despues(m)) out.push(m);
  return out;
}

/** Lo que pasa en el mes (desde hoy), más próximo primero. */
export function monthEvents(events: readonly AgendaEvent[], ym: string, today: string): AgendaEvent[] {
  const [from, to] = monthRange(ym, today);
  return sortByNext(
    events.filter((e) => vigente(e, today) && occursBetween(e, from, to)), // lo que todavía no tiene ficha no se enlaza
    from,
  );
}

/** Lo que empieza después de ese mes (más próximo primero): se enlaza desde la página del último mes con agenda para que ninguna actividad quede huérfana. */
export function masAdelante(events: readonly AgendaEvent[], ym: string): AgendaEvent[] {
  const fin = lastDay(ym);
  // También entra lo que empezó antes pero tiene días sueltos más adelante (p. ej. una función el 13/12 y otra el 14/02).
  return events.filter((e) => e.start > fin || (e.days ?? []).some((d) => d > fin)).sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title, 'es'));
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const join = (items: string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);
const label = (e: AgendaEvent) => {
  const title = displayTitle(e.title);
  return e.venue && !title.toLowerCase().includes(e.venue.toLowerCase()) ? `${title} (${e.venue})` : title;
};
const catLabel = (c: Category) => (CATEGORY_INFO[c]?.label ?? String(c)).toLowerCase();

export interface MonthSummary {
  text: string;
  faq: Array<{ q: string; a: string }>;
  count: number;
  free: number;
}

/** Respuesta primero (AEO/GEO) y preguntas frecuentes del mes, con números y ejemplos reales; null si no hay nada. */
export function monthSummary(events: readonly AgendaEvent[], ym: string, today: string): MonthSummary | null {
  const list = monthEvents(events, ym, today);
  if (list.length === 0) return null;
  const name = monthName(ym);
  const byCat = new Map<Category, number>();
  for (const e of list) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const top = [...byCat.entries()].filter(([c]) => !/^otr/i.test(CATEGORY_INFO[c]?.label ?? String(c))).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const free = list.filter((e) => e.free === true);
  const started = today.slice(0, 7) === ym;
  const text =
    `En ${name} hay ${plural(list.length, 'actividad', 'actividades')} en la agenda de Buenos Aires${started ? ' de acá a fin de mes' : ''}` +
    `${top.length ? `, entre ellas ${join(top.map(([c, n]) => `${n} de ${catLabel(c)}`))}` : ''}.` +
    `${free.length ? ` ${plural(free.length, 'es gratis', 'son gratis')}.` : ''}` +
    ' Abajo están las más próximas y los planes de cada tipo, con fecha, lugar y enlace a la fuente oficial.';
  const faq: MonthSummary['faq'] = [
    {
      q: `¿Qué hacer en Buenos Aires en ${name}?`,
      a: `${plural(list.length, 'actividad', 'actividades')} con fecha${top.length ? `, sobre todo ${join(top.map(([c]) => catLabel(c)))}` : ''}. Entre las próximas: ${join(list.slice(0, 4).map(label))}.`,
    },
  ];
  if (free.length)
    faq.push({
      q: `¿Qué hay gratis en ${name} en Buenos Aires?`,
      a: `${plural(free.length, 'actividad gratis', 'actividades gratis')}, por ejemplo ${join(free.slice(0, 4).map(label))}. Confirmá cada una en su fuente oficial antes de ir.`,
    });
  faq.push({
    q: '¿Cada cuánto se actualiza esta lista?',
    a: 'Todos los días. Las actividades salen de fuentes oficiales y se verifican; lo que ya pasó o se suspendió sale solo.',
  });
  return { text, faq, count: list.length, free: free.length };
}
