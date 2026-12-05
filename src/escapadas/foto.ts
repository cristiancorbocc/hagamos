import { PLACES } from '../places/places';
import { placePhotoSrc } from '../places/paths';
import type { Escapada } from './escapadas';
import { ESCAPADA_PHOTOS } from './photos';

/** Foto de un lugar del sitio que queda ahí (fotos con licencia y crédito en /lugares). */
export const fotoDe = (e: Escapada) => (e.lugares ?? []).map((id) => PLACES.find((p) => p.id === id)).find((p) => p && p.photo !== false && !p.photoIllustrative);

/** Foto de la escapada: la propia (Wikimedia Commons, public/escapadas) o la de un lugar de la guía que queda ahí. */
export const fotoEscapada = (e: Escapada): string | null => {
  if (ESCAPADA_PHOTOS[e.slug]) return `/escapadas/${e.slug}.webp`;
  const p = fotoDe(e);
  return p ? placePhotoSrc(p.id) : null;
};

/** Foto que no es del lugar sino de algo parecido (cuando no hay una libre del lugar): se avisa siempre. */
export const fotoIlustrativa = (e: Escapada) => Boolean(ESCAPADA_PHOTOS[e.slug] && ILUSTRATIVAS.has(e.slug));

/** Gancho: la primera oración del lead. */
export const gancho = (e: Escapada) => `${e.lead.split('. ')[0]!.replace(/\.$/, '')}.`;

/** Escapadas con foto ilustrativa (no del lugar): scripts/escapadas-photos.json las marca con "ilustrativa". */
export const ILUSTRATIVAS: ReadonlySet<string> = new Set(['campanopolis']);
