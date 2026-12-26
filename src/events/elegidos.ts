// Los 5 elegidos del finde (dueño, 26/12/2026: "la frase en la portada y los 5 elegidos"): con 300 planes cuesta decidir.
// Cada uno responde a una forma de salir ("Si no querés gastar…") y dice por qué. El motivo lo escribe el curador en
// content/agenda/elegidos.json; si falta un finde, o un plan ya pasó o salió de la agenda, se completa con reglas que
// solo dicen lo que el dato confirma (gratis según la fuente, una sola fecha, termina este finde). Nunca un aviso pago.
import archivo from '../../content/agenda/elegidos.json';
import { filterEvents, filterRange, formatDay } from './agenda';
import { estaDestacado } from './destacadoPago';
import { NO_ES_SALIDA } from './destacados';
import { addDays, type AgendaEvent } from './importer';
import { esStandUp } from './standUp';
import { timeLabel, timeOn } from './times';

export const CUANTOS_ELEGIDOS = 5;
export type TipoElegido = 'distinto' | 'musica' | 'gratis' | 'reirse' | 'chicos' | 'ultima' | 'paseo' | 'teatro';

export interface ElegidoEscrito {
  id: string;
  tipo: string;
  /** "Si salís con chicos": para quién o para qué momento es. */
  para: string;
  motivo: string;
}
export interface FindeEscrito {
  finde: string;
  elegidos: readonly ElegidoEscrito[];
}
export interface Elegido extends ElegidoEscrito {
  event: AgendaEvent;
  /** "Sábado, 20 h · Domingo, 19 h": solo los días del finde que quedan. */
  cuando: string;
  /** El primer día del finde en que se hace. */
  dia: string;
}

/** Los días del finde que quedan: el domingo, solo el domingo. */
function dias(today: string): string[] {
  const [desde, hasta] = filterRange('weekend', today);
  return desde === hasta ? [desde] : [desde, hasta];
}

const DIA = (iso: string) => (new Date(`${iso}T12:00:00Z`).getUTCDay() === 6 ? 'Sábado' : 'Domingo');

function cuando(e: AgendaEvent, quedan: readonly string[], today: string): string {
  const suyos = quedan
    .filter((d) => filterEvents([e], d, today).length > 0)
    .map((d) => {
      const info = timeOn(e, d);
      return { dia: DIA(d), hora: info ? timeLabel(info) : '' };
    });
  if (suyos.length === 2 && suyos[0]!.hora === suyos[1]!.hora) return ['Sábado y domingo', suyos[0]!.hora].filter(Boolean).join(', ');
  return suyos.map((s) => [s.dia, s.hora].filter(Boolean).join(', ')).join(' · ');
}

const unaFecha = (e: AgendaEvent) => !e.recurring && e.start === e.end;
const dato = (e: AgendaEvent, base: string) => (unaFecha(e) ? `${base} Tiene una sola fecha en la agenda.` : base);

const REGLAS: ReadonlyArray<{ tipo: TipoElegido; para: string; va: (e: AgendaEvent, hasta: string) => boolean; motivo: (e: AgendaEvent) => string }> = [
  { tipo: 'gratis', para: 'Si no querés gastar en la entrada', va: (e) => e.free === true && e.category !== 'Infantil', motivo: (e) => dato(e, 'Es gratis según la fuente.') },
  { tipo: 'chicos', para: 'Si salís con chicos', va: (e) => e.category === 'Infantil', motivo: (e) => dato(e, e.free === true ? 'Está pensado para chicos y es gratis según la fuente.' : 'Está pensado para chicos.') },
  { tipo: 'reirse', para: 'Si querés reírte', va: (e) => esStandUp(e), motivo: (e) => dato(e, 'Es stand-up en vivo.') },
  { tipo: 'musica', para: 'Si querés música en vivo', va: (e) => e.category === 'Música', motivo: (e) => dato(e, 'Es música en vivo.') },
  {
    tipo: 'ultima',
    para: 'Si no querés que se te pase',
    va: (e, hasta) => !e.recurring && e.end <= hasta && e.start <= addDays(e.end, -7),
    motivo: (e) => `Termina este finde: el último día es el ${formatDay(e.end)}.`,
  },
  { tipo: 'paseo', para: 'Si preferís pasear sin apuro', va: (e) => e.category === 'Feria' || e.category === 'Paseo', motivo: () => 'Vas, das una vuelta y te quedás lo que quieras.' },
  { tipo: 'teatro', para: 'Si querés ir al teatro', va: (e) => e.category === 'Teatro' && !esStandUp(e), motivo: (e) => dato(e, 'Es teatro en vivo.') },
];

/** Hasta cinco planes del finde que queda, cada uno de un tipo y un lugar distintos. Mismo día y mismos datos, mismos cinco. */
export function elegidosDelFinde(events: readonly AgendaEvent[], today: string, findes: readonly FindeEscrito[] = archivo.findes): Elegido[] {
  const quedan = dias(today);
  const hasta = quedan[quedan.length - 1]!;
  const lista = filterEvents(events, 'weekend', today).filter((e) => !estaDestacado(e, today));
  const porId = new Map(lista.map((e) => [e.id, e]));
  const out: Elegido[] = [];
  const sumar = (event: AgendaEvent, x: Omit<ElegidoEscrito, 'id'>) => out.push({ id: event.id, tipo: x.tipo, para: x.para, motivo: x.motivo, event, cuando: cuando(event, quedan, today), dia: quedan.find((d) => filterEvents([event], d, today).length > 0) ?? hasta });

  const escritos = findes.find((f) => f.finde === addDays(hasta, -1))?.elegidos ?? [];
  for (const x of escritos) {
    const event = porId.get(x.id);
    if (event && out.length < CUANTOS_ELEGIDOS && !out.some((o) => o.id === x.id)) sumar(event, x);
  }

  // Lo que tiene fecha propia antes que lo de todas las semanas; con hora antes que sin hora; y el id, para no bailar.
  const conHora = (e: AgendaEvent) => (quedan.some((d) => timeOn(e, d)) ? 0 : 1);
  const orden = [...lista].sort((a, b) => Number(!!a.recurring) - Number(!!b.recurring) || conHora(a) - conHora(b) || a.end.localeCompare(b.end) || a.id.localeCompare(b.id));
  for (const r of REGLAS) {
    if (out.length >= CUANTOS_ELEGIDOS) break;
    if (out.some((o) => o.tipo === r.tipo)) continue;
    const e = orden.find((x) => r.va(x, hasta) && !NO_ES_SALIDA.test(x.title) && !out.some((o) => o.id === x.id || (!!x.venue && o.event.venue === x.venue)));
    if (e) sumar(e, { tipo: r.tipo, para: r.para, motivo: r.motivo(e) });
  }
  return out;
}
