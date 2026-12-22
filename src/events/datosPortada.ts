// Datos de robots que viajan en la primera visita, achicados al armar el sitio (22/12/2026). "Los 3 de hoy" lee
// content/agenda/interes.json y content/analytics/latest.json, que crecen solos todos los días y pasaban el tope de
// 150 kB del JS inicial. Los archivos del repo quedan enteros: acá solo se saca lo que la portada no usa.
// Lo aplica vite.config.ts (solo en `build`, igual para el HTML y para el navegador).
import type { InteresArchivo } from './interes';

/** Sin los códigos de los posts (no se muestran): los reemplaza un número. */
export function interesDePortada(a: InteresArchivo): InteresArchivo {
  return { ...a, posts: Object.fromEntries(Object.values(a.posts ?? {}).map((p, i) => [String(i), p])) };
}

type Pagina = { pagePath?: string; screenPageViews?: number };

/** Solo las fichas de la agenda y sus vistas: es lo único que mira `vistasPorEvento`. */
export function vistasDePortada(a: { pages?: readonly Pagina[] }): { pages: Pagina[] } {
  return {
    pages: (a.pages ?? [])
      .filter((p) => String(p.pagePath ?? '').startsWith('/agenda/'))
      .map(({ pagePath, screenPageViews }) => ({ pagePath, screenPageViews })),
  };
}
