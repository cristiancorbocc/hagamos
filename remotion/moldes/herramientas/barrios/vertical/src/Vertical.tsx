/**
 * «Buenos Aires, barrio por barrio», versión vertical (Instagram y TikTok): una sola casa cortada al medio, con la vereda arriba y
 * lo que hay bajo tierra, que cambia de época mientras se cuenta la historia. Sin fotos. Los tiempos salen de la voz de cada red.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, spring, useCurrentFrame } from 'remotion';
import { Adoquines, Arbol, Carruaje, Casa, Farol, Persona, vanos } from './AperturaBarrio';
import type { C } from './AperturaBarrio';
import { Albus, Sonido } from './base';

const F = 'Archivo', NAR = '#ff4a1c', TIN = '#121212', SOL = '#ffc21a', G = 800;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));
export type Palabra = { t: number; d: number; w: string };

type Estado = 'noche' | 'ojos' | 'rica' | 'fiebre' | 'conventillo' | 'sola' | 'compra' | 'excava' | 'agua' | 'hoy' | 'fin' | 'portada' | 'rio' | 'mosquito' | 'mudanza' | 'cruce';
type Paso = { a: number; e: Estado; grande?: string; chico?: string };
/* cámara: ancho de la vista y altura del centro; luz: cielo y tinte */
const E: Record<Estado, { w: number; cy: number; cx?: number; arriba: string; abajo: string; tinte: string; noche: number }> = {
  noche: { w: 1240, cy: 685, arriba: '#0b1030', abajo: '#4a2f66', tinte: '#6d78b8', noche: 1 },
  ojos: { w: 1120, cy: 1490, arriba: '#0b1030', abajo: '#4a2f66', tinte: '#6d78b8', noche: 1 },
  rica: { w: 1260, cy: 685, arriba: '#f08a4b', abajo: '#ffe0a0', tinte: '#fff0d8', noche: 0 },
  fiebre: { w: 1300, cy: 685, arriba: '#39506a', abajo: '#c9b48a', tinte: '#a9b0b4', noche: 0 },
  rio: { w: 1300, cy: 685, cx: 1660, arriba: '#5aa5cf', abajo: '#ffe6b0', tinte: '#fff3df', noche: 0 },
  mosquito: { w: 1180, cy: 665, arriba: '#2c3d52', abajo: '#a8976f', tinte: '#8f9699', noche: 0 },
  mudanza: { w: 1300, cy: 685, arriba: '#39506a', abajo: '#c9b48a', tinte: '#a9b0b4', noche: 0 },
  cruce: { w: 1240, cy: 685, cx: 1620, arriba: '#5aa5cf', abajo: '#fdeec6', tinte: '#fffaf0', noche: 0 },
  conventillo: { w: 1170, cy: 675, arriba: '#4d9fd0', abajo: '#fdeec6', tinte: '#fffaf0', noche: 0 },
  sola: { w: 1240, cy: 685, arriba: '#5b6070', abajo: '#b9b3ac', tinte: '#9a9aa6', noche: 0 },
  compra: { w: 1200, cy: 685, arriba: '#5fb0dc', abajo: '#fff0c8', tinte: '#f3ece0', noche: 0 },
  excava: { w: 1120, cy: 1490, arriba: '#5fb0dc', abajo: '#fff0c8', tinte: '#e6dccb', noche: 0 },
  agua: { w: 1090, cy: 1500, arriba: '#5fb0dc', abajo: '#fff0c8', tinte: '#e6dccb', noche: 0 },
  hoy: { w: 1130, cy: 1495, arriba: '#4a2a5e', abajo: '#e06a4a', tinte: '#a583a6', noche: 0.9 },
  portada: { w: 1290, cy: 795, arriba: '#0b1030', abajo: '#6a3560', tinte: '#8a8cc4', noche: 1 },
  fin: { w: 1210, cy: 690, arriba: '#ff7a3c', abajo: '#ffd577', tinte: '#eaa88c', noche: 0.8 },
};
const CASONA: C = { x: -450, w: 900, h: 530, c: '#e9d3a4', n: 5, p: 2, puerta: 2, pos: '#8d6a3a' };
const VECINAS: C[] = [{ x: -1190, w: 330, h: 380, c: '#b98a9c', n: 2, p: 2 }, { x: -860, w: 410, h: 430, c: '#c96f4a', n: 3, p: 2, puerta: 0 }, { x: 450, w: 400, h: 400, c: '#7fa3a0', n: 3, p: 2, pos: '#7a2f22' }, { x: 850, w: 340, h: 460, c: '#d9a066', n: 2, p: 2 }];
const VAN = vanos(CASONA);
const ARCO = 'M-430,1590 V1360 Q-430,1130 0,1130 Q430,1130 430,1360 V1590';

