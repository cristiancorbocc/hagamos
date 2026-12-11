// Respuesta directa y preguntas de /agenda/findes-largos (GEO, 11/12/2026), con el calendario de feriados y la agenda
// del día del build. Mismo texto en la página y en el JSON-LD.
import { filterEvents, formatLongDay } from './agenda';
import type { AgendaEvent } from './importer';
import { FERIADOS_ACTUALIZADO, findesLargos, join, plural, rangoCorto, rangoLargo, type FindeLargo } from './findesLargos';
import { FERIADOS_FUENTE } from './fechas';
import type { LandingSummary } from './landingSummary';

const nombres = (f: FindeLargo) => join(f.feriados.map((x) => x.nombre));

/** Cuántas actividades de la agenda caen en ese finde largo (la agenda cubre 90 días: más lejos, null). */
export function actividadesDelFinde(f: FindeLargo, events: readonly AgendaEvent[], today: string): number | null {
  const tope = new Date(`${today}T12:00:00Z`);
  tope.setUTCDate(tope.getUTCDate() + 90);
  if (f.from > tope.toISOString().slice(0, 10)) return null;
  return filterEvents(events, `${f.from}..${f.to}`, today).length;
}

export function findesLargosResumen(events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const lista = findesLargos(today);
  const [primero, segundo, tercero] = lista;
  if (!primero) return null;
  const sig = [segundo, tercero].filter((x): x is FindeLargo => Boolean(x));
  const cierre = primero.aConfirmar ? 'La fecha está calculada con la ley y falta el decreto.' : 'Fuente: calendario oficial de feriados nacionales.';
  const text = `${primero.from <= today ? 'El fin de semana largo en curso' : 'El próximo fin de semana largo'} de Buenos Aires va ${rangoLargo(primero)} de ${primero.to.slice(0, 4)}: ${primero.dias} días libres por ${nombres(primero)}. ${sig.length > 0 ? `Después vienen ${join(sig.map((f) => rangoLargo(f)))}. ` : ''}${cierre}`;
  const hasta = lista[lista.length - 1]!;
  const n = actividadesDelFinde(primero, events, today);
  const aConfirmar = lista.filter((f) => f.aConfirmar);
  const faq: LandingSummary['faq'] = [
    {
      q: '¿Cuándo es el próximo fin de semana largo?',
      a: `${primero.from <= today ? 'Está en curso:' : 'Es'} ${rangoLargo(primero)} de ${primero.to.slice(0, 4)} (${primero.dias} días libres, por ${nombres(primero)}).${n !== null && n > 0 ? ` La agenda tiene ${plural(n, 'actividad', 'actividades')} esos días.` : ''}`,
    },
    {
      q: '¿Cuántos fines de semana largos hay en lo que viene?',
      a: `En el calendario cargado hay ${plural(lista.length, 'fin de semana largo', 'fines de semana largos')} hasta ${formatLongDay(hasta.to)} de ${hasta.to.slice(0, 4)}: ${join(lista.map((f) => `${rangoCorto(f)} de ${f.to.slice(0, 4)}`))}. El calendario se actualizó el ${formatLongDay(FERIADOS_ACTUALIZADO)} de ${FERIADOS_ACTUALIZADO.slice(0, 4)}.`,
    },
    {
      q: '¿Qué hacer en un fin de semana largo en Buenos Aires?',
      a: 'Mirá la agenda de cada finde en esta página (con enlace a la de cada feriado), las escapadas a menos de 4 horas en auto en /escapadas y los planes gratis en /agenda/gratis. Muchos museos y teatros abren igual; confirmá el horario en la fuente de cada actividad.',
    },
    {
      q: '¿Cómo se sabe qué días son feriado?',
      a: `Los feriados y los días no laborables salen del calendario oficial (${FERIADOS_FUENTE}). Un día no laborable no es feriado: el sector público no trabaja y el privado decide.${aConfirmar.length > 0 ? ` ${plural(aConfirmar.length, 'fin de semana largo tiene', 'fines de semana largos tienen')} una fecha calculada con la ley que todavía espera el decreto.` : ''}`,
    },
  ];
  return { text, faq };
}
