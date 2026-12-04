// Piezas reutilizables: foto con movimiento al compás, palabras que entran de golpe, flash de corte, recorrido y logo.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND, FPS, INK, PAPER, SUN, type Foto } from './marca';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Latido: un empujón chico en cada golpe que se apaga rápido (la foto "respira" con la música). */
export const latido = (frame: number, beat: number) => {
  const fase = (frame % beat) / beat;
  return Math.exp(-fase * 6);
};

/**
 * Foto a sangre que entra con un golpe (de 1,18 a 1 en pocos cuadros), después se mueve sola (acerca, sube o gira)
 * y late con la música.
 */
export const FotoViva: React.FC<{ foto: Foto; dur: number; beat: number }> = ({ foto, dur, beat }) => {
  const frame = useCurrentFrame();
  const entrada = spring({ frame, fps: FPS, config: { damping: 14, stiffness: 180 } });
  const base = foto.zoom ?? 1;
  const deriva = interpolate(frame, [0, dur], [1, 1.12], clamp);
  const escala = base * (1.18 - 0.18 * entrada) * deriva * (1 + 0.018 * latido(frame, beat)) * (foto.subir ? 1.35 : 1) * (foto.girar ? 1.45 : 1);
  const y = foto.subir ? interpolate(frame, [0, dur], [14, -14], clamp) : 0;
  const giro = foto.girar ? interpolate(frame, [0, dur], [0, 14], clamp) : interpolate(frame, [0, 8], [-2.5, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: INK }}>
      <Img
        src={staticFile(`fotos/${foto.id}.jpg`)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: foto.foco,
          transformOrigin: foto.foco,
          transform: `translateY(${y}%) scale(${escala}) rotate(${giro}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Sombra de abajo para que el texto se lea sobre cualquier foto. */
export const Sombra: React.FC<{ fuerza?: number }> = ({ fuerza = 0.85 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 45%, rgba(0,0,0,${fuerza}) 100%)`,
    }}
  />
);

/** Flash blanco de 5 cuadros en cada corte. */
export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 5], [0.75, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: PAPER, opacity: o }} />;
};

/** Texto que entra de golpe: grande y torcido a cero, con rebote. `desde` = cuadro en que aparece. */
export const Golpe: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - desde, fps: FPS, config: { damping: 11, stiffness: 220 } });
  if (frame < desde) return null;
  return (
    <div style={{ transform: `scale(${1.7 - 0.7 * s}) rotate(${(1 - s) * -6}deg)`, opacity: Math.min(1, s * 2), ...style }}>{children}</div>
  );
};

/** Palabra con un subrayado de marca que se pinta detrás (de izquierda a derecha). */
export const Resaltado: React.FC<{ desde: number; color?: string; tinta?: string; children: React.ReactNode; tamaño: number }> = ({
  desde,
  color = BRAND,
  tinta = PAPER,
  children,
  tamaño,
}) => {
  const frame = useCurrentFrame();
  const p = spring({ frame: frame - desde, fps: FPS, config: { damping: 200 }, durationInFrames: 9 });
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: `0 ${tamaño * 0.14}px`, color: tinta, fontSize: tamaño }}>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '12%',
          bottom: '6%',
          backgroundColor: color,
          transform: `scaleX(${p}) skewX(-8deg)`,
          transformOrigin: 'left center',
          borderRadius: 10,
        }}
      />
      <span style={{ position: 'relative' }}>{children}</span>
    </span>
  );
};

/** Chip con el barrio (alfiler + nombre), entra deslizándose desde la izquierda. */
export const Barrio: React.FC<{ desde: number; nombre: string }> = ({ desde, nombre }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - desde, fps: FPS, config: { damping: 15, stiffness: 160 } });
  if (frame < desde) return null;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        backgroundColor: PAPER,
        color: INK,
        fontWeight: 700,
        fontSize: 46,
        padding: '14px 30px 14px 22px',
        borderRadius: 999,
        transform: `translateX(${(1 - s) * -120}%)`,
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
      }}
    >
      <svg width="34" height="44" viewBox="0 0 24 32" aria-hidden>
        <path fill={BRAND} d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0z" />
        <circle cx="12" cy="11.5" r="4.6" fill={PAPER} />
      </svg>
      {nombre}
    </div>
  );
};

/** Recorrido arriba: un punto por parada, la línea se llena a medida que avanza el video. */
export const Recorrido: React.FC<{ total: number; actual: number; progreso: number }> = ({ total, actual, progreso }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const ancho = width - 260;
  const paso = ancho / (total - 1);
  const lleno = Math.min(ancho, paso * (actual + progreso));
  const pulso = 1 + 0.25 * Math.abs(Math.sin(frame / 5));
  return (
    <div style={{ position: 'absolute', top: 230, left: 130, width: ancho, height: 60, fontFamily: 'Archivo, sans-serif' }}>
      <div style={{ position: 'absolute', top: 27, left: 0, width: ancho, height: 6, backgroundColor: 'rgba(255,247,242,0.35)', borderRadius: 3 }} />
      <div style={{ position: 'absolute', top: 27, left: 0, width: lleno, height: 6, backgroundColor: SUN, borderRadius: 3 }} />
      {Array.from({ length: total }, (_, i) => {
        const hecho = i <= actual;
        const es = i === actual;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: paso * i - 30,
              top: 0,
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: hecho ? SUN : 'rgba(18,18,18,0.6)',
              border: `5px solid ${hecho ? SUN : 'rgba(255,247,242,0.6)'}`,
              color: INK,
              fontWeight: 900,
              fontSize: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${es ? pulso : 1})`,
            }}
          >
            {hecho ? i + 1 : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Logo (globo de diálogo de la marca) + nombre del sitio. */
export const Logo: React.FC<{ sitio: string; tinta?: string }> = ({ sitio, tinta = INK }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
    <svg width="96" height="96" viewBox="0 0 32 32" aria-hidden>
      <path fill={PAPER} d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z" />
      <circle fill={INK} cx="10.5" cy="14.8" r="2.1" />
      <circle fill={INK} cx="16" cy="14.8" r="2.1" />
      <circle fill={INK} cx="21.5" cy="14.8" r="2.1" />
    </svg>
    <span style={{ fontSize: 64, fontWeight: 900, color: tinta, letterSpacing: -1 }}>{sitio}</span>
  </div>
);
