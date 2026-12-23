// Zonas de la Ciudad para filtrar la agenda (“cerca de casa”). Agrupación propia y aproximada
// de los 48 barrios oficiales; las salas sin barrio informado se ubican por su nombre.

import { normalize } from './importer.ts';

export const ZONES = ['Centro', 'Palermo y Chacarita', 'Norte', 'Sur', 'Oeste'] as const;
export type Zone = (typeof ZONES)[number];

const BARRIO_ZONE: Record<string, Zone> = {
  'san nicolas': 'Centro',
  monserrat: 'Centro',
  retiro: 'Centro',
  'puerto madero': 'Centro',
  balvanera: 'Centro',
  'san cristobal': 'Centro',
  palermo: 'Palermo y Chacarita',
  chacarita: 'Palermo y Chacarita',
  colegiales: 'Palermo y Chacarita',
  'villa crespo': 'Palermo y Chacarita',
  recoleta: 'Norte',
  belgrano: 'Norte',
  nunez: 'Norte',
  saavedra: 'Norte',
  coghlan: 'Norte',
  'villa urquiza': 'Norte',
  'villa ortuzar': 'Norte',
  'villa pueyrredon': 'Norte',
  'san telmo': 'Sur',
  'la boca': 'Sur',
  barracas: 'Sur',
  constitucion: 'Sur',
  'parque patricios': 'Sur',
  'nueva pompeya': 'Sur',
  almagro: 'Oeste',
  boedo: 'Oeste',
  caballito: 'Oeste',
  flores: 'Oeste',
  floresta: 'Oeste',
  'parque chacabuco': 'Oeste',
  'parque chas': 'Oeste',
  paternal: 'Oeste',
  'la paternal': 'Oeste',
  agronomia: 'Oeste',
  'villa del parque': 'Oeste',
  'villa devoto': 'Oeste',
  'villa general mitre': 'Oeste',
  'villa santa rita': 'Oeste',
  'monte castro': 'Oeste',
  'villa real': 'Oeste',
  versalles: 'Oeste',
  'villa luro': 'Oeste',
  'velez sarsfield': 'Oeste',
  liniers: 'Oeste',
  mataderos: 'Oeste',
  'parque avellaneda': 'Oeste',
  'villa lugano': 'Oeste',
  'villa riachuelo': 'Oeste',
  'villa soldati': 'Oeste',
};

/** Salas conocidas → barrio (datos públicos de cada sala). */
const VENUE_BARRIO: Array<[RegExp, string]> = [
  [/teatro san martin|presidente alvear|teatro colon|centro cultural kirchner|\bcck\b/, 'San Nicolás'],
  [/casa de la cultura/, 'Monserrat'],
  [/teatro regio/, 'Chacarita'],
  [/teatro sarmiento|planetario/, 'Palermo'],
  [/de la ribera|usina del arte/, 'La Boca'],
  [/el plata/, 'Mataderos'],
  [/centro cultural recoleta/, 'Recoleta'],
];

/** Barrio de una sala por su nombre, o '' si no la conocemos. */
export function barrioForVenue(venue: string): string {
  const v = normalize(venue);
  return VENUE_BARRIO.find(([re]) => re.test(v))?.[1] ?? '';
}

/** Ya resueltos: la agenda pregunta por el mismo barrio y la misma sala cientos de veces al abrir (SA-08, 22/12/2026). */
const RESUELTOS = new Map<string, string>();

/** Barrio de una actividad, tal como se muestra (informado por la fuente o deducido de la sala). '' si no se sabe. */
export function barrioOf(e: { barrio: string; venue: string }): string {
  const clave = `${e.barrio}|${e.venue}`;
  let barrio = RESUELTOS.get(clave);
  if (barrio === undefined) {
    const b = (e.barrio || barrioForVenue(e.venue)).trim();
    // Algunas fuentes ponen “CABA” en lugar del barrio: no es un barrio.
    barrio = BARRIO_ZONE[normalize(b)] ? b : '';
    RESUELTOS.set(clave, barrio);
  }
  return barrio;
}

/** Zona a la que pertenece un barrio (por nombre, sin importar tildes). */
export const zoneOfBarrio = (barrio: string): Zone | null => BARRIO_ZONE[normalize(barrio)] ?? null;

/** Slug de un barrio para la dirección: “San Nicolás” → “san-nicolas”. */
export const barrioSlug = (barrio: string) => normalize(barrio).replace(/\s+/g, '-');

/** Zona de una actividad: por barrio informado o, si falta, por la sala. */
export function zoneOf(e: { barrio: string; venue: string }): Zone | null {
  const barrio = barrioOf(e);
  return barrio ? zoneOfBarrio(barrio) : null;
}
