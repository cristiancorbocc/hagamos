/**
 * Moldes automáticos (dueño, 18/12/2026: «Es un proceso que tiene que estar automatizado. No debe depender de mí»).
 * La pieza la arma remotion/moldes/herramientas/auto-pieza.mjs en GitHub Actions: baja las fotos de Commons, graba la voz
 * de Elena y deja public/auto/corte.json. Acá solo se monta el molde aprobado con ese contenido, sin tocar el diseño.
 */
import React from 'react';
import { Composition } from 'remotion';
import { FOTOS } from './Comercial2';
import { Senior } from './Senior';
import { Gratis } from './Gratis';
import mapa2 from '../datos/mapa2.json';
import pieza from '../public/auto/corte.json';

Object.assign(FOTOS, (pieza as any).medidas);
const COMPONENTES: Record<string, React.FC<any>> = { senior: Senior as any, gratis: Gratis as any };

export const AutoRoot: React.FC = () => {
  const p = pieza as any;
  return (
    <Composition id="auto" component={COMPONENTES[p.componente]} durationInFrames={Math.round(p.c.a.fin * 30)} fps={30}
      width={1080} height={1920} defaultProps={{ c: p.c, mapa: mapa2 }} />
  );
};
