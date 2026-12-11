import React from 'react';
import { loadFont } from '@remotion/fonts';
import { Composition, staticFile } from 'remotion';
import gratis from '../guiones/gratis.json';
import pov from '../guiones/pov.json';
import { FPS, H, W, duracion, type Guion } from './marca';
import { Video } from './Video';
import { GRILLA } from './grilla';
import { Portada, type PortadaProps } from './Portada';
import { Presentacion, type PresentacionProps } from './Presentacion';

// Archivo (OFL), la fuente de la marca; la copia scripts/preparar.mjs a public/fuentes.
for (const weight of ['700', '800']) {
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
    {/* Portada oficial (still): la misma grilla maestra que scripts/social/portada.mjs. */}
    <Composition
      id="Portada"
      component={Portada}
      durationInFrames={1}
      fps={FPS}
      width={GRILLA.w}
      height={GRILLA.h}
      defaultProps={{ variante: 'tipo-papel', etiqueta: 'Villa Crespo · sábado', gancho: 'Villa Crespo en 5 paradas', serie: 'Finde en CABA' } satisfies PortadaProps}
    />
    {/* Video de presentación (dueño, 11/12/2026): scripts/social/presentacion.mjs le pasa escenas, frases y audio. */}
    {(['9x16', '16x9'] as const).map((formato) => (
      <Composition
        key={formato}
        id={`Presentacion${formato}`}
        component={Presentacion}
        durationInFrames={FPS * 70}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props as PresentacionProps).total * FPS) })}
        fps={FPS}
        width={formato === '9x16' ? 1080 : 1920}
        height={formato === '9x16' ? 1920 : 1080}
        defaultProps={{ formato, escenas: [], frases: [], voz: '', musica: '', total: 70 } as PresentacionProps}
      />
    ))}
  </>
);
