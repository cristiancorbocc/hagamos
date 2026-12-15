import React from 'react';
import { AbsoluteFill } from 'remotion';
import { albus2 } from './albusCanchero';
import { F as FONT } from './Comercial2';

const POSES: { t: string; p: Record<string, unknown>; bg: string }[] = [
  { t: 'CANCHERO', p: { brazos: 'cruzados', viento: 0.7 }, bg: '#121212' },
  { t: 'GANASTE', p: { cara: 'gana', brazos: 'dosPunos', salto: 40, viento: 1 }, bg: '#ff4a1c' },
  { t: 'POR ACÁ', p: { brazos: 'senala', viento: 0.6, cabeza: 6 }, bg: '#f6f5f2' },
  { t: 'EL PLAN', p: { brazos: 'celular', viento: 0.4 }, bg: '#121212' },
  { t: '¿TODAVÍA EN CASA?', p: { cara: 'ceja', cabeza: -10, viento: 0.2 }, bg: '#f6f5f2' },
  { t: 'VAMOS', p: { cara: 'gana', brazos: 'puno', viento: 0.9, cabeza: 6 }, bg: '#121212' },
  { t: 'ESCAPADA', p: { brazos: 'senala', mochila: true, viento: 1, cabeza: 4 }, bg: '#ff4a1c' },
  { t: 'SALTO', p: { cara: 'gana', brazos: 'dosPunos', salto: 70, viento: 1, inclina: 8 }, bg: '#f6f5f2' },
];

export const AlbusHoja: React.FC = () => (
  <AbsoluteFill style={{ background: '#e9e6e0', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(2, 1fr)', gap: 14, padding: 14 }}>
    {POSES.map((x, i) => (
      <div key={i} style={{ background: x.bg, borderRadius: 22, position: 'relative', overflow: 'hidden' }}>
        <svg viewBox="-20 -40 440 440" style={{ position: 'absolute', left: 30, top: 34, width: 400, height: 400 }} dangerouslySetInnerHTML={{ __html: albus2(x.p) }} />
        <div style={{ position: 'absolute', left: 22, top: 16, fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: -1, color: x.bg === '#f6f5f2' ? '#121212' : '#fff' }}>{x.t}</div>
      </div>
    ))}
  </AbsoluteFill>
);
