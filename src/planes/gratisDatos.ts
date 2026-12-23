// Datos propios (tanda 3 de la auditoría SEO/AEO, 22/12/2026): cuántos planes gratis hay en cada barrio y en cada finde.
// Se cuentan solos en cada publicación con lo que ya está en el sitio, así la tabla nunca dice un número viejo.
import { filterEvents, filterRange } from '../events/agenda';
import { addDays, normalize, type AgendaEvent } from '../events/importer';
import { barrioOf } from '../events/zones';
import { PLACES } from '../places/places';

export const GRATIS_DATOS_SLUG = 'gratis-por-barrio';
export const GRATIS_DATOS_PATH = `/planes/${GRATIS_DATOS_SLUG}`;
export const GRATIS_DATOS_TITULO = 'Planes gratis en Buenos Aires, barrio por barrio';
/** Los mismos 30 días que miran las listas de /planes. */
export const GRATIS_DIAS = 30;
const FINDES = 6;

export interface GratisBarrio {
  barrio: string;
  /** Lugares de la guía sin entrada (plazas, parques, museos…): sirven cualquier día que abran. */
  lugares: number;
  /** Actividades gratis de la agenda con alguna función en los próximos 30 días. */
  actividades: number;
  total: number;
}
export interface GratisFinde {
  desde: string;
  hasta: string;
  gratis: number;
  /** Todas las actividades de ese finde, gratis o no. */
  todas: number;
}
export interface GratisDatos {
  barrios: GratisBarrio[];
  findes: GratisFinde[];
  lugares: number;
  actividades: number;
  /** Actividades gratis cuya fuente no dice el barrio: cuentan en el total de la Ciudad y en ningún barrio. */
  sinBarrio: number;
}

export function gratisDatos(events: readonly AgendaEvent[], today: string): GratisDatos {
  const lugares = PLACES.filter((p) => p.zone !== 'Escapadas' && p.free === true);
  const actividades = filterEvents(events, `${today}..${addDays(today, GRATIS_DIAS)}`, today).filter((e) => e.free === true);
  const filas = new Map<string, GratisBarrio>();
  const fila = (barrio: string) => {
    const clave = normalize(barrio);
    const f = filas.get(clave) ?? { barrio, lugares: 0, actividades: 0, total: 0 };
    filas.set(clave, f);
    f.total += 1;
    return f;
  };
  for (const p of lugares) fila(p.barrio).lugares += 1;
  let sinBarrio = 0;
  for (const e of actividades) {
    const barrio = barrioOf(e);
    if (barrio) fila(barrio).actividades += 1;
    else sinBarrio += 1;
  }
  const [primero, fin] = filterRange('weekend', today);
  const findes = Array.from({ length: FINDES }, (_, i) => {
    const hasta = addDays(fin, 7 * i);
    // Un domingo, el finde en curso es solo ese día; los que siguen, enteros.
    const desde = i === 0 ? primero : addDays(hasta, -1);
    const lista = filterEvents(events, `${desde}..${hasta}`, today);
    return { desde, hasta, gratis: lista.filter((e) => e.free === true).length, todas: lista.length };
  });
  return {
    barrios: [...filas.values()].sort((a, b) => b.total - a.total || a.barrio.localeCompare(b.barrio, 'es')),
    findes,
    lugares: lugares.length,
    actividades: actividades.length,
    sinBarrio,
  };
}

/** Respuesta directa: la misma en la página, en la descripción para buscadores y en los datos abiertos. */
export function gratisResumen(d: GratisDatos): string {
  const top = d.barrios.slice(0, 3).map((b) => `${b.barrio} (${b.total})`);
  const finde = d.findes[0]!;
  return `Hoy hay ${d.lugares + d.actividades} planes gratis en la Ciudad: ${d.lugares} lugares sin entrada y ${d.actividades} actividades con fecha en los próximos ${GRATIS_DIAS} días. Los barrios con más son ${top.slice(0, -1).join(', ')} y ${top[top.length - 1]}. Este finde hay ${finde.gratis} actividades gratis.`;
}

export const GRATIS_METODO = [
  'Lugares: los de nuestra guía que se visitan sin pagar entrada (plazas, parques, reservas, museos y centros culturales).',
  `Actividades: las de la agenda con alguna función en los próximos ${GRATIS_DIAS} días y que la fuente informa como gratuitas. Si la fuente no lo dice, no la contamos.`,
  'Una actividad que se repite varios días cuenta una sola vez en su barrio, y una vez en cada finde en que tiene función.',
  'Los findes más lejanos suman actividades a medida que las salas las anuncian: el número de hoy es un piso.',
] as const;
