// Foto de cada actividad de la agenda. Si la sede es conocida, la foto real de la sede; si no, una foto
// ilustrativa del tipo de actividad (y se dice que es ilustrativa). Todas de Wikimedia Commons, con crédito en /lugares.
// Nunca fotos de la fuente de la agenda (sus derechos no están claros) ni generadas por IA.
import type { AgendaEvent, Category } from '../events/importer';
import { PHOTO_CREDITS_ID, placePhotoSrc } from '../places/places';

export interface EventPhoto {
  src: string;
  /** true = foto del tipo de actividad, no de la sede. */
  illustrative: boolean;
}

const extra = (id: string) => `/fotos/${id}.webp`;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Sedes conocidas: patrón sobre el nombre de la sede → foto. El orden importa (lo más específico primero). */
const VENUES: ReadonlyArray<readonly [RegExp, string]> = [
  [/palacio libertad/, extra('palacio-libertad')],
  [/teatro colon/, placePhotoSrc('teatro-colon')],
  [/san martin/, extra('teatro-san-martin')],
  [/cervantes/, extra('cervantes')],
  [/usina del arte/, placePhotoSrc('usina-del-arte')],
  [/centro cultural recoleta/, placePhotoSrc('centro-cultural-recoleta')],
  [/planetario/, placePhotoSrc('planetario')],
  [/museo (de arte )?moderno/, extra('museo-moderno')],
  [/movistar arena/, extra('movistar-arena')],
  [/konex/, placePhotoSrc('konex')],
  [/malba/, placePhotoSrc('malba')],
  [/proa/, placePhotoSrc('proa')],
  [/bellas artes/, placePhotoSrc('bellas-artes')],
  [/mercado (de )?san telmo/, placePhotoSrc('mercado-san-telmo')],
  [/manzana de las luces/, placePhotoSrc('manzana-de-las-luces')],
  [/jardin japones/, placePhotoSrc('jardin-japones')],
  [/jardin botanico/, placePhotoSrc('jardin-botanico')],
  [/rosedal/, placePhotoSrc('rosedal')],
  [/reserva ecologica/, placePhotoSrc('reserva-costanera-sur')],
  [/parque lezama/, placePhotoSrc('parque-lezama')],
  [/parque centenario/, placePhotoSrc('parque-centenario')],
  [/ciencias naturales/, placePhotoSrc('museo-ciencias-naturales')],
  [/quinquela/, placePhotoSrc('quinquela')],
];

const BY_CATEGORY: Record<Category, string> = {
  Teatro: extra('cervantes'),
  Música: extra('sala-sinfonica'),
  Cine: extra('gaumont'),
  Danza: extra('tango'),
  Fiesta: extra('obelisco'),
  Infantil: placePhotoSrc('planetario'),
  Exposición: placePhotoSrc('bellas-artes'),
  Feria: placePhotoSrc('feria-san-telmo'),
  Gastronomía: placePhotoSrc('mercado-san-telmo'),
  Deporte: placePhotoSrc('museo-pasion-boquense'),
  Paseo: placePhotoSrc('caminito'),
  Otros: extra('obelisco'),
};

export function eventPhoto(e: Pick<AgendaEvent, 'venue' | 'category'>): EventPhoto {
  const venue = norm(e.venue ?? '');
  const hit = venue ? VENUES.find(([re]) => re.test(venue)) : undefined;
  if (hit) return { src: hit[1], illustrative: false };
  return { src: BY_CATEGORY[e.category as Category] ?? extra('obelisco'), illustrative: true };
}

export const PHOTO_CREDITS_HREF = `/lugares#${PHOTO_CREDITS_ID}`;
