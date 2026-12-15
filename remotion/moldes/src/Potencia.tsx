/**
 * Potencia del manifiesto para todos los moldes (dueño, 15/12/2026: «me gustaría que los videos salgan con la potencia del
 * video comercial… Los nuevos me gustaría que tuvieran esa vibra y ese nivel de edición»).
 * Envuelve cualquier molde con el acabado del comercial-manifiesto: desenfoque de movimiento real en cada movimiento
 * (CameraMotionBlur, como en Marca.tsx) y grano de película con viñeta suave. Lo que no se mueve (subtítulos quietos,
 * textos asentados) queda nítido. Las piezas ya renderizadas y selladas no cambian (huella sha256).
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { Grano } from './Comercial2';

export function conPotencia<P extends object>(Molde: React.ComponentType<P>, opciones: { muestras?: number; grano?: number } = {}) {
  const { muestras = 5, grano = 0.07 } = opciones;
  const ConPotencia: React.FC<P> = (props) => (
    <AbsoluteFill>
      <CameraMotionBlur shutterAngle={180} samples={muestras}>
        <Molde {...props} />
      </CameraMotionBlur>
      <Grano fuerza={grano} />
    </AbsoluteFill>
  );
  ConPotencia.displayName = `Potencia(${Molde.displayName ?? Molde.name})`;
  return ConPotencia;
}
