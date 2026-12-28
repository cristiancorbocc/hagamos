/**
 * Apertura ilustrada de Palermo: un solo plano secuencia, sin fotos.
 * El bosque de hoy → el lago y las rosas → el Planetario de noche → el Caserón de Rosas → el barco varado donde se baila →
 * la noche de la dinamita → donde estaba la casa crecen los árboles → título → los años → cinco planes.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, spring } from 'remotion';
import { G, cl, lin, suave, sale, NAR, TIN, SOL, CREMA } from './Boca';
import { Farol } from './Dibujos';
import { Arboleda, Fondo, Frente, ICONOS_PALERMO } from './Palermo';
import type { L, Lugar } from './Palermo';

const F = 'Archivo', AN = 2320;
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));
export type TiemposPalermo = { rema: number; noche: number; quinta: number; hombre: number; caseron: number; barco: number; hasta: number; dinamita: number; titulo: number; historia: number; final: number; cinco: number; fin: number };
const LUG: Lugar[] = ['bosque', 'lago', 'nave', 'quinta', 'barco', 'noche'];

export const AperturaPalermo: React.FC<{ t: number; T: TiemposPalermo; nombre: string; capitulo: number }> = ({ t, T, nombre, capitulo }) => {
  const f = t * 30;
  const ent = [-1, T.rema - 0.3, T.noche - 0.35, T.quinta - 0.45, T.barco - 0.45, T.hasta - 0.35];
  const K: [number, number, number][] = [[-1, -190, 0], [ent[1], 170, 0], [ent[1] + 0.9, AN - 130, 0], [ent[2], AN + 130, 0], [ent[2] + 0.9, 2 * AN - 90, 0], [ent[3], 2 * AN + 110, 0], [ent[3] + 0.9, 3 * AN - 60, 0], [T.hombre, 3 * AN, 0], [T.caseron, 3 * AN, 0], [ent[4], 3 * AN + 60, 0], [ent[4] + 0.9, 4 * AN - 90, 0], [ent[5], 4 * AN + 110, 0], [ent[5] + 0.9, 5 * AN - 60, 0], [T.titulo - 0.3, 5 * AN, 0], [T.titulo + 0.65, 5 * AN + 10, -430], [T.historia, 5 * AN + 30, -470], [T.fin + 1, 5 * AN + 80, -480]];
  const cr = (q: number, j: 1 | 2) => interpolate(q, K.map((k) => k[0]), K.map((k) => k[j]), cl);
  const cam = (j: 1 | 2) => { let s = 0, w = 0; for (let i = -9; i <= 9; i++) { const g = Math.cos((i / 10) * 1.57); s += g * cr(t + i * 0.045, j); w += g; } return s / w; };
  const zPan = suave(t, T.hombre - 0.5, T.hombre + 0.9) * (1 - suave(t, T.caseron - 0.4, T.caseron + 0.6)), zEx = 0.1 * suave(t, T.dinamita - 2.2, T.dinamita) * (1 - suave(t, T.dinamita, T.dinamita + 0.5));
  const x = cam(1), y = cam(2), z = 1 + 0.5 * zPan + zEx;
  const vb = (kx: number, ky = 1) => { const zz = kx === 1 ? z : 1 + (z - 1) * kx, w = 1920 / zz, h = 1080 / zz; return `${x * kx - w / 2} ${y * ky + (1080 - h) * 0.74} ${w} ${h}`; };
  const M = [0, ent[1], ent[2], ent[2] + 0.9, ent[3], ent[3] + 0.9, ent[4], ent[4] + 0.9, ent[5], ent[5] + 0.9, T.dinamita, T.titulo - 0.3, T.titulo + 0.6, T.historia, T.historia + 0.45, T.historia + 0.9, T.historia + 1.35, T.fin];
  const col = (a: string[]) => interpolateColors(t, M, a);
  const arriba = col(['#4aa8dc', '#4aa8dc', '#5aa9d6', '#0c1236', '#0c1236', '#7fb7cc', '#7fb7cc', '#5a2f5e', '#4a2856', '#0d1030', '#0d1030', '#2a1f48', '#ff8a3c', '#ff8a3c', '#141a44', '#5fb0dc', '#141a44', '#ff8a3c']);
  const abajo = col(['#fff0c4', '#fff0c4', '#ffeec8', '#3a3f7a', '#3a3f7a', '#fff0cc', '#fff0cc', '#ff9a5a', '#ff8a52', '#6a3a4a', '#6a3a4a', '#c9684a', '#ffdc7c', '#ffdc7c', '#5a3a70', '#fff0c8', '#6a4078', '#ffdc7c']);
  const tinte = col(['#ffffff', '#ffffff', '#ffffff', '#8088bc', '#8088bc', '#fff6e6', '#fff6e6', '#cf9aa0', '#c8929c', '#8d86b0', '#8d86b0', '#b08aa0', '#ffdfc0', '#ffdfc0', '#5a62a6', '#ffffff', '#6468a8', '#ffdfc0']);
  const rgb = (tinte.match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255);
  const lejos = col(['#9cc7c0', '#9cc7c0', '#9cc7c0', '#1a2150', '#1a2150', '#a9c4b8', '#a9c4b8', '#6a3a66', '#5e335e', '#191c40', '#191c40', '#4a2c4c', '#d9743c', '#d9743c', '#22204c', '#8fb8bc', '#2c2552', '#d9743c']);
  const noche = interpolate(t, [ent[2], ent[2] + 0.9, ent[3], ent[3] + 0.7, ent[4] + 0.5, ent[4] + 1, ent[5], ent[5] + 0.8, T.titulo - 0.2, T.titulo + 0.4, T.historia, T.historia + 0.45, T.historia + 0.9, T.historia + 1.35, T.fin], [0, 1, 1, 0, 0, 0.4, 0.5, 1, 1, 0, 0, 1, 0, 1, 0], cl);
  const dT = T.titulo - 0.05, tSube = interpolate(t, [dT, dT + 1], [0, 1], { ...cl, easing: Easing.out(Easing.exp) }), tVa = suave(t, T.historia - 0.2, T.historia + 0.2);
  const barra = 132 * (1 - sale(t, T.fin - 0.35, 0.4));
  const anos = Math.round(interpolate(t, [T.historia - 0.05, T.final - 0.15], [1838, 2026], { ...cl, easing: Easing.inOut(Easing.quad) }));
  const Capa: React.FC<{ k?: number; ky?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ k = 1, ky = 1, children, style }) => <svg viewBox={vb(k, ky)} width={1920} height={1080} style={{ position: 'absolute', inset: 0, ...style }}>{children}</svg>;
  const p = (i: number): L => ({ f, t, a: ent[i], k: i === 5 ? T.dinamita - 0.05 : i === 4 ? T.barco + 0.8 : ent[i], b: ent[i + 1] ?? T.titulo });
  const lugares = (S: typeof Fondo | typeof Frente) => LUG.map((l, i) => { if (Math.abs(i * AN - x) > AN / 2 + 1010) return null; const C = S[l] as React.FC<L>; return <g key={l} transform={`translate(${i * AN} 0)`}><C {...p(i)} /></g>; });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${arriba} 10%, ${abajo} 78%)`, overflow: 'hidden' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
        <filter id="tinteB" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`} /></filter>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffdf8a" stopOpacity={0.85} /><stop offset="0.3" stopColor="#ffb84a" stopOpacity={0.32} /><stop offset="1" stopColor="#ff9a30" stopOpacity={0} /></radialGradient>
        <radialGradient id="solg"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient>
      </defs></svg>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={noche}>{Array.from({ length: 120 }, (_, i) => <circle key={i} cx={random('ex' + i) * 1920} cy={130 + random('ey' + i) * 440} r={1 + random('er' + i) * 2.2} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 22 + i))} />)}</g>
        {(t < ent[2] + 0.5 || (t > ent[3] && t < ent[4] + 0.4)) && <g transform="translate(1480 290)" opacity={1 - noche}><circle r={300} fill="url(#solg)" /><circle r={62} fill="#fff6d6" /></g>}
        {t > ent[4] && t < ent[5] + 0.5 && <g transform={`translate(1500 ${520 + (t - ent[4]) * 14})`} opacity={sale(t, ent[4])}><circle r={400} fill="url(#solg)" /><circle r={110} fill="#ffd58a" /></g>}
        {t > T.titulo - 0.1 && <g transform={`translate(960 ${1150 - 610 * sale(t, T.titulo - 0.05, 1.3)})`}><circle r={620} fill="url(#solg)" opacity={0.55} /><circle r={330} fill="#ffe08a" opacity={t < T.historia + 0.2 || t > T.historia + 1.35 ? 1 : 0.25} /></g>}
        {Array.from({ length: 6 }, (_, i) => <g key={i} opacity={0.28} transform={`translate(${((i * 420 + f * (0.7 + i * 0.12) - x * 0.1) % 2500 + 2500) % 2500 - 300} ${190 + (i * 83) % 220 - y * 0.25})`} fill="#fff"><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </svg>
      {/* horizonte: torres hoy, lomas en la época de Rosas */}
      <Capa k={0.24} ky={0.62}><g fill={lejos}>{Array.from({ length: 60 }, (_, i) => { const X = -1300 + i * 92, viejo = X > 1050 && X < 3300, w = 56 + random('hw' + i) * 60, h = viejo ? 70 + random('hh' + i) * 40 : 170 + random('hh' + i) * 250; return viejo ? <ellipse key={i} cx={X} cy={G} rx={150} ry={h} /> : <g key={i}><rect x={X} y={G - h} width={w} height={h + 260} />{i % 3 === 0 && <rect x={X + w * 0.4} y={G - h - 44} width={6} height={50} />}</g>; })}<rect x={-1500} y={G - 20} width={7000} height={500} /></g></Capa>
      {t > dT && t < T.historia + 0.25 && <div style={{ position: 'absolute', left: 0, right: 0, top: 300 + 640 * (1 - tSube) - 420 * tVa, textAlign: 'center', opacity: 1 - tVa }}>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 38, letterSpacing: 15, color: TIN, opacity: sale(t, dT + 0.6) }}>CAPÍTULO {capitulo}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(268, 2350 / nombre.length), lineHeight: 1.08, letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap', textShadow: `0 9px 0 ${NAR}, 0 24px 46px rgba(80,20,0,0.45)` }}>{nombre}</div>
      </div>}
      {t > T.historia - 0.05 && t < T.cinco && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 340, letterSpacing: -10, lineHeight: 1, color: '#fff', textShadow: '0 14px 50px rgba(0,0,0,0.35)', fontVariantNumeric: 'tabular-nums', opacity: sale(t, T.historia - 0.05, 0.25) * (1 - lin(t, T.cinco - 0.3, T.cinco - 0.05)) }}>{anos}</div>}
      <Capa style={{ filter: 'url(#tinteB)' }}>{lugares(Fondo)}</Capa>
      <Capa>{lugares(Frente)}</Capa>
      {/* donde estaba la casa, crecen los árboles */}
      {t > T.titulo - 0.9 && <Capa style={{ filter: 'url(#tinteB)' }}><g transform={`translate(${5 * AN} 0)`}><Arboleda seed="cr1" n={15} s={0.95} y={30} crece={lin(t, T.titulo - 0.9, T.titulo + 1)} /><Arboleda seed="cr2" n={10} s={1.2} y={110} crece={lin(t, T.titulo - 0.6, T.titulo + 1.3)} /></g></Capa>}
      <Capa k={1.4}>{[1.4 * AN * 0.5, 1.4 * AN * 1.5, 1.4 * AN * 2.5, 1.4 * AN * 3.5, 1.4 * AN * 4.5].map((q, i) => <g key={q} fill="#0c0b14" opacity={0.96}>{i % 2 ? <Farol x={q} y={1130} s={2.35} c="#0c0b14" /> : <g><path d={`M${q - 60},1100 Q${q - 20},500 ${q - 80},-40 H${q + 90} Q${q + 40},480 ${q + 80},1100 Z`} /><path d={`M${q},260 Q${q + 160},140 ${q + 300},40 M${q - 10},330 Q${q - 170},210 ${q - 320},120`} stroke="#0c0b14" strokeWidth={34} fill="none" /></g>}</g>)}</Capa>
      {zPan > 0 && <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.6) 100%)', opacity: zPan }} />}
      {t > T.cinco - 0.3 && <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{ICONOS_PALERMO.map((ic, i) => { const e = reb(t, T.cinco - 0.25 + i * 0.13, 10); return <g key={i} transform={`translate(${400 + i * 280} ${430 + 14 * Math.sin(f / 13 + i)}) scale(${e})`}><circle r={112} fill={TIN} opacity={0.18} cy={12} /><circle r={108} fill={CREMA} stroke={TIN} strokeWidth={9} /><g transform="scale(1.35)">{ic}</g><circle cx={78} cy={-78} r={35} fill={NAR} stroke={TIN} strokeWidth={6} /><text x={78} y={-63} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#fff">{i + 1}</text></g>; })}</svg>}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(18,18,18,0) 62%, rgba(18,18,18,0.35) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: barra, background: TIN }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: barra, background: TIN }} />
      {t > dT + 0.8 && t < T.fin - 0.3 && <div style={{ position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: 9, color: SOL, opacity: sale(t, dT + 0.8) }}>BUENOS AIRES, BARRIO POR BARRIO</div>}
    </AbsoluteFill>
  );
};
