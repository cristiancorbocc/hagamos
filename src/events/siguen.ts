// "Lo que sigue de este tipo" en la ficha de una actividad que ya terminó (propuesta #14, 11/12/2026).
import { displayTitle, formatLongDay, nextDate, vigente } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';
import { barrioOf, zoneOf } from './zones';

const MAX_SIGUEN = 4;

/**
 * "Lo que sigue de este tipo": hasta `max` actividades VIGENTES (agenda verificada, con alguna función por delante) de
 * la misma categoría. Primero las del mismo barrio, después las de la misma zona y al final las de cualquier lado; en
 * cada grupo, la que arranca antes. Nunca la misma ficha, nunca algo vencido.
 */
export function loQueSigue(e: AgendaEvent, agenda: readonly AgendaEvent[], today: string, max = MAX_SIGUEN): AgendaEvent[] {
  const barrio = barrioOf(e).toLowerCase();
  const zona = zoneOf(e);
  const nivel = (x: AgendaEvent) => (barrio && barrioOf(x).toLowerCase() === barrio ? 0 : zona && zoneOf(x) === zona ? 1 : 2);
  return agenda
    .filter((x) => x.id !== e.id && x.category === e.category && vigente(x, today))
    .map((x) => ({ x, n: nivel(x), d: nextDate(x, today) }))
    .sort((a, b) => a.n - b.n || a.d.localeCompare(b.d) || a.x.title.localeCompare(b.x.title, 'es'))
    .slice(0, max)
    .map((r) => r.x);
}

/** "Fue el sábado 5 de diciembre de 2026" / "Fue del jueves 3 al domingo 6 de diciembre de 2026": cuándo fue, en pasado. */
export function cuandoFue(e: Pick<AgendaEvent, 'start' | 'end'>): string {
  const anio = e.end.slice(0, 4);
  return e.start === e.end ? `Fue el ${formatLongDay(e.end)} de ${anio}` : `Fue del ${formatLongDay(e.start)} al ${formatLongDay(e.end)} de ${anio}`;
}

/**
 * Fichas terminadas que se siguen buscando como pregunta: el título y la descripción la responden con el dato que publicó
 * la fuente, y la misma respuesta se ve en la ficha. "a que hora es la final de polo": 63 + 37 impr., 0 clics (23/12/2026).
 */
export const RESPUESTAS_TERMINADAS: Readonly<Record<string, { titulos: string[]; descripcion: string; visible: string }>> = {
  'tba-qw6co2': {
    titulos: ['A qué hora fue la final de polo en Palermo: sábado 12/12, 16:30', 'A qué hora fue la final de polo: 12/12, 16:30'],
    descripcion: 'Ya terminó. La final de polo se anunció para el sábado 12 de diciembre de 2026 a las 16:30 en el Campo de Palermo, según Turismo BA. Mirá qué sigue.',
    visible: 'La final se anunció para las 16:30 en el Campo Argentino de Polo, en Palermo, según Turismo BA.',
  },
};

/** Descripción para buscadores de una ficha terminada (≤160): empieza con "Ya terminó" (nunca se corta) y manda a lo que sigue. */
export function descripcionTerminada(e: AgendaEvent): string {
  const respuesta = RESPUESTAS_TERMINADAS[e.id];
  if (respuesta) return respuesta.descripcion;
  const tipo = (CATEGORY_INFO[e.category as Category]?.label ?? e.category).toLowerCase();
  const lugar = e.venue ? ` en ${e.venue.split(' · ')[0]!.trim()}` : e.barrio ? ` en ${e.barrio}` : '';
  const titulo = displayTitle(e.title);
  const cola = 'Mirá qué actividades parecidas siguen en Buenos Aires.';
  const armar = (t: string, detalle: boolean) => `Ya terminó: ${t}${detalle ? ` (${tipo}${lugar})` : ''}. ${cola}`;
  for (const candidata of [`${armar(titulo, true).replace(` ${cola}`, ` ${cuandoFue(e)}. ${cola}`)}`, armar(titulo, true), armar(titulo, false)])
    if (candidata.length <= 160) return candidata;
  const sobra = armar('', false).length;
  return armar(`${titulo.slice(0, 160 - sobra - 1).trimEnd()}…`, false);
}
