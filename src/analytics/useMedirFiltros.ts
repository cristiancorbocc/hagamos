import { useEffect, useRef } from 'react';
import { trackEvent } from './analytics';

/**
 * Medición única de filtros (dueño, 07/12/2026): agenda, lugares, mapa y escapadas mandan el mismo evento `filtro`
 * con la página (`content_type`), cómo quedaron los filtros y cuántos resultados hay. Si no queda nada, `no_results`.
 * No cuenta la carga de la página (ni los filtros que llegan en el link): solo los cambios, un segundo después del
 * último toque para no mandar uno por cada chip de paso. Nunca manda texto escrito por la persona.
 * `leida` (el tercer valor de useEstadoDeLaDireccion): hasta que la página toma los filtros del link (después de
 * hidratar), no se cuenta nada; si no, el paso del HTML pre-armado al link se mediría como un toque.
 */
export function useMedirFiltros(pagina: string, estado: Record<string, string | number | boolean>, resultados: number, leida = true): void {
  const clave = JSON.stringify(estado);
  const previa = useRef<string | null>(null);
  useEffect(() => {
    if (!leida) return;
    if (previa.current === null) {
      previa.current = clave;
      return;
    }
    if (previa.current === clave) return;
    const t = setTimeout(() => {
      previa.current = clave;
      const params = JSON.parse(clave) as Record<string, string | number | boolean>;
      trackEvent(resultados > 0 ? 'filtro' : 'no_results', { content_type: pagina, ...params, results: resultados });
    }, 1000);
    return () => clearTimeout(t);
  }, [clave, pagina, resultados, leida]);
}
