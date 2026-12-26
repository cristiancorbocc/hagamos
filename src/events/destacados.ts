// Destacados de hoy en la portada (dueño, 18/12/2026): tres planes de hoy, cada uno por una razón distinta.
//   1. El más esperado: el que más interacciones junta en las cuentas de planes de Buenos Aires (src/events/interes.ts).
//   2. Gratis y con convocatoria: gratis según la fuente, con la misma señal de interés.
//   3. Algo distinto: lo menos común de la agenda de hoy (inmersivo, estreno, a oscuras, o una categoría rara).
// Verdad ante todo: la etiqueta y la razón dicen de dónde sale la elección. Si no hay interacciones medidas, se usa lo
// más visto en la guía (GA4, solo conteos de páginas) y, si tampoco, se dice algo que sí es cierto (termina pronto, es
// hoy). Nunca se inventa un número. Determinístico: mismo día y mismos datos, mismos tres.

import type { AgendaEvent } from './importer';
import { filterEvents } from './agenda';
import type { InteresEvento } from './interes';
import { timeOn } from './times';

export type TipoDestacado = 'esperado' | 'gratis' | 'distinto';

export interface Destacado {
  tipo: TipoDestacado;
  event: AgendaEvent;
  /** Etiqueta corta de la tarjeta ("El más esperado"). */
  etiqueta: string;
  /** Por qué lo elegimos, en una línea y con su fuente. */
  razon: string;
}

export interface Senales {
  /** Interacciones en redes por id (scripts/redes-pistas.mjs → content/agenda/interes.json). */
  interes: ReadonlyMap<string, InteresEvento>;
  /** Vistas de la ficha en la guía, últimos 28 días (GA4), por id. */
  vistas: ReadonlyMap<string, number>;
}

/** Menos de esto no es "lo más visto": con pocas visitas, el orden es azar. */
const VISTAS_MIN = 5;
export const NO_ES_SALIDA = /(^|[^a-záéíóúñ])(taller|talleres|curso|cursos|clase|clases|seminario|inscripci[oó]n)([^a-záéíóúñ]|$)/i;

/** Lo distinto, con el nombre que se le muestra a la gente. El orden es la prioridad. */
const NOVEDADES: ReadonlyArray<[RegExp, string]> = [
  [/inmersiv/i, 'Experiencia inmersiva'],
  [/realidad (virtual|aumentada)|\bvr\b|\b360\s?°?/i, 'Con realidad virtual'],
  [/a (ciegas|oscuras)|en la oscuridad/i, 'A oscuras'],
  [/silent|auriculares/i, 'Con auriculares'],
  [/interactiv/i, 'Interactiva'],
  [/\bestreno\b|\bestrena\b/i, 'Estreno'],
  [/primera edici[oó]n|1\s?[ªa°]?\s?edici[oó]n|debut/i, 'Primera edición'],
  [/\bnocturn[oa]s?\b.*\b(museo|zool|planetario|jard[ií]n)|\b(museo|planetario|jard[ií]n)\b.*\bnocturn/i, 'De noche, donde casi nunca'],
];

const nFmt = (n: number) => n.toLocaleString('es-AR');

function novedad(e: AgendaEvent): string | null {
  const texto = `${e.title} ${e.description}`;
  for (const [re, nombre] of NOVEDADES) if (re.test(texto)) return nombre;
  return null;
}

/** Desempate estable: lo puntual antes que lo de todos los días, lo que tiene hora antes, y el id. */
function desempate(a: AgendaEvent, b: AgendaEvent, today: string): number {
  const fijo = (e: AgendaEvent) => (e.recurring ? 1 : 0);
  const hora = (e: AgendaEvent) => (timeOn(e, today) ? 0 : 1);
  return fijo(a) - fijo(b) || hora(a) - hora(b) || a.end.localeCompare(b.end) || a.id.localeCompare(b.id);
}

function porDemanda(lista: readonly AgendaEvent[], s: Senales, today: string): AgendaEvent[] {
  const redes = (e: AgendaEvent) => s.interes.get(e.id)?.interacciones ?? 0;
  const vistas = (e: AgendaEvent) => s.vistas.get(e.id) ?? 0;
  return [...lista].sort((a, b) => redes(b) - redes(a) || vistas(b) - vistas(a) || desempate(a, b, today));
}

