/**
 * «Buenos Aires, barrio por barrio», La Boca vertical (Instagram y TikTok). Molde aprobado con San Telmo (25/12/2026): mini documental del barrio,
 * mundo ilustrado, sin fotos, cierre con chehagamos.com. Cada escena se dibuja centrada en 0 y ocupa un lugar en el orden en que la cuenta la voz,
 * así la cámara siempre avanza. Los tiempos salen de la voz.
 */
import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, random, spring, useCurrentFrame } from 'remotion';
import { Arbol, Farol, Pareja, Persona } from './Dibujos';
import { Agua, AlbusSvg, Bote, Chapa, G, Lata, Nene, Panuelo, Papelitos, Pintor, Soga, Transbordador, Tribuna, Vapor, Viajero, fila, AZUL, NAR, ROJO, SOL, TIN, VERDE } from './Boca';
import type { H } from './Boca';
import { ICONOS_BOCA } from './AperturaBoca';
import { AlbusAccion } from './AlbusAnim';
import { Sonido } from './base';
import BARRIOS from './barrios.json';

export type Palabra = { t: number; d: number; w: string };
const F = 'Archivo';
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));

type Lugar = 'colores' | 'tango' | 'futbol' | 'puerto' | 'chapa' | 'fuego' | 'plaza' | 'orfanato' | 'carbon' | 'regala' | 'caminito' | 'final';
export type Escena = Lugar | 'mapa' | 'panuelo' | 'planes' | 'fin' | 'cierre';
/** k: segundo en que pasa lo importante de la escena (se pinta, se apaga el fuego, aparece el museo…). */
export type Paso = { a: number; e: Escena; l1?: string; l2?: string; k?: number; cap?: boolean };
type Luz = { l: Lugar; w: number; arriba: string; abajo: string; tinte: string; noche: number };
const dia = { arriba: '#4aa8dc', abajo: '#fff0c4', tinte: '#ffffff', noche: 0 }, ocaso = { arriba: '#ff8a3c', abajo: '#ffdc7c', tinte: '#ffdfc0', noche: 0 }, noct = { arriba: '#0c1236', abajo: '#3a3f7a', tinte: '#8c92c8', noche: 1 };
const E: Record<Escena, Luz> = {
  colores: { l: 'colores', w: 1120, ...dia }, tango: { l: 'tango', w: 1000, arriba: '#4a2f6e', abajo: '#ff9a5a', tinte: '#c48fa0', noche: 0.5 }, futbol: { l: 'futbol', w: 1180, ...noct, tinte: '#c4c6ea' },
  mapa: { l: 'puerto', w: 1240, arriba: '#e8a36a', abajo: '#ffe3a8', tinte: '#fbe6cc', noche: 0 }, puerto: { l: 'puerto', w: 1240, arriba: '#e8a36a', abajo: '#ffe3a8', tinte: '#fbe6cc', noche: 0 },
  chapa: { l: 'chapa', w: 1080, ...dia }, fuego: { l: 'fuego', w: 1160, arriba: '#1c1030', abajo: '#8a3524', tinte: '#a07a92', noche: 0.6 }, plaza: { l: 'plaza', w: 1100, ...dia },
  orfanato: { l: 'orfanato', w: 1060, ...noct }, panuelo: { l: 'orfanato', w: 900, ...noct }, carbon: { l: 'carbon', w: 1080, arriba: '#cbb68c', abajo: '#e6d5ae', tinte: '#ffffff', noche: 0 },
  regala: { l: 'regala', w: 1180, arriba: '#5fb0dc', abajo: '#eaf6d0', tinte: '#ffffff', noche: 0 }, caminito: { l: 'caminito', w: 1140, ...dia }, planes: { l: 'caminito', w: 1240, ...dia },
  final: { l: 'final', w: 1240, ...ocaso }, fin: { l: 'final', w: 1240, ...ocaso }, cierre: { l: 'final', w: 1240, ...ocaso },
};
const ANCHO = 2300, CY = 690;

