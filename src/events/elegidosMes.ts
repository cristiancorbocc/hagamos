// Los elegidos del mes (dueño y UX, 26/12/2026): seis planes de /agenda/<mes> en tres grupos, con el porqué de cada uno.
// Los escribe el curador en content/agenda/elegidos.json (`meses`). Acá no se completa nada con reglas: sin motivo propio
// no es un elegido. Sale solo lo que terminó, lo que ya no está en la agenda y lo pago; con menos de cuatro, no hay bloque.
import archivo from '../../content/agenda/elegidos.json';
import { formatDates, formatDayFrom } from './agenda';
import { estaDestacado } from './destacadoPago';
import type { AgendaEvent } from './importer';
import { MONTHS, monthEvents, monthRange } from './month';

export type GrupoMes = 'cierran' | 'chicos' | 'noche';
export const GRUPOS_MES: ReadonlyArray<{ id: GrupoMes; titulo: (mes: string) => string }> = [
  { id: 'cierran', titulo: () => 'Antes de que cierren' },
  { id: 'chicos', titulo: () => 'Con chicos en vacaciones' },
  { id: 'noche', titulo: (mes) => `Para una noche de ${mes}` },
];
export const MINIMO_MES = 4;

export interface MesEscrito {
  mes: string;
  elegidos: ReadonlyArray<{ id: string; grupo: string; motivo: string }>;
}
export interface ElegidoMes {
  event: AgendaEvent;
  cuando: string;
  motivo: string;
}

/** 'enero'. */
export const soloMes = (ym: string) => MONTHS[Number(ym.slice(5, 7)) - 1]!;

/** Con muchos días sueltos, de cuándo a cuándo: la lista entera está en la ficha. */
function cuando(e: AgendaEvent, ym: string, today: string): string {
  const [desde, hasta] = monthRange(ym, today);
  const dias = e.days?.filter((d) => d >= desde && d <= hasta);
  // Sin cierre confirmado, `end` es solo hasta dónde hay fechas publicadas: se dice así.
  if (!dias && e.start <= today) return `${e.cierre ? 'Hasta' : 'Con fechas hasta'} el ${formatDayFrom(e.end, today)}`;
  if (e.cierre && e.start <= today) return `Hasta el ${formatDayFrom(e.end, today)}`;
  if (dias && dias.length > 4) return `Del ${formatDayFrom(dias[0]!, today)} al ${formatDayFrom(dias[dias.length - 1]!, today)}`;
  return formatDates(dias?.length ? { ...e, days: dias } : e, today);
}

export function elegidosDelMes(events: readonly AgendaEvent[], ym: string, today: string, meses: readonly MesEscrito[] = archivo.meses): Array<{ id: GrupoMes; titulo: string; planes: ElegidoMes[] }> {
  const porId = new Map(monthEvents(events, ym, today).map((e) => [e.id, e]));
  const vivos = (meses.find((m) => m.mes === ym)?.elegidos ?? []).flatMap((x) => {
    const event = porId.get(x.id);
    // "Antes de que cierren" exige el cierre confirmado por la fuente.
    if (!event || estaDestacado(event, today) || (x.grupo === 'cierran' && !event.cierre)) return [];
    return [{ grupo: x.grupo, event, motivo: x.motivo, cuando: cuando(event, ym, today) }];
  });
  if (vivos.length < MINIMO_MES) return [];
  return GRUPOS_MES.map((g) => ({ id: g.id, titulo: g.titulo(soloMes(ym)), planes: vivos.filter((x) => x.grupo === g.id) })).filter((g) => g.planes.length > 0);
}
