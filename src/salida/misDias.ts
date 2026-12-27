// "Mis días en Buenos Aires" (dueño, 27/12/2026), en español e inglés: se eligen fecha de llegada y cantidad de días, y
// sale un plan día por día. Cada día usa un recorrido ya escrito y verificado (src/places/recorridos.ts, traducido en
// walksEn.ts) en su mejor día de la semana, más una actividad con fecha de la agenda cerca de ahí. Determinístico: el
// mismo link da el mismo plan mientras la agenda no cambie. Sin precios ni horarios garantizados.
import { displayTitle, occursBetween } from '../events/agenda';
import { addDays, type AgendaEvent } from '../events/importer';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { PLACE_COORDS } from '../places/coords';
import { PLACE_HOURS, esFeriado } from '../places/horarios';
import { distanceKm, type LatLng } from '../places/nearby';
import { RECORRIDOS, type Recorrido } from '../places/recorridos';
import { NOT_AN_OUTING, fitsMomento } from './plan';

export const MIS_DIAS_PATH = '/mis-dias';
export const MY_DAYS_PATH = '/en/my-days';
export const MIS_DIAS_TITLE = 'Mis días en Buenos Aires: el plan día por día';
export const MY_DAYS_TITLE = 'Buenos Aires itinerary planner: your days, day by day';
export const MIS_DIAS_DESCRIPTION = 'Elegí cuándo llegás y cuántos días te quedás: te armamos un recorrido a pie por día y algo de la agenda para cada noche. Gratis y sin registrarte.';
export const MY_DAYS_DESCRIPTION = 'Pick your arrival date and how many days you have: a walk for each day and something from the live agenda for each night. Free, no sign-up.';
export const MAX_DIAS = RECORRIDOS.length;

export const MIS_DIAS_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  { q: '¿Cuántos días hacen falta para conocer Buenos Aires?', a: 'Con tres días se llega a lo más conocido: el centro histórico, Recoleta y Palermo, o San Telmo y La Boca si hay un domingo en el medio. Con cinco o más entran también Puerto Madero, Belgrano y Núñez.' },
  { q: '¿Cómo se arma el plan?', a: 'Cada día lleva un recorrido a pie por una zona distinta, ubicado en el día de la semana que más le conviene, y una actividad de la agenda que ocurre ese día y queda cerca. La agenda se actualiza todos los días.' },
  { q: '¿Puedo cambiarlo y mandarlo?', a: 'Sí. Podés cambiar la actividad de cada noche, mandar el plan por WhatsApp o guardarlo en Mi lista. No hace falta registrarse.' },
];
export const MY_DAYS_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  { q: 'How many days do you need in Buenos Aires?', a: 'Three days cover the best-known areas: the historic center, Recoleta and Palermo, or San Telmo and La Boca if your trip includes a Sunday. With five or more you can add Puerto Madero, Belgrano and Núñez.' },
  { q: 'How is the itinerary built?', a: 'Each day has a walk through a different area, placed on the weekday that suits it best, plus an event from our agenda that happens that day and is close by. The agenda is updated every day.' },
  { q: 'Are opening hours guaranteed?', a: 'No. We flag places that, according to their source, do not open on that weekday, but always check the official website before you go.' },
];

/** Del más pedido al menos: los primeros entran aunque sean pocos días. */
const ORDEN = ['centro-historico', 'recoleta', 'palermo-verde', 'san-telmo-y-la-boca', 'puerto-madero-y-costanera-sur', 'belgrano', 'river-plate-y-nunez'];
const recorridos = [...RECORRIDOS].sort((a, b) => ORDEN.indexOf(a.slug) - ORDEN.indexOf(b.slug));

export interface MisDiasInput {
  desde: string;
  dias: number;
}

