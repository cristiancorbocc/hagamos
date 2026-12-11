// Lenguajes de edición (dueño, 11/12/2026: "que no sea todo tan repetitivo… desde la edición de los videos").
// Cambian CÓMO se mueven las fotos, no lo que se cuenta: la plantilla aprobada (voz, subtítulos, cierre) sigue igual.
// 'clasica' es la de siempre (FotoViva + Corte). Las demás son pruebas A/B hasta que el dueño las apruebe.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { FPS, INK, PAPER, type Foto } from './marca';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const suave = (t: number) => 1 - (1 - t) ** 3;

/** Fondo: la misma foto agrandada y desenfocada, para que nunca haya bordes vacíos. */
const FondoBorroso: React.FC<{ foto: Foto; dur: number }> = ({ foto, dur }) => {
  const frame = useCurrentFrame();
  const escala = interpolate(frame, [0, dur], [1.25, 1.35], clamp);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: INK }}>
      <Img src={staticFile(`fotos/${foto.id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: foto.foco, transform: `scale(${escala})`, filter: 'blur(28px) brightness(0.62) saturate(0.9)' }} />
    </AbsoluteFill>
  );
};

/**
 * Collage: la foto entra como una copia de papel (borde blanco, sombra, un poco torcida) desde abajo o un costado,
 * sobre el fondo borroso. Estilo revista / álbum. Cada foto cae para un lado distinto (semilla = id de la foto).
 */
export const FotoCollage: React.FC<{ foto: Foto; dur: number; indice?: number }> = ({ foto, dur, indice = 0 }) => {
  const frame = useCurrentFrame();
  const caida = spring({ frame, fps: FPS, config: { damping: 13, stiffness: 140, mass: 0.9 } });
  const lado = indice % 2 === 0 ? 1 : -1;
  const giroFinal = lado * (2.5 + (foto.id.length % 3));
  const giro = interpolate(caida, [0, 1], [lado * 14, giroFinal]);
  const x = interpolate(caida, [0, 1], [lado * 520, lado * 10]);
  const y = interpolate(caida, [0, 1], [380, -40]);
  const deriva = interpolate(frame, [0, dur], [1, 1.05], clamp);
  return (
    <AbsoluteFill>
      <FondoBorroso foto={foto} dur={dur} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: 820, height: 1060, backgroundColor: PAPER, padding: '26px 26px 96px', boxShadow: '0 40px 90px rgba(0,0,0,0.55)', transform: `translate(${x}px, ${y}px) rotate(${giro}deg) scale(${deriva})`, borderRadius: 6 }}>
          <Img src={staticFile(`fotos/${foto.id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: foto.foco }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Giro 3D: la cámara rodea la foto (perspectiva y rotación en Y), como si la imagen fuera un cartel en el espacio.
 * Da sensación de profundidad sin inventar nada en la foto.
 */
export const FotoGiro3D: React.FC<{ foto: Foto; dur: number; indice?: number }> = ({ foto, dur, indice = 0 }) => {
  const frame = useCurrentFrame();
  const lado = indice % 2 === 0 ? 1 : -1;
  const entrada = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: suave });
  const giroY = interpolate(frame, [0, dur], [lado * 16, lado * -10], clamp);
  const giroX = interpolate(frame, [0, dur], [4, -2], clamp);
  const z = interpolate(entrada, [0, 1], [-420, 0]);
  const escala = interpolate(frame, [0, dur], [1.02, 1.1], clamp);
  return (
    <AbsoluteFill>
      <FondoBorroso foto={foto} dur={dur} />
      <AbsoluteFill style={{ perspective: 1400, justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: 960, height: 1500, transform: `translateZ(${z}px) rotateY(${giroY}deg) rotateX(${giroX}deg) scale(${escala})`, boxShadow: '0 50px 120px rgba(0,0,0,0.6)', borderRadius: 28, overflow: 'hidden', opacity: entrada }}>
          <Img src={staticFile(`fotos/${foto.id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: foto.foco }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Persianas: la foto entra en 4 franjas verticales escalonadas (cada una baja o sube a destiempo) y después respira.
 * Corte con ritmo propio, sin flash.
 */
export const FotoPersianas: React.FC<{ foto: Foto; dur: number; indice?: number }> = ({ foto, dur, indice = 0 }) => {
  const frame = useCurrentFrame();
  const N = 4;
  const deriva = interpolate(frame, [0, dur], [1.04, 1.12], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
      {Array.from({ length: N }, (_, k) => {
        const p = interpolate(frame, [k, k + 5], [0, 1], { ...clamp, easing: suave });
        const dir = (k + indice) % 2 === 0 ? -1 : 1;
        const y = (1 - p) * 110 * dir;
        return (
          <div key={k} style={{ position: 'absolute', top: 0, bottom: 0, left: `${(k * 100) / N}%`, width: `${100 / N + 0.2}%`, overflow: 'hidden', transform: `translateY(${y}%)` }}>
            <Img src={staticFile(`fotos/${foto.id}.jpg`)} style={{ position: 'absolute', top: 0, height: '100%', left: `${-k * 100}%`, width: `${N * 100}%`, objectFit: 'cover', objectPosition: foto.foco, transform: `scale(${deriva})`, transformOrigin: foto.foco }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export type Edicion = 'clasica' | 'collage' | 'giro3d' | 'persianas';

/** La foto según el lenguaje de edición; null = usar la clásica (FotoViva). */
export const FotoEditada: React.FC<{ edicion?: Edicion; foto: Foto; dur: number; indice?: number }> = ({ edicion, ...p }) => {
  if (edicion === 'collage') return <FotoCollage {...p} />;
  if (edicion === 'giro3d') return <FotoGiro3D {...p} />;
  if (edicion === 'persianas') return <FotoPersianas {...p} />;
  return null;
};
