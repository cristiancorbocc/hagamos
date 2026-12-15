// Fichas de la agenda que ya terminaron (propuesta #14, 11/12/2026).
//
// Política (SEO): una actividad vencida deja de estar en la agenda, en las listas y en el sitemap, pero su ficha puede
// tener búsquedas colgadas en Google (/agenda/tba-1t1ckhb: 122 impresiones y 0 clics con un 404). Por eso las que
// terminaron hace poco se guardan en content/curaduria/terminadas.json (lo escribe el robot de las 03:30) y siguen
// abiertas: aviso "Ya terminó" arriba y "Lo que sigue de este tipo" con actividades vigentes. No van al sitemap ni a
// llms.txt ni a ninguna lista; salen solas a los TERMINADAS_DIAS días y el archivo tiene tope (no hay miles de páginas).
// Sin imports de la UI: lo ejecuta Node directo desde scripts/import-events.ts (extensiones .ts).
import { addDays, validateEvent, type AgendaEvent } from './importer.ts';

/** Días que una ficha terminada sigue abierta después de su último día. */
export const TERMINADAS_DIAS = 45;
/** Tope de fichas terminadas abiertas a la vez: el archivo no crece sin límite. */
export const TERMINADAS_MAX = 40;

/** ¿Ya terminó? Solo las actividades con fecha de fin real: lo "en cartelera" tiene el fin del listado de la fuente. */
export const terminada = (e: Pick<AgendaEvent, 'end' | 'recurring'>, today: string) => e.end < today && !e.recurring;

/**
 * Fichas terminadas que se publican hoy: válidas, de los últimos TERMINADAS_DIAS días y sin repetir una vigente.
 * Dentro del tope, primero las que Google ya muestra (impresiones de Search Console por id) y después las más nuevas:
 * el 13/12/2026 el tope se llenó con lo que terminó ese finde y sacó la final de polo (1435 impresiones), que pasaba a 404.
 */
export function terminadasConPagina(
  archivo: readonly unknown[],
  today: string,
  vigentes: readonly Pick<AgendaEvent, 'id'>[] = [],
  impresiones: ReadonlyMap<string, number> = new Map(),
): AgendaEvent[] {
  const ids = new Set(vigentes.map((e) => e.id));
  const desde = addDays(today, -TERMINADAS_DIAS);
  const imp = (e: AgendaEvent) => impresiones.get(e.id) ?? 0;
  return archivo
    .filter((e): e is AgendaEvent => validateEvent(e).length === 0)
    .filter((e) => terminada(e, today) && e.end >= desde && !ids.has(e.id))
    .sort((a, b) => imp(b) - imp(a) || b.end.localeCompare(a.end) || a.id.localeCompare(b.id))
    .slice(0, TERMINADAS_MAX);
}

/** Impresiones por id de ficha de agenda, de `searchConsole.pages` de content/analytics/latest.json. */
export function impresionesPorFicha(analytics: unknown): Map<string, number> {
  const pages = (analytics as { searchConsole?: { pages?: unknown } } | null)?.searchConsole?.pages;
  const out = new Map<string, number>();
  if (!Array.isArray(pages)) return out;
  for (const p of pages as { page?: unknown; impressions?: unknown }[]) {
    const m = typeof p?.page === 'string' ? /\/agenda\/([^/?#]+)\/?$/.exec(p.page) : null;
    const n = typeof p?.impressions === 'number' ? p.impressions : 0;
    const id = m?.[1];
    if (id && n > 0) out.set(id, (out.get(id) ?? 0) + n);
  }
  return out;
}

/**
 * El archivo de mañana: lo de ayer más lo que terminó (y salió de los datos) hoy. Sin repetidos, sin lo que volvió a
 * estar vigente con el mismo id, sin lo que ya pasó el plazo, con tope.
 */
export function archivoDeTerminadas(
  previas: readonly unknown[],
  salieron: readonly unknown[],
  today: string,
  vigentes: readonly Pick<AgendaEvent, 'id'>[] = [],
  impresiones: ReadonlyMap<string, number> = new Map(),
): AgendaEvent[] {
  const porId = new Map<string, AgendaEvent>();
  // Sin tope en los pasos intermedios: el tope se aplica una sola vez, con la prioridad de Google.
  const sinTope = (l: readonly unknown[]) =>
    l.filter((e): e is AgendaEvent => validateEvent(e).length === 0).filter((e) => terminada(e, today) && e.end >= addDays(today, -TERMINADAS_DIAS));
  for (const e of sinTope(previas)) porId.set(e.id, e);
  for (const e of sinTope(salieron)) porId.set(e.id, e);
  return terminadasConPagina([...porId.values()], today, vigentes, impresiones);
}

/** Las fichas terminadas cargadas (las pone agendaData.ts, en su propio trozo de JS, igual que la agenda). */
export let ENDED_EVENTS: readonly AgendaEvent[] = [];
export function setTerminadasData(archivo: readonly unknown[], vigentes: readonly Pick<AgendaEvent, 'id'>[], today: string): void {
  ENDED_EVENTS = terminadasConPagina(archivo, today, vigentes);
}
