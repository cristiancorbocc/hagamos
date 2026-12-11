// Fines de semana largos (GEO, 11/12/2026): la búsqueda general "finde largo" que no tenía página. Se arman con el
// calendario de feriados (content/feriados-ar.json, fuente argentina.gob.ar): una racha de 3 días libres seguidos o más
// que incluye un feriado o un día no laborable y toca un sábado o un domingo. Nada se adivina: lo que está sin decreto se
// marca "a confirmar". /agenda/findes-largos no pisa las páginas de cada fecha (/agenda/navidad, etc.): las enlaza.
import FERIADOS from '../../content/feriados-ar.json';
import { FECHAS, estadoFecha, type FechaEspecial } from './fechas';

export const FINDES_LARGOS_PATH = '/agenda/findes-largos';
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const join = (items: string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);
export const FINDES_LARGOS_TITLE = 'Fines de semana largos en Buenos Aires';

interface DiaLibre {
  fecha: string;
  nombre: string;
  tipo: string;
  confirmado: boolean;
}

export interface FindeLargo {
  /** Primer y último día libre (AAAA-MM-DD). */
  from: string;
  to: string;
  /** Cantidad de días libres seguidos. */
  dias: number;
  /** Feriados y días no laborables de la racha, con su nombre corto. */
  feriados: Array<{ fecha: string; nombre: string; tipo: string }>;
  /** Alguno es día no laborable (el sector privado decide) o su fecha sigue sin decreto: se avisa. */
  noLaborable: boolean;
  aConfirmar: boolean;
}

const DIAS_LIBRES = (FERIADOS as unknown as { dias: DiaLibre[] }).dias;
export const FERIADOS_ACTUALIZADO = (FERIADOS as unknown as { actualizado: string }).actualizado;

const sumar = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const esFinde = (iso: string) => [0, 6].includes(new Date(`${iso}T12:00:00Z`).getUTCDay());
/** "Paso a la Inmortalidad del General Güemes (17/6 cae jueves…)" → sin la aclaración entre paréntesis. */
const nombreCorto = (n: string) => n.replace(/\s*\(.*$/, '').trim();

/** Los fines de semana largos que todavía no terminaron, en orden (solo con el calendario cargado). */
export function findesLargos(today: string, dias: readonly DiaLibre[] = DIAS_LIBRES): FindeLargo[] {
  const feriados = new Map(dias.map((d) => [d.fecha, d]));
  if (feriados.size === 0) return [];
  const ultimo = [...feriados.keys()].sort().pop()!;
  const libre = (iso: string) => feriados.has(iso) || esFinde(iso);
  const rachas: FindeLargo[] = [];
  let d = sumar(today, -3);
  const limite = sumar(ultimo, 3);
  while (d <= limite) {
    if (libre(d) && !libre(sumar(d, -1))) {
      let to = d;
      while (libre(sumar(to, 1))) to = sumar(to, 1);
      const largo = Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${d}T12:00:00Z`)) / 86_400_000) + 1;
      const enRacha: DiaLibre[] = [];
      for (let x = d; x <= to; x = sumar(x, 1)) if (feriados.has(x)) enRacha.push(feriados.get(x)!);
      if (largo >= 3 && enRacha.length > 0 && to >= today) {
        rachas.push({
          from: d,
          to,
          dias: largo,
          feriados: enRacha.map((f) => ({ fecha: f.fecha, nombre: nombreCorto(f.nombre), tipo: f.tipo })),
          noLaborable: enRacha.some((f) => f.tipo === 'no_laborable'),
          aConfirmar: enRacha.some((f) => !f.confirmado),
        });
      }
      d = sumar(to, 1);
    } else d = sumar(d, 1);
  }
  return rachas;
}

const MES = new Intl.DateTimeFormat('es-AR', { month: 'long', timeZone: 'UTC' });
const dia = (iso: string) => Number(iso.slice(8));
const mes = (iso: string) => MES.format(new Date(`${iso}T12:00:00Z`));
const SEMANA = new Intl.DateTimeFormat('es-AR', { weekday: 'long', timeZone: 'UTC' });
const dow = (iso: string) => SEMANA.format(new Date(`${iso}T12:00:00Z`));

/** "del sábado 26 al lunes 28 de diciembre" / "del sábado 27 de febrero al lunes 1 de marzo". */
export function rangoLargo(f: Pick<FindeLargo, 'from' | 'to'>): string {
  return mes(f.from) === mes(f.to)
    ? `del ${dow(f.from)} ${dia(f.from)} al ${dow(f.to)} ${dia(f.to)} de ${mes(f.to)}`
    : `del ${dow(f.from)} ${dia(f.from)} de ${mes(f.from)} al ${dow(f.to)} ${dia(f.to)} de ${mes(f.to)}`;
}

/** Fechas especiales con página propia cuyo día cae dentro del finde largo y hoy se pueden enlazar (las que tocan en los próximos 45 días). */
export function fechasDelFinde(f: Pick<FindeLargo, 'from' | 'to'>, today: string): FechaEspecial[] {
  return FECHAS.filter((x) => !x.finde && estadoFecha(x, today) === 'cercana' && x.dates.some((d) => d >= f.from && d <= f.to));
}

/** El rango "AAAA-MM-DD..AAAA-MM-DD" que entiende filterEvents. */
export const cuandoDeFinde = (f: Pick<FindeLargo, 'from' | 'to'>) => `${f.from}..${f.to}`;

/** "26 al 28 de diciembre" / "27 de febrero al 1 de marzo". */
export const rangoCorto = (f: Pick<FindeLargo, 'from' | 'to'>): string =>
  mes(f.from) === mes(f.to) ? `${dia(f.from)} al ${dia(f.to)} de ${mes(f.to)}` : `${dia(f.from)} de ${mes(f.from)} al ${dia(f.to)} de ${mes(f.to)}`;
