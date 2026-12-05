// Respuesta primero para /agenda/hoy y /agenda/este-finde (AEO/GEO): un párrafo que responde "qué hacer hoy / este
// finde en Buenos Aires" con números y ejemplos reales de la agenda, más preguntas frecuentes (también en JSON-LD).
// Todo sale de la agenda verificada del día del build; nada inventado.
import { displayTitle, filterEvents, formatLongDay, whenRange } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';
import { FECHAS, FERIADOS_FUENTE } from './fechas';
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
  if (landing.fecha) return fechaSummary(landing, events, today);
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
  const feriado = landing.when === 'weekend' ? feriadoCercano(from, to) : null;
  if (feriado) {
    const f = feriado.fecha;
    faq.unshift({
      q: `¿Hay feriado cerca de este fin de semana en Buenos Aires?`,
      a: `Sí: ${f.name} (${formatLongDay(feriado.date)}) es feriado nacional por ${f.motivo}, según el calendario oficial (${FERIADOS_FUENTE}). Lo que hay ese día está en /agenda/${f.slug}. Muchos museos y teatros abren igual; confirmá el horario en la fuente de cada actividad.`,
    });
  }
  return { text, faq };
}

const sumarDias = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Feriado nacional pegado al fin de semana (hasta 1 día antes o 3 después): para avisar del finde largo. */
export function feriadoCercano(from: string, to: string) {
  const desde = sumarDias(from, -1);
  const hasta = sumarDias(to, 3);
  for (const fecha of FECHAS) {
    if (!fecha.feriado) continue;
    const date = fecha.dates.find((d) => d >= desde && d <= hasta && (d < from || d > to));
    if (date) return { fecha, date };
  }
  return null;
}

/** Página de una fecha especial: respuesta directa arriba (qué es ese día y qué hay), para Google y las IA. */
function fechaSummary(landing: Landing, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const f = landing.fecha;
  if (!f) return null;
  const day = landing.when;
  const list = filterEvents(events, day, today);
  if (list.length === 0) return null;
  const year = day.slice(0, 4);
  const fecha = `${formatLongDay(day)} de ${year}`;
  const free = list.filter((e) => e.free === true);
  const byCat = new Map<Category, number>();
  for (const e of list) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const cats = join(
    [...byCat.entries()]
      .filter(([c]) => specific(c))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([c, n]) => `${n} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`),
  );
  const what = f.feriado ? `es feriado nacional por ${f.motivo}` : `es ${f.motivo}`;
  const Name = f.name.charAt(0).toUpperCase() + f.name.slice(1);
  const freeText = free.length > 0 ? ` ${plural(free.length, 'es gratis', 'son gratis')}, por ejemplo ${join(free.slice(0, 3).map(label))}.` : '';
  const text = `${Name} (${fecha}) ${what}. Ese día hay ${plural(list.length, 'actividad', 'actividades')} en la Ciudad de Buenos Aires${cats ? `, entre ellas ${cats}` : ''}.${freeText} Abajo están todas, con horario, lugar y enlace a la fuente oficial.`;
  const enFecha = f.name.startsWith('el ') ? f.name : `en ${f.name}`;
  const faq: LandingSummary['faq'] = [
    {
      q: `¿Qué hacer ${enFecha} en Buenos Aires?`,
      a: `${plural(list.length, 'actividad', 'actividades')} con fecha ese día en la agenda verificada${cats ? `: ${cats}` : ''}. Algunas: ${join(list.slice(0, 4).map(label))}.`,
    },
  ];
  if (free.length > 0)
    faq.push({ q: `¿Qué hay gratis ${enFecha} en Buenos Aires?`, a: `${plural(free.length, 'actividad gratis', 'actividades gratis')}, entre ellas ${join(free.slice(0, 5).map(label))}.` });
  faq.push({
    q: `¿${Name} de ${year} es feriado?`,
    a: f.feriado
      ? `Sí: es feriado nacional por ${f.motivo}, según el calendario oficial (${FERIADOS_FUENTE}). Muchos museos y teatros abren igual; confirmá el horario en la fuente de cada actividad.`
      : `No es feriado nacional: es ${f.motivo}. Muchos lugares cambian el horario ese día; confirmá en la fuente de cada actividad.`,
  });
  return { text, faq };
}
