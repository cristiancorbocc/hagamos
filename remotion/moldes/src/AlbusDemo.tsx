import React from 'react';
import { AbsoluteFill } from 'remotion';
import { AlbusAccion, type Accion } from './AlbusAnim';
import { F as FONT } from './Comercial2';

const A: { a: Accion; t: string; bg: string }[] = [
  { a: 'gana', t: 'GANASTE', bg: '#ff4a1c' }, { a: 'llega', t: 'LLEGA', bg: '#121212' },
  { a: 'celular', t: 'EL PLAN', bg: '#121212' }, { a: 'valija', t: 'ESCAPADA', bg: '#f6f5f2' },
  { a: 'tren', t: 'EN TREN', bg: '#f6f5f2' }, { a: 'baila', t: 'A BAILAR', bg: '#ff4a1c' },
];
export const AlbusDemo: React.FC = () => (
  <AbsoluteFill style={{ background: '#e9e6e0' }}>
    {A.map((x, i) => (
      <div key={i} style={{ position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 640, width: 540, height: 640, background: x.bg, overflow: 'hidden', outline: '3px solid #e9e6e0' }}>
        <div style={{ position: 'absolute', left: 28, top: 24, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: x.bg === '#f6f5f2' ? '#121212' : '#fff' }}>{x.t}</div>
        <div style={{ position: 'absolute', left: -40, top: 140 }}><AlbusAccion accion={x.a} W={620} H={470} S={250} desde={4} /></div>
      </div>
    ))}
  </AbsoluteFill>
);
