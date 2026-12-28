// Idioma de cada página y su equivalente en el otro idioma (check de turismo, 08/12/2026).
// Lo usa el marco del sitio (Layout): en las páginas en inglés, cabecera y pie van en inglés, y el botón EN/ES lleva a
// la misma página en el otro idioma cuando el marco lo sabe sin cargar datos (portadas, listas y fichas en inglés).
// Liviano a propósito: el marco está en el paquete principal (presupuesto de 150 kB). Las fichas y guías en español con
// versión en inglés ya tienen su propio link “Read in English” en el cuerpo.

/** Guías publicadas en inglés (un test controla que coincida con src/blog/articulos). */
export const EN_GUIDE_SLUGS: readonly string[] = [
  '3-days-in-buenos-aires', 'christmas-and-new-years-in-buenos-aires', 'michelin-bib-gourmand-restaurants-in-buenos-aires', 'buenos-aires-nightlife-guide', 'free-things-to-do-in-buenos-aires', 'river-plate-stadium-tour-and-museum',
  'tango-in-buenos-aires', 'things-to-do-in-buenos-aires-in-december', 'things-to-do-in-buenos-aires-in-january', 'things-to-do-in-palermo', 'things-to-do-in-recoleta',
  'things-to-do-in-san-telmo', 'what-to-do-in-buenos-aires-when-it-rains',
];

/** Recorridos a pie: slug en español → slug en inglés (/en/walks). Un test controla que coincida con src/places/walksEn.ts. */
export const WALK_SLUGS: Readonly<Record<string, string>> = {
  'san-telmo-y-la-boca': 'san-telmo-and-la-boca',
  recoleta: 'recoleta',
  'palermo-verde': 'palermo-parks',
  'centro-historico': 'historic-center',
  'puerto-madero-y-costanera-sur': 'puerto-madero-and-costanera-sur',
  belgrano: 'belgrano',
  'river-plate-y-nunez': 'river-plate-and-nunez',
};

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
  if (clean === '/mis-dias') return '/en/my-days';
  if (clean === '/en/my-days') return '/mis-dias';
  if (clean === '/en/places') return '/lugares';
  if (clean === '/lugares') return '/en/places';
  if (clean === '/en/guides') return '/blog';
  if (clean === '/blog') return '/en/guides';
  // La agenda y todo lo que cuelga de ella (hoy, finde, categorías, fichas) tienen su par en inglés en la semana (PRO-04).
  if (clean === '/en/whats-on') return '/agenda';
  if (clean === '/agenda' || clean.startsWith('/agenda/')) return '/en/whats-on';
  // Escapadas y cada una de ellas tienen su par en inglés en la lista de /en/day-trips (PRO-04).
  if (clean === '/en/day-trips') return '/escapadas';
  if (clean === '/escapadas' || clean.startsWith('/escapadas/')) return '/en/day-trips';
  const enPlace = /^\/en\/places\/([a-z0-9-]+)$/.exec(clean)?.[1];
  if (enPlace) return `/lugares/${enPlace}`;
  if (clean === '/en/walks') return '/recorridos';
  if (clean === '/recorridos') return '/en/walks';
  const enWalk = /^\/en\/walks\/([a-z0-9-]+)$/.exec(clean)?.[1];
  const esWalk = enWalk ? Object.keys(WALK_SLUGS).find((es) => WALK_SLUGS[es] === enWalk) : undefined;
  if (esWalk) return `/recorridos/${esWalk}`;
  const recorrido = /^\/recorridos\/([a-z0-9-]+)$/.exec(clean)?.[1];
  if (recorrido && WALK_SLUGS[recorrido]) return `/en/walks/${WALK_SLUGS[recorrido]}`;
  return isEnglishPath(clean) ? '/de-visita' : '/en';
}
