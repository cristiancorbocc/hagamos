// Blog de Che, hagamos: guías que responden búsquedas reales ("qué hacer gratis en Buenos Aires", "con lluvia",
// "con chicos", "barrios para turistas"). Regla: cada guía aporta algo propio (lugares, planes y agenda del sitio,
// que se actualizan solos) y nunca afirma horarios ni precios. Un artículo nuevo nace como borrador y lo aprueba una persona.
import type { AgeBand } from '../domain/types';
import type { PlaceZone } from '../places/places';

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  /** Tarjetas de lugares de la guía (por id, en ese orden). */
  | { type: 'places'; ids: string[] }
  /** Lugares de una zona, o los marcados gratis / para chicos. */
  | { type: 'placesWhere'; zone?: PlaceZone; free?: boolean; kids?: boolean; kinds?: string[]; limit?: number }
  /** Planes del catálogo que cumplen el filtro. */
  | { type: 'plans'; audience?: 'couple' | 'friends' | 'group' | 'family'; ages?: AgeBand; freeOnly?: boolean; setting?: 'home' | 'out'; limit?: number }
  /** Botón a otra parte del sitio. */
  | { type: 'cta'; to: string; label: string }
  | { type: 'faq'; items: Array<{ q: string; a: string }> };

export interface Post {
  slug: string;
  title: string;
  /** Una o dos frases: lo que la guía responde (también es la descripción para buscadores). */
  description: string;
  /** AAAA-MM-DD */
  published: string;
  updated?: string;
  status: 'draft' | 'published';
  /** La búsqueda principal que responde (“qué hacer en pareja en buenos aires”). Una por artículo: dos artículos no compiten por la misma. */
  query?: string;
  /** Foto de portada: id de un lugar de src/places/places.ts (se usa su foto). */
  cover?: string;
  blocks: Block[];
}

export const BLOG_PATH = '/blog';
export const postPath = (slug: string) => `${BLOG_PATH}/${slug}`;

/**
 * Un archivo por artículo en ./articulos/<slug>.ts (export default un Post). Así la rutina diaria suma artículos
 * sin pisar otros cambios. El orden lo da la fecha de publicación.
 */
const modules = import.meta.glob<{ default: Post }>('./articulos/*.ts', { eager: true });
export const POSTS: Post[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

/** Solo lo publicado; los borradores se ven en la beta con etiqueta (igual que los planes). */
export const visiblePosts = (includeDrafts: boolean) =>
  POSTS.filter((p) => includeDrafts || p.status === 'published').sort((a, b) => b.published.localeCompare(a.published));

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug) ?? null;

/** Texto plano del artículo (para el tiempo de lectura y para el resumen de buscadores). */
export function postText(p: Post): string {
  return p.blocks
    .map((b) => (b.type === 'p' || b.type === 'h2' ? b.text : b.type === 'list' ? b.items.join(' ') : b.type === 'faq' ? b.items.map((i) => `${i.q} ${i.a}`).join(' ') : ''))
    .join(' ');
}
