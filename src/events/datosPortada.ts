// Datos de robots que viajan en la primera visita, achicados al armar el sitio (22/12/2026). "Los 3 de hoy" lee
// content/agenda/interes.json y content/analytics/latest.json, que crecen solos todos los días y pasaban el tope de
// 150 kB del JS inicial. Los archivos del repo quedan enteros: acá solo se saca lo que la portada no usa.
// Lo aplica vite.config.ts (solo en `build`, igual para el HTML y para el navegador).
import type { InteresArchivo } from './interes';

/** Sin los códigos de los posts (no se muestran): los reemplaza un número. */
export function interesDePortada(
  a: InteresArchivo,
  // Día de Buenos Aires: con el de Londres, de 21 a 24 se iba un día de posts antes de tiempo (01/01/2027).
  hoy: string = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10),
  ids?: ReadonlySet<string>,
): InteresArchivo {
  // También se van los posts que no nombran ninguna actividad y los más viejos que la ventana: `interesPorEvento`
  // nunca los cuenta (la fecha de quien abre el sitio es igual o posterior a la del armado). 31/12/2026.
  const desde = new Date(`${hoy}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - (a.ventanaDias || 14));
  const piso = desde.toISOString().slice(0, 10);
  // Con `ids` (las actividades que existen en el armado) también se van las que ya no están: no se muestran nunca.
  const vivos = Object.values(a.posts ?? {})
    .filter((p) => p && Array.isArray(p.ids) && p.fecha >= piso)
    .map((p) => (ids ? { ...p, ids: p.ids.filter((id) => ids.has(id)) } : p))
    .filter((p) => p.ids.length > 0);
  // La cuenta solo se cuenta (no se muestra): un código corto por cuenta ahorra bytes en la primera visita.
  const cuentas = new Map<string, string>();
  const corto = (h: string) => cuentas.get(h) ?? (cuentas.set(h, String(cuentas.size)), String(cuentas.size - 1));
  return { ...a, posts: Object.fromEntries(vivos.map((p, i) => [String(i), { ...p, handle: corto(p.handle) }])) };
}

type Pagina = { pagePath?: string; screenPageViews?: number };

/** Solo las fichas de la agenda y sus vistas: es lo único que mira `vistasPorEvento`. */
export function vistasDePortada(a: { pages?: readonly Pagina[] }, ids?: ReadonlySet<string>): { pages: Pagina[] } {
  return {
    pages: (a.pages ?? [])
      .filter((p) => {
        const path = String(p.pagePath ?? '');
        return ids ? ids.has(/^\/agenda\/([^/?#]+)\/?$/.exec(path)?.[1] ?? '') : path.startsWith('/agenda/');
      })
      .map(({ pagePath, screenPageViews }) => ({ pagePath, screenPageViews })),
  };
}
