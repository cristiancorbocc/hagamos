/**
 * Miniaturas 1280×720 de los comerciales 2, 3 y 4 en 16:9 para YouTube (16/12/2026): foto real del video, la frase
 * del gancho grande a la izquierda y la marca abajo. Mismas fotos de Commons que el video (créditos en la descripción).
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { NAR, TIN, SOL, F } from './Comercial2';
import { BUBBLE, Foto } from './Marca';

type Mini = { foto: string; pos?: string; arriba: string; grande: string; chip: string };
const MINIS: Record<string, Mini> = {
  escapadas: { foto: 'e2-montana.jpg', pos: '60% 45%', arriba: '¿FINDE LARGO?', grande: 'ESCAPATE', chip: 'A MENOS DE 4 H O EN AVIÓN' },
  agenda: { foto: 'a-sax.jpg', pos: '30% 50%', arriba: '¿QUÉ HAY PARA HACER', grande: 'HOY?', chip: 'LA AGENDA DE BUENOS AIRES' },
  mapa: { foto: 'floralis.jpg', pos: '50% 35%', arriba: '¿QUÉ HAY', grande: 'CERCA TUYO?', chip: 'EL MAPA DE BUENOS AIRES' },
};

export const MiniaturaH: React.FC<{ cual: string }> = ({ cual }) => {
  const m = MINIS[cual];
  return (
    <AbsoluteFill style={{ background: TIN, overflow: 'hidden' }}>
      <Foto src={m.foto} z={1.05} style={{ objectPosition: m.pos ?? '50% 50%' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(14,15,18,0.88) 0%, rgba(14,15,18,0.55) 55%, rgba(14,15,18,0.05) 100%)' }} />
      <div style={{ position: 'absolute', left: 70, top: 110, fontFamily: F, fontWeight: 900, color: '#fff', textShadow: '0 6px 28px rgba(0,0,0,0.5)' }}>
        <div style={{ fontSize: 66, letterSpacing: -2, lineHeight: 1 }}>{m.arriba}</div>
        <div style={{ fontSize: m.grande.length > 8 ? 150 : 190, letterSpacing: -7, lineHeight: 0.95, color: NAR, marginTop: 14 }}>{m.grande}</div>
        <div style={{ display: 'inline-block', marginTop: 34, fontSize: 44, letterSpacing: -1, color: TIN, background: SOL, padding: '8px 26px 14px', borderRadius: 14, transform: 'rotate(-2deg)' }}>{m.chip}</div>
      </div>
      <div style={{ position: 'absolute', left: 70, bottom: 56, display: 'flex', alignItems: 'center', gap: 16 }}>
        <svg viewBox="0 0 32 32" width={64} height={64}><path d={BUBBLE} fill={NAR} />{[10.5, 16, 21.5].map((x) => <circle key={x} cx={x} cy={14.8} r={2.1} fill={TIN} />)}</svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 46, letterSpacing: -1.5, color: '#fff' }}><span style={{ color: NAR }}>che,</span> hagamos</div>
      </div>
    </AbsoluteFill>
  );
};
