import React from 'react';
import { loadFont } from '@remotion/fonts';
import { Composition, staticFile } from 'remotion';
import pov from '../guiones/pov.json';
import { FPS, H, W, duracion, type Guion } from './marca';
import { Pov } from './Pov';

// Archivo (OFL), la fuente de la marca; la copia scripts/preparar.mjs a public/fuentes.
for (const weight of ['700', '900']) {
  loadFont({ family: 'Archivo', url: staticFile(`fuentes/archivo-${weight}.woff2`), weight });
}

const g = pov as unknown as Guion;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Pov"
    component={Pov}
    durationInFrames={duracion(g)}
    calculateMetadata={({ props }) => ({ durationInFrames: duracion(props.g) })}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{ g }}
  />
);
