// Datos de robots que viajan en la primera visita, achicados al armar el sitio (22/12/2026). "Los 3 de hoy" lee
// content/agenda/interes.json y content/analytics/latest.json, que crecen solos todos los días y pasaban el tope de
// 150 kB del JS inicial. Los archivos del repo quedan enteros: acá solo se saca lo que la portada no usa.
// Lo aplica vite.config.ts (solo en `build`, igual para el HTML y para el navegador).
import type { InteresArchivo } from './interes';

/** Sin los códigos de los posts (no se muestran): los reemplaza un número. */
export function interesDePortada(a: InteresArchivo, hoy: string = new Date().toISOString().slice(0, 10)): InteresArchivo {
  // También se van los posts que no nombran ninguna actividad y los más viejos que la ventana: `interesPorEvento`
  // nunca los cuenta (la fecha de quien abre el sitio es igual o posterior a la del armado). 31/12/2026.
  const desde = new Date(`${hoy}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - (a.ventanaDias || 14));
  const piso = desde.toISOString().slice(0, 10);
  const vivos = Object.values(a.posts ?? {}).filter((p) => p && Array.isArray(p.ids) && p.ids.length > 0 && p.fecha >= piso);
  // La cuenta solo se cuenta (no se muestra): un código corto por cuenta ahorra bytes en la primera visita.
  const cuentas = new Map<string, string>();
  const corto = (h: string) => cuentas.get(h) ?? (cuentas.set(h, String(cuentas.size)), String(cuentas.size - 1));
  return { ...a, posts: Object.fromEntries(vivos.map((p, i) => [String(i), { ...p, handle: corto(p.handle) }])) };
}

type Pagina = { pagePath?: string; screenPageViews?: number };

/** Solo las fichas de la agenda y sus vistas: es lo único que mira `vistasPorEvento`. */
export function vistasDePortada(a: { pages?: readonly Pagina[] }, ids?: ReadonlySet<string>): { pages: Pagina[] } {
  // Con `ids` (los de la agenda, al armar el sitio) salen las páginas de fecha o rubro y las actividades que ya no están:
  // `vistasPorEvento` nunca las cuenta (31/12/2026).
  const esFicha = (ruta: string) => !ids || ids.has(/^\/agenda\/([^/?#]+)\/?$/.exec(ruta)?.[1] ?? '');
  return {
    pages: (a.pages ?? [])
      .filter((p) => String(p.pagePath ?? '').startsWith('/agenda/') && esFicha(String(p.pagePath)))
      .map(({ pagePath, screenPageViews }) => ({ pagePath, screenPageViews })),
  };
}
