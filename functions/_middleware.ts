// Cloudflare Pages Functions: una sola dirección para el sitio (bueno para Google y para quien comparte links).
// hagamos.pages.dev (la dirección vieja) y chehagamos.com (sin www) redirigen con 301 a https://www.chehagamos.com,
// conservando la ruta y los filtros. Las vistas previas (<algo>.hagamos.pages.dev) no se tocan.

export const CANONICAL_HOST = 'www.chehagamos.com';
const OLD_HOSTS = new Set(['hagamos.pages.dev', 'chehagamos.com']);

/** Adónde redirigir (o null si la dirección ya es la buena o es una vista previa). */
export function canonicalRedirect(href: string): string | null {
  const url = new URL(href);
  if (!OLD_HOSTS.has(url.hostname)) return null;
  url.protocol = 'https:';
  url.hostname = CANONICAL_HOST;
  url.port = '';
  return url.toString();
}

export const onRequest = async (context: { request: Request; next: () => Promise<Response> }): Promise<Response> => {
  const target = canonicalRedirect(context.request.url);
  return target ? Response.redirect(target, 301) : context.next();
};
