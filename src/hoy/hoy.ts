// Contenido de /hoy/<barrio>: tres salidas de dos paradas (mañana, tarde y noche) armadas con "Elegí por mí" para la
// fecha de hoy en Buenos Aires, una salida gratis si hay, la agenda de hoy en el barrio y preguntas con respuesta
// directa (GEO/AEO). Se regenera en cada build (la importación diaria de las 03:30 publica) y en el navegador se
// vuelve a armar con la fecha real, así nunca muestra un "hoy" viejo.
// Verdad: los lugares no tienen horario garantizado ("confirmalo en la fuente"); una actividad entra solo con
// horario de hoy en su fuente (regla del decisor).

import { displayTitle, filterEvents, formatLongDay } from '../events/agenda';
import { normalize, type AgendaEvent } from '../events/importer';
import { PLACES } from '../places/places';
import { decidir, type Decision } from '../salida/decisor';

export type FranjaId = 'manana' | 'tarde' | 'noche' | 'gratis';

export interface Franja {
  id: FranjaId;
  titulo: string;
  /** Hora de Buenos Aires para la que se arma la salida. */
  hora: string;
  /** Las actividades de la agenda tienen que empezar antes de esta hora. */
  hasta: string;
  gratis: boolean;
}

export const FRANJAS: readonly Franja[] = [
  { id: 'manana', titulo: 'A la mañana', hora: '10:30', hasta: '13:00', gratis: false },
  { id: 'tarde', titulo: 'A la tarde', hora: '16:00', hasta: '19:30', gratis: false },
  { id: 'noche', titulo: 'A la noche', hora: '20:30', hasta: '23:59', gratis: false },
  { id: 'gratis', titulo: 'Sin gastar', hora: '15:00', hasta: '19:30', gratis: true },
];

export interface HoyFranja {
  franja: Franja;
  d: Decision;
}

export interface HoyBarrio {
  barrio: string;
  today: string;
  franjas: HoyFranja[];
  /** Actividades de la agenda con fecha hoy en el barrio. */
  eventos: AgendaEvent[];
  /** Lugares gratis del barrio según su fuente. */
  gratis: string[];
}

/** "2026-12-06" → "domingo 6 de diciembre". */
export const fechaHoy = formatLongDay;

const enBarrio = (b: string | undefined, barrio: string) => b !== undefined && normalize(b) === normalize(barrio);

/** Arma el día del barrio. Las franjas no repiten paradas entre sí; la que no se puede armar, no aparece. */
export function hoyEn(barrio: string, events: readonly AgendaEvent[], today: string): HoyBarrio {
  const usados = new Set<string>();
  const franjas: HoyFranja[] = [];
  for (const franja of FRANJAS) {
    const now = new Date(`${today}T${franja.hora}:00-03:00`);
    for (let seed = 0; seed < 12; seed++) {
      const d = decidir({ audience: 'any', gratis: franja.gratis, barrio, clima: null, now, seed, hasta: franja.hasta }, events);
      if (!d) break;
      const ids = d.stops.map((s) => `${s.stop.k}:${s.stop.id}`);
      if (ids.some((id) => usados.has(id))) continue;
      ids.forEach((id) => usados.add(id));
      franjas.push({ franja, d });
      break;
    }
  }
  return {
    barrio,
    today,
    franjas,
    eventos: filterEvents(events, 'today', today).filter((e) => enBarrio(e.barrio, barrio)),
    gratis: PLACES.filter((p) => p.barrio === barrio && p.free).map((p) => p.name),
  };
}

const lista = (xs: readonly string[]) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
const par = (f: HoyFranja) => `${f.d.stops[0].title} y ${f.d.stops[1].title}`;

/** Preguntas con respuesta directa de 40 a 60 palabras (las mismas en pantalla y en el JSON-LD). */
export function hoyFaq(h: HoyBarrio): Array<{ q: string; a: string }> {
  const fecha = fechaHoy(h.today);
  const salidas = h.franjas.filter((f) => f.franja.id !== 'gratis');
  const out: Array<{ q: string; a: string }> = [];
  if (salidas.length) {
    out.push({
      q: `¿Qué hacer hoy en ${h.barrio}?`,
      a: `Hoy, ${fecha}: ${salidas.map((f) => `${f.franja.titulo.toLowerCase()}, ${par(f)}`).join('; ')}. Son dos paradas a menos de 20 minutos a pie; confirmá horarios en la fuente.`,
    });
  }
  out.push({
    q: `¿Hay actividades hoy en ${h.barrio}?`,
    a: h.eventos.length
      ? `Sí. Hoy hay ${h.eventos.length} ${h.eventos.length === 1 ? 'actividad' : 'actividades'} en la agenda de ${h.barrio}: ${lista(h.eventos.slice(0, 3).map((e) => displayTitle(e.title)))}${h.eventos.length > 3 ? ', entre otras' : ''}. Cada una tiene su fuente oficial; revisá ahí fecha, horario y entradas antes de salir.`
      : `Hoy no encontramos actividades con fecha en ${h.barrio} en nuestra agenda, que se actualiza todos los días con fuentes oficiales. Igual podés armar la salida con los lugares de la guía o mirar la agenda completa de la ciudad para hoy.`,
  });
  out.push({
    q: `¿Qué hay gratis en ${h.barrio}?`,
    a: h.gratis.length
      ? `Según su fuente, en ${h.barrio} son gratis ${lista(h.gratis.slice(0, 4))}${h.gratis.length > 4 ? `, entre ${h.gratis.length} lugares` : ''}. Algunos piden reserva o cambian sus condiciones en feriados: confirmalo en la fuente antes de ir.`
      : `En nuestra guía no hay lugares de ${h.barrio} marcados como gratis por su fuente. Mirá la agenda gratis de la ciudad: todos los días sumamos actividades sin costo con su fuente oficial.`,
  });
  out.push({
    q: '¿Cómo se arman estas salidas?',
    a: 'Con reglas fijas, sin publicidad: dos paradas de nuestra guía de lugares verificados o de la agenda del día, a menos de 20 minutos a pie entre sí. De día no proponemos bares y de noche no proponemos parques. Una actividad entra solo si su fuente da horario para hoy.',
  });
  return out;
}

/** Lo que va en la imagen para compartir de /hoy/<barrio> (la dibuja scripts/og-finde.mjs en cada build). */
export const hoyOgPath = (slug: string) => `/og/hoy-${slug}.png`;
export function hoyOg(h: HoyBarrio): { top: string; label: string; picks: Array<{ title: string; venue: string }> } {
  return {
    top: `Hoy en ${h.barrio}`,
    label: fechaHoy(h.today),
    picks: h.franjas.slice(0, 3).map((f) => ({ title: par(f), venue: `${f.franja.titulo} · ${f.d.minutes} min a pie entre las dos` })),
  };
}
