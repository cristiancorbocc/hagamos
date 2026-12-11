// Escapadas en inglés (/en/day-trips; auditoría PRO-04, 10/12/2026). Sale solo de los datos de cada escapada: el nombre
// tal como está en su ficha, el tiempo y la distancia en auto, para qué sirve (día, finde, finde largo), si tiene laguna
// o río, si se llega también sin auto, el partido y la provincia, y el link a su ficha en castellano. Nada traducido a
// mano que pueda quedar viejo: el curador suma escapadas todos los días y esta página las toma solas.
// Liviano a propósito: lo usan la página (que se baja aparte) y el build (meta.ts, llms.txt).

import { EN_PLACE_SLUGS } from '../places/enIds';
import { ESCAPADAS, lugarDe, provinciaDe, sinAuto, type Agua, type Duracion, type Escapada, type Transporte } from './escapadas';

export const EN_DAY_TRIPS_PATH = '/en/day-trips';
export const EN_DAY_TRIPS_TITLE = 'Day trips from Buenos Aires';

/** Para qué sirve, como lo busca quien viaja. */
export const DURATION_EN: Record<Duracion, string> = { dia: 'Day trip', finde: 'Weekend', 'finde-largo': 'Long weekend' };
export const WATER_EN: Record<Agua, string> = { laguna: 'Lake', rio: 'River' };
/** Sin auto: para quien visita la ciudad, micro y colectivo son “bus”. */
const TRANSPORT_EN: Record<Transporte, string> = { tren: 'train', micro: 'bus', colectivo: 'bus', lancha: 'boat' };

/** Minutos redondeados a 5, como en la ficha (`tiempoLabel`): el tránsito cambia todo. */
const rounded = (min: number) => Math.max(5, Math.round(min / 5) * 5);

/** “25 min”, “1 h 30 min”, “2 hours”: el mismo redondeo que la ficha en castellano. */
export function driveTimeEn(min: number): string {
  const m = rounded(min);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} ${h === 1 ? 'hour' : 'hours'}`;
}

/** “Buenos Aires Province”, “Santa Fe Province”. */
export const provinceEn = (e: Pick<Escapada, 'partido'>) => `${provinciaDe(e)} Province`;

/** “a”, “a and b”, “a, b and c” (o con “or”). */
const joinWith = (words: readonly string[], conj: 'and' | 'or') =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} ${conj} ${words[words.length - 1]}`;
export const orList = (words: readonly string[]) => joinWith(words, 'or');

/** Cómo se llega sin auto, sin repetir: “train”, “bus”, “boat”. */
export function transportEn(e: Pick<Escapada, 'llegar'>): string[] {
  return [...new Set(sinAuto(e).map((t) => TRANSPORT_EN[t]))];
}

/** Etiquetas de la escapada: para qué sirve y si tiene laguna o río. */
export const tagsEn = (e: Pick<Escapada, 'duracion' | 'agua'>) => [...e.duracion.map((d) => DURATION_EN[d]), ...(e.agua ? [WATER_EN[e.agua]] : [])];

/** Un lugar de la escapada con ficha en inglés (/en/places/<id>), si lo hay. */
export const enPlaceOf = (e: Pick<Escapada, 'lugares'>) => e.lugares?.find((id) => EN_PLACE_SLUGS.includes(id));

/** Tramos de tiempo en auto, del más cerca al más lejos (el control de calidad deja todo en 4 horas o menos). */
const BANDS = [
  { id: 'under-an-hour', label: 'Under an hour', from: 0, below: 60 },
  { id: '1-to-2-hours', label: '1 to 2 hours', from: 60, below: 120 },
  { id: '2-to-4-hours', label: '2 to 4 hours', from: 120, below: Infinity },
] as const;

