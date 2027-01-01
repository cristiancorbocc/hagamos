// Respuesta primero para /agenda/hoy y /agenda/este-finde (AEO/GEO): un párrafo que responde "qué hacer hoy / este
// finde en Buenos Aires" con números y ejemplos reales de la agenda, más preguntas frecuentes (también en JSON-LD).
// Todo sale de la agenda verificada del día del build; nada inventado. Las fechas especiales (/agenda/<fecha>) tienen el
// suyo en fechaSummary.ts. En el navegador los dos se bajan aparte, solo en esas páginas (components/ResumenLanding.tsx).
import { displayTitle, filterEvents, formatLongDay, sortByNext, whenRange } from './agenda';
import { barrioOf } from './zones';
import { CATEGORY_INFO } from './categories';
import { addDays, type AgendaEvent, type Category } from './importer';
import { FECHAS, FERIADOS_FUENTE } from './fechas';
import type { Landing } from './landings';

export interface LandingSummary {
  text: string;
  /** Una línea para arriba de la lista (hoy y el finde); el texto entero va abajo. */
  corto?: string;
  /** Descripción para buscadores cuando conviene otra que el texto (≤160, sin cortar): las páginas de fecha. */
  description?: string;
  faq: Array<{ q: string; a: string }>;
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const join = (items: string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);
export const label = (e: AgendaEvent) => {
  const title = displayTitle(e.title);
  return e.venue && !title.toLowerCase().includes(e.venue.toLowerCase()) ? `${title} (${e.venue})` : title;
};
/** “Otras actividades” no dice nada: no entra en el resumen por tipo. */
export const specific = (c: Category) => !/^otr/i.test(CATEGORY_INFO[c]?.label ?? String(c));

/** Solo para las páginas de hoy y del fin de semana; null si no aplica o no hay actividades. */
/** /agenda/gratis: respuesta directa y preguntas con lo que la agenda verificada marca como gratis en los próximos 90 días. */
function gratisSummary(events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const free = filterEvents(events, 'all', today).filter((e) => e.free === true);
  if (free.length === 0) return null;
  const byCat = new Map<Category, number>();
  for (const e of free) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const top = [...byCat.entries()].filter(([c]) => specific(c)).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const cats = join(top.map(([c, n]) => `${n} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`));
  const hoy = filterEvents(events, 'today', today).filter((e) => e.free === true);
  // «Esta semana» = hoy y los 6 días que siguen, con las fechas escritas.
  const fin = addDays(today, 6);
  const semana = filterEvents(events, `${today}..${fin}`, today).filter((e) => e.free === true);
  const rango = `del ${formatLongDay(today)} al ${formatLongDay(fin)}`;
  const enLaSemana = semana.length > 0 ? `${plural(semana.length, 'evento gratis', 'eventos gratis')} en la Ciudad de Buenos Aires` : 'sin eventos gratis cargados todavía en la Ciudad de Buenos Aires';
  const text = `Esta semana, ${rango}, hay ${enLaSemana}. En los próximos 90 días son ${plural(free.length, 'actividad gratis', 'actividades gratis')}${cats ? `, entre ellas ${cats}` : ''}. Gratis es lo que su fuente oficial informa sin costo de entrada. Abajo están todas, con fecha, lugar y enlace a la fuente.`;
  const faq: LandingSummary['faq'] = [
    {
      q: '¿Qué eventos gratis hay esta semana en Buenos Aires?',
      a: semana.length > 0 ? `${rango.charAt(0).toUpperCase()}${rango.slice(1)} hay ${plural(semana.length, 'evento gratis', 'eventos gratis')}, entre ellos ${join(sortByNext(semana, today).slice(0, 5).map(label))}.` : `${rango.charAt(0).toUpperCase()}${rango.slice(1)} todavía no hay eventos gratis cargados; mirá los que siguen en esta misma página.`,
    },
    {
      q: '¿Qué hay gratis hoy en Buenos Aires?',
      a: hoy.length > 0 ? `${plural(hoy.length, 'actividad gratis', 'actividades gratis')} hoy, entre ellas ${join(hoy.slice(0, 5).map(label))}.` : 'Hoy no hay actividades gratis cargadas; mirá las de los próximos días en esta misma página.',
    },
    {
      q: '¿Cómo sé que una actividad es gratis?',
      a: 'Solo se marca como gratis lo que su fuente oficial informa con entrada gratuita. Algunas piden reserva o retirar la entrada antes: confirmalo en el enlace de cada actividad.',
    },
    {
      q: '¿Hasta cuándo llega esta lista?',
      a: 'Cubre los próximos 90 días y se actualiza todos los días con las fuentes oficiales (Turismo BA, el Complejo Teatral de Buenos Aires y el Palacio Libertad, entre otras).',
    },
  ];
  const description = semana.length > 0 ? `${plural(semana.length, 'evento gratis', 'eventos gratis')} en Buenos Aires esta semana, ${rango}. Con fecha, lugar y enlace a la fuente oficial de cada uno.` : undefined;
  return { text, faq, ...(description ? { description } : {}) };
}

/** Nombre de la sala sin el salón ("Palacio Libertad · Sala 505" y "The Cavern Club (Paseo La Plaza)" valen por el lugar). */
const lugarDe = (e: AgendaEvent) => {
  const v = (e.venue ?? '').split(/ · | \| /)[0]!.trim();
  return /\(([^)]*paseo la plaza[^)]*)\)/i.test(v) ? 'Paseo La Plaza' : v.replace(/\s*\(.*\)\s*$/, '');
};
/** Cuántos lugares distintos hay en una lista (sin contar lo que no tiene sala). */
export const cuantosLugares = (list: readonly AgendaEvent[]) => new Set(list.map((e) => lugarDe(e).toLowerCase()).filter(Boolean)).size;

