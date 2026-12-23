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
 * Dentro del tope, primero las que traen gente (clics de Search Console y sesiones de entrada de GA4), después las que
 * Google muestra (impresiones) y después las más nuevas: el 13/12/2026 el tope se llenó con lo que terminó ese finde y
 * sacó la final de polo (1435 impresiones), que pasaba a 404.
 */
export function terminadasConPagina(
  archivo: readonly unknown[],
  today: string,
  vigentes: readonly Pick<AgendaEvent, 'id'>[] = [],
  trafico: Trafico = new Map(),
): AgendaEvent[] {
  const ids = new Set(vigentes.map((e) => e.id));
  const desde = addDays(today, -TERMINADAS_DIAS);
  const visitas = (e: AgendaEvent) => trafico.get(e.id)?.visitas ?? 0;
  const imp = (e: AgendaEvent) => trafico.get(e.id)?.impresiones ?? 0;
  return archivo
    .filter((e): e is AgendaEvent => validateEvent(e).length === 0)
    .filter((e) => terminada(e, today) && e.end >= desde && !ids.has(e.id))
    .sort((a, b) => visitas(b) - visitas(a) || imp(b) - imp(a) || b.end.localeCompare(a.end) || a.id.localeCompare(b.id))
    .slice(0, TERMINADAS_MAX);
}

/** Lo que trae cada ficha: personas que entraron (clics de Google y sesiones de entrada) e impresiones en Google. */
export type Trafico = ReadonlyMap<string, { visitas: number; impresiones: number }>;

/** Tráfico por id de ficha de agenda (`searchConsole.pages` y `landings` de content/analytics/latest.json, 28 días). */
export function traficoPorFicha(analytics: unknown): Map<string, { visitas: number; impresiones: number }> {
  const a = analytics as { searchConsole?: { pages?: unknown }; landings?: unknown } | null;
  const out = new Map<string, { visitas: number; impresiones: number }>();
  const sumar = (filas: unknown, ruta: string, visitas: string, impresiones?: string) => {
    if (!Array.isArray(filas)) return;
    for (const f of filas as Record<string, unknown>[]) {
      const url = f?.[ruta];
      const id = typeof url === 'string' ? /\/agenda\/([^/?#]+)\/?$/.exec(url)?.[1] : undefined;
      const num = (k?: string) => (k && typeof f?.[k] === 'number' ? (f[k] as number) : 0);
      const v = num(visitas);
      const i = num(impresiones);
      if (!id || v + i <= 0) continue;
      const antes = out.get(id) ?? { visitas: 0, impresiones: 0 };
      out.set(id, { visitas: antes.visitas + v, impresiones: antes.impresiones + i });
    }
  };
  sumar(a?.searchConsole?.pages, 'page', 'clicks', 'impressions');
  sumar(a?.landings, 'landingPage', 'sessions');
  return out;
}

/** Tope de ids retirados que se recuerdan (solo el id: unos 200 KB, que el middleware lee únicamente ante un 404). */
export const RETIRADAS_MAX = 5000;

/**
 * Ids que tuvieron ficha y ya no la tienen (por el tope, los 45 días o porque salieron de los datos): el build los
 * redirige a /agenda/este-finde en lugar de dar 404 (content/curaduria/retiradas.json, 23/12/2026). Lo que vuelve a
 * tener página sale de la lista; si se llena, se olvidan los más viejos.
 */
export function idsRetirados(previas: readonly unknown[], conocidas: readonly string[], conPagina: readonly Pick<AgendaEvent, 'id'>[]): string[] {
  const vivos = new Set(conPagina.map((e) => e.id));
  const ids = [...previas, ...conocidas].filter((id): id is string => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,159}$/.test(id) && !vivos.has(id));
  return [...new Set(ids)].slice(-RETIRADAS_MAX);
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
  trafico: Trafico = new Map(),
): AgendaEvent[] {
  const porId = new Map<string, AgendaEvent>();
  // Sin tope en los pasos intermedios: el tope se aplica una sola vez, con la prioridad del tráfico.
  const sinTope = (l: readonly unknown[]) =>
    l.filter((e): e is AgendaEvent => validateEvent(e).length === 0).filter((e) => terminada(e, today) && e.end >= addDays(today, -TERMINADAS_DIAS));
  for (const e of sinTope(previas)) porId.set(e.id, e);
  for (const e of sinTope(salieron)) porId.set(e.id, e);
  return terminadasConPagina([...porId.values()], today, vigentes, trafico);
}

/** Las fichas terminadas cargadas (las pone agendaData.ts, en su propio trozo de JS, igual que la agenda). */
export let ENDED_EVENTS: readonly AgendaEvent[] = [];
export function setTerminadasData(archivo: readonly unknown[], vigentes: readonly Pick<AgendaEvent, 'id'>[], today: string): void {
  ENDED_EVENTS = terminadasConPagina(archivo, today, vigentes);
}
