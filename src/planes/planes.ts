// Landings de intención por barrio (/planes/palermo-gratis, /planes/san-telmo-lluvia): responden búsquedas como
// "qué hacer gratis en Palermo" o "qué hacer en San Telmo si llueve" con datos reales del sitio: lugares de la guía
// (src/places/places.ts) y actividades vigentes de la agenda. Regla anti página flaca: solo existe (se publica y se
// indexa) la combinación que tiene al menos MIN_PLANES planes en el build.
import { filterEvents, sortByNext } from '../events/agenda';
import { addDays, normalize, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { barrioOf, barrioSlug } from '../events/zones';
import { PLACES, groupOf, type Place, type PlaceKind } from '../places/places';

export const PLANES_PATH = '/planes';
export const MIN_PLANES = 4;
/** La agenda que cuenta: lo que hay en los próximos 30 días. */
const AGENDA_DAYS = 30;

export type Intencion = 'gratis' | 'lluvia' | 'con-chicos' | 'de-noche';

/** Lugares bajo techo: sirven si llueve (los parques, paseos, ferias, terrazas y miradores, no). */
const BAJO_TECHO: readonly PlaceKind[] = ['Museo', 'Cultura', 'Teatro', 'Café y bar', 'Bar notable', 'Coctelería', 'Restaurante', 'Milonga', 'Música en vivo', 'Experiencia', 'Parrilla', 'Bodegón', 'Pizzería', 'Café de especialidad', 'Cervecería', 'Stand-up', 'Peña', 'Boliche', 'Juegos', 'Clases'];
const AGENDA_BAJO_TECHO = new Set(['Teatro', 'Cine', 'Exposición', 'Danza']);

export interface IntencionInfo {
  /** Para chips y migas: "Gratis", "Si llueve"… */
  label: string;
  /** h1 */
  title: (barrio: string) => string;
  /** Título para buscadores (sin la marca). */
  seoTitle: (barrio: string, n: number) => string;
  /** Respuesta directa (primer párrafo). */
  lead: (barrio: string, places: number, events: number) => string;
  place: (p: Place) => boolean;
  event: (e: AgendaEvent) => boolean;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const parts = (places: number, events: number) =>
  [places > 0 ? plural(places, 'lugar de la guía', 'lugares de la guía') : '', events > 0 ? plural(events, 'actividad de la agenda', 'actividades de la agenda') : ''].filter(Boolean).join(' y ');

export const INTENCIONES: Record<Intencion, IntencionInfo> = {
  gratis: {
    label: 'Gratis',
    title: (b) => `Qué hacer gratis en ${b}`,
    seoTitle: (b, n) => `Qué hacer gratis en ${b}: ${n} planes sin entrada`,
    lead: (b, pl, ev) =>
      `En ${b} hay ${parts(pl, ev)} sin entrada: espacios públicos abiertos y actividades que la fuente informa como gratuitas. Es la lista para salir sin gastar; antes de ir, confirmá días y horarios en la fuente.`,
    place: (p) => p.free === true,
    event: (e) => e.free === true,
  },
  lluvia: {
    label: 'Si llueve',
    title: (b) => `Qué hacer en ${b} si llueve`,
    seoTitle: (b, n) => `Qué hacer en ${b} con lluvia: ${n} planes bajo techo`,
    lead: (b, pl, ev) =>
      `Si llueve en ${b}, tenés ${parts(pl, ev)} bajo techo: museos, centros culturales, teatro, cafés y lugares para comer o tomar algo. Ninguno depende del clima; confirmá días y horarios en la fuente antes de salir.`,
    place: (p) => BAJO_TECHO.includes(p.kind),
    event: (e) => AGENDA_BAJO_TECHO.has(e.category),
  },
  'con-chicos': {
    label: 'Con chicos',
    title: (b) => `Qué hacer con chicos en ${b}`,
    seoTitle: (b, n) => `Qué hacer con chicos en ${b}: ${n} planes en familia`,
    lead: (b, pl, ev) =>
      `Para ir con chicos en ${b} hay ${parts(pl, ev)} pensados también para familias: lugares para correr, mirar y jugar, y actividades infantiles con fecha. Confirmá días y horarios en la fuente antes de ir.`,
    place: (p) => p.kids === true,
    event: (e) => e.category === 'Infantil',
  },
  'de-noche': {
    label: 'De noche',
    title: (b) => `Qué hacer de noche en ${b}`,
    // Un número chico (Belgrano: 4) espanta más de lo que ayuda: 121 apariciones y 1 clic (SA-09, 22/12/2026).
    seoTitle: (b, n) => `Qué hacer de noche en ${b}: ${n >= 10 ? `${n} ` : ''}bares y lugares para salir`,
    lead: (b, pl) =>
      `Para salir de noche en ${b} hay ${plural(pl, 'lugar elegido', 'lugares elegidos')} en nuestra guía: bares, coctelerías, música en vivo, milongas y lugares para seguir la noche. Cambian seguido: confirmá en el sitio de cada uno si abre ese día.`,
    place: (p) => groupOf(p.kind) === 'noche',
    event: () => false,
  },
};

export const INTENCION_IDS = Object.keys(INTENCIONES) as Intencion[];

export const planPath = (barrio: string, intencion: Intencion) => `${PLANES_PATH}/${barrioSlug(barrio)}-${intencion}`;

/** Barrios de la Ciudad que tienen lugares en la guía (las escapadas no). */
export const PLAN_BARRIOS: readonly string[] = [...new Set(PLACES.filter((p) => p.zone !== 'Escapadas').map((p) => p.barrio))].sort((a, b) => a.localeCompare(b, 'es'));

export interface PlanSet {
  barrio: string;
  intencion: Intencion;
  places: Place[];
  events: AgendaEvent[];
}

/** Lugares y actividades (próximos 30 días, lo más cercano primero) de un barrio que cumplen la intención. */
export function planSet(barrio: string, intencion: Intencion, events: readonly AgendaEvent[], today: string = todayInBuenosAires()): PlanSet {
  const info = INTENCIONES[intencion];
  const key = normalize(barrio);
  const end = addDays(today, AGENDA_DAYS);
  const places = PLACES.filter((p) => p.zone !== 'Escapadas' && normalize(p.barrio) === key && info.place(p));
  const soon = filterEvents(events, 'all', today).filter((e) => e.start <= end && normalize(barrioOf(e)) === key && info.event(e));
  return { barrio, intencion, places, events: sortByNext(soon, today) };
}

export const planCount = (s: PlanSet) => s.places.length + s.events.length;

/** Todas las combinaciones barrio + intención con planes suficientes en este build. */
export function planSets(events: readonly AgendaEvent[], today: string = todayInBuenosAires()): PlanSet[] {
  return PLAN_BARRIOS.flatMap((b) => INTENCION_IDS.map((i) => planSet(b, i, events, today))).filter((s) => planCount(s) >= MIN_PLANES);
}

/** /planes/<barrio>-<intención> → barrio e intención (o null si la ruta no corresponde a ninguno). */
export function planFromSlug(slug: string): { barrio: string; intencion: Intencion } | null {
  for (const intencion of INTENCION_IDS) {
    if (!slug.endsWith(`-${intencion}`)) continue;
    const b = slug.slice(0, -(intencion.length + 1));
    const barrio = PLAN_BARRIOS.find((x) => barrioSlug(x) === b);
    if (barrio) return { barrio, intencion };
  }
  return null;
}

/** Preguntas frecuentes armadas con los datos (también van al JSON-LD FAQPage). */
export function planFaq(s: PlanSet): Array<{ q: string; a: string }> {
  const info = INTENCIONES[s.intencion];
  const names = s.places.slice(0, 6).map((p) => p.name);
  const faq = [{ q: `¿${info.title(s.barrio)}?`, a: `${names.length > 0 ? `${names.join(', ')}${s.places.length > names.length ? ', entre otros' : ''}.` : ''}${s.events.length > 0 ? ` Además, la agenda tiene ${plural(s.events.length, 'actividad', 'actividades')} en los próximos 30 días.` : ''}`.trim() }];
  if (s.intencion === 'gratis') faq.push({ q: `¿Los planes gratis de ${s.barrio} necesitan reserva?`, a: 'Los espacios públicos no. Algunas actividades gratuitas de la agenda piden retirar entrada antes: está indicado en la fuente de cada una.' });
  if (s.intencion === 'lluvia') faq.push({ q: `¿Qué museos o lugares bajo techo hay en ${s.barrio}?`, a: `${s.places.filter((p) => p.kind === 'Museo' || p.kind === 'Cultura').map((p) => p.name).join(', ') || 'En la guía tenemos sobre todo lugares para comer y tomar algo'}. Para días de lluvia en toda la ciudad, mirá la guía de planes con lluvia.` });
  faq.push({ q: '¿Los horarios y precios están confirmados?', a: 'No publicamos precios ni horarios garantizados porque cambian seguido: cada plan enlaza a su fuente oficial para confirmarlos antes de ir.' });
  return faq;
}
