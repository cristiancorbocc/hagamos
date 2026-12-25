/**
 * «Buenos Aires, barrio por barrio», mini documental vertical (Instagram y TikTok). Dueño, 25/12/2026: que hable del barrio y no de un caso
 * puntual, que mantenga el formato documental y que cierre con chehagamos.com. Mismo mundo ilustrado que la apertura de YouTube: la cámara
 * viaja de una época a otra. Sin fotos. Los tiempos salen de la voz.
 */
import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, random, spring, useCurrentFrame } from 'remotion';
import { Arbol, CALLE, COLONIA, Carruaje, Casa, Farol, ICONOS, Iglesia, PLAZA, Pareja, Persona, vanos } from './AperturaBarrio';
import type { C } from './AperturaBarrio';
import { Agua, Mosquito } from './Vertical';
import type { Palabra } from './Vertical';
import { AlbusAccion } from './AlbusAnim';
import { Albus, Sonido } from './base';
import BARRIOS from './barrios.json';

const F = 'Archivo', NAR = '#ff4a1c', TIN = '#121212', SOL = '#ffc21a', G = 800;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));

export type Escena = 'calle' | 'tango' | 'mapa' | 'rio' | 'colonia' | 'rica' | 'fiebre' | 'mosquito' | 'mudanza' | 'conventillo' | 'feria' | 'planes' | 'fin' | 'cierre';
export type Paso = { a: number; e: Escena; l1?: string; l2?: string; titulo?: boolean };
type Luz = { cx: number; w: number; cy: number; arriba: string; abajo: string; tinte: string; noche: number };
const XR = 3130, XC = 8750, XF = 8090; // desplazamientos: río, casona, feria
const E: Record<Escena, Luz> = {
  calle: { cx: 900, w: 1180, cy: 690, arriba: '#0b1030', abajo: '#5a3a70', tinte: '#6d78b8', noche: 1 },
  tango: { cx: 3110, w: 960, cy: 670, arriba: '#141338', abajo: '#7a4068', tinte: '#7f7cb8', noche: 1 },
  mapa: { cx: 4900, w: 1240, cy: 690, arriba: '#5aa5cf', abajo: '#ffe6b0', tinte: '#fff3df', noche: 0 },
  rio: { cx: 1690 + XR, w: 1240, cy: 690, arriba: '#5aa5cf', abajo: '#ffe6b0', tinte: '#fff3df', noche: 0 },
  colonia: { cx: 6840, w: 1120, cy: 675, arriba: '#4d9fd0', abajo: '#fdeec6', tinte: '#fffaf0', noche: 0 },
  rica: { cx: XC, w: 1180, cy: 690, arriba: '#f08a4b', abajo: '#ffe0a0', tinte: '#fff0d8', noche: 0 },
  fiebre: { cx: XC, w: 1150, cy: 690, arriba: '#39506a', abajo: '#c9b48a', tinte: '#a9b0b4', noche: 0 },
  mosquito: { cx: XC, w: 1080, cy: 675, arriba: '#2c3d52', abajo: '#a8976f', tinte: '#8f9699', noche: 0 },
  mudanza: { cx: XC, w: 1200, cy: 690, arriba: '#5b4a6a', abajo: '#e0a878', tinte: '#b7a6a6', noche: 0 },
  conventillo: { cx: XC, w: 1090, cy: 680, arriba: '#4d9fd0', abajo: '#fdeec6', tinte: '#fffaf0', noche: 0 },
  feria: { cx: 3110 + XF, w: 1100, cy: 680, arriba: '#5fb0dc', abajo: '#fff0c8', tinte: '#fff8ea', noche: 0 },
  planes: { cx: 3250 + XF, w: 1240, cy: 690, arriba: '#5fb0dc', abajo: '#fff0c8', tinte: '#fff8ea', noche: 0 },
  fin: { cx: XC, w: 1300, cy: 670, arriba: '#ff7a3c', abajo: '#ffd577', tinte: '#eaa88c', noche: 0.8 },
  cierre: { cx: XC, w: 1300, cy: 670, arriba: '#ff7a3c', abajo: '#ffd577', tinte: '#eaa88c', noche: 0.8 },
};
const CASONA: C = { x: -450, w: 900, h: 540, c: '#e9d3a4', n: 5, p: 2, puerta: 2, pos: '#8d6a3a' };
const VECINAS: C[] = [{ x: -860, w: 410, h: 430, c: '#c96f4a', n: 3, p: 2, puerta: 0 }, { x: 450, w: 400, h: 400, c: '#7fa3a0', n: 3, p: 2, pos: '#7a2f22' }, { x: 850, w: 340, h: 460, c: '#d9a066', n: 2, p: 2 }, { x: 1190, w: 310, h: 400, c: '#c96f4a', n: 2, p: 2, puerta: 0 }, { x: 1500, w: 320, h: 450, c: '#7fa3a0', n: 2, p: 2 }];
const ORILLA: C[] = [{ x: 640, w: 270, h: 380, c: '#e2c48e', n: 2, p: 2 }, { x: 910, w: 280, h: 440, c: '#c96f4a', n: 2, p: 2, puerta: 0 }];
const VAN = vanos(CASONA);
const FAR = [470, 1010, 1560, 2140, 3010, 3650, XC - 520, XC + 560, 2560 + XF, 3700 + XF];

