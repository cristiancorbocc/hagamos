// Direcciones y links de lugares, sin la lista completa (que se carga aparte): lo usa la primera visita.
export const placePhotoSrc = (id: string) => `/lugares/${id}.webp`;
export const PHOTO_CREDITS_ID = 'creditos-fotos';
/** Página de créditos de fotos (antes al pie de /lugares; ver PhotoCreditsPage). */
export const PHOTO_CREDITS_PATH = '/creditos-fotos';
export const PLACES_PATH = '/lugares';
/** Página propia de un lugar y de un barrio. */
export const placePath = (id: string) => `${PLACES_PATH}/${id}`;
export const barrioPath = (slug: string) => `/barrios/${slug}`;

/** Link a mapas: por nombre y barrio (o la búsqueda propia del lugar). */
export function placeMapUrl(p: { name: string; barrio: string; zone: string; mapQuery?: string }): string {
  const where = p.zone === 'Escapadas' ? '' : ', Ciudad de Buenos Aires';
  const q = p.mapQuery ? `${p.mapQuery}${p.mapQuery.includes(',') ? '' : where}` : `${p.name}, ${p.barrio}${where}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** Foto exacta de un lugar (la suya o una ilustrativa propia); null si no tiene: va una de referencia (`useCardImage`). */
export const placeImage = (p: { id: string; photo?: false; photoIllustrative?: true }) => (p.photo !== false ? { src: placePhotoSrc(p.id), illustrative: Boolean(p.photoIllustrative) } : null);