const Calle: React.FC = React.memo(() => {
  const filas: [number, number][] = []; let y = 828, h = 16; while (y < 1900) { filas.push([y, h]); y += h; h *= 1.2; }
  return <g><rect x={-1160} y={G} width={2320} height={1200} fill="#3f3c48" /><rect x={-1160} y={G} width={2320} height={24} fill="#b9ab96" /><rect x={-1160} y={G + 22} width={2320} height={7} fill="#1c1c24" />
    {filas.map(([yy, hh], q) => { const an = hh * 2.5; return Array.from({ length: Math.ceil(2320 / an) }, (_, i) => <rect key={`${q}-${i}`} x={-1160 + i * an + (q % 2 ? an / 2 : 0)} y={yy} width={an - 4} height={hh - 3} rx={hh * 0.3} fill={['#625d6e', '#6f6a7a', '#575264'][Math.floor(random(`c${q}${i}`) * 3)]} />); })}</g>;
});
const Muelle: React.FC<{ y: number }> = React.memo(({ y }) => <g><rect x={-1160} y={y} width={2320} height={1000} fill="#6b4a30" />{Array.from({ length: 9 }, (_, q) => <path key={q} d={`M-1160,${y + 14 + q * (24 + q * 9)} H1160`} stroke="#3f2a1a" strokeWidth={5} />)}<rect x={-1160} y={y} width={2320} height={12} fill="#a37a50" /></g>);
const Llama: React.FC<{ x: number; y: number; s: number; f: number; i: number }> = ({ x, y, s, f, i }) => { const m = 1 + 0.16 * Math.sin(f / 2.3 + i * 1.7), k = 12 * Math.sin(f / 3 + i); return <g transform={`translate(${x} ${y}) scale(${s} ${s * m})`}><path d={`M-54,0 Q-72,-70 -20,-120 Q${-14 + k},-160 ${8 + k},-206 Q34,-150 50,-104 Q74,-46 50,0 Z`} fill={NAR} /><path d={`M-28,0 Q-36,-44 -6,-76 Q${2 + k / 2},-100 ${8 + k / 2},-124 Q34,-70 28,0 Z`} fill={SOL} /></g>; };
/** Bomba a vapor del cuartel, tirada por los vecinos. */
const Bomba: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} ${G + 96})`} stroke={TIN} strokeWidth={8} strokeLinejoin="round"><path d="M-170,-70 H120 L150,-110 H60 V-150 H-60 V-110 H-170 Z" fill={ROJO} /><path d="M-40,-150 V-250 Q0,-290 40,-250 V-150 Z" fill="#e0a93a" /><rect x={-14} y={-330} width={28} height={60} fill="#b37a1e" />{[-110, 80].map((q) => <g key={q} transform={`translate(${q} -44)`}><circle r={54} fill="none" stroke={TIN} strokeWidth={22} /><circle r={54} fill="none" stroke={ROJO} strokeWidth={9} /><path d="M-48,0 H48 M0,-48 V48 M-34,-34 L34,34 M-34,34 L34,-34" strokeWidth={6} /></g>)}</g>;
const Casco: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-40,0 Q-34,-44 0,-46 Q34,-44 40,0 Z" fill={ROJO} stroke={TIN} strokeWidth={6} /><rect x={-9} y={-58} width={18} height={34} rx={6} fill={SOL} stroke={TIN} strokeWidth={5} /></g>;

const FC = fila(-1150, 6, 'vc', { p: 2, h: 385 }), FP = fila(-1150, 6, 'vp', { p: 2, h: 400 }), FF = fila(-1150, 6, 'vf', { p: 2, h: 410 }), FZ = fila(-1150, 6, 'vz', { p: 2, h: 360 }), FM = fila(-1150, 6, 'vm', { p: 2, h: 430 }), FE = fila(-1150, 6, 've', { p: 2, h: 430 });
const CASA: H = { x: -440, w: 880, h: 500, c: [SOL, '#1f7fc4', ROJO, VERDE, '#ff7a2f', '#7b4fa0'], n: 5, p: 2, balcon: true };
type A = { f: number; t: number; a: number; k: number; b: number };

const Fondo: Record<Lugar, React.FC<A>> = {
  colores: ({ f }) => <g>{FC.map((k) => <Chapa key={k.x} k={k} />)}<Calle /><Soga x1={-330} x2={330} y={455} f={f} /></g>,
  tango: ({ f }) => <g><Agua x={-1160} w={2320} y={640} h={190} f={f} c1="#3a6f9e" c2="#2f5f8c" /><Transbordador x={60} y={704} s={0.86} cabina={0.5 + 0.4 * Math.sin(f / 60)} /><Bote x={-420} y={742} f={f} c={ROJO} s={0.9} /><Bote x={760} y={754} f={f} c={SOL} id={2} /><Muelle y={G} /></g>,
  futbol: ({ f }) => <g><rect x={-1160} y={G} width={2320} height={1200} fill="#2f7d45" />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={-1160} y={G + 60 + i * 190} width={2320} height={95} fill="#38904f" />)}<rect x={-1160} y={G} width={2320} height={12} fill="#fff" opacity={0.8} /><Tribuna x={-1080} f={f} w={2160} /></g>,
  puerto: ({ f, t, a, b }) => <g><Agua x={-1160} w={2320} y={690} h={400} f={f} c1="#5f97a8" c2="#4a8296" /><Vapor x={interpolate(t, [a, b], [160, -40], cl)} y={792} f={f} s={0.95} gente /><Bote x={-760} y={770} f={f} c={VERDE} s={0.8} /><Muelle y={880} /></g>,
  chapa: ({ t, k, b }) => <g>{FP.filter((q) => q.x + q.w < -430 || q.x > 430).map((q) => <Chapa key={q.x} k={q} pinta={lin(t, b - 1.2, b - 0.2)} />)}<Chapa k={CASA} pinta={interpolate(t, [k, k + 1.2, b - 1.5, b - 0.3], [0, 0.35, 0.6, 1], cl)} /><Calle /></g>,
  fuego: () => <g>{FF.map((q) => <Chapa key={q.x} k={q} luz={0.7} />)}<Calle /></g>,
  plaza: () => <g>{FZ.map((q) => <Chapa key={q.x} k={q} base={780} />)}<rect x={-1160} y={780} width={2320} height={1200} fill="#c9a36c" /><rect x={-1160} y={780} width={2320} height={14} fill="#a88452" /><Arbol x={-560} s={1.15} v="#3a7a4e" seed="s1" /><Arbol x={590} s={1.25} v="#2c6242" seed="s2" /></g>,
  orfanato: () => <g><rect x={-520} y={230} width={1040} height={570} fill="#8f98c4" /><path d="M-560,240 H560 L470,160 H-470 Z" fill="#5f679a" />{[-440, 330].map((x) => [300, 540].map((y) => <g key={`${x}${y}`}><rect x={x} y={y} width={110} height={160} fill="#2a3154" stroke="#d6dcff" strokeWidth={8} /><path d={`M${x + 55},${y} v160 M${x},${y + 66} h110`} stroke="#d6dcff" strokeWidth={5} /></g>))}<path d="M-150,800 V480 Q0,350 150,480 V800 Z" fill="#8a4a2a" stroke="#d6dcff" strokeWidth={14} /><path d="M0,420 V800" stroke="#4a2413" strokeWidth={6} /><Calle /><rect x={-220} y={G} width={440} height={28} fill="#aab2d6" /></g>,
  carbon: () => <g><rect x={-1160} y={-600} width={2320} height={1400} fill="#d8c7a6" /><path d={Array.from({ length: 20 }, (_, i) => `M-1160,${-440 + i * 62} H1160`).join(' ')} stroke="#c2ae88" strokeWidth={6} /><rect x={-1160} y={G} width={2320} height={1200} fill="#5a4a3c" /></g>,
  regala: () => <g><rect x={-1160} y={G} width={2320} height={1200} fill="#7fb06a" /><rect x={-1160} y={G} width={2320} height={14} fill="#a8d08c" /><Arbol x={-760} s={1.1} v="#3a7a4e" seed="r1" /><Arbol x={780} s={1.1} v="#2c6242" seed="r2" /></g>,
  caminito: ({ t, k }) => <g>{FM.map((q, i) => <Chapa key={q.x} k={q} pinta={Math.max(0, Math.min(1, (t - k) * 1.1 - i * 0.22 + 0.3))} />)}<Calle /><g opacity={1 - lin(t, k + 0.4, k + 1.6)}>{Array.from({ length: 20 }, (_, i) => <rect key={i} x={-1150 + i * 120} y={G + 60} width={34} height={70} fill="#4a2f1c" />)}<path d="M-1160,874 H1160 M-1160,914 H1160" stroke="#a7a7b0" strokeWidth={10} /></g></g>,
  final: ({ f }) => <g>{FE.map((q) => <Chapa key={q.x} k={q} />)}<Calle /><Soga x1={-300} x2={330} y={440} f={f} /></g>,
};
const Frente: Record<Lugar, React.FC<A>> = {
  colores: ({ f, t }) => <g><AlbusSvg x={-250} y={G + 74} S={215} f={f} p={{ cara: t > 2.6 && t < 2.9 ? 'guino' : 'canchero', mirar: [6, 2] }} /><Persona x={60} y={G + 36} s={0.98} c="#7a2f22" falda f={f} id={1} /><Persona x={155} y={G + 38} s={1.04} c="#26304f" f={f} id={2} brazo={0.3} /><Persona x={420} y={G + 34} c="#2c4a44" f={f} id={4} /></g>,
  tango: ({ f }) => <g>{[-430, 430].map((q) => <g key={q}><circle cx={q} cy={G - 340} r={220} fill="url(#halo)" opacity={0.7} /><Farol x={q} y={G + 24} /></g>)}<ellipse cy={G + 72} rx={330} ry={52} fill="url(#halo)" opacity={0.7} /><Pareja x={-30} f={f} s={1.45} /></g>,
  futbol: ({ f }) => <g>{[-560, 560].map((q) => <g key={q}><path d={`M${q},${G} V${G - 560}`} stroke="#22253f" strokeWidth={18} /><rect x={q - 90} y={G - 620} width={180} height={70} fill="#22253f" />{[-60, -20, 20, 60].map((d) => <circle key={d} cx={q + d} cy={G - 585} r={15} fill="#fffbe0" />)}</g>)}<Papelitos x={-700} w={1400} f={f} /><g transform={`translate(${60 * Math.sin(f / 18)} ${G + 90 - 210 * Math.abs(Math.sin(f / 13))}) rotate(${f * 6})`}><circle r={46} fill="#fff" stroke={TIN} strokeWidth={8} /><path d="M0,-20 L19,-6 L12,16 H-12 L-19,-6 Z" fill={TIN} /></g></g>,
  puerto: ({ f, t, a }) => <g>{Array.from({ length: 9 }, (_, i) => <Viajero key={i} x={-760 + i * 165 + (t - a) * 46 + (i % 3) * 20} y={950 + (i % 3) * 30} s={0.9 + (i % 3) * 0.12} f={f} id={i} anda mujer={i % 3 === 1} />)}</g>,
  chapa: ({ f, t, k, b }) => <g>{[SOL, ROJO, '#1f7fc4', VERDE].map((c, i) => { const u = t - k - i * 0.35; if (u < 0) return null; return <Lata key={c} x={-150 + i * 125} y={Math.min(G + 104 + (i % 2) * 30, -300 + 2300 * u * u)} c={c} s={1.15} rot={i % 2 ? -5 : 4} />; })}<AlbusSvg x={-310} y={G + 120} S={245} f={f} p={{ cara: t > b - 1.4 ? 'guino' : 'canchero', brazos: 'senala', brazoAng: -28 + 6 * Math.sin(f / 5), mirar: [9, -4] }} /></g>,
  fuego: ({ f, t, k }) => { const ap = lin(t, k, k + 1.1); return <g>{Array.from({ length: 9 }, (_, i) => { const s = 1.2 * (1 - Math.max(0, Math.min(1, ap * 1.8 - (8 - i) * 0.1))); return s > 0.03 ? <Llama key={i} x={-500 + i * 125} y={410 + (i % 3) * 130} s={s} f={f} i={i} /> : null; })}
    {t > k - 0.5 && ap < 1 && [0, 1, 2].map((i) => <path key={i} d={`M250,${G - 60} Q${60 - i * 130},${40 + i * 50} ${-150 - i * 150},${470 + i * 50}`} stroke={['#8fd0ee', '#cdeefa', '#5fb4dc'][i]} strokeWidth={20 - i * 4} strokeDasharray="60 16" strokeDashoffset={-f * 26} fill="none" strokeLinecap="round" />)}
    <Bomba x={330} />{[-330, -180, -30, 110].map((x, i) => <g key={x}><Persona x={x} y={G + 100} s={1.06} c={['#26304f', '#7a2f22', '#2c4a44', '#26304f'][i]} sombrero="no" brazo={0.6 + 0.2 * Math.sin(f / 6 + i)} f={f} id={i} /><Casco x={x} y={G + 100 + Math.sin(f / 7 + i * 1.7) * 3 * (1 + 0.2 * Math.sin(f / 6 + i)) - 262} /></g>)}</g>; },
  plaza: ({ f, t, k }) => <g><g transform={`translate(0 ${G + 90})`}><rect x={-430} y={-96} width={860} height={26} fill="#6b4022" stroke={TIN} strokeWidth={6} /><path d="M-400,-70 V10 M400,-70 V10 M0,-70 V10" stroke={TIN} strokeWidth={18} /><rect x={-430} y={-190} width={860} height={20} fill="#6b4022" stroke={TIN} strokeWidth={6} /></g>
    {[-330, -165, 0, 165, 330].map((q, i) => <Nene key={q} x={q} y={G + 104 - (t > k ? Math.abs(Math.sin((t - k) * 8)) * 34 * (i % 2 ? 1 : 0.7) : 0)} s={0.96 + (i % 2) * 0.08} f={f + i * 9} brazo={t > k ? 1 : i === 2 ? 0.5 + 0.4 * Math.sin(f / 6) : 0} espejo={i > 2} />)}
    {t > k && <g><Papelitos x={-560} w={1120} f={f} n={40} /></g>}</g>,
  orfanato: ({ f, t }) => <g><circle cy={300} r={260} fill="url(#halo)" /><path d="M-26,250 h52 v80 h-52 Z" fill="#ffe2a0" /><g transform={`translate(0 ${G + 6}) scale(1.25) rotate(${1.6 * Math.sin(f / 10)})`}><path d="M-100,-64 H100 L78,4 H-78 Z" fill="#a5713f" stroke={TIN} strokeWidth={7} /><path d="M-92,-44 H92 M-86,-22 H86 M-50,-64 L-40,4 M0,-64 V4 M50,-64 L40,4" stroke="#6b4022" strokeWidth={5} /><path d="M-86,-64 Q-60,-120 0,-108 Q70,-120 88,-64 Z" fill="#fbf3e4" stroke="#cdbb9a" strokeWidth={5} /><circle cx={-38} cy={-88} r={27} fill="#e0ab84" /><path d={`M-50,-90 q6,${t % 2.4 < 0.15 ? 0 : 5} 12,0 M-32,-90 q6,${t % 2.4 < 0.15 ? 0 : 5} 12,0`} stroke={TIN} strokeWidth={4} fill="none" strokeLinecap="round" /></g></g>,
  carbon: ({ f, t, k, b }) => <g><g transform="translate(-20 230) scale(0.86)"><path d="M60,250 H560 L500,350 H130 Z M200,250 V60 M400,250 V30 M205,70 Q330,140 205,220 M405,40 Q540,130 405,220 M20,380 q40,-26 80,0 t80,0 t80,0 t80,0 t80,0 t80,0" fill="none" stroke="#2a2524" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4200" strokeDashoffset={4200 * (1 - interpolate(t, [k, Math.min(b, k + 2.6)], [0, 1], cl))} /></g>
    <path d="M-900,900 Q-700,560 -480,620 Q-340,660 -240,900 Z" fill="#26222a" />{Array.from({ length: 26 }, (_, i) => <path key={i} transform={`translate(${-740 + (i * 137) % 460} ${710 + (i * 61) % 190}) rotate(${i * 40}) scale(${0.7 + (i % 3) * 0.25})`} d="M-30,6 L-14,-22 L18,-20 L32,4 L10,24 L-18,20 Z" fill={i % 2 ? '#3a3540' : '#1a171d'} />)}
    <g transform="translate(-350 560)"><rect x={-130} y={-70} width={260} height={84} rx={8} fill="#5a2d1a" stroke={TIN} strokeWidth={8} /><text y={-10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill="#f6ead2">CARBÓN</text></g><Nene x={-60} y={G + 110} s={1.65} f={f} hollin brazo={t > k ? 0.75 + 0.2 * Math.sin(f / 3) : 0.1} /></g>,
  regala: ({ f, t, k, b }) => <g>{([[-300, 'ESCUELA', SOL, k], [300, 'MUSEO', '#3fa7d6', Math.min(k + 0.9, b - 0.8)]] as const).map(([x, n, c, tt], i) => { const e = reb(t, tt); return <g key={n} transform={`translate(${x} ${G + 60})`}><path d="M-250,0 L-205,-60 H205 L250,0 Z" fill="#5f8f4c" stroke={TIN} strokeWidth={8} />{e < 0.5 && <g><path d="M0,-30 V-150" stroke={TIN} strokeWidth={12} /><rect x={-90} y={-230} width={180} height={84} fill="#fff" stroke={TIN} strokeWidth={8} /><path d="M-60,-188 H60" stroke={NAR} strokeWidth={12} /></g>}
    <g transform={`translate(0 -30) scale(1 ${e})`}><rect x={-190} y={-330} width={380} height={330} fill={c} stroke={TIN} strokeWidth={10} /><path d={i ? 'M-215,-330 H215 L185,-392 H-185 Z' : 'M-215,-330 L0,-450 L215,-330 Z'} fill={i ? NAR : '#6d3b2c'} stroke={TIN} strokeWidth={10} strokeLinejoin="round" /><rect x={-150} y={-312} width={300} height={66} fill="#fff" stroke={TIN} strokeWidth={7} /><text y={-260} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill={TIN}>{n}</text>{[-140, 76].map((q) => <rect key={q} x={q} y={-215} width={64} height={84} fill="#1f2740" stroke="#fff" strokeWidth={9} />)}<rect x={-38} y={-130} width={76} height={130} fill="#5a2d1a" stroke={TIN} strokeWidth={8} /></g></g>; })}<Pintor x={0} y={G + 130} s={1.12} f={f} brazo={0.65 + 0.25 * Math.sin(f / 8)} /></g>,
  caminito: ({ f, t, k }) => <g><Pintor x={-230} y={G + 110} s={1.3} f={f} brazo={0.65 + 0.25 * Math.sin(f / 8)} />{t > k && Array.from({ length: 34 }, (_, i) => { const u = (t - k) * (0.6 + random('gv' + i) * 0.5); return u < 1.5 ? <circle key={i} cx={-120 + u * (random('gx' + i) - 0.35) * 1300} cy={G - 160 - Math.sin(Math.min(1.5, u) * 2.1) * (120 + random('gy' + i) * 420)} r={9 + random('gr' + i) * 18} fill={[SOL, ROJO, AZUL, VERDE, NAR][i % 5]} opacity={1 - Math.max(0, u - 1) * 2} /> : null; })}<g opacity={lin(t, k + 1, k + 1.6)}><Persona x={230} y={G + 60} s={1} c="#7a2f22" falda f={f} id={3} sombrero="no" /><Persona x={330} y={G + 64} s={1.05} c="#23455a" f={f} id={5} brazo={0.6} sombrero="no" /></g></g>,
  final: ({ f, t, a }) => <g><Nene x={170} y={G + 100} s={1.35} f={f} brazo={sale(t, a + 0.3)} panuelo /><AlbusSvg x={-240} y={G + 104} S={235} f={f} p={{ cara: 'canchero' }} /></g>,
};

const RIACHUELO = 'M690.8 730.5L710.1 727L724 723.5L741.5 706L744 694.5L758 685.5L772 678.6L785 668.5L798.5 657L797 645L789 639.5L781 632L786 628.5L798 626.5L809 616.5L816.5 607.5L819.8 596L828 591.5L838 591.5L852 588';
const Mapa: React.FC<{ t: number; a: number; fin: number; rio: number; boca: number }> = ({ t, a, fin, rio, boca }) => {
  const ap = sale(t, a - 0.1, 0.5) * (1 - lin(t, fin - 0.1, fin + 0.35)); if (ap <= 0) return null;
  const sur = Math.min(a + 1, rio - 0.4), p = interpolate(t, [sur, sur + 1.3], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }), w = 960 * Math.pow(320 / 960, p) * (1 - 0.008 * (t - a)), h = (w * 16) / 9, cx = 440 + (800 - 440) * p, cy = 560 + (640 - 560) * p, B = BARRIOS as Record<string, string>;
  const Tx: React.FC<{ x: number; y: number; k: string; s: number; c?: string; o?: number }> = ({ x, y, k, s, c = TIN, o = 1 }) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={s} fill={c} opacity={lin(p, 0.7, 1) * o}>{k}</text>;
  return <AbsoluteFill style={{ background: '#a9d3e8', opacity: ap }}>
    <svg viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`} width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <path d={RIACHUELO + ' L880 596 L940 612 L1100 660 V1300 H560 V740 L640 758 Z'} fill="#d9d2c2" opacity={p} />
      {Object.entries(B).map(([k, d]) => k === 'La Boca' ? null : <path key={k} d={d} fill={['San Telmo', 'Barracas', 'Puerto Madero'].includes(k) ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={3} vectorEffect="non-scaling-stroke" />)}
      <path d={B['La Boca']} fill={NAR} stroke={TIN} strokeWidth={8} vectorEffect="non-scaling-stroke" /><path d={RIACHUELO} fill="none" stroke="#4a9bd1" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /><path d={RIACHUELO} fill="none" stroke="#1f6fae" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="420" strokeDashoffset={420 * (1 - sale(t, rio - 0.2, 1.3))} />
      {t > boca && [0, 1].map((i) => { const u = ((t - boca) * 0.8 + i * 0.5) % 1; return <circle key={i} cx={852} cy={588} r={5 + 26 * u} fill="none" stroke={SOL} strokeWidth={9 * (1 - u)} vectorEffect="non-scaling-stroke" />; })}
      <Tx x={780} y={592} k="LA BOCA" s={13} c="#fff" /><Tx x={722} y={526} k="SAN TELMO" s={8} /><Tx x={697} y={632} k="BARRACAS" s={8} /><Tx x={874} y={612} k="RIACHUELO" s={9} c="#1f6fae" o={lin(t, rio, rio + 0.3)} /><Tx x={908} y={496} k="RÍO DE LA PLATA" s={8} c="#1f6fae" />
    </svg>
    <div style={{ position: 'absolute', left: 80, bottom: 760, fontFamily: F, fontWeight: 700, fontSize: 20, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
  </AbsoluteFill>;
};

const PLANES: [number, string, string][] = [[0, 'CAMINITO', 'La calle museo, gratis'], [1, 'QUINQUELA', 'Su museo, frente al Riachuelo'], [2, 'LA BOMBONERA', 'Y el Museo de la Pasión Boquense'], [3, 'BANCHERO', 'Fugazzeta desde 1932']];
const Planes: React.FC<{ t: number; f: number; a: number; fin: number; en: number[] }> = ({ t, f, a, fin, en }) => {
  const o = sale(t, a, 0.4) * (1 - lin(t, fin, fin + 0.4)); if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, background: 'rgba(18,18,18,0.62)' }}>{PLANES.map(([ic, n, d], i) => { const r = reb(t, en[i] - 0.15, 13); return <div key={n} style={{ position: 'absolute', left: 90, top: 300 + i * 205, display: 'flex', alignItems: 'center', opacity: Math.min(1, r * 1.5), transform: `translateX(${-260 * (1 - r)}px)` }}>
    <svg viewBox="-130 -130 260 260" width={176} height={176}><circle r={112} fill="#f6ead2" stroke={TIN} strokeWidth={9} /><g transform={`scale(1.4) rotate(${2 * Math.sin(f / 12 + i)})`}>{ICONOS_BOCA[ic]}</g></svg>
    <div style={{ marginLeft: 24, fontFamily: F, color: '#fff' }}><div style={{ fontWeight: 900, fontSize: 70, letterSpacing: -2, lineHeight: 1 }}>{n}</div><div style={{ fontWeight: 700, fontSize: 36, color: SOL, marginTop: 8 }}>{d}</div></div>
  </div>; })}</AbsoluteFill>;
};