/* la calle llega hasta abajo del cuadro: los adoquines crecen hacia la cámara */
const Calle: React.FC = React.memo(() => {
  const filas: [number, number][] = []; let y = 826, h = 15; while (y < 1900) { filas.push([y, h]); y += h; h *= 1.2; }
  return <g><rect x={-900} y={G} width={13900} height={1200} fill="#3b3a44" /><rect x={-900} y={G} width={13900} height={22} fill="#a59f95" /><rect x={-900} y={G + 20} width={13900} height={7} fill="#1c1c24" />
    {filas.map(([yy, hh], q) => { const an = hh * 2.5; return Array.from({ length: Math.ceil(13900 / an) }, (_, i) => <rect key={`${q}-${i}`} x={-900 + i * an + (q % 2 ? an / 2 : 0)} y={yy} width={an - 4} height={hh - 3} rx={hh * 0.3} fill={['#5d5b69', '#6b6876', '#535160', '#77727c'][Math.floor(random(`a${q}${i}`) * 4)]} />); })}</g>;
});
/* puestos de la feria, con cosas viejas */
const COSAS: React.ReactNode[] = [
  <g key="gram"><rect x={-34} y={-30} width={68} height={30} rx={4} fill="#6b3a1e" /><path d="M0,-30 Q4,-60 -14,-72" stroke="#3a251d" strokeWidth={8} fill="none" /><path d="M-10,-66 Q-54,-70 -66,-118 Q-20,-136 16,-104 Q6,-76 -10,-66 Z" fill={SOL} stroke="#a5713f" strokeWidth={5} /></g>,
  <g key="sif"><path d="M-17,0 V-58 Q-17,-74 -8,-78 H8 Q17,-74 17,-58 V0 Z" fill="#69c1cc" stroke="#2f6f7a" strokeWidth={5} /><path d="M-7,-78 V-94 H12 L30,-80" fill="none" stroke="#8a8a92" strokeWidth={9} strokeLinejoin="round" /></g>,
  <g key="rel"><path d="M-34,0 V-52 Q-34,-92 0,-92 Q34,-92 34,-52 V0 Z" fill="#7a3f22" stroke="#4a2413" strokeWidth={5} /><circle cy={-50} r={23} fill="#fff6e2" /><path d="M0,-50 V-66 M0,-50 L12,-44" stroke={TIN} strokeWidth={4} strokeLinecap="round" /></g>,
  <g key="lam"><path d="M-22,0 H22 M0,0 V-52" stroke="#a5713f" strokeWidth={9} strokeLinecap="round" /><path d="M-36,-46 L-18,-96 H18 L36,-46 Z" fill={NAR} /></g>,
  <g key="val"><rect x={-40} y={-50} width={80} height={50} rx={6} fill="#a5713f" stroke="#5a3520" strokeWidth={5} /><path d="M-14,-50 V-62 H14 V-50 M-22,-50 V0 M22,-50 V0" stroke="#5a3520" strokeWidth={6} fill="none" /></g>,
  <g key="cop"><path d="M-20,-60 H20 Q18,-30 0,-26 Q-18,-30 -20,-60 Z M-4,-28 H4 V-8 H-4 Z M-16,-8 H16 V0 H-16 Z" fill="#c9c9d2" stroke="#6b6b78" strokeWidth={4} /></g>,
];
const Puesto: React.FC<{ x: number; e: number; c: string; k: number[]; f: number }> = ({ x, e, c, k, f }) => (
  <g transform={`translate(${x} ${G + 96}) scale(${e} ${e})`}>
    <path d="M-140,0 V-300 M140,0 V-300" stroke="#5a3520" strokeWidth={13} />
    <g transform={`translate(0 -300) skewX(${Math.sin(f / 20 + x) * 0.8})`}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-160 + i * 40},0 h40 l${(i - 3) * 2},64 q-20,22 -40,0 Z`} fill={i % 2 ? '#fff6e2' : c} stroke="#00000022" strokeWidth={3} />)}<rect x={-164} y={-12} width={328} height={18} rx={6} fill="#5a3520" /></g>
    <path d="M-160,-128 H160 L150,0 H-150 Z" fill="#8a5a2b" /><path d="M-160,-128 H160 V-108 H-160 Z" fill="#b5803f" /><path d="M-150,-70 H150" stroke="#00000033" strokeWidth={5} />
    {k.map((q, i) => <g key={i} transform={`translate(${-98 + i * 98} -128)`}>{COSAS[q]}</g>)}
  </g>
);

const Mapa: React.FC<{ t: number; a: number; fin: number; sur: number; chico: number }> = ({ t, a, fin, sur, chico }) => {
  const ap = sale(t, a - 0.1, 0.5) * (1 - lin(t, fin - 0.1, fin + 0.35)); if (ap <= 0) return null;
  const p = interpolate(t, [sur, sur + 1.5], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }), w = 960 * Math.pow(330 / 960, p) * (1 - 0.01 * (t - a)), h = (w * 16) / 9, cx = 440 + (712 - 440) * p, cy = 560 + (560 - 560) * p;
  const lat = 1 + 0.05 * Math.max(0, Math.sin((t - chico) * 5)) * (t > chico ? 1 : 0), B = BARRIOS as Record<string, string>;
  return <AbsoluteFill style={{ background: '#a9d3e8', opacity: ap }}>
    <svg viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`} width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Object.entries(B).map(([k, d]) => k === 'San Telmo' ? null : <path key={k} d={d} fill={k === 'Monserrat' || k === 'La Boca' ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={3} vectorEffect="non-scaling-stroke" />)}
      <path d={B['San Telmo']} fill={NAR} stroke={TIN} strokeWidth={8} vectorEffect="non-scaling-stroke" style={{ transformOrigin: '738px 534px', transform: `scale(${lat})` }} />
      {p > 0.7 && ([['SAN TELMO', 734, 532, 12, '#fff'], ['MONSERRAT', 688, 478, 10, TIN], ['LA BOCA', 778, 590, 10, TIN]] as const).map(([k, x, y, s, c]) => <text key={k} x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={s * (k === 'SAN TELMO' ? 0.5 : 1)} fill={c} opacity={lin(p, 0.7, 1)}>{k}</text>)}
    </svg>
    <div style={{ position: 'absolute', left: 80, bottom: 760, fontFamily: F, fontWeight: 700, fontSize: 20, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
  </AbsoluteFill>;
};

const PLANES: [number, string, string][] = [[0, 'MAFALDA', 'En Defensa y Chile'], [1, 'EL MERCADO', 'Abrió en 1897'], [2, 'EL FEDERAL', 'Bar notable'], [3, 'PARQUE LEZAMA', 'Y el Museo Histórico Nacional']];
const Planes: React.FC<{ t: number; f: number; a: number; fin: number; en: number[] }> = ({ t, f, a, fin, en }) => {
  const o = sale(t, a, 0.4) * (1 - lin(t, fin, fin + 0.4)); if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, background: 'rgba(18,18,18,0.62)' }}>{PLANES.map(([ic, n, d], i) => { const r = reb(t, en[i] - 0.15, 13); return <div key={n} style={{ position: 'absolute', left: 90, top: 300 + i * 205, display: 'flex', alignItems: 'center', opacity: Math.min(1, r * 1.5), transform: `translateX(${-260 * (1 - r)}px)` }}>
    <svg viewBox="-130 -130 260 260" width={176} height={176}><circle r={112} fill="#f6ead2" stroke={TIN} strokeWidth={9} /><g transform={`scale(1.4) rotate(${2 * Math.sin(f / 12 + i)})`}>{ICONOS[ic]}</g></svg>
    <div style={{ marginLeft: 24, fontFamily: F, color: '#fff' }}><div style={{ fontWeight: 900, fontSize: 70, letterSpacing: -2, lineHeight: 1 }}>{n}</div><div style={{ fontWeight: 700, fontSize: 36, color: SOL, marginTop: 8 }}>{d}</div></div>
  </div>; })}</AbsoluteFill>;
};

