import { useEffect, useRef, type RefObject } from 'react';

/**
 * En una fila de chips que se desliza de costado (`.chip-row`, en el celular), el chip marcado queda a la vista: entrar
 * con un link como ?tipo=gratis o ?rubro=heladerias lo dejaba escondido a la derecha, con la lista ya filtrada y sin que
 * se viera por qué (10/12/2026). Se corre la fila, la página no. `eleccion` cambia cuando cambia lo marcado, también
 * cuando la página toma el link después de hidratar. Devuelve la ref para la fila.
 */
export function useChipALaVista<T extends HTMLElement>(eleccion: string): RefObject<T | null> {
  const fila = useRef<T>(null);
  useEffect(() => {
    const el = fila.current;
    const activo = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !activo) return;
    const f = el.getBoundingClientRect();
    const a = activo.getBoundingClientRect();
    if (a.right > f.right || a.left < f.left) el.scrollLeft += a.left - f.left - 16;
  }, [eleccion]);
  return fila;
}
