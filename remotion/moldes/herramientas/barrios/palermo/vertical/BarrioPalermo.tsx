/**
 * «Buenos Aires, barrio por barrio», Palermo vertical (Instagram y TikTok). Molde aprobado con San Telmo (25/12/2026): mini documental del barrio,
 * mundo ilustrado, sin fotos, cierre con chehagamos.com. Cada escena se dibuja centrada en 0 y ocupa un lugar en el orden en que la cuenta la voz,
 * así la cámara siempre avanza. Los tiempos salen de la voz.
 */
import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, random, spring, useCurrentFrame } from 'remotion';
import { G, NAR, SOL, TIN } from './Boca';
import { Fondo, Frente, ICONOS_PALERMO } from './Palermo';
import type { L as A, Lugar } from './Palermo';
import { AlbusAccion } from './AlbusAnim';
import { Sonido } from './base';
import BARRIOS from './barrios.json';

export type Palabra = { t: number; d: number; w: string };
const F = 'Archivo';
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));

export type Escena = Exclude<Lugar, 'final'> | 'mapa' | 'nombre' | 'cimientos' | 'asado' | 'planes' | 'fin' | 'cierre';
/** k: segundo en que pasa lo importante de la escena (se pinta, se apaga el fuego, aparece el museo…). */
export type Paso = { a: number; e: Escena; l1?: string; l2?: string; k?: number; cap?: boolean };
type Luz = { l: Lugar; w: number; arriba: string; abajo: string; tinte: string; noche: number; cy?: number };
const dia = { arriba: '#4aa8dc', abajo: '#fff0c4', tinte: '#ffffff', noche: 0 }, ocaso = { arriba: '#ff8a3c', abajo: '#ffdc7c', tinte: '#ffdfc0', noche: 0 }, noct = { arriba: '#0c1236', abajo: '#3a3f7a', tinte: '#8c92c8', noche: 1 };
const claro = { ...dia, tinte: '#fff6e6' };
const E: Record<Escena, Luz> = {
  bosque: { l: 'bosque', w: 1180, ...dia }, lago: { l: 'lago', w: 1160, ...dia }, nave: { l: 'nave', w: 1240, ...noct }, mapa: { l: 'nave', w: 1240, ...noct }, nombre: { l: 'nave', w: 1240, ...noct },
  quinta: { l: 'quinta', w: 1320, ...claro }, barco: { l: 'barco', w: 1330, arriba: '#5a2f5e', abajo: '#ff9a5a', tinte: '#d8a0a0', noche: 0.4 }, mar: { l: 'mar', w: 1330, arriba: '#5a2f5e', abajo: '#ff9a5a', tinte: '#d8a0a0', noche: 0.4 },
  parque: { l: 'parque', w: 1300, ...dia }, noche: { l: 'noche', w: 1360, arriba: '#0c1030', abajo: '#6a3a4a', tinte: '#8d86b0', noche: 1 }, asado: { l: 'noche', w: 1200, arriba: '#5a6498', abajo: '#ffc9a0', tinte: '#c9b4b4', noche: 0 },
  estatua: { l: 'estatua', w: 1160, ...dia }, cimientos: { l: 'estatua', w: 1330, cy: 800, ...dia }, arrabal: { l: 'arrabal', w: 1100, ...ocaso }, soho: { l: 'soho', w: 1180, ...dia }, planes: { l: 'soho', w: 1240, ...dia },
  fin: { l: 'final', w: 1260, ...ocaso }, cierre: { l: 'final', w: 1260, ...ocaso },
};
const ANCHO = 2300, CY = 690;