/** /agenda/stand-up: cuántos shows, hoy, el finde y dónde (los datos de la agenda del día). null si no hay ninguno. */
function standUpSummary(events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const list = sortByNext(filterEvents(events, 'all', today), today);
  if (list.length === 0) return null;
  const hoy = filterEvents(list, 'today', today);
  const finde = filterEvents(list, 'weekend', today);
  const salas = new Map<string, number>();
  for (const e of list) if (lugarDe(e)) salas.set(lugarDe(e), (salas.get(lugarDe(e)) ?? 0) + 1);
  const top = [...salas].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')).slice(0, 4).map(([s]) => s);
  const gratis = list.filter((e) => e.free === true);
  const barrios = [...new Set(list.map(barrioOf).filter(Boolean))].slice(0, 5);
  const text = `Al ${formatLongDay(today)} de ${today.slice(0, 4)} hay ${plural(list.length, 'show de stand-up', 'shows de stand-up')} en la Ciudad de Buenos Aires en ${plural(cuantosLugares(list), 'lugar', 'lugares')}: ${hoy.length} hoy y ${finde.length} este fin de semana${top.length > 0 ? `, sobre todo en ${join(top)}` : ''}. Todos, abajo, con su fuente oficial.`;
  const faq: LandingSummary['faq'] = [
    {
      q: '¿Qué stand-up hay hoy y este fin de semana en Buenos Aires?',
      a: hoy.length + finde.length > 0
        ? `${hoy.length > 0 ? `Hoy: ${join(hoy.slice(0, 4).map(label))}. ` : ''}${finde.length > 0 ? `Este fin de semana: ${join(finde.slice(0, 5).map(label))}.` : 'Para este fin de semana todavía no hay shows cargados.'}`
        : `Hoy y este fin de semana no hay shows cargados. Los que siguen: ${join(list.slice(0, 3).map(label))}.`,
    },
    ...(top.length > 0 ? [{ q: '¿Dónde ver stand-up en Buenos Aires?', a: `En la agenda, las salas con más shows son ${join(top)}${barrios.length > 0 ? `. Hay en ${join(barrios)}` : ''}. Cada show tiene su dirección y el enlace a la fuente.` }] : []),
    {
      q: '¿Hay stand-up gratis en Buenos Aires?',
      a: gratis.length > 0
        ? `Sí: ${plural(gratis.length, 'show figura', 'shows figuran')} con entrada gratuita en su fuente, entre ellos ${join(gratis.slice(0, 3).map(label))}.`
        : 'En este momento ninguno de los shows de la lista figura como gratis en su fuente. Algunas salas trabajan a la gorra: confirmalo en el enlace de cada show.',
    },
    { q: '¿Hasta cuándo llega esta lista?', a: 'Cubre los próximos 90 días y se actualiza todos los días. Antes de ir, confirmá el horario y las entradas en la fuente de cada show.' },
  ];
  return { text, faq };
}

export function landingSummary(landing: Landing, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  if (landing.fecha) return null; // fechaSummary.ts
  if (landing.tema) return standUpSummary(events.filter(landing.tema), today);
  if (landing.free && !landing.zone && landing.when === 'all') return gratisSummary(events, today);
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
  const freeText = free.length > 0 ? ` ${plural(free.length, 'es gratis', 'son gratis')}, por ejemplo ${join(free.slice(0, 2).map(label))}.` : '';
  // /agenda/hoy (01/01/2027, GEO: las IAs citan a quien nombra planes concretos del día): tres planes puntuales de la lista.
  const ejemplos = landing.when === 'today' ? sortByNext(list.filter((e) => !e.recurring), today).slice(0, 3).map(label) : [];
  const ejemplosText = ejemplos.length === 3 ? ` Entre los primeros: ${join(ejemplos)}.` : '';
  const text = `${when} hay ${plural(list.length, 'actividad', 'actividades')} en ${plural(cuantosLugares(list), 'lugar', 'lugares')} de la Ciudad de Buenos Aires${cats ? `, entre ellas ${cats}` : ''}.${ejemplosText}${freeText} Todas, abajo, con su fuente oficial.`;

  const corto = `${plural(list.length, 'plan', 'planes')} en ${plural(cuantosLugares(list), 'lugar', 'lugares')}${free.length > 0 ? `, ${free.length} gratis` : ''}.`;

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
    a: 'De fuentes oficiales: Turismo BA, el Complejo Teatral de Buenos Aires y el Palacio Libertad, entre otras. La agenda se actualiza todos los días; antes de ir, confirmá el horario en la fuente.',
  });
  const feriado = landing.when === 'weekend' ? feriadoCercano(from, to) : null;
  if (feriado) {
    const f = feriado.fecha;
    faq.unshift({
      q: `¿Hay feriado cerca de este fin de semana en Buenos Aires?`,
      a: `Sí: ${f.name} (${formatLongDay(feriado.date)}) es feriado nacional por ${f.motivo}, según el calendario oficial (${FERIADOS_FUENTE}). Lo que hay ese día está en /agenda/${f.slug}. Muchos museos y teatros abren igual; confirmá el horario en la fuente de cada actividad.`,
    });
  }
  return { text, corto, faq };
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
