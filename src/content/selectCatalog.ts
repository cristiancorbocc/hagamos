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

/** Dev server, `--mode drafts` y tests incluyen borradores; `npm run build` no. */
export function shouldIncludeDrafts(command: 'serve' | 'build', mode: string): boolean {
  return command === 'serve' || mode === 'drafts' || mode === 'test';
}
