import React from 'react';
import { AbsoluteFill } from 'remotion';
import { AlbusAccion } from './AlbusAnim';
export const PruebaAlbus: React.FC = () => (
  <AbsoluteFill style={{ background: '#121212' }}>
    {(['lupa', 'lupa', 'lupa'] as const).map((a, i) => (
      <div key={a} style={{ position: 'absolute', left: 0, top: i * 640, width: 1080, height: 640, background: i === 1 ? '#FF4A1C' : '#121212', borderBottom: '2px solid #333' }}>
        <div style={{ position: 'absolute', left: 0, top: 100 }}><AlbusAccion accion={a} W={1080} H={520} S={360} desde={i * -30 + 20} /></div>
      </div>
    ))}
  </AbsoluteFill>
);