/** El medio pañuelo, de cerca: una mitad se va y queda el hueco. */
const Medio: React.FC<{ t: number; f: number; a: number; fin: number; v: number }> = ({ t, f, a, fin, v }) => {
  const o = sale(t, a, 0.35) * (1 - lin(t, fin, fin + 0.35)); if (o <= 0) return null;
  const ido = interpolate(t, [v, v + 1.1], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }), sep = 20 * sale(t, a + 0.4, 0.3);
  return <AbsoluteFill style={{ background: 'rgba(16,14,24,0.86)', opacity: o }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(530 800) scale(${1.9 * (0.85 + 0.15 * sale(t, a, 0.5))})`}>
    <g transform={`translate(${sep + ido * 420} ${-sep - ido * 330}) rotate(${ido * 50})`} opacity={1 - ido}><path d="M-150,-150 H150 V150 L118,126 L96,92 L62,70 L40,34 L6,12 L-16,-24 L-50,-46 L-72,-82 L-108,-104 Z" fill="#fbf3e4" stroke="#cdbb9a" strokeWidth={7} strokeLinejoin="round" /><path d="M-96,-128 H128 V96" fill="none" stroke={ROJO} strokeWidth={5} strokeDasharray="12 9" /></g>
    {ido >= 1 && <g opacity={sale(t, v + 1.1, 0.4)}><path d="M-126,-174 H174 V126 Z" fill="rgba(255,255,255,0.05)" stroke="#fff" strokeWidth={6} strokeDasharray="20 15" /><text x={92} y={-40} fontFamily={F} fontWeight={900} fontSize={120} fill="#fff" textAnchor="middle">?</text></g>}
    <Panuelo f={f} flor={1} /></g></svg></AbsoluteFill>;
};

/* el cierre de siempre: bloque naranja con la web, «Che, hagamos.» y Albus festejando */
const CAP = 2;
/** Cartel «CAPÍTULO N»: va pegado al nombre del barrio cada vez que se lo presenta. */
const Capitulo: React.FC<{ s?: number }> = ({ s = 1 }) => <span style={{ display: 'inline-block', background: SOL, color: TIN, fontWeight: 900, fontSize: 50, letterSpacing: 3, lineHeight: 1, padding: '12px 26px 14px', borderRadius: 12, transform: `scale(${s})` }}>CAPÍTULO {CAP}</span>;
const Cierre: React.FC<{ t: number; a: number; web: number }> = ({ t, a, web }) => {
  if (t < a) return null;
  const y = reb(t, a + 0.1, 12), e = reb(t, web, 12), url = 'chehagamos.com', n = Math.round(interpolate(t, [web + 0.1, web + 0.8], [0, url.length], cl)), late = 1 + 0.045 * Math.max(0, Math.sin((t - a - 0.9) * 5)) * (t < web ? 1 : 0.4);
  return <AbsoluteFill style={{ background: '#121212', clipPath: `circle(${sale(t, a, 0.45) * 125}% at 50% 42%)`, fontFamily: F }}>
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 32%, rgba(255,0,0,0.30) 0%, rgba(255,74,28,0) 48%)' }} />
    <div style={{ position: 'absolute', left: 60, right: 60, top: 262, height: 420, borderRadius: 34, background: '#fff', transform: `scale(${y})`, boxShadow: '0 0 90px rgba(255,0,0,0.35)' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', fontWeight: 900, fontSize: 68, lineHeight: 1.04, letterSpacing: -2, color: TIN }}>Mirá el capítulo {CAP}<br />completo en</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 204, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
        <svg width={170} height={120} viewBox="0 3.5 24 17" style={{ transform: `scale(${late})` }}><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" fill="#ff0000" /><path d="M9.545 15.568V8.432L15.818 12z" fill="#fff" /></svg>
        <span style={{ fontWeight: 900, fontSize: 118, letterSpacing: -6, lineHeight: 1, color: TIN }}>YouTube</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 344, textAlign: 'center', fontWeight: 800, fontSize: 42, color: '#c40000' }}>@CheHagamos</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 722, textAlign: 'center', fontWeight: 900, fontSize: 58, letterSpacing: -2, color: '#fff', opacity: sale(t, web - 0.2) }}>Más planes <span style={{ color: SOL }}>en La Boca</span></div>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 806, height: 132, borderRadius: 18, background: NAR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})` }}><span style={{ fontWeight: 900, fontSize: 92, letterSpacing: -3, color: TIN }}>{url.slice(0, n)}</span></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 956, textAlign: 'center', fontWeight: 900, fontSize: 52, letterSpacing: -2, color: '#fff', opacity: sale(t, web + 0.4) }}>Che, hagamos<span style={{ color: NAR }}>.</span></div>
    <Sequence from={0} layout="none"><AlbusAccion accion="pelotita" W={1080} H={1225} S={190} desde={Math.round((a + 0.5) * 30)} /></Sequence>
  </AbsoluteFill>;
};

