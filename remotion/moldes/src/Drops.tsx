/**
 * Lo que se ve cuando la música vuelve después del corte (el drop). Antes era siempre el mismo destello blanco con sacudón;
 * desde el 29/12/2026 rota entre cinco, uno por pieza (DROPS en directorEfectos.ts). `f` son cuadros desde el drop.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { NAR, SOL, TIN } from './Comercial2';
import type { DROPS } from './directorEfectos';

type Tipo = (typeof DROPS)[number]['tipo'];
const fijo = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function movimientoDelDrop(tipo: Tipo, f: number, abs: number): string | undefined {
  if (tipo === 'destello' && f >= 0 && f < 8) {
    const s = (1 - f / 8) * 14;
    return `translate(${Math.sin(abs * 2.7) * s}px, ${Math.cos(abs * 3.1) * s}px) scale(${1 + s / 400})`;
  }
  if (tipo === 'zoom' && f >= -3 && f < 14) return `scale(${interpolate(f, [-3, 0, 14], [1, 1.14, 1], { ...fijo, easing: Easing.out(Easing.cubic) })})`;
  return undefined;
}

export const DropVisual: React.FC<{ tipo: Tipo; f: number }> = ({ tipo, f }) => {
  if (f < -8 || f > 16) return null;
  if (tipo === 'destello') return <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 2, 7], [0, 0.85, 0], fijo) }} />;
  if (tipo === 'barrida') {
    const x = interpolate(f, [-6, 8], [-130, 130], fijo);
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: '-10% -30%', background: `linear-gradient(90deg, ${SOL} 0 10%, ${NAR} 10% 90%, ${TIN} 90%)`, transform: `translateX(${x}%) skewX(-14deg)` }} />
      </AbsoluteFill>
    );
  }
  if (tipo === 'marco') {
    const g = interpolate(f, [-2, 1, 9, 15], [0, 54, 54, 0], fijo);
    return <AbsoluteFill style={{ border: `${g}px solid ${SOL}`, boxSizing: 'border-box' }} />;
  }
  if (tipo === 'foco') {
    const r = f < 0 ? interpolate(f, [-7, -1], [1150, 210], { ...fijo, easing: Easing.in(Easing.quad) }) : interpolate(f, [0, 9], [210, 1150], { ...fijo, easing: Easing.out(Easing.cubic) });
    return r >= 1150 ? null : <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, transparent ${r}px, ${TIN} ${r + 3}px)` }} />;
  }
  return null;
};
