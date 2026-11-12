// Categorías de la agenda: nombre para mostrar, dirección web y orden de las secciones.

import { CATEGORIES, type AgendaEvent, type Category } from './importer';

interface CategoryInfo {
  slug: string;
  /** Título de sección y de página (plural, como se busca en Google). */
  label: string;
}

export const CATEGORY_INFO: Record<Category, CategoryInfo> = {
  Teatro: { slug: 'teatro', label: 'Teatro' },
  Música: { slug: 'musica', label: 'Música en vivo' },
  Cine: { slug: 'cine', label: 'Cine' },
  Danza: { slug: 'danza', label: 'Danza' },
  Fiesta: { slug: 'fiestas', label: 'Fiestas' },
  Infantil: { slug: 'infantil', label: 'Para chicos' },
  Exposición: { slug: 'exposiciones', label: 'Muestras y exposiciones' },
  Feria: { slug: 'ferias', label: 'Ferias' },
  Gastronomía: { slug: 'gastronomia', label: 'Gastronomía' },
  Deporte: { slug: 'deporte', label: 'Deporte' },
  Paseo: { slug: 'paseos', label: 'Paseos y visitas' },
  Otros: { slug: 'otros', label: 'Otras actividades' },
};

export const categoryPath = (category: Category) => `/agenda/categoria/${CATEGORY_INFO[category].slug}`;

export function categoryFromSlug(slug: string): Category | null {
  return (CATEGORIES.find((c) => CATEGORY_INFO[c].slug === slug) as Category | undefined) ?? null;
}

/** Categorías con actividades, en el orden fijo de CATEGORIES (“Otros” siempre al final). */
export function presentCategories(events: readonly AgendaEvent[]): Category[] {
  return CATEGORIES.filter((c) => events.some((e) => e.category === c));
}

/** Agrupa por categoría respetando el orden de entrada (ya ordenado por próxima función). */
export function groupByCategory(events: readonly AgendaEvent[]): Array<{ category: Category; events: AgendaEvent[] }> {
  return presentCategories(events).map((category) => ({
    category,
    events: events.filter((e) => e.category === category),
  }));
}
