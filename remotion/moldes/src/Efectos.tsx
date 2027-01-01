/** Pone los sonidos que decide directorEfectos.ts. AutoRoot da el contexto (dónde cae el drop y qué pieza es). */
import React, { createContext, useContext, useMemo } from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { planEfectos, type Contexto, type Evento } from './directorEfectos';

export const DirectorEfectos = createContext<Contexto>({ drop: null, semilla: 0 });

export const Efectos: React.FC<{ lista: Evento[] }> = ({ lista }) => {
  const ctx = useContext(DirectorEfectos);
  const plan = useMemo(() => planEfectos(lista, ctx), [JSON.stringify(lista), ctx]);
  return <>{plan.map((e, i) => <Sequence key={i} from={e.f}><Audio src={staticFile(`${e.s}.wav`)} volume={e.v} /></Sequence>)}</>;
};

/** Atajos para que cada molde cuente lo que pasa. */
export const ev = (rol: Evento['rol'], fs: number[], s?: string, v?: number): Evento[] => fs.map((f) => ({ f, rol, s, v }));
