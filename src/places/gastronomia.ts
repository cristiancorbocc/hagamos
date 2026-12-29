// Gastronomía de la guía (dueño, 09/12/2026: «Estamos muy flojos en planes de bares, restaurantes, cafés y pizzería.
// Necesito que tengamos opciones más robustas con ciertos filtros»). Rubros, sellos y ocasiones para filtrar /lugares,
// y los sellos de cada lugar con su fuente abierta. Proceso diario: docs/PLAN_GASTRONOMIA.md. Nada sale de Google Maps.
// Solo importa tipos de places.ts: places.ts usa GASTRO_KINDS para "Comer y beber" sin dependencias circulares.
import type { Place, PlaceKind } from './places';

export type RubroId = 'restaurantes' | 'parrillas' | 'bodegones' | 'pizzerias' | 'cafes' | 'bares' | 'heladerias';

export interface Rubro {
  id: RubroId;
  label: string;
  kinds: readonly PlaceKind[];
}

/** Rubros de "Comer y beber". Un lugar puede estar en dos: un bar notable es café y bar a la vez. */
export const RUBROS: readonly Rubro[] = [
  { id: 'restaurantes', label: 'Restaurantes', kinds: ['Restaurante'] },
  { id: 'parrillas', label: 'Parrillas', kinds: ['Parrilla'] },
  { id: 'bodegones', label: 'Bodegones', kinds: ['Bodegón'] },
  { id: 'pizzerias', label: 'Pizzerías', kinds: ['Pizzería'] },
  { id: 'cafes', label: 'Cafés', kinds: ['Café de especialidad', 'Café y bar', 'Bar notable'] },
  { id: 'bares', label: 'Bares', kinds: ['Bar notable', 'Café y bar', 'Coctelería', 'Cervecería', 'Terraza'] },
  { id: 'heladerias', label: 'Heladerías', kinds: ['Heladería'] },
];

/** Los tipos de lugar que son gastronomía: los que entran en "Comer y beber" (también los bares, que además son noche). */
export const GASTRO_KINDS: ReadonlySet<PlaceKind> = new Set(RUBROS.flatMap((r) => r.kinds));

export const esGastronomia = (p: Pick<Place, 'kind'>): boolean => GASTRO_KINDS.has(p.kind);

export const enRubro = (p: Pick<Place, 'kind'>, r: RubroId): boolean => RUBROS.some((x) => x.id === r && x.kinds.includes(p.kind));

export type SelloId = 'michelin' | 'ranking' | 'iconico' | 'notable';

export interface Sello {
  id: SelloId;
  label: string;
  /** Quién lo da (se lee en la ficha). */
  quien: string;
  /** La lista completa, abierta. Los rankings no tienen una sola: cada lugar lleva la suya. */
  fuente?: string;
}

const MICHELIN_2026 = 'https://www.cronista.com/clase/gourmet/la-ciudad-celebro-a-los-58-restaurantes-distinguidos-por-la-guia-michelin-2026/';
const NOTABLES = 'https://boletinoficial.buenosaires.gob.ar/normativaba/norma/844726';
const ICONICOS = 'https://turismo.buenosaires.gob.ar/es/categoria-general/restaurante-ic%C3%B3nico';
const TOP_PIZZA_2026 = 'https://www.50toppizza.it/50-top-pizza-latin-america-2026-leggera-pizza-napoletana-is-the-best-pizzeria-in-latin-america-for-the-year-2026/';

/** Sellos que valen, en orden de peso (el primero que tenga un lugar es el que va en su tarjeta). Solo listas abiertas y con fecha. */
export const SELLOS: readonly Sello[] = [
  { id: 'michelin', label: 'Guía Michelin', quien: 'Guía Michelin Buenos Aires 2026: estrellas, Bib Gourmand y recomendados', fuente: MICHELIN_2026 },
  { id: 'ranking', label: 'Ranking internacional', quien: 'Rankings internacionales con edición y puesto, como 50 Top Pizza' },
  { id: 'iconico', label: 'Restaurante Icónico', quien: 'La Ciudad de Buenos Aires y la AHRCC, a restaurantes con historia', fuente: ICONICOS },
  { id: 'notable', label: 'Bar Notable', quien: 'La Ciudad de Buenos Aires: Catálogo de Cafés, Bares, Billares y Confiterías Notables (Resolución 1225/2026)', fuente: NOTABLES },
];

