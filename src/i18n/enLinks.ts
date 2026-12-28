// Links del cuerpo de una página en inglés (auditoría PRO-04, 10/12/2026): quien lee en inglés no cae en castellano sin
// aviso. Si la página tiene par en inglés, el link va ahí (ficha /en/places, recorrido /en/walks, la semana, Escapadas,
// la guía traducida); si no, sigue a la de castellano y quien dibuja el link lo dice y le pone hrefLang="es".
// Lo usan las guías en inglés (BlogPage), en un solo lugar para todos sus links. Se carga con el blog, no en la portada.
import { postBySlug } from '../blog/posts';
import { EN_PLACE_SLUGS } from '../places/enIds';
import { WALK_SLUGS, isEnglishPath } from './langSwitch';

export interface EnLink {
  /** Adónde va el link. */
  to: string;
  /** La página de destino está en castellano: el link lo avisa y lleva hrefLang="es". */
  spanish: boolean;
}

/** Portadas y listas en castellano con su par exacto en inglés. */
const TWINS: Readonly<Record<string, string>> = {
  '/de-visita': '/en',
  '/lugares': '/en/places',
  '/recorridos': '/en/walks',
  '/blog': '/en/guides',
  '/agenda': '/en/whats-on',
  '/mis-dias': '/en/my-days',
  '/escapadas': '/en/day-trips',
};

/**
 * El link de una página en inglés: a su par en inglés si existe; si no, a la página en castellano, marcada. El ancla
 * (#…) de la página en castellano no pasa al par en inglés: sus ids son otros.
 */
export function enLink(to: string): EnLink {
  if (!to.startsWith('/')) return { to, spanish: false };
  const path = to.split(/[?#]/)[0]!;
  if (isEnglishPath(path)) return { to, spanish: false };
  const twin = englishTwin(path);
  return twin ? { to: twin, spanish: false } : { to, spanish: true };
}

function englishTwin(path: string): string | null {
  const twin = TWINS[path];
  if (twin) return twin;
  const place = /^\/lugares\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (place && EN_PLACE_SLUGS.includes(place)) return `/en/places/${place}`;
  const walk = /^\/recorridos\/([a-z0-9-]+)$/.exec(path)?.[1];
  const walkEn = walk ? WALK_SLUGS[walk] : undefined;
  if (walkEn) return `/en/walks/${walkEn}`;
  // Una guía en castellano que tiene su versión en inglés publicada.
  const guide = /^\/blog\/([a-z0-9-]+)$/.exec(path)?.[1];
  const alternate = guide ? postBySlug(guide)?.alternate : undefined;
  if (alternate && postBySlug(alternate)?.status === 'published' && isEnglishPath(`/blog/${alternate}`)) return `/blog/${alternate}`;
  return null;
}
