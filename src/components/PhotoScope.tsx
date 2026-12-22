import { createContext, useContext, useState, type ReactNode } from 'react';
import { crearAsignador, type Asignador, type CardImage } from '../photos/referencia';

/**
 * Una pantalla = un asignador de fotos de referencia (src/photos/referencia.ts): dentro de la vista ninguna foto se
 * repite. Se monta con `key` (la ruta, o los filtros de un listado) para que cada vista arranque de cero. El reparto
 * sigue el orden en que se dibujan las tarjetas, que es el mismo en el pre-render y en el navegador.
 */
const ScopeContext = createContext<Asignador | null>(null);

export function PhotoScope({ children }: { children: ReactNode }) {
  // Una lista con reparto propio dentro de una pantalla también mira lo que ya se ve afuera de ella.
  const padre = useContext(ScopeContext);
  const [asignador] = useState(() => crearAsignador(undefined, padre));
  return <ScopeContext.Provider value={asignador}>{children}</ScopeContext.Provider>;
}

/**
 * Aparta las fotos de los lugares que se dibujan más abajo, para que un plan no use la misma (la del lugar es fija; el
 * plan tiene otras opciones). Va antes que las tarjetas.
 */
export function ReservarFotos({ fotos }: { fotos: ReadonlyArray<CardImage | null | undefined> }) {
  const scope = useContext(ScopeContext);
  for (const f of fotos) if (f && !f.opciones) scope?.marcar(f.src);
  return null;
}

/**
 * `n` fotos de referencia de una categoría para una galería (la ficha de un lugar): ninguna repite otra foto de la
 * pantalla. Se piden en el mismo orden en el pre-render y en el navegador, así que salen las mismas.
 */
export function useReferencias(id: string, clave: string, n: number): CardImage[] {
  const scope = useContext(ScopeContext) ?? crearAsignador();
  const out: CardImage[] = [];
  for (let i = 0; i < n; i++) {
    const img = scope.tomar(`${id}-${i}`, clave);
    if (img) out.push(img);
  }
  return out;
}

/**
 * Imagen de una tarjeta o ficha: la foto exacta si la hay; si no, una de referencia de su categoría (`clave`: tipo de
 * actividad o de lugar) que no esté usada en la misma pantalla.
 */
export function useCardImage(id: string, clave: string, own: CardImage | null): CardImage | null {
  const scope = useContext(ScopeContext);
  if (own?.opciones) {
    const ficha = scope ? scope.tomarFicha(id, own.opciones) : own;
    if (ficha) return ficha;
  } else if (own) {
    scope?.marcar(own.src);
    return own;
  }
  return (scope ?? crearAsignador()).tomar(id, clave);
}
