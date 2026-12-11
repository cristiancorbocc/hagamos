// Respuesta directa y preguntas frecuentes de /agenda y de cada categoría (/agenda/categoria/musica, /teatro…): GEO,
// 11/12/2026 ("qué recitales y obras hay", "agenda cultural de Buenos Aires"). Datos vivos de la agenda verificada del día
// del build (cantidad, hoy, finde, salas, gratis); nada inventado. Se baja aparte con ResumenLanding (components/).
import { filterEvents, formatLongDay, whenRange } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';
import { barrioOf } from './zones';
import { join, label, plural, specific, type LandingSummary } from './landingSummary';

/** Cómo se busca cada categoría (para la pregunta): "recitales", "obras de teatro". */
const COMO_SE_BUSCA: Partial<Record<Category, { plural: string; pregunta: string }>> = {
  Música: { plural: 'recitales y música en vivo', pregunta: 'recitales' },
  Teatro: { plural: 'obras de teatro', pregunta: 'obras de teatro' },
  Cine: { plural: 'cine', pregunta: 'películas y ciclos de cine' },
  Danza: { plural: 'danza', pregunta: 'espectáculos de danza' },
  Exposición: { plural: 'muestras y exposiciones', pregunta: 'muestras y exposiciones' },
  Feria: { plural: 'ferias', pregunta: 'ferias' },
  Infantil: { plural: 'actividades para chicos', pregunta: 'actividades para chicos' },
};