export function misDiasFromQuery(search: string, today: string): MisDiasInput {
  const q = new URLSearchParams(search);
  const d = q.get('desde') ?? '';
  const valida = /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T12:00:00Z`)) && new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d && d >= today && d <= addDays(today, 365);
  const n = Number(q.get('dias'));
  return { desde: valida ? d : today, dias: Number.isInteger(n) && n >= 1 && n <= MAX_DIAS ? n : 3 };
}
export const misDiasToQuery = (i: MisDiasInput) => `?desde=${i.desde}&dias=${i.dias}`;

const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Según su fuente, ese día no abre. Sin horario cargado no se dice nada. */
export function cierraEseDia(id: string, day: string): boolean {
  const h = PLACE_HOURS[id];
  if (id === 'feria-san-telmo') return weekday(day) !== 0;
  if (!h) return false;
  return esFeriado(day) ? h.feriados === 'cierra' : !h.dias[weekday(day)];
}

/** Qué tan bien cae un recorrido ese día: su mejor día suma y cada parada cerrada resta. */
function encaje(r: Recorrido, day: string): number {
  const w = weekday(day);
  const finde = w === 0 || w === 6;
  const mejor = /^Domingo/.test(r.bestDay) ? (w === 0 ? 4 : 0) : /^Sábado o domingo/.test(r.bestDay) ? (finde ? 2 : 0) : 0;
  return mejor - r.stops.filter((s) => cierraEseDia(s.place, day)).length;
}

/** Un recorrido por día, sin repetir. Con pocos días quedan los principales; San Telmo entra si hay un domingo. */
export function repartir(desde: string, dias: number): Recorrido[] {
  const fechas = Array.from({ length: dias }, (_, i) => addDays(desde, i));
  let mejor: { puntos: number; r: Recorrido[] } | null = null;
  const probar = (r: Recorrido[], puntos: number) => {
    if (r.length === dias) {
      if (!mejor || puntos > mejor.puntos) mejor = { puntos, r };
      return;
    }
    const day = fechas[r.length]!;
    recorridos.forEach((x, i) => {
      if (!r.includes(x)) probar([...r, x], puntos + encaje(x, day) - i * 1.5);
    });
  };
  probar([], 0);
  return (mejor as { puntos: number; r: Recorrido[] } | null)?.r ?? [];
}

const puntoDe = (e: AgendaEvent): LatLng | null => (e.lat !== null && e.lng !== null ? [e.lat, e.lng] : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null);
const NOCHE = new Set(['Música', 'Teatro', 'Fiesta', 'Feria', 'Gastronomía']);
const KM_MAX = 6;

/** Actividades de esa noche cerca del recorrido: primero las que tienen fecha propia, después las más cercanas. */
export function nochesDe(r: Recorrido, day: string, events: readonly AgendaEvent[], usadas: ReadonlySet<string>, max = 5): AgendaEvent[] {
  const paradas = r.stops.flatMap((s) => (PLACE_COORDS[s.place] ? [PLACE_COORDS[s.place]!] : []));
  const salas = new Set<string>();
  return events
    .filter((e) => !usadas.has(e.id) && NOCHE.has(e.category) && !NOT_AN_OUTING.test(e.title) && occursBetween(e, day, day) && fitsMomento(e, day, 'noche'))
    .flatMap((e) => {
      const p = puntoDe(e);
      const d = p ? Math.min(...paradas.map((x) => distanceKm(p, x))) : Infinity;
      return d <= KM_MAX ? [{ e, d }] : [];
    })
    .sort((a, b) => Number(Boolean(a.e.recurring)) - Number(Boolean(b.e.recurring)) || Math.round(a.d) - Math.round(b.d) || displayTitle(a.e.title).localeCompare(displayTitle(b.e.title), 'es'))
    .filter(({ e }) => !salas.has(venueKey(e.venue)) && Boolean(salas.add(venueKey(e.venue))))
    .slice(0, max)
    .map((x) => x.e);
}

export interface Dia {
  fecha: string;
  recorrido: Recorrido;
  noches: AgendaEvent[];
}

export function misDias(input: MisDiasInput, events: readonly AgendaEvent[]): Dia[] {
  const usadas = new Set<string>();
  return repartir(input.desde, input.dias).map((recorrido, i) => {
    const fecha = addDays(input.desde, i);
    const noches = nochesDe(recorrido, fecha, events, usadas);
    noches.forEach((e) => usadas.add(e.id));
    return { fecha, recorrido, noches };
  });
}