const Mapa: React.FC<{ t: number; a: number; fin: number }> = ({ t, a, fin }) => {
  const ap = sale(t, a - 0.1, 0.5) * (1 - lin(t, fin - 0.1, fin + 0.35)); if (ap <= 0) return null;
  const p = interpolate(t, [a + 0.7, a + 2], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }), w = 960 * Math.pow(410 / 960, p) * (1 - 0.008 * (t - a)), h = (w * 16) / 9, cx = 440 + (510 - 440) * p, cy = 560 + (342 - 560) * p, B = BARRIOS as Record<string, string>;
  const Tx: React.FC<{ x: number; y: number; k: string; s: number; c?: string }> = ({ x, y, k, s, c = TIN }) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={s} fill={c} opacity={lin(p, 0.7, 1)}>{k}</text>;
  return <AbsoluteFill style={{ background: '#a9d3e8', opacity: ap }}>
    <svg viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`} width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Object.entries(B).map(([k, d]) => k === 'Palermo' ? null : <path key={k} d={d} fill={['Recoleta', 'Villa Crespo', 'Colegiales', 'Belgrano'].includes(k) ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={3} vectorEffect="non-scaling-stroke" />)}
      <path d={B.Palermo} fill={NAR} stroke={TIN} strokeWidth={8} vectorEffect="non-scaling-stroke" />
      <Tx x={508} y={266} k="PALERMO" s={34} c="#fff" /><Tx x={650} y={334} k="RECOLETA" s={13} /><Tx x={398} y={416} k="VILLA CRESPO" s={12} /><Tx x={352} y={272} k="COLEGIALES" s={11} /><Tx x={366} y={180} k="BELGRANO" s={13} />
    </svg>
    <div style={{ position: 'absolute', left: 80, bottom: 545, fontFamily: F, fontWeight: 700, fontSize: 20, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
  </AbsoluteFill>;
};
/** El siciliano y su chacra. */
const Siciliano: React.FC<{ f: number }> = ({ f }) => <g transform={`translate(0 ${2 * Math.sin(f / 12)})`}><ellipse cy={3} rx={90} ry={11} fill="#000" opacity={0.25} /><path d="M-40,-190 Q-62,-120 -34,-96 L-30,-6 H-6 L0,-110 L6,-6 H30 L34,-96 Q62,-120 40,-190 Z" fill="#6a3a2a" /><path d="M-30,-70 h26 v74 h-34 Z M4,-70 h26 l8,74 H4 Z" fill={TIN} /><path d="M-54,-320 Q0,-346 54,-320 L46,-180 H-46 Z" fill="#7a2f22" /><path d="M0,-330 V-184" stroke={SOL} strokeWidth={6} strokeDasharray="8 9" /><path d="M-46,-196 H46" stroke={TIN} strokeWidth={13} /><path d="M-50,-308 L-82,-248 L-60,-196 M50,-308 L88,-262 L112,-310" stroke="#7a2f22" strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={114} cy={-318} r={13} fill="#d79a72" /><circle cx={-60} cy={-190} r={13} fill="#d79a72" /><path d="M-50,-330 Q0,-300 50,-330 L42,-350 Q0,-334 -42,-350 Z" fill="#fff8e8" stroke="#cdbb9a" strokeWidth={4} /><path d="M-36,-392 Q-36,-436 0,-436 Q36,-436 36,-392 Q36,-352 0,-346 Q-36,-352 -36,-392 Z" fill="#d79a72" /><path d="M-24,-368 Q0,-376 24,-368 Q22,-332 0,-322 Q-22,-332 -24,-368 Z" fill="#2a1a14" /><circle cx={-12} cy={-396} r={5} fill={TIN} /><circle cx={16} cy={-396} r={5} fill={TIN} /><path d="M-74,-420 Q0,-440 74,-420 Q40,-404 0,-408 Q-40,-404 -74,-420 Z M-36,-424 Q-34,-480 0,-482 Q34,-480 36,-424 Z" fill="#26222a" /><path d="M20,-470 Q70,-510 90,-456 Q60,-470 28,-446 Z" fill="#c8392d" /></g>;
/** San Benito de Palermo: hábito marrón, aureola, en su hornacina. */
const Santo: React.FC<{ f: number }> = ({ f }) => <g><path d="M-230,20 V-470 Q-230,-690 0,-690 Q230,-690 230,-470 V20 Z" fill="#8a5a2b" stroke={TIN} strokeWidth={8} /><path d="M-186,20 V-464 Q-186,-640 0,-640 Q186,-640 186,-464 V20 Z" fill="#23315e" />{Array.from({ length: 16 }, (_, i) => <path key={i} d="M0,-92 V-150" stroke={SOL} strokeWidth={8} strokeLinecap="round" transform={`translate(0 -420) rotate(${i * 22.5 + f * 0.15})`} />)}<circle cy={-420} r={78} fill={SOL} /><path d="M-60,-330 Q0,-362 60,-330 L92,10 H-92 Z" fill="#6b4022" /><path d="M-26,-346 L0,-300 L26,-346" fill="none" stroke="#4a2a14" strokeWidth={11} /><path d="M8,-190 Q14,-90 4,0" stroke="#f3e6c8" strokeWidth={9} fill="none" /><path d="M-64,-196 H64" stroke="#f3e6c8" strokeWidth={9} /><path d="M-58,-318 L-88,-246 L-18,-236 M58,-318 L88,-246 L18,-236" stroke="#5b3519" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cy={-238} r={20} fill="#5a3422" /><path d="M-38,-408 Q-38,-458 0,-458 Q38,-458 38,-408 Q38,-360 0,-352 Q-38,-360 -38,-408 Z" fill="#5a3422" /><path d="M-39,-414 Q-40,-466 0,-466 Q40,-466 39,-414 Q30,-440 0,-440 Q-30,-440 -39,-414 Z" fill="#1d1210" /><path d="M-20,-404 q8,6 14,0 M8,-404 q8,6 14,0 M-10,-376 q10,7 22,0" stroke="#1d1210" strokeWidth={5} fill="none" strokeLinecap="round" />{[-136, 136].map((q, i) => <g key={q}><rect x={q - 13} y={-90} width={26} height={106} fill="#fff8e8" /><path d={`M${q},-96 Q${q - 13 + 3 * Math.sin(f / 3 + i)},-120 ${q},-146 Q${q + 15},-120 ${q},-96 Z`} fill={SOL} /></g>)}</g>;
const Parrilla: React.FC<{ f: number }> = ({ f }) => <g><ellipse cy={6} rx={230} ry={34} fill="#2a1a14" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-150 + i * 38},0 q${-16 + 5 * Math.sin(f / 3 + i)},-34 4,${-70 - 16 * Math.sin(f / 4 + i * 2)} q22,34 14,${70 + 16 * Math.sin(f / 4 + i * 2)} Z`} fill={i % 2 ? NAR : SOL} />)}<path d="M0,20 V-420 M-150,-330 H150 M-120,-130 H120" stroke="#5a5662" strokeWidth={16} strokeLinecap="round" /><path d="M-128,-340 Q0,-372 128,-340 L108,-120 Q0,-86 -108,-120 Z" fill="#9a4a2a" stroke="#5a2414" strokeWidth={9} />{[-300, -262, -224, -186, -148].map((y) => <path key={y} d={`M-104,${y} Q0,${y - 24} 104,${y}`} stroke="#e8c39a" strokeWidth={9} fill="none" strokeLinecap="round" />)}{Array.from({ length: 7 }, (_, i) => { const u = (f / 80 + i / 7) % 1; return <circle key={i} cx={30 * Math.sin(f / 16 + i * 2) + u * 90} cy={-430 - u * 330} r={26 + u * 62} fill="#fff" opacity={0.4 * (1 - u)} />; })}</g>;
/** Las dos versiones del nombre. */
const Nombre: React.FC<{ t: number; f: number; a: number; fin: number; o: number }> = ({ t, f, a, fin, o }) => {
  const ap = sale(t, a, 0.35) * (1 - lin(t, fin, fin + 0.35)); if (ap <= 0) return null;
  const e1 = sale(t, a + 0.1, 0.5), e2 = sale(t, o, 0.5), D = (n: string, q: string, d: string, e: number, x: number, bg: string, dib: React.ReactNode) => <div style={{ position: 'absolute', left: x, top: 470, width: 440, height: 760, borderRadius: 26, background: bg, overflow: 'hidden', opacity: e, transform: `translateY(${70 * (1 - e)}px)`, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}><svg viewBox="-220 -470 440 760" width={440} height={760} style={{ position: 'absolute', inset: 0 }}>{dib}</svg><div style={{ position: 'absolute', left: 0, right: 0, top: 530, bottom: 0, background: TIN, padding: '16px 14px', textAlign: 'center' }}><div style={{ fontWeight: 900, fontSize: 32, color: SOL }}>{n}</div><div style={{ fontWeight: 900, fontSize: 42, lineHeight: 1.03, color: '#fff', marginTop: 6 }}>{q}</div><div style={{ fontWeight: 700, fontSize: 27, color: '#d9d4c6', marginTop: 8 }}>{d}</div></div></div>;
  return <AbsoluteFill style={{ background: 'rgba(24,16,34,0.94)', opacity: ap, fontFamily: F }}>
    {D('VERSIÓN 1', 'Juan Domínguez Palermo', 'Un siciliano con tierras acá', e1, 80, '#8fc4dc', <><rect x={-220} y={0} width={440} height={300} fill="#8fae5c" /><g transform="translate(0 40) scale(0.92)"><Siciliano f={f} /></g></>)}
    {D('VERSIÓN 2', 'San Benito de Palermo', 'Y un oratorio con su imagen', e2, 560, '#3a2440', <g transform="translate(0 40) scale(0.7)"><Santo f={f} /></g>)}
  </AbsoluteFill>;
};
const PLANES: [number, string, string][] = [[0, 'EL ROSEDAL', 'Entrada gratis'], [1, 'JARDÍN JAPONÉS', 'Puentes y carpas de colores'], [2, 'PLANETARIO', 'Casi 9.000 estrellas'], [4, 'PALERMO SOHO', 'Feria, diseño y bares']];
const Planes: React.FC<{ t: number; f: number; a: number; fin: number; en: number[] }> = ({ t, f, a, fin, en }) => {
  const o = sale(t, a, 0.4) * (1 - lin(t, fin, fin + 0.4)); if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, background: 'rgba(18,18,18,0.62)' }}>{PLANES.map(([ic, n, d], i) => { const r = reb(t, en[i] - 0.15, 13); return <div key={n} style={{ position: 'absolute', left: 90, top: 300 + i * 205, display: 'flex', alignItems: 'center', opacity: Math.min(1, r * 1.5), transform: `translateX(${-260 * (1 - r)}px)` }}>
    <svg viewBox="-130 -130 260 260" width={176} height={176}><circle r={112} fill="#f6ead2" stroke={TIN} strokeWidth={9} /><g transform={`scale(1.4) rotate(${2 * Math.sin(f / 12 + i)})`}>{ICONOS_PALERMO[ic]}</g></svg>
    <div style={{ marginLeft: 24, fontFamily: F, color: '#fff' }}><div style={{ fontWeight: 900, fontSize: 70, letterSpacing: -2, lineHeight: 1 }}>{n}</div><div style={{ fontWeight: 700, fontSize: 36, color: SOL, marginTop: 8 }}>{d}</div></div>
  </div>; })}</AbsoluteFill>;
};

