// La ficha en Lugares de la sala de una actividad (23/12/2026): 145 fichas de la agenda ofrecían su propia sala en
// "Combinar con algo cerca" porque solo se miraba la lista escrita a mano para las fotos (VENUE_FICHAS).
import { fichaDeSala } from '../photos/eventPhoto';
import { PLACES, type Place } from '../places/places';
import { normalize } from './importer';

export const claveSala = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, ' ').trim();
/** Lo que está antes de " - ", " — ", " · ", "|", "/", "(" o ",": "Teatro Ciego - Palermo" → "Teatro Ciego". */
export const nombreCorto = (venue: string) => venue.split(/\s+[-—·/|]\s+|\s*[(,]/)[0]!;

/** Cómo escriben las fuentes algunas salas que en Lugares tienen otro nombre. */
const ALIAS: Readonly<Record<string, string>> = {
  'club villa malcom': 'club-villa-malcolm',
  'humboldt 1358': 'humboldt-sala-palermo',
  'tramway historico de buenos aires': 'tranvia-historico-de-caballito',
};

// Un nombre que usan dos lugares no alcanza para saber cuál es: queda afuera.
const POR_NOMBRE = new Map<string, Place | null>();
for (const p of PLACES) POR_NOMBRE.set(claveSala(p.name), POR_NOMBRE.has(claveSala(p.name)) ? null : p);

/** Primero por el nombre exacto (nunca por parecido) y, si no, por la lista de las fotos. */
export function lugarDeSala(venue: string): Place | undefined {
  if (!venue) return undefined;
  // Cada ficha de Lugares pregunta por cientos de salas (25/12/2026): se resuelve una vez por nombre.
  if (!YA_VISTAS.has(venue)) YA_VISTAS.set(venue, buscar(venue));
  return YA_VISTAS.get(venue);
}
const YA_VISTAS = new Map<string, Place | undefined>();
function buscar(venue: string): Place | undefined {
  const id = ALIAS[claveSala(venue)];
  return (id ? PLACES.find((p) => p.id === id) : undefined) ?? POR_NOMBRE.get(claveSala(venue)) ?? POR_NOMBRE.get(claveSala(nombreCorto(venue))) ?? PLACES.find((p) => p.id === fichaDeSala(venue));
}