export const selloInfo = (id: SelloId): Sello => SELLOS.find((s) => s.id === id)!;

export interface SelloDe {
  sello: SelloId;
  /** La distinción exacta y su edición ("Bib Gourmand, Guía Michelin 2026"). */
  detalle: string;
  /** Fuente propia; si falta, vale la de la lista del sello. */
  fuente?: string;
  /** Cómo se lee en la tarjeta, si no alcanza con el nombre del sello ("Bib Gourmand", "50 Top Pizza"). */
  corto?: string;
}

const bib: SelloDe = { sello: 'michelin', detalle: 'Bib Gourmand, Guía Michelin 2026', corto: 'Bib Gourmand' };
const estrella: SelloDe = { sello: 'michelin', detalle: 'Una estrella, Guía Michelin 2026', corto: 'Estrella Michelin' };
const dosEstrellas: SelloDe = { sello: 'michelin', detalle: 'Dos estrellas, Guía Michelin 2026', corto: 'Dos estrellas Michelin' };
const fichaMichelin = (slug: string) => `https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/${slug}`;
const recomendado: SelloDe = { sello: 'michelin', detalle: 'Recomendado, Guía Michelin 2026' };
const iconico: SelloDe = { sello: 'iconico', detalle: 'Restaurante Icónico de Buenos Aires' };
const notable: SelloDe = { sello: 'notable', detalle: 'Bar Notable de la Ciudad de Buenos Aires' };

/**
 * Sellos de cada lugar (verificados el 09/12/2026). Los de tipo "Bar notable" tienen el suyo siempre (ver `sellosDe`):
 * acá van los de otro tipo que están en el catálogo y el resto de los sellos. Se renuevan con cada edición (ver
 * docs/PLAN_GASTRONOMIA.md): un sello vencido se saca, no se deja.
 */