const Tierra: React.FC = React.memo(() => (
  <g>
    <rect x={-1700} y={940} width={4700} height={1900} fill="#4a2c1a" />
    <path d={`M-1700,1070 ${Array.from({ length: 23 }, (_, i) => `q100,${i % 2 ? 40 : -34} 200,0`).join(' ')} V2900 H-1700 Z`} fill="#38200f" />
    <path d={`M-1700,1640 ${Array.from({ length: 23 }, (_, i) => `q100,${i % 2 ? -36 : 38} 200,0`).join(' ')} V2900 H-1700 Z`} fill="#26150a" />
    {Array.from({ length: 260 }, (_, i) => <ellipse key={i} cx={-1000 + random('px' + i) * 3600} cy={970 + random('py' + i) * 1500} rx={9 + random('pr' + i) * 24} ry={6 + random('ps' + i) * 13} fill={['#7b5738', '#5e4028', '#94734f'][i % 3]} opacity={0.7} />)}
    {[[-500, 1040, 0.7, -18], [505, 1080, 0.62, 24]].map(([x, y, s, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-34,-60 H34 L26,-40 Q70,0 40,56 Q0,76 -40,56 Q-70,0 -26,-40 Z" fill="#c1744a" stroke="#6b351b" strokeWidth={7} /><path d="M-46,-6 q22,18 46,0 t46,0" stroke="#f0d6ac" strokeWidth={7} fill="none" /></g>)}
  </g>
));
const Tunel: React.FC = React.memo(() => (
  <g>
    <path d={`${ARCO} Z`} fill="#0d0a08" />
    <path d="M-290,1590 V1390 Q-290,1225 0,1225 Q290,1225 290,1390 V1590" fill="#080605" stroke="#5a2b1a" strokeWidth={30} strokeDasharray="44 6" />
    <path d="M-175,1590 V1430 Q-175,1310 0,1310 Q175,1310 175,1430 V1590" fill="#050403" stroke="#38190e" strokeWidth={20} strokeDasharray="30 5" />
    <path d={ARCO} fill="none" stroke="#6b2f1a" strokeWidth={54} /><path d={ARCO} fill="none" stroke="#b0573a" strokeWidth={46} strokeDasharray="58 8" />
    <rect x={-460} y={1580} width={920} height={34} fill="#6d5140" />
  </g>
));

/* a la derecha de la cuadra: la orilla del río (con barcos) o el arroyo que cruzaban los carros */
const Barco: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y + 6 * Math.sin(f / 16 + x)}) scale(${s}) rotate(${1.6 * Math.sin(f / 21 + x)})`}>
    <path d="M-60,-60 V-430 M70,-60 V-480 M170,-60 V-390" stroke="#4a2a14" strokeWidth={11} /><path d="M210,-90 L330,-160" stroke="#4a2a14" strokeWidth={9} />
    {[[-60, -410, 1], [70, -460, 1.15], [170, -370, 0.85]].map(([q, k, e], i) => <g key={i} transform={`translate(${q} ${k}) scale(${e})`}><path d="M-62,0 Q-40,60 -66,120 H66 Q92,60 62,0 Z" fill="#fff6e2" stroke="#cdb98e" strokeWidth={5} /><path d="M-72,138 Q-46,200 -76,262 H76 Q104,200 72,138 Z" fill="#f6ead2" stroke="#cdb98e" strokeWidth={5} /></g>)}
    <path d={`M70,-480 h${70 + 8 * Math.sin(f / 5)} l-18,17 l18,17 h-70 Z`} fill={NAR} />
    <path d="M-190,-100 H-130 L-120,-76 H210 L240,-104 L250,-96 Q216,10 150,24 H-130 Q-184,-10 -190,-100 Z" fill="#6b3a1e" /><path d="M-180,-46 H234" stroke={SOL} strokeWidth={8} />{[-110, -50, 10, 70, 130].map((q) => <circle key={q} cx={q} cy={-22} r={9} fill={TIN} />)}
  </g>
);
export const Agua: React.FC<{ f: number; t: number; rio: number; cruce: number; a: number }> = ({ f, t, rio, cruce, a }) => {
  const onda = (y: number, x0: number, x1: number, k: number) => `M${x0},${y} ${Array.from({ length: Math.round((x1 - x0) / 60) }, (_, i) => `q15,${10 * Math.sin(f / 8 + i + k)} 30,0 t30,0`).join(' ')}`;
  const u = Math.max(0, t - a - 0.5), carro = 1030 + 190 * u;
  return <g>
    {rio > 0 && <g opacity={rio}><rect x={1330} y={690} width={1500} height={262} fill="#3f8fb5" /><rect x={1330} y={690} width={1500} height={70} fill="#7cbcd2" /><Barco x={1950} y={745} s={0.62} f={f} />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={onda(745 + i * 42, 1330, 2830, i * 2)} stroke="#fff" strokeOpacity={0.45} strokeWidth={6} fill="none" />)}<Barco x={1610} y={850} s={1.08} f={f} />
      <path d="M1290,955 V792 Q1370,800 1400,955 Z" fill="#c9a56a" /><path d="M1180,790 H1450 V806 H1180 Z M1230,806 V950 M1330,806 V950 M1430,806 V950" fill="#7a4a28" stroke="#7a4a28" strokeWidth={14} />
      <Persona x={1250} y={792} s={0.8} c="#26304f" f={f} id={1} brazo={0.8} /><Persona x={1340} y={792} s={0.76} c="#7a2f22" falda f={f} id={4} />
      {[0, 1, 2].map((i) => <path key={i} transform={`translate(${1400 + i * 210 + 26 * Math.sin(f / 30 + i)} ${340 + i * 46 + 14 * Math.sin(f / 18 + i)})`} d={`M-28,${-10 * Math.sin(f / 5 + i)} Q-12,-12 0,4 Q12,-12 28,${-10 * Math.sin(f / 5 + i)}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />)}</g>}
    {cruce > 0 && <g opacity={cruce}><path d="M1330,760 Q1500,700 1660,744 T2060,730 T2830,750 V806 H1330 Z" fill="#6d9a4c" /><Arbol x={2030} s={0.95} v="#3d7a4a" seed="cr" /><Arbol x={1420} s={0.62} v="#4d8a4c" seed="cs" />
      <rect x={1330} y={798} width={1500} height={152} fill="#a98457" /><path d="M1470,798 Q1440,870 1400,952 H1910 Q1880,870 1850,798 Z" fill="#3f8fb5" />
      <Carruaje x={carro} f={f} anda={1} />
      <path d="M1452,866 Q1430,910 1400,952 H1910 Q1890,910 1872,866 Z" fill="#4da3c8" opacity={0.8} />{Array.from({ length: 3 }, (_, i) => <path key={i} d={onda(874 + i * 26, 1452 - i * 12, 1870 + i * 12, i * 2)} stroke="#fff" strokeOpacity={0.6} strokeWidth={6} fill="none" />)}
      {carro > 1330 && carro < 1960 && Array.from({ length: 10 }, (_, i) => { const v = (t * 1.7 + i / 10) % 1; return <circle key={i} cx={carro + (i % 2 ? 330 : 0) + (random('g' + i) - 0.5) * 220 * v} cy={866 - 130 * v + 150 * v * v} r={9 * (1 - v) + 3} fill="#d8f0fa" opacity={1 - v} />; })}</g>}
  </g>;
};
export const Mosquito: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${6 * Math.sin(f / 9)})`}>
    {[-1, 1].map((q) => <ellipse key={q} cx={-26} cy={-54} rx={84} ry={25} fill="#dfeef5" opacity={0.6} stroke={TIN} strokeWidth={4} transform={`rotate(${-34 + q * 13 + 22 * Math.sin(f * 1.9 + q)} 0 -10)`} />)}
    <path d="M14,14 L40,64 L30,122 M-6,16 L2,74 L-18,126 M-30,16 L-44,72 L-76,112 M-52,10 L-88,50 L-124,66" stroke={TIN} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10,-6 Q-60,-26 -140,34 Q-74,42 8,20 Z" fill="#2b2430" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-28 - i * 25},${-9 + i * 8} l-5,${36 - i * 5}`} stroke="#fff" strokeWidth={7} />)}
    <circle cx={18} cy={2} r={27} fill="#3b3142" /><circle cx={54} cy={12} r={19} fill={TIN} /><circle cx={61} cy={7} r={6} fill={NAR} /><path d="M68,20 L132,64" stroke={TIN} strokeWidth={6} strokeLinecap="round" /><path d="M60,-4 Q86,-26 104,-18 M54,-6 Q70,-36 90,-38" stroke={TIN} strokeWidth={4} fill="none" />
  </g>
);
export const Vertical: React.FC<{ red: 'ig' | 'tt'; W: Palabra[]; P: Paso[]; fin: number; dig: number; seAsoma: number; portada?: boolean }> = ({ portada, red, W, P, fin, dig, seAsoma }) => {
  const f = useCurrentFrame(), t = f / 30;
  const it: number[] = [], ie: Estado[] = [];
  P.forEach((p, i) => { if (!i) { it.push(-1); ie.push(p.e); } else { it.push(p.a, p.a + 0.85); ie.push(P[i - 1].e, p.e); } });
  const n = (k: 'w' | 'cy' | 'cx' | 'noche') => interpolate(t, it, ie.map((e) => E[e][k] ?? 0), { ...cl, easing: Easing.inOut(Easing.cubic) });
  const c = (k: 'arriba' | 'abajo' | 'tinte') => interpolateColors(t, it, ie.map((e) => E[e][k]));
  const ix = P.reduce((q, p, i) => (t >= p.a ? i : q), 0), P0 = P[ix], e = P0.e, dentro = t - P0.a;
  const en = (...q: Estado[]) => { let o = 0; P.forEach((p, i) => { if (q.includes(p.e)) { const b = P[i + 1]?.a ?? fin + 9, sig = P[i + 1] && q.includes(P[i + 1].e), ant = i > 0 && q.includes(P[i - 1].e); if (t >= p.a - 0.01 && t < b + 0.45) o = Math.max(o, (ant || i === 0 ? 1 : lin(t, p.a, p.a + 0.45)) * (sig ? 1 : 1 - lin(t, b, b + 0.45))); } }); return o; };
  const w = n('w') * (1 - 0.012 * Math.min(6, dentro)), h = (w * 16) / 9, cy = n('cy'), noche = n('noche'), cx = n('cx');
  const vb = (kx: number) => `${-w / 2 + kx + 7 * Math.sin(f / 60)} ${cy - h / 2} ${w} ${h}`;
  const rgb = (c('tinte').match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255);
  const Capa: React.FC<{ children: React.ReactNode; tinte?: boolean; cielo?: boolean }> = ({ children, tinte, cielo }) => <svg viewBox={vb(cielo ? cx * 0.05 : cx)} width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: tinte ? 'url(#tv)' : undefined }}>{children}</svg>;
  const rica = en('rica'), fiebre = en('fiebre', 'mosquito', 'mudanza'), conv = en('conventillo'), sola = en('sola', 'compra', 'excava', 'agua'), compra = en('compra', 'excava'), agua = en('agua'), hoy = en('hoy', 'fin'), ojosE = en('ojos', 'noche');
  // el túnel aparece cuando sacan los escombros; en el gancho se adivina
  const abre = Math.max(red === 'ig' ? 900 * ojosE : 0, t >= dig ? 900 * interpolate(t, [dig, dig + 2.3], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0);
  const parpadeo = Math.sin(f / 23) > 0.985 ? 0.08 : 1, ojos = t >= seAsoma ? Math.min(1, reb(t, seAsoma)) * parpadeo * (1 - hoy) * (1 - agua) : 0;
  const carro = fiebre > 0 && P.some((p) => p.e === 'mudanza') ? (() => { const a = P.find((p) => p.e === 'mudanza')!.a - 0.4; return { x: -150 + 520 * Math.pow(Math.max(0, t - a - 0.9), 1.5), anda: t > a + 0.9 ? 1 : 0 }; })() : { x: -150, anda: 0 };
  const gC = P.find((p) => p.e === 'conventillo'), cuenta = gC ? Math.round(interpolate(t, [gC.a + 7.9, gC.a + 9.1], [1, 30], { ...cl, easing: Easing.out(Easing.quad) })) : 0;
  // subtítulos: grupos cortos que cortan en la puntuación
  const grupos: Palabra[][] = []; let g: Palabra[] = [];
  W.forEach((p) => { if (g.length && (g.map((q) => q.w).join(' ') + ' ' + p.w).length > 21) { grupos.push(g); g = []; } g.push(p); if (/[.,:?!]$/.test(p.w)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g);
  const gi = grupos.reduce((q, b, i) => (t >= b[0].t - 0.06 ? i : q), 0), sub = grupos[gi], ultima = sub[sub.length - 1], verSub = t < Math.max(ultima.t + ultima.d + 0.5, 0.4);
  const bajo = cy > 1100, top = portada ? 262 : bajo ? 418 : 236;
  const grande = e === 'conventillo' && cuenta > 1 ? String(cuenta) : P0.grande, chico = e === 'conventillo' && cuenta > 1 ? 'FAMILIAS EN UNA CASA' : P0.chico;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c('arriba')} 0%, ${c('abajo')} 56%)`, overflow: 'hidden', fontFamily: F }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
        <filter id="tv" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`} /></filter>
        <linearGradient id="sombraCasa"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffdf8a" stopOpacity={0.85} /><stop offset="0.3" stopColor="#ffb84a" stopOpacity={0.32} /><stop offset="1" stopColor="#ff9a30" stopOpacity={0} /></radialGradient>
        <radialGradient id="solg"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient>
        <clipPath id="piso"><rect x={-430} y={1100} width={860} height={486} /></clipPath><clipPath id="abre"><circle cx={0} cy={1370} r={abre} /></clipPath>
      </defs></svg>
      <Capa cielo>
        <g opacity={noche * (1 - en('fin'))}>{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={-700 + random('ex' + i) * 1400} cy={-420 + random('ey' + i) * 900} r={1.5 + random('er' + i) * 2.4} fill="#fff" opacity={0.35 + 0.6 * Math.abs(Math.sin(f / 22 + i))} />)}<circle cx={390} cy={-60} r={190} fill="url(#halo)" opacity={0.5} /><circle cx={390} cy={-60} r={66} fill="#fff1cf" /></g>
        <g opacity={1 - noche * (1 - en('fin'))}><circle cx={e === 'fin' ? 0 : 390} cy={e === 'fin' ? 120 : -30} r={420} fill="url(#solg)" opacity={0.7} /><circle cx={e === 'fin' ? 0 : 390} cy={e === 'fin' ? 120 : -30} r={e === 'fin' ? 270 : 66} fill="#fff0bd" opacity={e === 'sola' || e === 'fiebre' ? 0.3 : 0.9} /></g>
        {Array.from({ length: 5 }, (_, i) => <g key={i} opacity={0.24} fill="#fff" transform={`translate(${((i * 380 + f * (0.8 + i * 0.15)) % 1900) - 950} ${-330 + ((i * 131) % 420)})`}><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </Capa>
      <Capa><Tierra />
        <g clipPath="url(#abre)"><Tunel />
          {agua > 0 && <g opacity={agua}>{[0, 1, 2].map((j) => <path key={j} d={`M-404,1584 V${1500 + j * 22} ${Array.from({ length: 8 }, (_, i) => `q${25.25},${(i % 2 ? 1 : -1) * 15 * Math.sin(f / 7 + j * 1.4) - 5} ${50.5},0 q${25.25},${(i % 2 ? -1 : 1) * 15 * Math.sin(f / 7 + j * 1.4)} ${50.5},0`).join(' ')} V1584 Z`} fill={['#2f7fa8', '#3c9cc6', '#7cc7e2'][j]} opacity={0.75} />)}{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${((i * 97 + f * 7) % 800) - 400},${1530 + (i % 4) * 14} h34`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}</g>}
          {hoy > 0 && <g opacity={hoy}>{[-330, -110, 110, 330].map((q) => <g key={q}><circle cx={q} cy={1330} r={230} fill="url(#halo)" /><path d={`M${q},${1200} V1310`} stroke={TIN} strokeWidth={5} /><circle cx={q} cy={1322} r={15} fill="#fff0bd" /></g>)}{([[-250, '#7a2f22', 1], [-165, '#23455a', 0], [255, '#2c4a44', 1], [335, '#8a5a2b', 0]] as const).map(([q, k, d], i) => <Persona key={i} x={q} y={1592} s={0.84} c={k} falda={!!d} sombrero="no" brazo={i === 1 ? 0.7 : 0} f={f} id={i} />)}</g>}
          {hoy > 0 && <g clipPath="url(#piso)"><Albus x={20} y={1592 - 260 * Math.min(1, reb(t, (P.find((p) => p.e === 'hoy')?.a ?? 0) + 0.5))} S={260} f={f} p={{ cara: 'canchero' }} /></g>}
        </g>
        {/* se corren los escombros */}
        {t >= dig && t < dig + 2.6 && Array.from({ length: 46 }, (_, i) => { const u = ((t - dig) * 0.85 - random('d' + i) * 0.9); if (u < 0 || u > 1) return null; const a = random('an' + i) * 6.28, r = 120 + u * 620; return <path key={i} d="M-22,-10 L4,-24 L26,-4 L12,20 L-16,16 Z" transform={`translate(${Math.cos(a) * r} ${1370 + Math.sin(a) * r * 0.8 + 260 * u * u}) rotate(${u * 420 + i * 30}) scale(${0.7 + random('es' + i)})`} fill={['#94734f', '#7b5738', '#b0573a'][i % 3]} opacity={1 - u * u} />; })}
        {ojos > 0 && <g transform="translate(0 1465)"><ellipse rx={260} ry={170} fill="url(#halo)" opacity={0.25 * ojos} />{[-38, 38].map((q) => <g key={q} transform={`translate(${q} 0) scale(1 ${ojos})`}><ellipse rx={24} ry={29} fill="#c9e265" /><ellipse cx={5 * Math.sin(f / 14)} rx={7} ry={23} fill="#0b0908" /></g>)}</g>}
      </Capa>
      <Capa tinte>
        {VECINAS.map((k) => <Casa key={k.x} k={k} />)}<Casa k={CASONA} />
        <g transform="translate(-900 0)"><Adoquines alto={148} /></g>
        {sola > 0 && <g opacity={sola}>{VAN.filter((v) => !v.puerta).map((v, i) => <g key={i} fill="#8a6238" stroke="#4a3018" strokeWidth={4}><rect x={v.x - 14} y={v.y + v.h * 0.22} width={v.w + 28} height={24} transform={`rotate(${8 - (i % 3) * 7} ${v.x + v.w / 2} ${v.y + v.h * 0.3})`} /><rect x={v.x - 14} y={v.y + v.h * 0.6} width={v.w + 28} height={24} transform={`rotate(${-9 + (i % 4) * 5} ${v.x + v.w / 2} ${v.y + v.h * 0.6})`} /></g>)}
          <path d="M-390,310 l34,60 l-22,40 l40,70 M330,330 l-26,50 l30,44 l-34,70 M-120,470 l20,40 l-26,30" stroke="#6b5a3c" strokeWidth={6} fill="none" />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-440 + i * 35},802 q${-8 + (i % 3) * 8},-${26 + random('y' + i) * 46} ${(i % 2 ? 1 : -1) * 16},-${40 + random('yy' + i) * 50}`} stroke="#5d7d3c" strokeWidth={7} strokeLinecap="round" fill="none" />)}</g>}
        <Arbol x={-690} s={0.8} v="#3d7a4a" seed="va" /><Farol x={-520} /><Farol x={560} />
      </Capa>
      <Capa>
        {noche > 0 && <g opacity={noche}>{[-520, 560].map((q) => <g key={q}><circle cx={q} cy={G - 340} r={210} fill="url(#halo)" /><path d={`M${q - 20},${G - 367} h40 l-6,54 h-28 Z`} fill="#fff0bd" /></g>)}</g>}
        {cx > 60 && <Agua f={f} t={t} rio={en('rio')} cruce={en('cruce')} a={P0.a} />}
        {/* ventanas: con luz, con gente o vacías */}
        {VAN.filter((v) => !v.puerta).map((v, i) => { const o = Math.max(rica, conv, noche * 0.9 * (1 - sola), fiebre * (carro.anda ? (random('o' + i) > (carro.x + 150) / 700 ? 1 : 0) : 1)); return o > 0.02 && sola < 0.6 ? <g key={i} opacity={o}><rect x={v.x + 3} y={v.y + 2} width={v.w - 6} height={v.h - 3} fill="#ffcf6b" /><path d={`M${v.x + v.w / 2},${v.y} v${v.h} M${v.x},${v.y + v.h * 0.36} h${v.w}`} stroke="#7a4a1c" strokeWidth={4} />
          {Math.max(rica * (i % 2), conv) > 0.02 && <g opacity={Math.max(rica * (i % 2), conv)} fill="#4a2413">{(conv > 0.3 ? [-22, 20] : [0]).map((q, j) => <g key={q} transform={`translate(${v.x + v.w / 2 + q + 4 * Math.sin(f / 13 + i + j)} ${v.y + v.h}) scale(${conv > 0.3 ? 0.5 + 0.12 * j : 0.68})`}><circle cy={-150} r={24} /><path d="M-34,0 V-90 Q0,-140 34,-90 V0 Z" />{!conv && i % 4 === 1 && <path d="M-20,-168 h40 v-44 h-40 Z M-34,-172 h68 v8 h-68 Z" />}</g>)}</g>}</g> : null; })}
        {/* conventillo: ropa tendida y gente en la vereda */}
        {conv > 0 && <g opacity={conv}>{[395, 625].map((y, q) => <g key={y}><path d={`M-440,${y} Q0,${y + 46} 440,${y}`} stroke="#fff" strokeWidth={4} fill="none" />{Array.from({ length: 11 }, (_, i) => { const u = (i + 0.5) / 11, x = -440 + 880 * u, yy = y + 92 * u * (1 - u), r = 5 * Math.sin(f / 14 + i + q * 2), k = ['#fff', NAR, '#4d9fd0', SOL, '#2f7d4a'][(i + q) % 5]; return <g key={i} transform={`translate(${x} ${yy}) rotate(${r})`} fill={k} stroke="#00000033" strokeWidth={3}>{i % 3 === 0 ? <path d="M-26,0 H26 L36,22 L22,30 V66 H-22 V30 L-36,22 Z" /> : i % 3 === 1 ? <path d="M-18,0 H18 L20,70 H4 L0,26 L-4,70 H-20 Z" /> : <rect x={-24} width={48} height={52} />}</g>; })}</g>)}
          {([[-400, '#7a2f22', 1], [-315, '#26304f', 0], [-215, '#8a5a2b', 1], [150, '#2c4a44', 0], [240, '#3a2c52', 1], [330, '#5a3a24', 0], [410, '#7a2f22', 1]] as const).map(([x, k, d], i) => <Persona key={i} x={x} y={G + 48 + (i % 2) * 18} s={0.78 - (i % 3) * 0.1} c={k} falda={!!d} f={f} id={i} brazo={i === 3 ? 0.6 : 0} />)}</g>}
        {Math.max(rica, fiebre) > 0 && <g opacity={Math.max(rica, fiebre)}><g transform="translate(0 6)"><Carruaje x={carro.x} f={f} anda={carro.anda} /></g></g>}
        {en('mosquito') > 0 && <g opacity={en('mosquito')}><Mosquito x={-10 + 190 * Math.sin(f / 27)} y={430 + 50 * Math.sin(f / 13)} s={1.5} f={f} /></g>}
        {/* 1985: el que la compró, pensando en su restaurante */}
        {compra > 0 && <g opacity={compra}><Persona x={-250} y={G + 74} s={1.28} c="#2f6fa0" sombrero="no" brazo={0.5} f={f} id={2} /><path transform={`translate(-250 ${G + 74 + Math.sin(f / 7 + 3.4) * 2.7}) scale(1.28)`} d="M-26,-238 Q-30,-272 0,-273 Q30,-272 26,-240 Q16,-256 0,-256 Q-14,-256 -26,-238 Z" fill="#2a1a14" />
          {e === 'compra' && (() => { const b = reb(t, P0.a + 1.5, 12); return <g transform={`translate(20 455) scale(${b})`}><circle cx={-150} cy={150} r={13} fill="#fff" /><circle cx={-118} cy={108} r={22} fill="#fff" /><ellipse rx={165} ry={104} fill="#fff" stroke={TIN} strokeWidth={7} /><circle r={56} fill="#f6ead2" stroke={TIN} strokeWidth={6} /><circle r={34} fill="none" stroke="#00000033" strokeWidth={5} /><path d="M-92,-52 V52 M-104,-52 V-22 Q-92,-10 -80,-22 V-52 M92,52 V-52 Q72,-34 78,6 H92" stroke={TIN} strokeWidth={8} fill="none" strokeLinecap="round" /></g>; })()}</g>}
        {(fiebre > 0 || sola > 0) && Array.from({ length: 14 }, (_, i) => { const u = (t * (0.3 + random('hv' + i) * 0.25) + random('h0' + i)) % 1; return <path key={i} transform={`translate(${-700 + u * 1400} ${330 + random('hy' + i) * 480 + 40 * Math.sin(u * 14 + i)}) rotate(${u * 900 + i * 40})`} d="M-15,0 Q0,-12 15,0 Q0,12 -15,0 Z" fill={['#a5552b', '#c98a3a', '#7a4a2a'][i % 3]} opacity={Math.max(fiebre, sola) * 0.9} />; })}
      </Capa>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)' }} />
      {/* año y dato */}
      {grande && (() => { const s = ix === 0 ? 1 : sale(t, P0.a + 0.25, 0.4); return <div style={{ position: 'absolute', left: 80, right: portada ? 80 : 140, top, textAlign: 'center', color: '#fff', opacity: s, transform: `translateY(${40 * (1 - s)}px)`, textShadow: `0 6px 0 ${NAR}, 0 10px 34px rgba(0,0,0,0.6)` }}>
        <div style={{ fontWeight: 900, fontSize: Math.min(190, 1240 / grande.length), lineHeight: 0.95, letterSpacing: -4, whiteSpace: 'nowrap' }}>{grande}</div>
        {chico && <div style={{ fontWeight: 800, fontSize: 40, letterSpacing: 2, marginTop: 16, color: '#fff', textShadow: 'none' }}><span style={{ display: 'inline-block', background: 'rgba(18,18,18,0.82)', borderRadius: 12, padding: '6px 20px 9px' }}>{chico}</span></div>}
      </div>; })()}
      {verSub && !portada && <div style={{ position: 'absolute', left: 80, right: 140, bottom: 600, display: 'flex', justifyContent: 'center' }}><div style={{ background: 'rgba(18,18,18,0.86)', borderRadius: 18, padding: '14px 30px 18px', fontWeight: 900, fontSize: 60, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap' }}>{sub.map((p, i) => <span key={i} style={{ color: t >= p.t - 0.04 && (i === sub.length - 1 || t < sub[i + 1].t - 0.04) ? SOL : '#fff' }}>{p.w}{i < sub.length - 1 ? ' ' : ''}</span>)}</div></div>}
      {!portada && <Sonido red={red} cortes={P.slice(1).map((p) => p.a)} dig={dig} fin={fin} />}
    </AbsoluteFill>
  );
};
/* portada: cuadro fijo, con todo lo importante dentro del recorte 3:4 de la grilla */
export const PortadaVertical: React.FC = () => <Vertical portada red="ig" W={[{ t: 0, d: 0, w: '' }]} P={[{ a: 0, e: 'portada', grande: 'SAN TELMO', chico: 'EL SECRETO BAJO LA CASA' }]} fin={9} dig={-9} seAsoma={-9} />;
