import { poolSrc } from './eventPhoto';
import { POOL_INDEX } from './poolIndex';

/** Portada propia de una guía del blog (banco blog-<slug>): nunca la misma foto que un lugar o una actividad. */
export const postCover = (slug: string): string | null => {
  const n = POOL_INDEX[`blog-${slug}`]?.[0];
  return n ? poolSrc(`blog-${slug}`, n) : null;
};
