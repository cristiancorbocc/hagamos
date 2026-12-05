import React from 'react';
import { loadFont } from '@remotion/fonts';
import { Composition, staticFile } from 'remotion';
import gratis from '../guiones/gratis.json';
import pov from '../guiones/pov.json';
import { FPS, H, W, duracion, type Guion } from './marca';
import { Video } from './Video';

// Archivo (OFL), la fuente de la marca; la copia scripts/preparar.mjs a public/fuentes.
for (const weight of ['700', '900']) {
  loadFont({ family: 'Archivo', url: staticFile(`fuentes/archivo-${weight}.woff2`), weight });
}

// Pov y Gratis: las referencias aprobadas. Cola: la que usa el robot (scripts/render.mjs le pasa el guion como props).
const GUIONES = { Pov: pov, Gratis: gratis, Cola: gratis } as unknown as Record<string, Guion>;

export const RemotionRoot: React.FC = () => (
  <>
    {Object.entries(GUIONES).map(([id, g]) => (
      <Composition
        key={id}
        id={id}
        component={Video}
        durationInFrames={duracion(g)}
        calculateMetadata={({ props }) => ({ durationInFrames: duracion(props.g) })}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ g }}
      />
    ))}
  </>
);
