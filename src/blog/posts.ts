// Blog de Che, hagamos: guías que responden búsquedas reales ("qué hacer gratis en Buenos Aires", "con lluvia",
// "con chicos", "barrios para turistas"). Regla: cada guía aporta algo propio (lugares, planes y agenda del sitio,
// que se actualizan solos). Precios y horarios concretos solo con fuente oficial y fecha de verificación (Post.verified).
import type { AgeBand } from '../domain/types';
import type { PlaceZone } from '../places/places';

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  /** Tarjetas de lugares de la guía (por id, en ese orden). */
  | { type: 'places'; ids: string[]; notes?: Record<string, string> }
  /** Lugares de una zona, o los marcados gratis / para chicos. */
  | { type: 'placesWhere'; zone?: PlaceZone; free?: boolean; kids?: boolean; kinds?: string[]; limit?: number }
  /** Planes del catálogo que cumplen el filtro. */
  | { type: 'plans'; audience?: 'couple' | 'friends' | 'group' | 'family'; ages?: AgeBand; freeOnly?: boolean; setting?: 'home' | 'out'; limit?: number }
  /** Botón a otra parte del sitio. */
  | { type: 'cta'; to: string; label: string }
  /** Lo que viene en una sala, de la agenda del día (26/12/2026): los shows pasan y la lista se renueva sola. */
  | { type: 'enSala'; sala: string }
  /** Bloque de patrocinio (tarjeta "Patrocinado" de Boardbuster), aparte del texto editorial. Sin patrocinio activo no dibuja nada. */
  | { type: 'patrocinio' }
  | { type: 'faq'; items: Array<{ q: string; a: string }> }
  /** Tabla comparativa (lo que más citan las IA): título, encabezados y filas, todas del mismo largo. */
  | { type: 'table'; caption: string; head: string[]; rows: string[][] };

export interface Post {
  slug: string;
  title: string;
  /** Una o dos frases: lo que la guía responde (también es la descripción para buscadores). */
  description: string;
  /** AAAA-MM-DD */
  published: string;
  updated?: string;
  /**
   * AAAA-MM-DD en que se verificaron precios y horarios con sus fuentes (`sources`). Solo con esta
   * fecha una guía puede dar precios u horarios concretos; se muestra en la página y vence a los 60 días (blog.test).
   */
  verified?: string;
  /** Fuentes de los datos (se muestran al final, van en el Markdown y en el JSON-LD como citation). Obligatorias con `verified`. */
  sources?: Array<{ name: string; url: string }>;
  /** Idioma si no es español ("en"): la página, el Markdown y el JSON-LD salen en ese idioma. */
  lang?: 'en';
  /** Slug de la misma guía en el otro idioma: hreflang en las dos y link “Read in English” / “Leer en español”. */
  alternate?: string;
  status: 'draft' | 'published';
  /** La búsqueda principal que responde (“qué hacer en pareja en buenos aires”). Una por artículo: dos artículos no compiten por la misma. */
  query?: string;
  /** Foto de portada: id de un lugar de src/places/places.ts (se usa su foto). */
  cover?: string;
  /** Temas (1 a 3): ordenan el blog, arman las páginas /blog/tema/<tema> y permiten medir qué contenido gusta más. */
  tags?: BlogTag[];
  blocks: Block[];
}

export const BLOG_PATH = '/blog';
export const postPath = (slug: string) => `${BLOG_PATH}/${slug}`;
/** Índice de las guías en inglés (auditoría PRO-04, 10/12/2026): “Guides” en el menú en inglés. Su par en español es /blog. */
export const EN_GUIDES_PATH = '/en/guides';
export const EN_GUIDES_TITLE = 'Buenos Aires travel guides in English';

