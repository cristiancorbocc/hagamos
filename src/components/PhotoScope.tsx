import { createContext, useContext, useState, type ReactNode } from 'react';
import { crearAsignador, type Asignador, type CardImage } from '../photos/referencia';

/**
 * Una pantalla = un asignador de fotos de referencia (src/photos/referencia.ts): dentro de la vista ninguna foto se
 * repite. Se monta con `key` (la ruta, o los filtros de un listado) para que cada vista arranque de cero. El reparto
 * sigue el orden en que se dibujan las tarjetas, que es el mismo en el pre-render y en el navegador.
 */
const ScopeContext = createContext<Asignador | null>(null);

export function PhotoScope({ children }: { children: ReactNode }) {
  const [asignador] = useState(() => crearAsignador());
  return <ScopeContext.Provider value={asignador}>{children}</ScopeContext.Provider>;
}

/**
 * Imagen de una tarjeta o ficha: la foto exacta si la hay; si no, una de referencia de su categoría (`clave`: tipo de
 * actividad o de lugar) que no esté usada en la misma pantalla.
 */
export function useCardImage(id: string, clave: string, own: CardImage | null): CardImage | null {
  const scope = useContext(ScopeContext);
  if (own) return own;
  return (scope ?? crearAsignador()).tomar(id, clave);
}
