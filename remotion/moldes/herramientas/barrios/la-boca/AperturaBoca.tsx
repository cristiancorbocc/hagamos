/**
 * Apertura ilustrada de La Boca: un solo plano secuencia, sin fotos.
 * Conventillos de colores → tango junto al agua → la tribuna → el barco de los inmigrantes → casas sobre pilotes y la crecida →
 * el chico del medio pañuelo → el barrio que se pinta solo → título → los años → cinco planes.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, spring } from 'remotion';
import { Farol, Pareja, Persona, ICONOS } from './Dibujos';
import { Chapa, fila, Agua, Vapor, Bote, Transbordador, Nene, Viajero, Tribuna, Papelitos, Soga, AlbusSvg, H, G, cl, lin, suave, sale, NAR, TIN, SOL, CREMA, ROJO, AZUL, VERDE, PALETAS } from './Boca';

const F = 'Archivo';
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));
export type TiemposBoca = { tango: number; futbol: number; llegan: number; casas: number; rio: number; chico: number; panuelo: number; cambia: number; titulo: number; historia: number; final: number; cinco: number; fin: number };

const A = fila(-420, 8, 'a');
const PIL: H[] = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 9560 + i * 400, w: 340 + (i % 2) * 34, h: 330 + ((i * 53) % 90), c: PALETAS[i], n: 3, p: 2, pil: 150, dos: i % 2 === 1, balcon: i % 3 === 0 }));
const Z = fila(12020, 9, 'z', { p: 2, h: 400 });
const Dock: React.FC<{ x: number; w: number; y: number }> = ({ x, w, y }) => <g><rect x={x} y={y} width={w} height={500} fill="#6b4a30" />{[0, 1, 2, 3, 4].map((q) => <path key={q} d={`M${x},${y + 16 + q * (24 + q * 7)} H${x + w}`} stroke="#3f2a1a" strokeWidth={5} />)}{Array.from({ length: Math.floor(w / 130) }, (_, i) => <path key={i} d={`M${x + i * 130 + (i % 3) * 34},${y + (i % 2 ? 0 : 40)} v44`} stroke="#3f2a1a" strokeWidth={5} />)}<rect x={x} y={y} width={w} height={12} fill="#a37a50" /></g>;
const Calle: React.FC<{ x: number; w: number }> = ({ x, w }) => <g><rect x={x} y={G} width={w} height={420} fill="#4a4652" /><rect x={x} y={G} width={w} height={26} fill="#b9ab96" /><rect x={x} y={G + 24} width={w} height={7} fill="#1c1c24" />{[838, 864, 896].flatMap((y, q) => Array.from({ length: Math.ceil(w / (46 + q * 14)) }, (_, i) => <rect key={`${q}-${i}`} x={x + i * (46 + q * 14) + (q % 2 ? 20 : 0)} y={y} width={41 + q * 14} height={20 + q * 6} rx={7} fill={['#625d6e', '#6f6a7a', '#575264'][Math.floor(random(`c${q}${i}`) * 3)]} />))}</g>;

export const AperturaBoca: React.FC<{ t: number; T: TiemposBoca; nombre: string; capitulo: number }> = ({ t, T, nombre, capitulo }) => {
  const f = t * 30;
  const K: [number, number, number][] = [
    [-1, 40, 0], [T.tango - 0.35, 620, 0], [T.tango + 0.75, 2960, 0], [T.futbol - 0.3, 3120, 0], [T.futbol + 0.65, 5020, 0], [T.llegan - 0.45, 5200, 0],
    [T.llegan + 0.75, 7080, 0], [T.casas - 0.5, 7560, 0], [T.casas + 0.6, 9620, 0], [T.chico - 0.75, 9900, 0], [T.chico + 0.25, 11900, 0], [T.cambia - 0.1, 11990, 0], [T.titulo - 0.35, 13020, 0], [T.titulo + 0.6, 13080, -430], [T.historia, 13120, -470], [T.fin + 1, 13260, -480],
  ];
  const cr = (q: number, j: 1 | 2) => interpolate(q, K.map((k) => k[0]), K.map((k) => k[j]), cl);
  const cam = (j: 1 | 2) => { let s = 0, w = 0; for (let i = -9; i <= 9; i++) { const g = Math.cos((i / 10) * 1.57); s += g * cr(t + i * 0.045, j); w += g; } return s / w; };
  const zPan = suave(t, T.chico + 0.2, T.panuelo + 0.5) * (1 - suave(t, T.cambia, T.cambia + 1.1));
  const x = cam(1), y = cam(2), z = 1 + 0.42 * zPan;
  const vb = (kx: number, ky = 1) => { const w = 1920 / (kx === 1 ? z : 1 + (z - 1) * kx), h = 1080 / (kx === 1 ? z : 1 + (z - 1) * kx); return `${x * kx + (1920 - w) * 0.42} ${y * ky + (1080 - h) * 0.72} ${w} ${h}`; };
  const M = [0, T.tango - 0.2, T.tango + 0.7, T.futbol - 0.2, T.futbol + 0.6, T.llegan - 0.3, T.llegan + 0.7, T.casas - 0.4, T.casas + 0.6, T.rio, T.chico + 0.2, T.cambia, T.cambia + 1.6, T.titulo + 0.5, T.historia, T.historia + 0.45, T.historia + 0.9, T.historia + 1.35, T.fin];
  const col = (a: string[]) => interpolateColors(t, M, a);
  const arriba = col(['#4aa8dc', '#4aa8dc', '#4a2f6e', '#40295f', '#0c1236', '#0c1236', '#e8a36a', '#e0b07e', '#8fb2bd', '#4b5a6c', '#8a8d92', '#8a8d92', '#3fa4de', '#ff8a3c', '#ff8a3c', '#141a44', '#5fb0dc', '#141a44', '#ff8a3c']);
  const abajo = col(['#fff0c4', '#fff0c4', '#ff9a5a', '#ff8a52', '#3a3f7a', '#3a3f7a', '#ffe3a8', '#fff0cc', '#e3dcc6', '#a3a49d', '#c9c6bd', '#c9c6bd', '#fff0c4', '#ffdc7c', '#ffdc7c', '#5a3a70', '#fff0c8', '#6a4078', '#ffdc7c']);
  const tinte = col(['#ffffff', '#ffffff', '#c48fa0', '#b98599', '#b4b6de', '#b4b6de', '#f4d3ac', '#fbe6cc', '#e2e6e4', '#98a4b0', '#d2d0cc', '#d2d0cc', '#ffffff', '#ffdfc0', '#ffdfc0', '#5a62a6', '#ffffff', '#6468a8', '#ffdfc0']);
  const rgb = (tinte.match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255);
  const lejos = col(['#8fbdd0', '#8fbdd0', '#6a3a66', '#5e335e', '#1a2150', '#1a2150', '#c99a78', '#cda988', '#93a5a4', '#59666f', '#9a9a98', '#9a9a98', '#8fbdd0', '#d9743c', '#d9743c', '#22204c', '#8fb8bc', '#2c2552', '#d9743c']);
  const noche = interpolate(t, [T.tango, T.tango + 0.8, T.futbol, T.futbol + 0.6, T.llegan - 0.2, T.llegan + 0.6, T.historia, T.historia + 0.45, T.historia + 0.9, T.historia + 1.35, T.fin], [0, 0.6, 0.7, 1, 1, 0, 0, 1, 0, 1, 0], cl);
  const crece = suave(t, T.rio - 1.1, T.rio + 0.5), nivel = G + 96 - 118 * crece;
  const onda = interpolate(t, [T.cambia - 0.05, T.titulo + 0.5], [12000, 15300], { ...cl, easing: Easing.inOut(Easing.quad) });
  const dT = T.titulo - 0.05, tSube = interpolate(t, [dT, dT + 1], [0, 1], { ...cl, easing: Easing.out(Easing.exp) }), tVa = suave(t, T.historia - 0.2, T.historia + 0.2);
  const barra = 132 * (1 - sale(t, T.fin - 0.35, 0.4));
  const anos = Math.round(interpolate(t, [T.historia - 0.05, T.final - 0.15], [1850, 2026], { ...cl, easing: Easing.inOut(Easing.quad) }));
  const Capa: React.FC<{ k?: number; ky?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ k = 1, ky = 1, children, style }) => <svg viewBox={vb(k, ky)} width={1920} height={1080} style={{ position: 'absolute', inset: 0, ...style }}>{children}</svg>;
  const ve = (a: number, b: number) => b > x - 300 && a < x + 2220;
  const tin = { filter: 'url(#tinteB)' };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${arriba} 10%, ${abajo} 78%)`, overflow: 'hidden' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
        <filter id="tinteB" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`} /></filter>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffdf8a" stopOpacity={0.85} /><stop offset="0.3" stopColor="#ffb84a" stopOpacity={0.32} /><stop offset="1" stopColor="#ff9a30" stopOpacity={0} /></radialGradient>
        <radialGradient id="solg"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient>
        <linearGradient id="foco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe0" stopOpacity={0.5} /><stop offset="1" stopColor="#fffbe0" stopOpacity={0} /></linearGradient>
      </defs></svg>
      {/* cielo */}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={noche}>{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={random('ex' + i) * 1920} cy={130 + random('ey' + i) * 400} r={1 + random('er' + i) * 2} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 22 + i))} />)}</g>
        {t < T.tango + 0.4 && <g transform={`translate(${1500 - x * 0.05} 290)`}><circle r={300} fill="url(#solg)" /><circle r={66} fill="#fff6d6" /></g>}
        {t > T.tango - 0.2 && t < T.futbol + 0.5 && <g transform={`translate(1330 ${560 + (t - T.tango) * 14})`} opacity={sale(t, T.tango - 0.2)}><circle r={400} fill="url(#solg)" /><circle r={120} fill="#ffd58a" /></g>}
        {t > T.llegan - 0.1 && t < T.casas + 0.4 && <g transform={`translate(420 ${520 - (t - T.llegan) * 22})`} opacity={sale(t, T.llegan - 0.1)}><circle r={420} fill="url(#solg)" /><circle r={96} fill="#fff0bd" /></g>}
        {t > T.titulo - 0.1 && <g transform={`translate(960 ${1150 - 610 * sale(t, T.titulo - 0.05, 1.3)})`}><circle r={620} fill="url(#solg)" opacity={0.55} /><circle r={330} fill="#ffe08a" opacity={t < T.historia + 0.2 || t > T.historia + 1.35 ? 1 : 0.25} /></g>}
        {Array.from({ length: 6 }, (_, i) => <g key={i} opacity={0.28} transform={`translate(${((i * 420 + f * (0.7 + i * 0.12) - x * 0.1) % 2500 + 2500) % 2500 - 300} ${190 + (i * 83) % 220 - y * 0.25})`} fill="#fff"><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </svg>
      {/* horizonte: galpones, grúas y mástiles */}
      <Capa k={0.24} ky={0.62}><g fill={lejos}>{Array.from({ length: 70 }, (_, i) => { const w = 70 + random('hw' + i) * 90, h = 110 + random('hh' + i) * 130, X = -300 + i * 92; return <g key={i}><rect x={X} y={G - h} width={w} height={h + 260} />{i % 4 === 1 && <path d={`M${X},${G - h} L${X + w / 2},${G - h - 46} L${X + w},${G - h} Z`} />}{i % 6 === 3 && <path d={`M${X + 20},${G - h} V${G - h - 150} L${X + 130},${G - h - 210} l4,10 L${X + 34},${G - h - 134} V${G - h} Z`} />}{i % 5 === 2 && <path d={`M${X + 30},${G - h} v-190 h6 v190 Z M${X + 4},${G - h - 130} h60 v5 h-60 Z`} />}</g>; })}</g></Capa>
      {/* título: sale de atrás de los techos */}
      {t > dT && t < T.historia + 0.25 && <div style={{ position: 'absolute', left: 0, right: 0, top: 300 + 640 * (1 - tSube) - 420 * tVa, textAlign: 'center', opacity: 1 - tVa }}>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 38, letterSpacing: 15, color: TIN, opacity: sale(t, dT + 0.6) }}>CAPÍTULO {capitulo}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(268, 2350 / nombre.length), lineHeight: 1.08, letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap', textShadow: `0 9px 0 ${NAR}, 0 24px 46px rgba(80,20,0,0.45)` }}>{nombre}</div>
      </div>}
      {t > T.historia - 0.05 && t < T.cinco && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 340, letterSpacing: -10, lineHeight: 1, color: '#fff', textShadow: '0 14px 50px rgba(0,0,0,0.35)', fontVariantNumeric: 'tabular-nums', opacity: sale(t, T.historia - 0.05, 0.25) * (1 - lin(t, T.cinco - 0.3, T.cinco - 0.05)) }}>{anos}</div>}
      {/* mundo */}
      <Capa style={tin}>
        {ve(-500, 2700) && <g><Calle x={-700} w={3500} />{A.filter((k) => ve(k.x, k.x + k.w)).map((k) => <Chapa key={k.x} k={k} />)}<Soga x1={A[2].x - 40} x2={A[3].x + 260} y={430} f={f} /></g>}
        {ve(2700, 4800) && <g><Agua x={2560} w={2500} y={640} h={190} f={f} c1="#3a6f9e" c2="#2f5f8c" /><Transbordador x={3980} y={704} s={0.92} cabina={0.5 + 0.4 * Math.sin(f / 60)} /><Bote x={3010} y={742} f={f} c={ROJO} s={0.9} /><Bote x={4560} y={754} f={f} c={SOL} s={1} id={2} /><Dock x={2560} w={2500} y={G} /></g>}
        {ve(4900, 6900) && <g><rect x={5030} y={G} width={2060} height={420} fill="#2f7d45" /><rect x={5030} y={G} width={2060} height={12} fill="#fff" opacity={0.8} /><Tribuna x={5200} f={f} w={1620} /></g>}
        {ve(7000, 9500) && <g><Agua x={6950} w={2650} y={690} h={400} f={f} c1="#5f97a8" c2="#4a8296" /><Vapor x={interpolate(t, [T.llegan - 0.5, T.casas - 1.2], [8640, 8180], { ...cl, easing: Easing.out(Easing.quad) })} y={792} f={f} s={1.12} gente /><Bote x={7080} y={760} f={f} c={VERDE} s={0.8} /><Dock x={6950} w={2650} y={892} /></g>}
        {ve(9500, 12000) && <g>{PIL.map((k, i) => { const e = sale(t, T.casas - 0.25 + i * 0.28, 0.55); return <g key={k.x} transform={`translate(0 ${-260 * (1 - e)})`} opacity={Math.min(1, e * 1.6)}><Chapa k={{ ...k }} pinta={0} base={G + 30} /></g>; })}
          <Agua x={9480} w={2500} y={nivel} h={500} f={f} c1="#5c7f8c" c2="#4a6c79" /></g>}
        {ve(11900, 15000) && <g><Calle x={11900} w={3600} />{Z.filter((k) => ve(k.x, k.x + k.w)).map((k) => <Chapa key={k.x} k={k} pinta={Math.max(0, Math.min(1, (onda - k.x) / 620))} luz={noche} />)}</g>}
      </Capa>
      {/* personajes */}
      <Capa>
        {t < T.tango + 0.6 && <g><Persona x={1050} y={G + 34} s={0.98} c="#7a2f22" falda f={f} id={1} /><Persona x={1150} y={G + 36} s={1.02} c="#26304f" f={f} id={2} brazo={0.3} /><Persona x={1980} y={G + 34} c="#2c4a44" f={f} id={4} /><AlbusSvg x={A[3].x + 90} y={G - A[3].h - 40} S={180} f={f} p={{ cara: t > 3.2 && t < 3.5 ? 'guino' : 'canchero', mirar: [6, 2] }} /></g>}
        {t > T.tango - 0.6 && t < T.futbol + 0.6 && <g><g opacity={noche}>{[2880, 3560, 4300].map((q) => <circle key={q} cx={q} cy={G - 340} r={220} fill="url(#halo)" />)}</g>{[2880, 3560, 4300].map((q) => <Farol key={q} x={q} y={G + 24} />)}<ellipse cx={3890} cy={G + 62} rx={340} ry={48} fill="url(#halo)" opacity={0.7} /><Pareja x={3870} f={f} s={1.36} /><Persona x={3330} y={G + 40} s={1.02} c="#26304f" f={f} id={2} /><Persona x={3420} y={G + 40} s={0.98} c="#7a2f22" falda f={f} id={3} /></g>}
        {t > T.futbol - 0.5 && t < T.llegan + 0.6 && <g>{[5260, 6760].map((q, i) => <g key={q}><path d={`M${q},${G} V${G - 660}`} stroke="#22253f" strokeWidth={18} /><rect x={q - 90} y={G - 720} width={180} height={70} fill="#22253f" />{[-60, -20, 20, 60].map((d) => <circle key={d} cx={q + d} cy={G - 685} r={15} fill="#fffbe0" />)}<path d={i ? `M${q - 70},${G - 660} L${q - 1050},${G} L${q - 250},${G} Z` : `M${q + 70},${G - 660} L${q + 1050},${G} L${q + 250},${G} Z`} fill="url(#foco)" /></g>)}<Papelitos x={5000} w={2000} f={f} /></g>}
        {t > T.llegan - 0.4 && t < T.casas + 0.5 && <g>{Array.from({ length: 11 }, (_, i) => <Viajero key={i} x={6980 + i * 185 + (t - T.llegan) * 62 + (i % 3) * 20} y={960 + (i % 3) * 26} s={0.86 + (i % 3) * 0.1} f={f} id={i} anda mujer={i % 3 === 1} />)}</g>}
        {t > T.casas - 0.3 && t < T.chico + 0.4 && <g>{crece > 0.1 && <Bote x={10480} y={nivel + 26} f={f} c="#7a5a3a" s={0.95} />}{crece > 0.25 && Array.from({ length: 60 }, (_, i) => { const u = (f / 14 + random('ll' + i)) % 1; return <path key={i} d={`M${9500 + random('lx' + i) * 2400 - u * 60},${120 + u * 900} l-14,60`} stroke="#fff" strokeOpacity={0.4 * crece} strokeWidth={4} />; })}</g>}
        {t > T.chico - 0.6 && t < T.titulo + 0.8 && <g><Nene x={12790} y={G + 66} s={1.3} f={f} brazo={suave(t, T.panuelo - 0.9, T.panuelo - 0.2)} panuelo={t > T.chico + 0.3} />
          {t > T.cambia && Array.from({ length: 46 }, (_, i) => { const u = (t - T.cambia) * (0.55 + random('gv' + i) * 0.5); return u < 1.5 ? <circle key={i} cx={12860 + u * (random('gx' + i) - 0.12) * 1900} cy={G - 180 - Math.sin(Math.min(1.5, u) * 2.1) * (160 + random('gy' + i) * 480)} r={9 + random('gr' + i) * 20} fill={[SOL, ROJO, AZUL, VERDE, NAR][i % 5]} opacity={1 - Math.max(0, u - 1) * 2} /> : null; })}</g>}
      </Capa>
      {/* primer plano */}
      <Capa k={1.4}>{[3250, 6560, 9330, 12700, 15700].map((q, i) => <g key={q} fill="#0c0b14" opacity={0.96}>{i % 2 ? <Farol x={q} y={1130} s={2.35} c="#0c0b14" /> : <g><path d={`M${q},1100 V-20 h42 V1100 Z`} /><path d={`M${q - 200},150 h440 v26 h-440 Z`} /><path d={`M${q + 40},170 L${q + 260},640 M${q},170 L${q - 240},660`} stroke="#0c0b14" strokeWidth={9} /></g>}</g>)}</Capa>
      {zPan > 0 && <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 48% 55%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.6) 100%)', opacity: zPan }} />}
      {/* cinco planes */}
      {t > T.cinco - 0.3 && <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{ICONOS_BOCA.map((ic, i) => { const e = reb(t, T.cinco - 0.25 + i * 0.13, 10); return <g key={i} transform={`translate(${400 + i * 280} ${430 + 14 * Math.sin(f / 13 + i)}) scale(${e})`}><circle r={112} fill={TIN} opacity={0.18} cy={12} /><circle r={108} fill={CREMA} stroke={TIN} strokeWidth={9} /><g transform="scale(1.35)">{ic}</g><circle cx={78} cy={-78} r={35} fill={NAR} stroke={TIN} strokeWidth={6} /><text x={78} y={-63} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#fff">{i + 1}</text></g>; })}</svg>}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(18,18,18,0) 62%, rgba(18,18,18,0.35) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: barra, background: TIN }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: barra, background: TIN }} />
      {t > dT + 0.8 && t < T.fin - 0.3 && <div style={{ position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: 9, color: SOL, opacity: sale(t, dT + 0.8) }}>BUENOS AIRES, BARRIO POR BARRIO</div>}
    </AbsoluteFill>
  );
};
/** Caminito · museo · cancha · fugazzeta · usina. */
export const ICONOS_BOCA: React.ReactNode[] = [
  <g key="c" stroke={TIN} strokeWidth={5}><rect x={-44} y={-22} width={30} height={58} fill={SOL} /><rect x={-14} y={-38} width={30} height={74} fill={ROJO} /><rect x={16} y={-14} width={30} height={50} fill={AZUL} /><path d="M-36,-10 h13 v14 h-13 Z M-6,-26 h13 v14 h-13 Z M-6,0 h13 v14 h-13 Z M24,-2 h13 v14 h-13 Z" fill="#fff" strokeWidth={3} /></g>,
  <g key="q"><path d="M-44,2 Q-44,-34 0,-34 Q46,-34 46,0 Q46,24 14,20 Q4,18 -2,26 Q-44,34 -44,2 Z" fill="#b77b45" stroke={TIN} strokeWidth={6} /><circle cx={-24} cy={-6} r={8} fill={ROJO} /><circle cx={-4} cy={-18} r={8} fill={SOL} /><circle cx={18} cy={-14} r={8} fill={AZUL} /><path d="M10,36 L42,-42" stroke={TIN} strokeWidth={7} strokeLinecap="round" /></g>,
  ICONOS[4] && <g key="b"><circle r={40} fill="#fff" stroke={TIN} strokeWidth={6} /><path d="M0,-17 L16,-5 L10,14 H-10 L-16,-5 Z" fill={TIN} /><path d="M0,-17 V-38 M16,-5 L36,-13 M10,14 L22,32 M-10,14 L-22,32 M-16,-5 L-36,-13" stroke={TIN} strokeWidth={5} /></g>,
  <g key="f"><path d="M-40,-26 Q0,-46 40,-26 L4,42 Q0,46 -4,42 Z" fill="#f3c65a" stroke={TIN} strokeWidth={6} strokeLinejoin="round" /><path d="M-40,-26 Q0,-46 40,-26 L36,-16 Q0,-34 -36,-16 Z" fill="#b9742f" /><path d="M-16,-8 q8,-8 16,0 M2,8 q7,-7 13,0 M-8,14 q5,-6 10,0" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>,
  <g key="u"><path d="M-42,36 V-14 H-6 V-44 H18 V-14 H42 V36 Z" fill="#c1603a" stroke={TIN} strokeWidth={6} /><path d="M-30,36 V8 q8,-12 16,0 V36 Z M16,36 V8 q8,-12 16,0 V36 Z" fill="#ffe2a0" /><path d="M4,-34 h6 v14 h-6 Z" fill="#fff" /><path d="M-4,30 V2 l14,-4 V24" stroke={TIN} strokeWidth={5} fill="none" /><circle cx={-8} cy={30} r={6} fill={TIN} /><circle cx={6} cy={25} r={6} fill={TIN} /></g>,
];