/* el cierre de siempre: bloque naranja con la web, «Che, hagamos.» y Albus festejando */
const CAP = 3;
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
    <div style={{ position: 'absolute', left: 0, right: 0, top: 722, textAlign: 'center', fontWeight: 900, fontSize: 58, letterSpacing: -2, color: '#fff', opacity: sale(t, web - 0.2) }}>Más planes <span style={{ color: SOL }}>en Palermo</span></div>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 806, height: 132, borderRadius: 18, background: NAR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})` }}><span style={{ fontWeight: 900, fontSize: 92, letterSpacing: -3, color: TIN }}>{url.slice(0, n)}</span></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 956, textAlign: 'center', fontWeight: 900, fontSize: 52, letterSpacing: -2, color: '#fff', opacity: sale(t, web + 0.4) }}>Che, hagamos<span style={{ color: NAR }}>.</span></div>
    <Sequence from={0} layout="none"><AlbusAccion accion="pelotita" W={1080} H={1225} S={190} desde={Math.round((a + 0.5) * 30)} /></Sequence>
  </AbsoluteFill>;
};

export const Barrio: React.FC<{ red: 'dig' | 'dtt'; W: Palabra[]; P: Paso[]; fin: number; tNombre: number; tPlanes: number[]; tTitulo?: number; portada?: boolean }> = ({ red, W, P, fin, tNombre, tPlanes, tTitulo, portada }) => {
  const f = useCurrentFrame(), t = f / 30, VIA = 0.95;
  const tramos: { l: Lugar; q: number; z: number }[] = []; const sitio = P.map((p, i) => { const l = E[p.e].l, u = tramos[tramos.length - 1]; if (u && u.l === l) u.z = i; else tramos.push({ l, q: i, z: i }); return tramos.length - 1; });
  const it: number[] = [], ie: Escena[] = [], ix0: number[] = [];
  P.forEach((p, i) => { if (!i) { it.push(-1); ie.push(p.e); ix0.push(0); } else { it.push(p.a, p.a + VIA); ie.push(P[i - 1].e, p.e); ix0.push(sitio[i - 1] * ANCHO, sitio[i] * ANCHO); } });
  const n = (k: 'w' | 'noche') => interpolate(t, it, ie.map((e) => E[e][k]), { ...cl, easing: Easing.inOut(Easing.cubic) });
  const c = (k: 'arriba' | 'abajo' | 'tinte') => interpolateColors(t, it, ie.map((e) => E[e][k]));
  const ix = P.reduce((q, p, i) => (t >= p.a ? i : q), 0), P0 = P[ix], e = P0.e, dentro = Math.min(9, t - P0.a);
  const w = n('w') * (1 - 0.011 * dentro), h = (w * 16) / 9, noche = n('noche'), cx = interpolate(t, it, ix0, { ...cl, easing: Easing.inOut(Easing.cubic) });
  const rgb = (c('tinte').match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255), vb = `${cx - w / 2} ${interpolate(t, it, ie.map((q) => E[q].cy ?? CY), { ...cl, easing: Easing.inOut(Easing.cubic) }) - h / 2} ${w} ${h}`;
  const capa = (T: Record<Lugar, React.FC<A>>, tinte?: boolean) => <svg viewBox={vb} width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: tinte ? 'url(#tb)' : undefined }}>{tramos.map(({ l, q, z }, i) => { if (Math.abs(i * ANCHO - cx) > ANCHO / 2 + w / 2 + 20) return null; const C = T[l], a = P[q].a, b = P[z + 1]?.a ?? fin; return <g key={i} transform={`translate(${i * ANCHO} 0)`}><C f={f} t={t} a={a} k={P.slice(q, z + 1).find((u) => u.k !== undefined)?.k ?? a} b={b} />{!tinte && P.slice(q, z + 1).filter((u) => u.e === 'asado').map((u) => <g key={u.a} transform={`translate(0 ${G + 175}) scale(${reb(t, u.a + 0.2, 14)})`}><Parrilla f={f} /></g>)}</g>; })}</svg>;
  const grupos: Palabra[][] = []; let g: Palabra[] = [];
  W.forEach((p) => { if (g.length && (g.map((q) => q.w).join(' ') + ' ' + p.w).length > 21) { grupos.push(g); g = []; } g.push(p); if (/[.,:?!]$/.test(p.w)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g);
  const gi = grupos.reduce((q, b, i) => (t >= b[0].t - 0.06 ? i : q), 0), sub = grupos[gi], ult = sub[sub.length - 1], verSub = !portada && t < Math.max(ult.t + ult.d + 0.5, 0.4);
  const ex = { ...cl, easing: Easing.out(Easing.exp) };
  const titulo = portada ? 1 : tTitulo !== undefined && t >= tTitulo && e === 'bosque' ? interpolate(t, [tTitulo, tTitulo + 0.8], [0, 1], ex) : e === 'fin' ? interpolate(t, [(P0.k ?? P0.a) - 0.1, (P0.k ?? P0.a) + 0.8], [0, 1], ex) : 0;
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
      {titulo > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: (portada ? 262 : 290) + 420 * (1 - titulo), textAlign: 'center', opacity: Math.min(1, titulo * 1.6) }}><div style={{ fontWeight: 900, fontSize: 178, lineHeight: 1, letterSpacing: -5, color: '#fff', textShadow: `0 10px 0 ${NAR}, 0 18px 40px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap' }}>PALERMO</div><div style={{ marginTop: 30 }}>{portada ? <span style={{ display: 'inline-block', background: SOL, color: TIN, fontWeight: 900, fontSize: 40, lineHeight: 1, padding: '14px 26px 16px', borderRadius: 12 }}>CAPÍTULO {CAP} · La historia del barrio</span> : <Capitulo />}</div></div>}
      {capa(Fondo, true)}
      {capa(Frente)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, bottom: 0, background: 'linear-gradient(180deg, rgba(18,18,18,0), rgba(18,18,18,0.72) 45%)' }} />
      {P.map((p, i) => p.e === 'mapa' ? <Mapa key={i} t={t} a={p.a} fin={P[i + 1].a} /> : p.e === 'planes' ? <Planes key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} en={tPlanes} /> : p.e === 'nombre' ? <Nombre key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} o={tNombre} /> : null)}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.42) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 222, background: TIN }}><div style={{ position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', fontWeight: 800, fontSize: 29, letterSpacing: 3, whiteSpace: 'nowrap', color: SOL }}>BUENOS AIRES, BARRIO POR BARRIO<span style={{ color: '#fff' }}> · CAPÍTULO {CAP}</span></div></div>
      {!portada && P0.l1 && (() => { const s = sale(t, P0.a + (ix ? 0.45 : 0.1), 0.45) * (1 - lin(t, (P[ix + 1]?.a ?? fin) - 0.2, P[ix + 1]?.a ?? fin)); return <div style={{ position: 'absolute', left: 80, top: 268, borderLeft: `10px solid ${NAR}`, background: 'rgba(18,18,18,0.8)', padding: '14px 32px 20px 26px', color: '#fff', opacity: s, transform: `translateX(${-34 * (1 - s)}px)` }}><div style={{ fontWeight: 900, fontSize: P0.l1.length > 14 ? 58 : 84, lineHeight: 1.05, letterSpacing: -2, whiteSpace: 'nowrap' }}>{P0.l1}</div>{P0.cap && <div style={{ margin: '14px 0 8px' }}><Capitulo /></div>}{P0.l2 && <div style={{ fontWeight: 700, fontSize: 38, color: SOL, marginTop: 4 }}>{P0.l2}</div>}</div>; })()}
      {P.filter((p) => p.e === 'cierre').map((p) => <Cierre key={p.a} t={t} a={p.a} web={p.k ?? p.a + 2.4} />)}
      {verSub && <div style={{ position: 'absolute', left: 80, right: 140, bottom: 600, display: 'flex', justifyContent: 'center' }}><div style={{ background: 'rgba(18,18,18,0.86)', borderRadius: 18, padding: '14px 30px 18px', fontWeight: 900, fontSize: 60, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap' }}>{(e === 'cierre' && /chehagamos|punto|\bcom\b/.test(sub.map((q) => q.w).join(' ')) ? [{ t: sub[0].t, d: 1, w: 'chehagamos.com' }] : sub).map((p, i, L) => <span key={i} style={{ color: t >= p.t - 0.04 && (i === L.length - 1 || t < L[i + 1].t - 0.04) ? SOL : '#fff' }}>{p.w}{i < L.length - 1 ? ' ' : ''}</span>)}</div></div>}
      {!portada && <Sonido red={red} cortes={P.slice(1).map((p) => p.a)} dig={P.find((p) => p.e === 'cierre')!.a} fin={fin} />}
    </AbsoluteFill>
  );
};
