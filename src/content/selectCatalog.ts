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
 * Dev server, `--mode drafts`, tests y links de prueba de Cloudflare (ramas ≠ main) incluyen
 * borradores, siempre etiquetados. La rama `main` (hagamos.pages.dev) y cualquier build local
 * con `npm run build` NO los incluyen.
 * `pagesBranch` es CF_PAGES_BRANCH, la variable que Cloudflare Pages define al construir.
 */
export function shouldIncludeDrafts(command: 'serve' | 'build', mode: string, pagesBranch?: string): boolean {
  if (command === 'serve' || mode === 'drafts' || mode === 'test') return true;
  return typeof pagesBranch === 'string' && pagesBranch.length > 0 && pagesBranch !== 'main';
}
