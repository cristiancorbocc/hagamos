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

/** Zona de una actividad: por barrio informado o, si falta, por la sala. */
export function zoneOf(e: { barrio: string; venue: string }): Zone | null {
  const barrio = normalize(e.barrio || barrioForVenue(e.venue));
  return BARRIO_ZONE[barrio] ?? null;
}