/** Temas del blog: un conjunto cerrado (filtros claros y datos comparables). El orden es el de los filtros. */
export const BLOG_TAGS = {
  gratis: { label: 'Gratis', labelEn: 'Free', description: 'Planes y lugares para disfrutar Buenos Aires sin gastar.' },
  pareja: { label: 'En pareja', labelEn: 'For couples', description: 'Ideas para una cita o una salida de a dos.' },
  amigos: { label: 'Con amigos', labelEn: 'With friends', description: 'Planes para juntarse con amigos o con un grupo.' },
  familia: { label: 'Con chicos', labelEn: 'With kids', description: 'Qué hacer con chicos en Buenos Aires, según la edad.' },
  visita: { label: 'Si estás de visita', labelEn: 'For visitors', description: 'Guías para quien viene a conocer Buenos Aires.' },
  barrios: { label: 'Barrio por barrio', labelEn: 'Neighborhoods', description: 'Qué hay en cada barrio de Buenos Aires.' },
  temporada: { label: 'Fechas y temporada', labelEn: 'Seasons and dates', description: 'Qué hacer según la época del año y las fechas especiales.' },
  'bajo-techo': { label: 'Bajo techo', labelEn: 'Indoors', description: 'Planes para días de lluvia, de calor o de frío.' },
} as const;
export type BlogTag = keyof typeof BLOG_TAGS;
export const BLOG_TAG_IDS = Object.keys(BLOG_TAGS) as BlogTag[];
export const isBlogTag = (s: string): s is BlogTag => s in BLOG_TAGS;
export const tagPath = (tag: BlogTag) => `${BLOG_PATH}/tema/${tag}`;

/** Publicados de un tema (más nuevos primero). */
export const postsWithTag = (tag: BlogTag, includeDrafts = false) =>
  visiblePosts(includeDrafts).filter((p) => p.tags?.includes(tag));

/** Para seguir leyendo: solo del mismo idioma; primero las que comparten más temas, y entre esas las más nuevas. */
export function relatedPosts(post: Post, limit = 3): Post[] {
  const mine = new Set(post.tags ?? []);
  return visiblePosts(false, postLang(post))
    .filter((p) => p.slug !== post.slug && p.slug !== post.alternate)
    .map((p) => ({ p, score: (p.tags ?? []).filter((t) => mine.has(t)).length }))
    .sort((a, b) => b.score - a.score || b.p.published.localeCompare(a.p.published))
    .slice(0, limit)
    .map((x) => x.p);
}

/** Id estable de un subtítulo (para el índice “En esta guía”). */
export const headingId = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Un archivo por artículo en ./articulos/<slug>.ts (export default un Post). Así la rutina diaria suma artículos
 * sin pisar otros cambios. El orden lo da la fecha de publicación.
 */
const modules = import.meta.glob<{ default: Post }>('./articulos/*.ts', { eager: true });
export const POSTS: Post[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

/** Idioma de una guía (las que no dicen nada son en español). */
export const postLang = (p: Post): 'es' | 'en' => p.lang ?? 'es';

/**
 * Solo lo publicado, de UN idioma; los borradores se ven en la beta con etiqueta (igual que los planes).
 * Por defecto, español: las páginas en español nunca listan guías en inglés (dueño, 03/12/2026). Las guías en inglés
 * viven en /en y se enlazan solo con el cambio de idioma (“Read in English”).
 */
export const visiblePosts = (includeDrafts: boolean, lang: 'es' | 'en' = 'es') =>
  POSTS.filter((p) => (includeDrafts || p.status === 'published') && postLang(p) === lang).sort((a, b) => b.published.localeCompare(a.published));

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug) ?? null;

/** Texto plano del artículo (para el tiempo de lectura y para el resumen de buscadores). */
export function postText(p: Post): string {
  return p.blocks
    .map((b) => (b.type === 'p' || b.type === 'h2' ? b.text : b.type === 'list' ? b.items.join(' ') : b.type === 'faq' ? b.items.map((i) => `${i.q} ${i.a}`).join(' ') : b.type === 'table' ? [b.caption, ...b.head, ...b.rows.flat()].join(' ') : ''))
    .join(' ');
}