/* el cierre de siempre: bloque naranja con la web, «Che, hagamos.» y Albus festejando */
const Cierre: React.FC<{ t: number; a: number; red: string }> = ({ t, a, red }) => {
  if (t < a) return null;
  const e = reb(t, a + 0.15, 12), url = 'chehagamos.com', n = Math.round(interpolate(t, [a + 0.3, a + 1.1], [0, url.length], cl));
  return <AbsoluteFill style={{ background: '#121212', clipPath: `circle(${sale(t, a, 0.45) * 125}% at 50% 42%)`, fontFamily: F }}>
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 44%, rgba(255,74,28,0.34) 0%, rgba(255,74,28,0) 46%)' }} />
    <div style={{ position: 'absolute', left: 80, top: 330, fontWeight: 900, fontSize: 96, lineHeight: 1.02, letterSpacing: -3, color: '#fff', opacity: sale(t, a + 0.1) }}>Más planes<br /><span style={{ color: SOL }}>en San Telmo</span></div>
    <div style={{ position: 'absolute', left: 50, right: 50, top: 640, height: 150, borderRadius: 18, background: NAR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})`, boxShadow: '0 0 90px rgba(255,74,28,0.5)' }}><span style={{ fontWeight: 900, fontSize: 98, letterSpacing: -3, color: TIN }}>{url.slice(0, n)}</span></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 822, textAlign: 'center', fontWeight: 900, fontSize: 64, letterSpacing: -2, color: '#fff', opacity: sale(t, a + 0.7) }}>Che, hagamos<span style={{ color: NAR }}>.</span></div>
    <Sequence from={0} layout="none"><AlbusAccion accion="pelotita" W={1080} H={1190} S={250} desde={Math.round((a + 0.5) * 30)} /></Sequence>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', fontWeight: 700, fontSize: 34, color: '#fff', opacity: 0.8 * sale(t, a + 1) }}>{red === 'dig' ? 'El capítulo completo, en YouTube' : 'Capítulo completo en YouTube'}</div>
  </AbsoluteFill>;
};

export const Barrio: React.FC<{ red: 'dig' | 'dtt'; W: Palabra[]; P: Paso[]; fin: number; tMapa: { sur: number; chico: number }; tPlanes: number[]; tTitulo?: number; portada?: boolean }> = ({ red, W, P, fin, tMapa, tPlanes, tTitulo, portada }) => {
  const f = useCurrentFrame(), t = f / 30;
  const it: number[] = [], ie: Escena[] = [], VIA = 0.95;
  P.forEach((p, i) => { if (!i) { it.push(-1); ie.push(p.e); } else { it.push(p.a, p.a + VIA); ie.push(P[i - 1].e, p.e); } });
  const n = (k: 'w' | 'cy' | 'cx' | 'noche') => interpolate(t, it, ie.map((e) => E[e][k]), { ...cl, easing: Easing.inOut(Easing.cubic) });
  const c = (k: 'arriba' | 'abajo' | 'tinte') => interpolateColors(t, it, ie.map((e) => E[e][k]));
  const ix = P.reduce((q, p, i) => (t >= p.a ? i : q), 0), P0 = P[ix], e = P0.e, dentro = Math.min(9, t - P0.a);
  const en = (...q: Escena[]) => { let o = 0; P.forEach((p, i) => { if (q.includes(p.e)) { const b = P[i + 1]?.a ?? fin + 9, sig = P[i + 1] && q.includes(P[i + 1].e), ant = i > 0 && q.includes(P[i - 1].e); if (t >= p.a - 0.01 && t < b + 0.5) o = Math.max(o, (ant || i === 0 ? 1 : lin(t, p.a, p.a + 0.5)) * (sig ? 1 : 1 - lin(t, b, b + 0.5))); } }); return o; };
  const deriva = e === 'calle' ? 26 : e === 'rio' || e === 'colonia' ? 10 : 0;
  const w = n('w') * (1 - 0.011 * dentro), h = (w * 16) / 9, cy = n('cy'), noche = n('noche'), cx = n('cx') + (dentro - 2) * deriva * lin(dentro, 0, 1);
  const vb = (k: number) => `${cx * k - w / 2} ${cy - h / 2} ${w} ${h}`;
  const rgb = (c('tinte').match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255);
  const Capa: React.FC<{ children: React.ReactNode; tinte?: boolean; k?: number }> = ({ children, tinte, k = 1 }) => <svg viewBox={vb(k)} width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: tinte ? 'url(#tb)' : undefined }}>{children}</svg>;
  const ve = (a: number, b: number) => b > cx - w / 2 - 260 && a < cx + w / 2 + 260;
  const rica = en('rica'), fiebre = en('fiebre', 'mosquito', 'mudanza'), conv = en('conventillo'), tango = en('tango'), feria = en('feria', 'planes'), final = en('fin', 'cierre');
  const mud = [...P].reverse().find((p) => p.e === 'mudanza' && t >= p.a && !P.some((q) => q.e === 'rica' && q.a > p.a && t >= q.a)), dm = mud ? Math.max(0, t - mud.a - (mud.a ? 0.3 : 0.9)) : 0;
  const carro = { x: -150 + 330 * Math.pow(dm, 1.5), anda: dm > 0 ? 1 : 0 };
  const enCasona = ve(XC - 900, XC + 1830);
  // subtítulos
  const grupos: Palabra[][] = []; let g: Palabra[] = [];
  W.forEach((p) => { if (g.length && (g.map((q) => q.w).join(' ') + ' ' + p.w).length > 21) { grupos.push(g); g = []; } g.push(p); if (/[.,:?!]$/.test(p.w)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g);
  const gi = grupos.reduce((q, b, i) => (t >= b[0].t - 0.06 ? i : q), 0), sub = grupos[gi], ult = sub[sub.length - 1], verSub = !portada && t < Math.max(ult.t + ult.d + 0.5, 0.4);
  const casas: C[] = [...CALLE, ...PLAZA, ...COLONIA];
  const lit = (k: C, p: number, i: number, puerta: boolean) => !puerta && k.x < 3800 && random(`${k.x}${p}${i}`) > 0.4 ? noche : 0;
  const fest = P0.e === 'colonia' ? lin(t, P0.a + 3.4, P0.a + 3.9) : 0;
  const titulo = portada ? 1 : tTitulo !== undefined && t >= tTitulo && t < tTitulo + 9 && e === 'calle' ? interpolate(t, [tTitulo, tTitulo + 0.8], [0, 1], { ...cl, easing: Easing.out(Easing.exp) }) : e === 'fin' ? interpolate(t, [P0.a + 0.7, P0.a + 1.5], [0, 1], { ...cl, easing: Easing.out(Easing.exp) }) : 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c('arriba')} 0%, ${c('abajo')} 56%)`, overflow: 'hidden', fontFamily: F }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
        <filter id="tb" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`} /></filter>
        <linearGradient id="sombraCasa"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffdf8a" stopOpacity={0.85} /><stop offset="0.3" stopColor="#ffb84a" stopOpacity={0.32} /><stop offset="1" stopColor="#ff9a30" stopOpacity={0} /></radialGradient>
        <radialGradient id="solg"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient>
        <linearGradient id="piso" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#121212" stopOpacity={0} /><stop offset="1" stopColor="#121212" stopOpacity={0.8} /></linearGradient>
      </defs></svg>
      <Capa k={0}>
        <g opacity={noche * (1 - final)}>{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={-700 + random('ex' + i) * 1400} cy={-420 + random('ey' + i) * 900} r={1.5 + random('er' + i) * 2.4} fill="#fff" opacity={0.35 + 0.6 * Math.abs(Math.sin(f / 22 + i))} />)}<circle cx={350} cy={-90} r={190} fill="url(#halo)" opacity={0.5} /><circle cx={350} cy={-90} r={62} fill="#fff1cf" /></g>
        <g opacity={(1 - noche) * (1 - final)}><circle cx={360} cy={-60} r={420} fill="url(#solg)" opacity={0.7} /><circle cx={360} cy={-60} r={62} fill="#fff0bd" opacity={fiebre > 0.5 ? 0.35 : 0.9} /></g>
        <g opacity={final} transform={`translate(0 ${240 - 200 * final})`}><circle cy={160} r={640} fill="url(#solg)" opacity={0.6} /><circle cy={160} r={300} fill="#ffe59a" /></g>
        {Array.from({ length: 5 }, (_, i) => <g key={i} opacity={0.24} fill="#fff" transform={`translate(${((i * 380 + f * (0.8 + i * 0.15) - cx * 0.08) % 1900 + 1900) % 1900 - 950} ${-330 + ((i * 131) % 420)})`}><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </Capa>
      {ve(6000, 7600) && <Capa k={0.8}><g fill="#8fb1b8" opacity={0.75}><Iglesia x={6000 * 0.8 + 860} /></g></Capa>}
      {final > 0 && <Capa><g fill="#c4502f" opacity={final}><Iglesia x={XC + 420} /></g></Capa>}
      {titulo > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: (portada ? 330 : 300) + 420 * (1 - titulo), textAlign: 'center', opacity: Math.min(1, titulo * 1.6) }}><div style={{ fontWeight: 900, fontSize: 148, lineHeight: 1, letterSpacing: -5, color: '#fff', textShadow: `0 8px 0 ${NAR}, 0 18px 40px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap' }}>SAN TELMO</div>{portada && <div style={{ display: 'inline-block', marginTop: 22, background: TIN, color: SOL, fontWeight: 800, fontSize: 42, padding: '8px 24px 12px', borderRadius: 12 }}>La historia del barrio</div>}</div>}
      <Capa tinte>
        {casas.filter((k) => ve(k.x, k.x + k.w)).map((k) => <Casa key={k.x} k={k} />)}
        {ve(640 + XR, 1190 + XR) && <g transform={`translate(${XR} 0)`}>{ORILLA.map((k) => <Casa key={k.x} k={k} />)}</g>}
        {enCasona && <g transform={`translate(${XC} 0)`}>{VECINAS.map((k) => <Casa key={k.x} k={k} />)}<Casa k={CASONA} /></g>}
        {ve(2480 + XF, 3740 + XF) && <g transform={`translate(${XF} 0)`}>{PLAZA.map((k) => <Casa key={k.x} k={k} />)}</g>}
        <Calle />
        {([[2420, 1.05, '#2c6242'], [2760, 0.8, '#3a7a4e'], [3560, 1.1, '#2c6242'], [6080, 0.85, '#4d8a4c'], [7560, 0.95, '#3d7a4a'], [XC - 690, 0.8, '#3d7a4a'], [2480 + XF, 1.0, '#4d8a4c'], [3780 + XF, 1.1, '#3d7a4a']] as const).filter(([q]) => ve(q - 250, q + 250)).map(([q, s, v]) => <Arbol key={q} x={q} s={s} v={v} seed={'ar' + q} />)}
        {FAR.filter((q) => ve(q, q)).map((q) => <Farol key={q} x={q} />)}
      </Capa>
      <Capa>
        {noche > 0.02 && <g opacity={noche}>{casas.filter((k) => ve(k.x, k.x + k.w)).map((k) => vanos(k).map((v) => lit(k, v.piso, v.i, v.puerta) > 0 ? <g key={`${k.x}${v.piso}${v.i}`}><rect x={v.x + 3} y={v.y + 2} width={v.w - 6} height={v.h - 3} fill="#ffcf6b" /><path d={`M${v.x + v.w / 2},${v.y} v${v.h} M${v.x},${v.y + v.h * 0.36} h${v.w}`} stroke="#7a4a1c" strokeWidth={4} /></g> : null))}
          {FAR.filter((q) => ve(q, q)).map((q) => <g key={q}><circle cx={q} cy={G - 340} r={210} fill="url(#halo)" /><ellipse cx={q} cy={G + 90} rx={240} ry={60} fill="url(#halo)" opacity={0.8} /><path d={`M${q - 20},${G - 367} h40 l-6,54 h-28 Z`} fill="#fff0bd" /></g>)}</g>}
        {/* tango en la plaza */}
        {tango > 0 && <g opacity={tango}><path d="M2300,470 Q2700,610 3110,470 Q3500,610 3900,470" stroke={TIN} strokeWidth={4} fill="none" />{Array.from({ length: 23 }, (_, i) => { const q = i / 22, izq = q < 0.5, u = izq ? q / 0.5 : (q - 0.5) / 0.5, px = (izq ? 2300 : 3110) + 800 * u, py = 470 + 2 * u * (1 - u) * 140; return <g key={i}><circle cx={px} cy={py + 14} r={38} fill="url(#halo)" opacity={0.7} /><circle cx={px} cy={py + 14} r={9} fill={[SOL, NAR, '#fff'][i % 3]} /></g>; })}
          {[[2700, 0.92, '#26304f', 0], [2790, 0.86, '#5a2b3a', 1], [2875, 0.9, '#2c4a44', 0], [3380, 0.92, '#3a2c52', 1], [3465, 0.88, '#26304f', 0], [3550, 0.9, '#5a3a24', 1]].map(([q, s, k, d], i) => <Persona key={i} x={q as number} y={G + 24} s={s as number} c={k as string} falda={!!d} f={f} id={i} />)}<ellipse cx={3110} cy={G + 100} rx={330} ry={60} fill="url(#halo)" opacity={0.8} /><g transform="translate(0 40)"><Pareja x={3080} f={f} s={1.35} /></g></g>}
        {/* el puerto */}
        {ve(1180 + XR, 2830 + XR) && <g transform={`translate(${XR} 0)`}><Agua f={f} t={t} rio={1} cruce={0} a={0} /></g>}
        {/* 1816 */}
        {ve(6100, 7600) && <g><g transform={`translate(6830 ${G + 24})`}><rect x={-130} y={-104} width={260} height={24} fill="#6b4022" /><path d="M-116,-80 V0 M116,-80 V0 M-116,-40 H116" stroke="#4a2a14" strokeWidth={13} /></g>
          <Persona x={6830} y={G - 80} s={0.98} c="#23335c" sombrero="copa" brazo={0.45 + 0.4 * fest} f={f} id={3} /><g transform={`translate(6796 ${G - 226}) rotate(-6)`}><rect x={-32} y={-40} width={62} height={80} rx={4} fill="#f6ead2" stroke={TIN} strokeWidth={4} /><path d="M-20,-22 h38 M-20,-6 h38 M-20,10 h26" stroke={TIN} strokeWidth={4} /></g>
          {[['#7a2f22', 0], ['#2c4a44', 1], ['#5a3a24', 0], ['#26304f', 0], ['#8a5a2b', 1], ['#3a2c52', 0], ['#7a2f22', 1], ['#23455a', 0], ['#5a3a24', 0], ['#2c4a44', 1], ['#26304f', 0], ['#7a2f22', 0], ['#8a5a2b', 1], ['#26304f', 0]].map(([k, d], i) => <Persona key={i} x={6260 + i * 88} y={G + 66 + (i % 3) * 34} s={0.92 + (i % 3) * 0.12} c={k as string} falda={!!d} sombrero={i % 3 ? 'ala' : 'copa'} brazo={fest * (0.7 + 0.3 * Math.sin(f / 5 + i))} f={f * 1.4} id={i} />)}</g>}
        {/* la casona: rica, con fiebre, vacía, conventillo */}
        {enCasona && <g transform={`translate(${XC} 0)`}>
          {VAN.filter((v) => !v.puerta).map((v, i) => { const o = Math.max(rica, conv, final * 0.9, fiebre * (carro.anda ? (random('o' + i) > dm / 2.6 ? 1 : 0) : 1)); return o > 0.02 ? <g key={i} opacity={o}><rect x={v.x + 3} y={v.y + 2} width={v.w - 6} height={v.h - 3} fill="#ffcf6b" /><path d={`M${v.x + v.w / 2},${v.y} v${v.h} M${v.x},${v.y + v.h * 0.36} h${v.w}`} stroke="#7a4a1c" strokeWidth={4} />
            {Math.max(rica * (i % 2), conv) > 0.02 && <g opacity={Math.max(rica * (i % 2), conv)} fill="#4a2413">{(conv > 0.3 ? [-22, 20] : [0]).map((q, j) => <g key={q} transform={`translate(${v.x + v.w / 2 + q + 4 * Math.sin(f / 13 + i + j)} ${v.y + v.h}) scale(${conv > 0.3 ? 0.5 + 0.12 * j : 0.68})`}><circle cy={-150} r={24} /><path d="M-34,0 V-90 Q0,-140 34,-90 V0 Z" />{!conv && i % 4 === 1 && <path d="M-20,-168 h40 v-44 h-40 Z M-34,-172 h68 v8 h-68 Z" />}</g>)}</g>}</g> : null; })}
          {conv > 0 && <g opacity={conv}>{[395, 625].map((y, q) => <g key={y}><path d={`M-440,${y} Q0,${y + 46} 440,${y}`} stroke="#fff" strokeWidth={4} fill="none" />{Array.from({ length: 11 }, (_, i) => { const u = (i + 0.5) / 11, r = 5 * Math.sin(f / 14 + i + q * 2), k = ['#fff', NAR, '#4d9fd0', SOL, '#2f7d4a'][(i + q) % 5]; return <g key={i} transform={`translate(${-440 + 880 * u} ${y + 92 * u * (1 - u)}) rotate(${r})`} fill={k} stroke="#00000033" strokeWidth={3}>{i % 3 === 0 ? <path d="M-26,0 H26 L36,22 L22,30 V66 H-22 V30 L-36,22 Z" /> : i % 3 === 1 ? <path d="M-18,0 H18 L20,70 H4 L0,26 L-4,70 H-20 Z" /> : <rect x={-24} width={48} height={52} />}</g>; })}</g>)}
            {([[-400, '#7a2f22', 1], [-315, '#26304f', 0], [-215, '#8a5a2b', 1], [150, '#2c4a44', 0], [240, '#3a2c52', 1], [330, '#5a3a24', 0], [410, '#7a2f22', 1]] as const).map(([x, k, d], i) => <Persona key={i} x={x} y={G + 60 + (i % 2) * 24} s={0.86 - (i % 3) * 0.12} c={k} falda={!!d} f={f} id={i} brazo={i === 3 ? 0.6 : 0} />)}</g>}
          {Math.max(rica, fiebre) > 0 && <g opacity={Math.max(rica, fiebre)}><g transform="translate(0 20)"><Carruaje x={carro.x} f={f} anda={carro.anda} /></g></g>}
          {en('mosquito') > 0 && <g opacity={en('mosquito')}><Mosquito x={-10 + 170 * Math.sin(f / 27)} y={430 + 50 * Math.sin(f / 13)} s={1.5} f={f} /></g>}
          {fiebre > 0 && Array.from({ length: 14 }, (_, i) => { const u = (t * (0.3 + random('hv' + i) * 0.25) + random('h0' + i)) % 1; return <path key={i} transform={`translate(${-700 + u * 1400} ${330 + random('hy' + i) * 520 + 40 * Math.sin(u * 14 + i)}) rotate(${u * 900 + i * 40})`} d="M-15,0 Q0,-12 15,0 Q0,12 -15,0 Z" fill={['#a5552b', '#c98a3a', '#7a4a2a'][i % 3]} opacity={fiebre * 0.9} />; })}
          {final > 0 && <Albus x={-250} y={G + 70 - 215} S={230} f={f} p={{ cara: 'canchero' }} />}
        </g>}
        {/* la feria */}
        {feria > 0 && <g transform={`translate(${XF} 0)`}>
          {([[2840, '#26304f', 0], [3010, '#7a2f22', 1], [3230, '#2c4a44', 0], [3395, '#8a5a2b', 1]] as const).map(([x, k, d], i) => <Persona key={i} x={x} y={G + 44} s={0.92} c={k} falda={!!d} sombrero="no" f={f} id={i} brazo={i % 2 ? 0.5 : 0.1} />)}
          <Puesto x={2740} e={1.02} c={NAR} k={[0, 5, 2]} f={f} /><Puesto x={3110} e={1.12} c="#2f7d4a" k={[1, 2, 3]} f={f} /><Puesto x={3490} e={1.02} c="#4d9fd0" k={[4, 0, 1]} f={f} />
          {([[2920, '#5a2b3a', 1], [3310, '#23455a', 0], [3640, '#3a2c52', 1]] as const).map(([x, k, d], i) => <Persona key={i} x={x + 14 * Math.sin(f / 40 + i)} y={G + 190} s={1.22} c={k} falda={!!d} sombrero="no" f={f} id={i + 7} />)}
        </g>}
      </Capa>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, bottom: 0, background: 'linear-gradient(180deg, rgba(18,18,18,0), rgba(18,18,18,0.72) 45%)' }} />
      {P.map((p, i) => p.e === 'mapa' ? <Mapa key={i} t={t} a={p.a} fin={P[i + 1].a} sur={tMapa.sur} chico={tMapa.chico} /> : p.e === 'planes' ? <Planes key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} en={tPlanes} /> : null)}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.42) 100%)' }} />
      {/* franja de cine con el nombre de la serie */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 222, background: TIN }}><div style={{ position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', fontWeight: 800, fontSize: 29, letterSpacing: 4, color: SOL }}>BUENOS AIRES, BARRIO POR BARRIO</div></div>
      {/* dato, estilo documental */}
      {!portada && P0.l1 && (() => { const s = sale(t, P0.a + (ix ? 0.45 : 0.1), 0.45) * (1 - lin(t, (P[ix + 1]?.a ?? fin) - 0.2, P[ix + 1]?.a ?? fin)); return <div style={{ position: 'absolute', left: 80, top: 268, borderLeft: `10px solid ${NAR}`, background: 'rgba(18,18,18,0.8)', padding: '14px 32px 20px 26px', color: '#fff', opacity: s, transform: `translateX(${-34 * (1 - s)}px)` }}><div style={{ fontWeight: 900, fontSize: P0.l1.length > 14 ? 58 : 84, lineHeight: 1.05, letterSpacing: -2, whiteSpace: 'nowrap' }}>{P0.l1}</div>{P0.l2 && <div style={{ fontWeight: 700, fontSize: 38, color: SOL, marginTop: 4 }}>{P0.l2}</div>}</div>; })()}
      {P.filter((p) => p.e === 'cierre').map((p) => <Cierre key={p.a} t={t} a={p.a} red={red} />)}
      {verSub && <div style={{ position: 'absolute', left: 80, right: 140, bottom: 600, display: 'flex', justifyContent: 'center' }}><div style={{ background: 'rgba(18,18,18,0.86)', borderRadius: 18, padding: '14px 30px 18px', fontWeight: 900, fontSize: 60, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap' }}>{(e === 'cierre' && /chehagamos|punto|com/.test(sub.map((q) => q.w).join(' ')) ? [{ t: sub[0].t, d: 1, w: 'chehagamos.com' }] : sub).map((p, i, L) => <span key={i} style={{ color: t >= p.t - 0.04 && (i === L.length - 1 || t < L[i + 1].t - 0.04) ? SOL : '#fff' }}>{p.w}{i < L.length - 1 ? ' ' : ''}</span>)}</div></div>}
      {!portada && <Sonido red={red} cortes={P.slice(1).map((p) => p.a)} dig={P.find((p) => p.e === 'cierre')!.a} fin={fin} />}
    </AbsoluteFill>
  );
};
