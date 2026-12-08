// Idioma de cada página y su equivalente en el otro idioma (check de turismo, 08/12/2026).
// Lo usa el marco del sitio (Layout): en las páginas en inglés, cabecera y pie van en inglés, y el botón EN/ES lleva a
// la misma página en el otro idioma cuando el marco lo sabe sin cargar datos (portadas, listas y fichas en inglés).
// Liviano a propósito: el marco está en el paquete principal (presupuesto de 150 kB). Las fichas y guías en español con
// versión en inglés ya tienen su propio link “Read in English” en el cuerpo.

/** Guías publicadas en inglés (un test controla que coincida con src/blog/articulos). */
export const EN_GUIDE_SLUGS: readonly string[] = [
  '3-days-in-buenos-aires', 'buenos-aires-nightlife-guide', 'free-things-to-do-in-buenos-aires', 'river-plate-stadium-tour-and-museum',
  'tango-in-buenos-aires', 'things-to-do-in-buenos-aires-in-december', 'things-to-do-in-palermo', 'things-to-do-in-recoleta',
  'things-to-do-in-san-telmo', 'what-to-do-in-buenos-aires-when-it-rains',
];

/** ¿La página está en inglés? */
export function isEnglishPath(path: string): boolean {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/en' || clean.startsWith('/en/')) return true;
  const slug = /^\/blog\/([a-z0-9-]+)$/.exec(clean)?.[1];
  return slug !== undefined && EN_GUIDE_SLUGS.includes(slug);
}

/** La misma página en el otro idioma; si el marco no la conoce, la portada de ese idioma (/en o la guía /de-visita). */
export function otherLanguagePath(path: string): string {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/en') return '/de-visita';
  if (clean === '/de-visita') return '/en';
  if (clean === '/en/places') return '/lugares';
  if (clean === '/lugares') return '/en/places';
  const enPlace = /^\/en\/places\/([a-z0-9-]+)$/.exec(clean)?.[1];
  if (enPlace) return `/lugares/${enPlace}`;
  return isEnglishPath(clean) ? '/de-visita' : '/en';
}
