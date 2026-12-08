import type { ComponentType } from 'react';

/**
 * Páginas que en el navegador se cargan aparte (React.lazy) para no sumar peso a la primera visita.
 * El pre-render (entry-server) las registra acá ya cargadas, porque renderToString no espera cargas diferidas.
 */
export const ssrComponents: { Blog?: ComponentType<{ slug?: string; tag?: string }>; Places?: ComponentType<{ id?: string; barrio?: string; tipo?: string }>; Guides?: ComponentType; Visit?: ComponentType; Salida?: ComponentType; Votar?: ComponentType; SalidaArmada?: ComponentType; Hoy?: ComponentType<{ slug: string }>; HoyLinks?: ComponentType; Credits?: ComponentType; ElegiPorMi?: ComponentType; How?: ComponentType; Saved?: ComponentType; Search?: ComponentType; Legal?: ComponentType<{ page: string }>; English?: ComponentType<{ place?: string; list?: boolean }>; Map?: ComponentType; Quiz?: ComponentType; Juegos?: ComponentType; FamosoPorBarrio?: ComponentType; Recorridos?: ComponentType<{ slug?: string }>; Escapadas?: ComponentType<{ slug?: string }>; EventNearby?: ComponentType<{ event: import('./events/importer').AgendaEvent }>; Planes?: ComponentType<{ slug?: string }>; EnCasa?: ComponentType<{ publico?: import('./ideas/enCasa').PublicoCasa }>; Equipos?: ComponentType; Nearby?: ComponentType<{ zone: import('./events/zones').Zone; barrio: string | null; label: string }> } = {};