const sala = (e: AgendaEvent) => (e.venue ? e.venue.split(' · ')[0]!.replace(/\s*\(.*\)\s*$/, '') : '');
const top = (items: string[], max: number) => {
  const n = new Map<string, number>();
  for (const i of items.filter(Boolean)) n.set(i, (n.get(i) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')).slice(0, max).map(([k]) => k);
};
const FUENTES = 'como Turismo BA, el Palacio Libertad y los teatros oficiales de la Ciudad';

function finde(today: string): string {
  const [from, to] = whenRange('weekend', today);
  return from === to ? `el ${formatLongDay(from)}` : `del ${formatLongDay(from)} al ${formatLongDay(to)}`;
}

/** /agenda: cuántas actividades hay, de qué tipo, cuántas hoy y este finde. null si no hay actividades. */
export function agendaSummary(events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const list = filterEvents(events, 'all', today);
  if (list.length === 0) return null;
  const hoy = filterEvents(list, 'today', today);
  const sab = filterEvents(list, 'weekend', today);
  const gratis = list.filter((e) => e.free === true);
  const byCat = new Map<Category, number>();
  for (const e of list) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const cats = [...byCat.entries()].filter(([c]) => specific(c)).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const catsTxt = join(cats.map(([c, n]) => `${n} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`));
  const text = `Al ${formatLongDay(today)} de ${today.slice(0, 4)} la agenda cultural de Buenos Aires tiene ${plural(list.length, 'actividad vigente', 'actividades vigentes')} para los próximos 90 días${catsTxt ? `: ${catsTxt}` : ''}. ${plural(hoy.length, 'es de hoy', 'son de hoy')}, ${plural(sab.length, 'cae', 'caen')} este fin de semana y ${plural(gratis.length, 'es gratis', 'son gratis')}. Todas, abajo, con su fuente oficial.`;

  const catFaq = (c: Category): LandingSummary['faq'][number] | null => {
    const l = list.filter((e) => e.category === c);
    if (l.length === 0) return null;
    const how = COMO_SE_BUSCA[c];
    return {
      q: `¿Qué ${how?.pregunta ?? (CATEGORY_INFO[c]?.label ?? c).toLowerCase()} hay en Buenos Aires?`,
      a: `${plural(l.length, 'actividad', 'actividades')} para los próximos 90 días, entre ellas ${join(l.slice(0, 3).map(label))}. La lista completa, con días y fuente, está en la sección de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}.`,
    };
  };
  const faq: LandingSummary['faq'] = [
    {
      q: '¿Qué hacer hoy en Buenos Aires?',
      a: hoy.length > 0 ? `${plural(hoy.length, 'actividad', 'actividades')} hoy, entre ellas ${join(hoy.slice(0, 4).map(label))}. Están todas en /agenda/hoy.` : 'Hoy no hay actividades cargadas; mirá las de los próximos días en esta misma página.',
    },
    {
      q: '¿Qué hay este fin de semana en Buenos Aires?',
      a: sab.length > 0 ? `${plural(sab.length, 'actividad', 'actividades')} ${finde(today)}, entre ellas ${join(sab.slice(0, 4).map(label))}. Están todas en /agenda/este-finde.` : 'Para este fin de semana todavía no hay actividades cargadas; mirá las de los próximos días en esta misma página.',
    },
    ...[catFaq('Música'), catFaq('Teatro')].filter((x): x is LandingSummary['faq'][number] => x !== null),
    {
      q: '¿De dónde sale la agenda y hasta cuándo llega?',
      a: `Cubre los próximos 90 días y se actualiza todos los días con fuentes oficiales ${FUENTES}. Cada actividad enlaza a su fuente: confirmá el horario y las entradas ahí antes de ir.`,
    },
  ];
  return { text, faq };
}

/** /agenda/categoria/<slug>: cuántas hay, hoy y este finde, en qué salas y barrios, cuántas gratis. null si no hay. */
export function categoriaSummary(categoria: Category, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const list = filterEvents(events, 'all', today).filter((e) => e.category === categoria);
  if (list.length === 0) return null;
  const info = CATEGORY_INFO[categoria];
  const how = COMO_SE_BUSCA[categoria];
  const nombre = how?.plural ?? info.label.toLowerCase();
  const hoy = filterEvents(list, 'today', today);
  const sab = filterEvents(list, 'weekend', today);
  const gratis = list.filter((e) => e.free === true);
  const salas = top(list.map(sala), 3);
  const barrios = top(list.map(barrioOf), 3);
  const text = `Al ${formatLongDay(today)} de ${today.slice(0, 4)} hay ${plural(list.length, 'actividad', 'actividades')} de ${info.label.toLowerCase()} en la Ciudad de Buenos Aires para los próximos 90 días: ${hoy.length} hoy y ${sab.length} este fin de semana${salas.length > 0 ? `, sobre todo en ${join(salas)}` : ''}. ${gratis.length > 0 ? `${plural(gratis.length, 'es gratis', 'son gratis')}. ` : ''}Todas, abajo, con su fuente oficial.`;
  const faq: LandingSummary['faq'] = [
    {
      q: `¿Qué ${how?.pregunta ?? nombre} hay hoy y este fin de semana en Buenos Aires?`,
      a:
        hoy.length + sab.length > 0
          ? `${hoy.length > 0 ? `Hoy: ${join(hoy.slice(0, 3).map(label))}. ` : 'Hoy no hay cargadas. '}${sab.length > 0 ? `Este fin de semana (${finde(today).replace(/^el /, '')}): ${join(sab.slice(0, 3).map(label))}.` : 'Para este fin de semana todavía no hay cargadas.'}`
          : `Hoy y este fin de semana todavía no hay cargadas; los próximos días con ${nombre} están en esta página: ${join(list.slice(0, 3).map(label))}.`,
    },
    {
      q: `¿Dónde hay ${nombre} en Buenos Aires?`,
      a: `En la agenda, las salas con más actividades son ${join(salas)}${barrios.length > 0 ? `, y los barrios con más, ${join(barrios)}` : ''}. Cada actividad tiene su dirección y enlace a la fuente.`,
    },
    ...(gratis.length > 0
      ? [{ q: `¿Hay ${nombre} gratis?`, a: `${plural(gratis.length, 'actividad', 'actividades')} de ${nombre} figura${gratis.length === 1 ? '' : 'n'} sin costo de entrada en su fuente oficial, entre ellas ${join(gratis.slice(0, 3).map(label))}. Algunas piden reserva: confirmalo en el enlace de cada una.` }]
      : []),
    {
      q: `¿Hasta cuándo llega esta lista de ${nombre}?`,
      a: `Cubre los próximos 90 días y se actualiza todos los días con fuentes oficiales ${FUENTES}. No publicamos horarios ni precios: confirmalos en la fuente de cada actividad.`,
    },
  ];
  return { text, faq };
}
