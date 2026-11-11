// Filtro de catálogo en tiempo de build (usado por vite.config.ts y por los tests).
// En producción solo entran al bundle ideas aprobadas y publicadas: los borradores
// no se envían al navegador, ni siquiera ocultos.

export function isPublishedRaw(m: unknown): boolean {
  if (typeof m !== 'object' || m === null) return false;
  const r = m as { published?: unknown; editorialStatus?: unknown };
  return r.published === true && r.editorialStatus === 'approved';
}

export function selectBuildCatalog(all: unknown[], includeDrafts: boolean): unknown[] {
  return includeDrafts ? all : all.filter(isPublishedRaw);
}

/**
 * INTERRUPTOR DE BETA (decisión del CEO, 2026-11-10): mientras sea `true`, hagamos.pages.dev
 * muestra los borradores con la etiqueta “Borrador” para juntar feedback con un único link.
 * Antes del lanzamiento comercial: pasarlo a `false` (solo se verán ideas aprobadas).
 */
export const BETA_SHOWS_DRAFTS = true;

/**
 * Dev server, `--mode drafts` y tests incluyen borradores siempre. Los builds de producción
 * (Cloudflare, `npm run build`) los incluyen solo mientras BETA_SHOWS_DRAFTS sea true.
 */
export function shouldIncludeDrafts(
  command: 'serve' | 'build',
  mode: string,
  betaShowsDrafts: boolean = BETA_SHOWS_DRAFTS,
): boolean {
  if (command === 'serve' || mode === 'drafts' || mode === 'test') return true;
  return betaShowsDrafts;
}