export const SELLOS_DE: Readonly<Record<string, readonly SelloDe[]>> = {
  // Guía Michelin Buenos Aires 2026 (ceremonia del 30/07/2026): las cinco con estrella (todas en la guía; dueño, 09/12/2026),
  // recomendados con nombre en la fuente y los 11 Bib Gourmand.
  aramburu: [{ ...dosEstrellas, fuente: fichaMichelin('aramburu') }],
  'don-julio': [estrella],
  trescha: [estrella],
  crizia: [{ ...estrella, fuente: fichaMichelin('crizia') }],
  han: [{ ...estrella, fuente: fichaMichelin('han') }],
  anchoita: [recomendado],
  'nika-club-omakase': [{ ...recomendado, fuente: fichaMichelin('nika-club-omakase') }],
  'uni-omakase': [{ ...recomendado, fuente: fichaMichelin('uni-omakase') }],
  'jose-el-carnicero': [recomendado],
  'osaka-buenos-aires': [recomendado],
  'fogon-asado': [recomendado],
  sacro: [recomendado],
  'narda-comedor': [recomendado],
  'nino-gordo': [recomendado],
  mishiguene: [recomendado],
  '4ta-pared': [recomendado],
  'gran-dabbang': [{ sello: 'ranking', detalle: 'Puesto 20 en The 50 Best Restaurants Latin America 2026', fuente: 'https://www.theworlds50best.com/latinamerica/en/the-list/Gran-Dabbang.html', corto: '50 Best' }],
  'casa-veltri': [recomendado],
  'casa-palanti': [recomendado],
  ness: [recomendado],
  presencia: [recomendado],
  sorrento: [iconico],
  'el-preferido-de-palermo': [recomendado],
  acido: [bib],
  'ajo-negro': [{ ...bib, fuente: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/ajo-negro-mar-de-tapas' }],
  anafe: [bib],
  'bis-bistro': [bib],
  caseros: [{ ...bib, fuente: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/caseros' }],
  chuchu: [bib],
  'garabato-bistro': [bib],
  'la-alacena-trattoria': [bib],
  mengano: [bib],
  'mn-santa-ines': [bib],
  reliquia: [bib],
  // 50 Top Pizza Latinoamérica 2026.
  'atte-pizzeria': [{ sello: 'ranking', detalle: 'Puesto 14 en 50 Top Pizza Latinoamérica 2026', fuente: TOP_PIZZA_2026, corto: '50 Top Pizza' }],
  'siamo-nel-forno': [{ sello: 'ranking', detalle: 'Puesto 21 en 50 Top Pizza Latinoamérica 2026', fuente: 'https://www.50toppizza.it/referenza/siamo-nel-forno-2026/', corto: '50 Top Pizza' }],
  // Restaurantes Icónicos (24 en la lista de septiembre de 2026).
  albamonte: [iconico],
  'cerveceria-lopez': [iconico],
  chiquilin: [iconico],
  'el-globo': [iconico],
  'estilo-campo': [iconico],
  'el-imparcial': [iconico],
  'el-puentecito': [iconico],
  'el-tropezon': [iconico],
  'il-matterello': [iconico],
  'la-brigada': [iconico],
  miramar: [iconico, notable],
  'oviedo-restaurante': [iconico],
  pucara: [iconico],
  'piegari-ristorante': [iconico],
  'marcelo-restaurante': [iconico],
  tancat: [iconico],
  'zum-edelweiss': [iconico],
  'puerto-cristal': [iconico],
  happening: [iconico],
  'el-mirasol-de-boedo': [iconico],
  'la-estancia-asador-criollo': [iconico],
  'spiagge-di-napoli': [iconico],
  // Bares Notables que en la guía son de otro tipo.
  'cafe-tortoni': [notable],
  'homero-manzi': [notable],
  'el-viejo-buzon': [notable],
  'cafe-roma-balvanera': [{ ...notable, fuente: 'https://turismo.buenosaires.gob.ar/es/gastronomico/cafe-roma-balvanera' }],
  'almacen-bar-lavalle': [notable],
  'lobby-bar-alvear': [notable],
  'bar-plaza-dorrego': [notable],
  'bar-quintino': [notable],
  'bar-cabildo-de-buenos-aires': [notable],
  'cafe-tabac': [notable],
  'celta-bar': [notable],
  'claridges-bar': [notable],
  'bar-imperio-savoy': [notable],
  'le-caravelle': [notable],
  'ocho-esquinas': [notable],
  'stylo-cafe': [notable],
  'the-new-brighton': [notable],
  'watsons-belgrano': [notable],
  // El anexo oficial da la misma dirección que la ficha (21/12/2026).
  'el-tokio': [notable],
  'el-buzon': [notable],
  'el-faro': [notable],
  paulin: [notable],
  'el-simbolo': [notable],
  'bar-don-juan': [notable],
  'cafe-de-la-u': [notable],
  'cafe-olimpo': [notable],
  'bar-del-glorias': [notable],
  'el-coleccionista': [notable],
  'bar-bidou': [notable],
};

/** Sellos de un lugar, del más pesado al más liviano. */
export function sellosDe(p: Pick<Place, 'id' | 'kind'>): readonly SelloDe[] {
  const propios = SELLOS_DE[p.id] ?? [];
  const todos = p.kind === 'Bar notable' && !propios.some((s) => s.sello === 'notable') ? [...propios, notable] : propios;
  const peso = (s: SelloDe) => SELLOS.findIndex((x) => x.id === s.sello);
  return [...todos].sort((a, b) => peso(a) - peso(b));
}

/** El sello que va en la tarjeta, uno solo y el más pesado (en los de tipo "Bar notable" no hace falta: el tipo ya lo dice). */
export function selloDeTarjeta(p: Pick<Place, 'id' | 'kind'>): string | null {
  const s = sellosDe(p).find((x) => !(x.sello === 'notable' && p.kind === 'Bar notable'));
  return s ? (s.corto ?? selloInfo(s.sello).label) : null;
}

export type OcasionId = 'chicos' | 'clasicos';

/** Ocasiones que salen de datos de la guía, nunca de opiniones sin fuente. */
export const OCASIONES: readonly { id: OcasionId; label: string }[] = [
  { id: 'chicos', label: 'Con chicos' },
  { id: 'clasicos', label: 'Clásicos porteños' },
];

/** Con chicos: los que el curador marcó así. Clásicos porteños: los que la Ciudad reconoce como Bar Notable o Restaurante Icónico. */
export function ocasionesDe(p: Pick<Place, 'id' | 'kind' | 'kids'>): OcasionId[] {
  const clasico = sellosDe(p).some((s) => s.sello === 'notable' || s.sello === 'iconico');
  return [...(p.kids ? (['chicos'] as const) : []), ...(clasico ? (['clasicos'] as const) : [])];
}

/** Filtros de "Comer y beber" en /lugares ('all' = sin filtro). El barrio va con su nombre, como en PLACES. */
export interface GastroFiltro {
  rubro: RubroId | 'all';
  barrio: string;
  sello: SelloId | 'all';
  ocasion: OcasionId | 'all';
}

export const SIN_FILTRO_GASTRO: GastroFiltro = { rubro: 'all', barrio: 'all', sello: 'all', ocasion: 'all' };

export function pasaGastro(p: Place, f: GastroFiltro): boolean {
  return (
    esGastronomia(p) &&
    (f.rubro === 'all' || enRubro(p, f.rubro)) &&
    (f.barrio === 'all' || p.barrio === f.barrio) &&
    (f.sello === 'all' || sellosDe(p).some((s) => s.sello === f.sello)) &&
    (f.ocasion === 'all' || ocasionesDe(p).includes(f.ocasion))
  );
}

/** Cuántos filtros de gastronomía hay puestos (el rubro no cuenta: está a la vista, no en el panel). */
export const gastroActivos = (f: GastroFiltro): number => [f.barrio, f.sello, f.ocasion].filter((x) => x !== 'all').length;

export interface CoberturaBarrio {
  barrio: string;
  zona: string;
  /** Lugares de comer y beber (cada uno una vez, aunque cuente en dos rubros). */
  total: number;
  rubros: Record<RubroId, number>;
}

export interface CoberturaGastro {
  total: number;
  rubros: Record<RubroId, number>;
  sellos: Record<SelloId, number>;
  /** Los barrios de la Ciudad con lugares en la guía (sin escapadas), del que tiene menos comer y beber al que tiene más. */
  barrios: CoberturaBarrio[];
}

/** Cobertura de comer y beber: la tanda diaria arranca por los barrios y rubros con menos (scripts/gastronomia-cobertura.mjs). */
export function coberturaGastro(places: readonly Place[]): CoberturaGastro {
  const ceros = () => Object.fromEntries(RUBROS.map((r) => [r.id, 0])) as Record<RubroId, number>;
  const barrios = new Map<string, CoberturaBarrio>();
  for (const p of places) if (p.zone !== 'Escapadas' && !barrios.has(p.barrio)) barrios.set(p.barrio, { barrio: p.barrio, zona: p.zone, total: 0, rubros: ceros() });
  const rubros = ceros();
  const sellos = Object.fromEntries(SELLOS.map((s) => [s.id, 0])) as Record<SelloId, number>;
  let total = 0;
  for (const p of places.filter(esGastronomia)) {
    total++;
    const b = barrios.get(p.barrio);
    if (b) b.total++;
    for (const r of RUBROS) {
      if (!enRubro(p, r.id)) continue;
      rubros[r.id]++;
      if (b) b.rubros[r.id]++;
    }
    for (const s of new Set(sellosDe(p).map((x) => x.sello))) sellos[s]++;
  }
  return { total, rubros, sellos, barrios: [...barrios.values()].sort((a, b) => a.total - b.total || a.barrio.localeCompare(b.barrio, 'es')) };
}