export interface DayTrips {
  total: number;
  /** Cuántas sirven para ir y volver en el día, cuántas tienen laguna o río y cuántas se alcanzan también sin auto. */
  dayTrips: number;
  water: number;
  noCar: number;
  /** Todas, de la más cerca a la más lejos. */
  trips: Escapada[];
  sections: Array<{ id: string; label: string; trips: Escapada[] }>;
  /** La fecha de la última verificación (AAAA-MM-DD). */
  checked: string;
}

/** Las escapadas por tiempo en auto, con sus números. */
export function dayTrips(all: readonly Escapada[] = ESCAPADAS): DayTrips {
  const trips = [...all].sort((a, b) => a.minutos - b.minutos);
  return {
    total: trips.length,
    dayTrips: trips.filter((e) => e.duracion.includes('dia')).length,
    water: trips.filter((e) => e.agua).length,
    noCar: trips.filter((e) => sinAuto(e).length > 0).length,
    trips,
    sections: BANDS.map((b) => ({ id: b.id, label: b.label, trips: trips.filter((e) => rounded(e.minutos) >= b.from && rounded(e.minutos) < b.below) })).filter(
      (s) => s.trips.length > 0,
    ),
    checked: trips.reduce((max, e) => (e.verified > max ? e.verified : max), ''),
  };
}

/** Descripción para buscadores y llms.txt, con los números de hoy. */
export function dayTripsDescription(d: DayTrips): string {
  return `${d.total} day trips from Buenos Aires within 4 hours by car, closest first: drive times, lakes and rivers, and ${d.noCar} you can reach by train, bus or boat.`;
}

/** Un pedazo de respuesta: texto en inglés o un nombre en castellano, que la página marca con `lang="es"`. */
export type FaqPart = string | { es: string };
/** `a` es el texto entero (JSON-LD); `parts`, el mismo texto con los nombres en castellano aparte (la página). */
export interface DayTripFaq {
  q: string;
  a: string;
  parts: FaqPart[];
}

const es = (text: string): FaqPart => ({ es: text });
const faqItem = (q: string, parts: FaqPart[]): DayTripFaq => ({
  q,
  a: parts.map((p) => (typeof p === 'string' ? p : p.es)).join(''),
  parts,
});

/** Hasta seis nombres, tal como están en su ficha, y “and N more”. */
function names(list: readonly Escapada[], max = 6): FaqPart[] {
  const shown = list.slice(0, max);
  const parts: FaqPart[] = [];
  shown.forEach((e, i) => {
    if (i > 0) parts.push(i === shown.length - 1 && list.length <= max ? ' and ' : ', ');
    parts.push(es(e.nombre));
  });
  if (list.length > max) parts.push(` and ${list.length - max} more`);
  return parts;
}

/**
 * Preguntas frecuentes, armadas con los datos: la página y su JSON-LD dicen lo mismo. Los nombres van aparte para que
 * la página los marque en castellano (el lector de pantalla los lee bien y el control de ortografía en inglés no los
 * toma por erratas: cambian todos los días con el curador).
 */
export function dayTripsFaq(d: DayTrips): DayTripFaq[] {
  const [closest] = d.trips;
  if (!closest) return [];
  const underHour = d.trips.filter((e) => e !== closest && rounded(e.minutos) < 60);
  const noCar = d.trips.filter((e) => sinAuto(e).length > 0);
  const faq = [
    faqItem('What is the closest day trip from Buenos Aires?', [
      es(closest.nombre),
      ' (',
      es(lugarDe(closest)),
      `), about ${driveTimeEn(closest.minutos)} by car from the Obelisco without traffic.`,
      ...(underHour.length > 0 ? [' Also under an hour away: ', ...names(underHour), '.'] : []),
    ]),
  ];
  if (noCar.length > 0)
    faq.push(
      faqItem('Which day trips from Buenos Aires can you do without a car?', [
        `${noCar.length} of them can also be reached by ${orList([...new Set(noCar.flatMap((e) => transportEn(e)))])}: `,
        ...names(noCar),
        '. Each page says how to get there; check the route before you go.',
      ]),
    );
  return faq;
}
