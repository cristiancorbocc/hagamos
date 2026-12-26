// El costo que dice la fuente de cada plan (26/12/2026): el 71 % de la agenda salía "sin confirmar" y casi todas las
// páginas lo publican. Lo usa el robot diario (scripts/import-events.ts); el sitio no lo carga. Nunca se guarda un monto.
import { costoDe, type Costo } from './costo.ts';
import type { AgendaEvent } from './importer.ts';
import { findJsonLdEvents } from './jsonld.ts';

/** null: la página se leyó y no lo dice. */
export interface CostoLeido {
  costo: Exclude<Costo, 'sin-confirmar'> | null;
  leida: string;
}
export type Costos = Record<string, CostoLeido>;

const texto = (html: string) =>
  html
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');

/** Páginas con un solo plan, donde el texto del costo habla de ese plan y no de otro. */
const POR_TEXTO: ReadonlyArray<{ host: RegExp; entrada?: RegExp; gratis?: RegExp }> = [
  { host: /(^|\.)bebopclub\.com\.ar$/, entrada: /Entradas desde \$ ?[1-9]/i },
  { host: /(^|\.)teatroelextranjero\.com$/, entrada: /Precio: ?\$ ?[1-9]/i },
  { host: /(^|\.)bn\.gov\.ar$/, gratis: /Entrada libre y gratuita/i },
];

/**
 * La letra chica de un "Gratis" (26/12/2026): "entrada gratuita hasta la 1:30" no es gratis para quien llega más tarde, y
 * "gratuita con salida a la gorra" es a la gorra.
 */
export function gratisDeVerdad(t: string): CostoLeido['costo'] {
  if (/\ba la gorra\b/i.test(t)) return 'gorra';
  return /(gratis|gratuit[oa]s?|sin cargo|free)[^.]{0,25} (hasta|antes de) (la|las|el|los)\b/i.test(t) ? null : 'gratis';
}

/** Teatrina: la casilla "Entradas" o "Precio" del resumen. El pie ("si la función es gratis…") está en todas y no cuenta. */
function deTeatrina(html: string): CostoLeido['costo'] {
  for (const m of html.matchAll(/<dt[^>]*>\s*(?:Entradas|Precio)\s*<\/dt>\s*<dd[^>]*>([\s\S]{0,400}?)<\/dd>/gi)) {
    const valor = texto(m[1]!).trim();
    if (/^(Desde )?\$ ?[1-9]/i.test(valor)) return 'entrada';
    if (/^Gratis$/i.test(valor)) return gratisDeVerdad(texto(html));
    if (/^A la gorra$/i.test(valor)) return 'gorra';
  }
  return null;
}

/** Con entrada si alguna oferta del plan tiene precio. Un precio 0 no alcanza: Venti pone 0 en fiestas pagas. */
function deJsonLd(html: string): CostoLeido['costo'] {
  const nombres = new Set<string>();
  let pago = false;
  for (const nodo of findJsonLdEvents(html)) {
    nombres.add(String(nodo.name ?? ''));
    for (const o of [nodo.offers].flat() as Array<Record<string, unknown> | undefined>) {
      const precios = [o?.price, o?.lowPrice, ...([o?.priceSpecification].flat() as Array<{ price?: unknown } | undefined>).map((p) => p?.price)];
      if (precios.some((p) => Number(p) > 0)) pago = true;
    }
  }
  // Una página con varios planes distintos no dice cuál es el pago.
  return pago && nombres.size === 1 ? 'entrada' : null;
}

export function leerCosto(html: string, url: string): CostoLeido['costo'] {
  const host = new URL(url).hostname;
  if (/(^|\.)teatrina\.com$/.test(host)) return deTeatrina(html);
  const regla = POR_TEXTO.find((r) => r.host.test(host));
  if (regla) {
    const t = texto(html);
    if (regla.entrada?.test(t)) return 'entrada';
    if (regla.gratis?.test(t)) return 'gratis';
  }
  return deJsonLd(html);
}

/** Fuentes que piden cuenta, son un listado o no traen el costo: no se les pide la página. */
const NO_LEER = /(^|\.)hoy-milonga\.com$|\.pdf$/;
/** Una página que no lo decía se vuelve a mirar a las dos semanas. */
export const RELECTURA_COSTO_DIAS = 14;

/** Páginas a leer hoy: planes sin costo confirmado, primero los más próximos, una vez cada una. */
export function costosAPedir(events: readonly AgendaEvent[], costos: Costos, hoy: string, tope: number): string[] {
  const limite = new Date(Date.parse(`${hoy}T12:00:00Z`) - RELECTURA_COSTO_DIAS * 86_400_000).toISOString().slice(0, 10);
  const urls = events
    .filter((e) => e.end >= hoy && costoDe(e) === 'sin-confirmar')
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((e) => e.sourceUrl)
    .filter((u) => {
      const { hostname, pathname } = new URL(u);
      return !NO_LEER.test(hostname) && !NO_LEER.test(pathname) && !(costos[u] && costos[u].leida > limite);
    });
  return [...new Set(urls)].slice(0, tope);
}

/** Completa el costo solo donde faltaba: lo que ya se sabía (la fuente o el curador) manda. */
export function conCostos<T extends AgendaEvent>(events: readonly T[], costos: Costos): T[] {
  return events.map((e) => {
    const c = costos[e.sourceUrl]?.costo;
    if (!c || costoDe(e) !== 'sin-confirmar') return e;
    return { ...e, ...(c === 'gratis' ? { free: true } : c === 'gorra' ? { gorra: true } : { pago: true }) };
  });
}

/** Sin las páginas que ya no usa ningún plan. */
export const podarCostos = (costos: Costos, events: readonly AgendaEvent[]): Costos => {
  const usadas = new Set(events.map((e) => e.sourceUrl));
  return Object.fromEntries(Object.entries(costos).filter(([u]) => usadas.has(u)).sort(([a], [b]) => a.localeCompare(b)));
};