function razonDemanda(e: AgendaEvent, s: Senales, today: string, gratis: boolean): { etiqueta: string; razon: string } {
  const r = s.interes.get(e.id);
  if (r && r.interacciones > 0) {
    const cuentas = r.cuentas === 1 ? 'una cuenta' : `${r.cuentas} cuentas`;
    return {
      etiqueta: gratis ? 'Gratis y con convocatoria' : 'El más esperado',
      razon: `${nFmt(r.interacciones)} me gusta y comentarios en ${cuentas} de planes de Buenos Aires, últimas 2 semanas.`,
    };
  }
  const v = s.vistas.get(e.id) ?? 0;
  if (v >= VISTAS_MIN) {
    return {
      etiqueta: gratis ? 'Gratis y de lo más buscado' : 'El más buscado',
      razon: gratis ? 'Gratis según la fuente y de lo más visto en la guía este mes.' : 'De lo más visto en la guía este mes.',
    };
  }
  const dias = Math.round((Date.parse(`${e.end}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
  if (gratis) return { etiqueta: 'Gratis', razon: 'Gratis según la fuente. Confirmalo antes de ir.' };
  if (e.start === today && e.end === today) return { etiqueta: 'Solo hoy', razon: 'Es una sola fecha: hoy.' };
  if (!e.recurring && dias >= 0 && dias <= 7) return { etiqueta: 'Últimos días', razon: dias === 0 ? 'Hoy es el último día.' : `Termina en ${dias === 1 ? '1 día' : `${dias} días`}.` };
  return { etiqueta: 'Destacado de hoy', razon: 'Elegido de la agenda de hoy, con fuente oficial.' };
}

/**
 * Los tres de hoy, sin repetir. Puede devolver menos si la agenda de hoy no alcanza (nunca se rellena con otro día).
 */
export function destacadosDelDia(events: readonly AgendaEvent[], today: string, s: Senales): Destacado[] {
  const hoy = filterEvents(events, 'today', today).filter((e) => !NO_ES_SALIDA.test(e.title));
  const usados = new Set<string>();
  const out: Destacado[] = [];
  const tomar = (tipo: TipoDestacado, e: AgendaEvent | undefined, etiqueta: string, razon: string) => {
    if (!e) return;
    usados.add(e.id);
    out.push({ tipo, event: e, etiqueta, razon });
  };

  // 1. El más esperado: de todo lo de hoy (si lo más esperado es gratis, igual va acá; el 2 busca otro).
  const esperado = porDemanda(hoy, s, today)[0];
  if (esperado) {
    const r = razonDemanda(esperado, s, today, false);
    tomar('esperado', esperado, r.etiqueta, r.razon);
  }

  // 2. Gratis y con convocatoria.
  const gratis = porDemanda(
    hoy.filter((e) => e.free === true && !usados.has(e.id)),
    s,
    today,
  )[0];
  if (gratis) {
    const r = razonDemanda(gratis, s, today, true);
    tomar('gratis', gratis, r.etiqueta, r.razon);
  }

  // 3. Algo distinto: primero lo que se anuncia distinto; si no hay, la categoría menos frecuente de hoy.
  const libres = hoy.filter((e) => !usados.has(e.id) && !out.some((d) => d.event.category === e.category));
  const conNovedad = libres
    .map((e) => ({ e, n: novedad(e), i: NOVEDADES.findIndex(([re]) => re.test(`${e.title} ${e.description}`)) }))
    .filter((x) => x.n !== null)
    .sort((a, b) => a.i - b.i || desempate(a.e, b.e, today));
  if (conNovedad[0]) {
    tomar('distinto', conNovedad[0].e, 'Algo distinto', `${conNovedad[0].n}.`);
  } else {
    const porCategoria = new Map<string, number>();
    for (const e of hoy) porCategoria.set(e.category, (porCategoria.get(e.category) ?? 0) + 1);
    const raro = [...libres].sort((a, b) => (porCategoria.get(a.category) ?? 0) - (porCategoria.get(b.category) ?? 0) || desempate(a, b, today))[0];
    if (raro) {
      const n = porCategoria.get(raro.category) ?? 1;
      tomar('distinto', raro, 'Algo distinto', n === 1 ? `El único plan de ${raro.category.toLowerCase()} de hoy.` : `De lo menos común hoy: ${n} planes de ${raro.category.toLowerCase()}.`);
    }
  }
  return out;
}

/** Vistas por id de actividad a partir de las páginas de GA4 ("/agenda/<id>"). */
export function vistasPorEvento(pages: ReadonlyArray<{ pagePath?: string; screenPageViews?: number }>, ids: ReadonlySet<string>): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of pages) {
    const id = /^\/agenda\/([^/?#]+)\/?$/.exec(String(p.pagePath ?? ''))?.[1];
    if (id && ids.has(id)) out.set(id, (out.get(id) ?? 0) + (Number(p.screenPageViews) || 0));
  }
  return out;
}