export const Barrio: React.FC<{ red: 'dig' | 'dtt'; W: Palabra[]; P: Paso[]; fin: number; tMapa: { rio: number; boca: number }; tPlanes: number[]; tTitulo?: number; tOtra?: number; portada?: boolean }> = ({ red, W, P, fin, tMapa, tPlanes, tTitulo, tOtra = 1e9, portada }) => {
  const f = useCurrentFrame(), t = f / 30, VIA = 0.95;
  const orden: Lugar[] = []; P.forEach((p) => { const l = E[p.e].l; if (!orden.includes(l)) orden.push(l); });
  const X = (e: Escena) => orden.indexOf(E[e].l) * ANCHO;
  const it: number[] = [], ie: Escena[] = [];
  P.forEach((p, i) => { if (!i) { it.push(-1); ie.push(p.e); } else { it.push(p.a, p.a + VIA); ie.push(P[i - 1].e, p.e); } });
  const n = (k: 'w' | 'noche') => interpolate(t, it, ie.map((e) => E[e][k]), { ...cl, easing: Easing.inOut(Easing.cubic) });
  const c = (k: 'arriba' | 'abajo' | 'tinte') => interpolateColors(t, it, ie.map((e) => E[e][k]));
  const ix = P.reduce((q, p, i) => (t >= p.a ? i : q), 0), P0 = P[ix], e = P0.e, dentro = Math.min(9, t - P0.a);
  const w = n('w') * (1 - 0.011 * dentro), h = (w * 16) / 9, noche = n('noche'), cx = interpolate(t, it, ie.map(X), { ...cl, easing: Easing.inOut(Easing.cubic) });
  const rgb = (c('tinte').match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255), vb = `${cx - w / 2} ${CY - h / 2} ${w} ${h}`;
  const capa = (T: Record<Lugar, React.FC<A>>, tinte?: boolean) => <svg viewBox={vb} width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: tinte ? 'url(#tb)' : undefined }}>{orden.map((l, i) => { if (Math.abs(i * ANCHO - cx) > ANCHO / 2 + w / 2 + 20) return null; const q = P.findIndex((p) => E[p.e].l === l), p = P[q], C = T[l]; let z = q; while (z + 1 < P.length && E[P[z + 1].e].l === l) z++; const b = P[z + 1]?.a ?? fin; return <g key={l} transform={`translate(${i * ANCHO} 0)`}><C f={f} t={t} a={p.a} k={P.slice(q, z + 1).find((u) => u.k !== undefined)?.k ?? p.a} b={b} /></g>; })}</svg>;
  const grupos: Palabra[][] = []; let g: Palabra[] = [];
  W.forEach((p) => { if (g.length && (g.map((q) => q.w).join(' ') + ' ' + p.w).length > 21) { grupos.push(g); g = []; } g.push(p); if (/[.,:?!]$/.test(p.w)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g);
  const gi = grupos.reduce((q, b, i) => (t >= b[0].t - 0.06 ? i : q), 0), sub = grupos[gi], ult = sub[sub.length - 1], verSub = !portada && t < Math.max(ult.t + ult.d + 0.5, 0.4);
  const ex = { ...cl, easing: Easing.out(Easing.exp) };
  const titulo = portada ? 1 : tTitulo !== undefined && t >= tTitulo && e === 'colores' ? interpolate(t, [tTitulo, tTitulo + 0.8], [0, 1], ex) : e === 'fin' ? interpolate(t, [(P0.k ?? P0.a) - 0.1, (P0.k ?? P0.a) + 0.8], [0, 1], ex) : 0;
  const sol = P0.e === 'fin' ? sale(t, P0.a, 1.2) : e === 'cierre' ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c('arriba')} 0%, ${c('abajo')} 56%)`, overflow: 'hidden', fontFamily: F }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
        <filter id="tb" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`} /></filter>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffdf8a" stopOpacity={0.85} /><stop offset="0.3" stopColor="#ffb84a" stopOpacity={0.32} /><stop offset="1" stopColor="#ff9a30" stopOpacity={0} /></radialGradient>
        <radialGradient id="solg"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient>
      </defs></svg>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={noche}>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={random('ex' + i) * 1080} cy={230 + random('ey' + i) * 560} r={1.6 + random('er' + i) * 2.6} fill="#fff" opacity={0.35 + 0.6 * Math.abs(Math.sin(f / 22 + i))} />)}</g>
        <g opacity={(1 - noche) * (1 - sol)}><circle cx={850} cy={330} r={330} fill="url(#solg)" opacity={0.7} /><circle cx={850} cy={330} r={56} fill="#fff0bd" /></g>
        <g opacity={sol} transform={`translate(540 ${900 - 260 * sol})`}><circle r={620} fill="url(#solg)" opacity={0.6} /><circle r={330} fill="#ffe59a" /></g>
        {Array.from({ length: 5 }, (_, i) => <g key={i} opacity={0.26} fill="#fff" transform={`translate(${((i * 380 + f * (0.8 + i * 0.15) - cx * 0.08) % 1500 + 1500) % 1500 - 200} ${290 + ((i * 131) % 380)})`}><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </svg>
      {titulo > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: (portada ? 262 : 290) + 420 * (1 - titulo), textAlign: 'center', opacity: Math.min(1, titulo * 1.6) }}><div style={{ fontWeight: 900, fontSize: 200, lineHeight: 1, letterSpacing: -7, color: '#fff', textShadow: `0 10px 0 ${NAR}, 0 18px 40px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap' }}>LA BOCA</div><div style={{ marginTop: 30 }}>{portada ? <span style={{ display: 'inline-block', background: SOL, color: TIN, fontWeight: 900, fontSize: 40, lineHeight: 1, padding: '14px 26px 16px', borderRadius: 12 }}>CAPÍTULO {CAP} · La historia del barrio</span> : <Capitulo />}</div></div>}
      {capa(Fondo, true)}
      {capa(Frente)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, bottom: 0, background: 'linear-gradient(180deg, rgba(18,18,18,0), rgba(18,18,18,0.72) 45%)' }} />
      {P.map((p, i) => p.e === 'mapa' ? <Mapa key={i} t={t} a={p.a} fin={P[i + 1].a} {...tMapa} /> : p.e === 'planes' ? <Planes key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} en={tPlanes} /> : p.e === 'panuelo' ? <Medio key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} v={Math.min(tOtra, P[i + 1].a - 0.9)} /> : null)}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.42) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 222, background: TIN }}><div style={{ position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', fontWeight: 800, fontSize: 29, letterSpacing: 3, whiteSpace: 'nowrap', color: SOL }}>BUENOS AIRES, BARRIO POR BARRIO<span style={{ color: '#fff' }}> · CAPÍTULO {CAP}</span></div></div>
      {!portada && P0.l1 && (() => { const s = sale(t, P0.a + (ix ? 0.45 : 0.1), 0.45) * (1 - lin(t, (P[ix + 1]?.a ?? fin) - 0.2, P[ix + 1]?.a ?? fin)); return <div style={{ position: 'absolute', left: 80, top: 268, borderLeft: `10px solid ${NAR}`, background: 'rgba(18,18,18,0.8)', padding: '14px 32px 20px 26px', color: '#fff', opacity: s, transform: `translateX(${-34 * (1 - s)}px)` }}><div style={{ fontWeight: 900, fontSize: P0.l1.length > 14 ? 58 : 84, lineHeight: 1.05, letterSpacing: -2, whiteSpace: 'nowrap' }}>{P0.l1}</div>{P0.cap && <div style={{ margin: '14px 0 8px' }}><Capitulo /></div>}{P0.l2 && <div style={{ fontWeight: 700, fontSize: 38, color: SOL, marginTop: 4 }}>{P0.l2}</div>}</div>; })()}
      {P.filter((p) => p.e === 'cierre').map((p) => <Cierre key={p.a} t={t} a={p.a} web={p.k ?? p.a + 2.4} />)}
      {verSub && <div style={{ position: 'absolute', left: 80, right: 140, bottom: 600, display: 'flex', justifyContent: 'center' }}><div style={{ background: 'rgba(18,18,18,0.86)', borderRadius: 18, padding: '14px 30px 18px', fontWeight: 900, fontSize: 60, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap' }}>{(e === 'cierre' && /chehagamos|punto|\bcom\b/.test(sub.map((q) => q.w).join(' ')) ? [{ t: sub[0].t, d: 1, w: 'chehagamos.com' }] : sub).map((p, i, L) => <span key={i} style={{ color: t >= p.t - 0.04 && (i === L.length - 1 || t < L[i + 1].t - 0.04) ? SOL : '#fff' }}>{p.w}{i < L.length - 1 ? ' ' : ''}</span>)}</div></div>}
      {!portada && <Sonido red={red} cortes={P.slice(1).map((p) => p.a)} dig={P.find((p) => p.e === 'cierre')!.a} fin={fin} />}
    </AbsoluteFill>
  );
};
