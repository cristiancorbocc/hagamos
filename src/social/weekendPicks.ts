// Contenido para redes: “¿Qué hacemos este finde?” sale solo de la agenda vigente.
// Puro y determinístico: mismo events.json + misma fecha = mismo carrusel.
import { displayTitle, formatDay, occursBetween } from '../events/agenda';
import { CATEGORY_INFO } from '../events/categories';
import { addDays, fromIso, type AgendaEvent, type Category } from '../events/importer';
import { SITE_URL } from '../config/site';

/** Viernes a domingo de esta semana; si ya es finde, desde hoy hasta el domingo. */
export function weekendRange(today: string): [string, string] {
  const weekday = fromIso(today).getUTCDay(); // 0 = domingo
  if (weekday === 0) return [today, today];
  if (weekday === 5 || weekday === 6) return [today, addDays(today, 7 - weekday)];
  const friday = addDays(today, 5 - weekday);
  return [friday, addDays(friday, 2)];
}

/**
 * Hasta `max` actividades del finde, variadas: una por categoría por vuelta (las categorías con más
 * oferta primero). Dentro de cada categoría van primero las funciones puntuales (no lo que está
 * siempre en cartelera) y, entre ellas, las gratis.
 */
export function pickWeekend(events: readonly AgendaEvent[], today: string, max = 5): AgendaEvent[] {
  const [from, to] = weekendRange(today);
  const rank = (e: AgendaEvent) => (e.recurring ? 2 : 0) + (e.free === true ? 0 : 1);
  const byCategory = new Map<string, AgendaEvent[]>();
  for (const e of events.filter((x) => occursBetween(x, from, to))) {
    byCategory.set(e.category, [...(byCategory.get(e.category) ?? []), e]);
  }
  const queues = [...byCategory.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'es'))
    .map(([, list]) => list.slice().sort((a, b) => rank(a) - rank(b) || a.start.localeCompare(b.start) || a.id.localeCompare(b.id)));
  const picks: AgendaEvent[] = [];
  while (picks.length < max && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      const next = q.shift();
      if (next && picks.length < max) picks.push(next);
    }
  }
  return picks;
}

export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');

export function weekendLabel(today: string): string {
  const [from, to] = weekendRange(today);
  return from === to ? formatDay(from) : `${formatDay(from)} al ${formatDay(to)}`;
}

/** Texto para pegar en Instagram o TikTok, con link y hashtags. */
export function weekendCaption(picks: readonly AgendaEvent[], today: string): string {
  const lines = picks.map((e) => {
    const where = e.venue ? ` · ${e.venue}` : '';
    const free = e.free === true ? ' · gratis' : '';
    return `👉 ${displayTitle(e.title)} (${(CATEGORY_INFO[e.category as Category] ?? CATEGORY_INFO.Otros).label.toLowerCase()})${where}${free}`;
  });
  return [
    `Che, ¿qué hacemos este finde? (${weekendLabel(today)})`,
    '',
    ...lines,
    '',
    `Días, horarios y cómo llegar: ${SITE_HOST}/agenda`,
    'Guardalo y mandáselo a quien tenga que venir. 📲',
    '',
    '#BuenosAires #QueHacerEnBuenosAires #FindeEnBA #AgendaCultural #CABA #PlanesBA',
  ].join('\n');
}
