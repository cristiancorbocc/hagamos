/**
 * «Buenos Aires, barrio por barrio», Recoleta vertical (Instagram y TikTok). Molde aprobado con San Telmo (25/12/2026): mini documental del barrio,
 * mundo ilustrado, sin fotos, cierre con chehagamos.com. Cada escena se dibuja centrada en 0 y ocupa un lugar en el orden en que la cuenta la voz,
 * así la cámara siempre avanza. Los tiempos salen de la voz.
 */
import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, random, spring, useCurrentFrame } from 'remotion';
import { G, NAR, SOL, TIN } from './Boca';
import { Fondo, Fraile, Frente, ICONOS_RECOLETA, Pilar } from './Recoleta';
import type { L as A, Lugar } from './Recoleta';
import { albus2 } from './albusCanchero';
import { Sonido } from './base';
import BARRIOS from './barrios.json';

export type Palabra = { t: number; d: number; w: string };
const F = 'Archivo';
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));

export type Escena = Exclude<Lugar, 'final'> | 'mapa' | 'nombre' | 'planes' | 'fin' | 'cierre';
/** k: segundo en que pasa lo importante de la escena (se pinta, se apaga el fuego, aparece el museo…). */
export type Paso = { a: number; e: Escena; l1?: string; l2?: string; k?: number; cap?: boolean };
type Luz = { l: Lugar; w: number; arriba: string; abajo: string; tinte: string; noche: number; cy?: number };
const dia = { arriba: '#4aa8dc', abajo: '#fff0c4', tinte: '#ffffff', noche: 0 }, ocaso = { arriba: '#ff8a3c', abajo: '#ffdc7c', tinte: '#ffdfc0', noche: 0 }, noct = { arriba: '#0c1236', abajo: '#3a3f7a', tinte: '#8c92c8', noche: 1 };
const claro = { ...dia, tinte: '#fff6e6' };
const luna = { arriba: '#141a3a', abajo: '#6a5a6a', tinte: '#8f8ab0', noche: 1 };
const E: Record<Escena, Luz> = {
  avenida: { l: 'avenida', w: 1240, ...dia }, flor: { l: 'flor', w: 1300, ...dia }, frailes: { l: 'frailes', w: 1300, ...claro }, mapa: { l: 'avenida', w: 1240, ...dia }, nombre: { l: 'frailes', w: 1300, ...claro },
  baldio: { l: 'baldio', w: 1150, cy: 770, ...luna }, portico: { l: 'portico', w: 1300, ...dia }, bovedas: { l: 'bovedas', w: 1200, ...ocaso }, duarte: { l: 'duarte', w: 1120, ...dia }, mudanza: { l: 'mudanza', w: 1420, ...dia },
  mar: { l: 'mar', w: 1300, arriba: '#0c1236', abajo: '#3a3f7a', tinte: '#a8acd8', noche: 1 }, sala: { l: 'sala', w: 1300, ...dia }, bombas: { l: 'bombas', w: 1300, ...dia }, planes: { l: 'sala', w: 1300, ...dia },
  fin: { l: 'final', w: 1420, ...ocaso }, cierre: { l: 'final', w: 1420, cy: 675, ...ocaso },
};
const ANCHO = 2300, CY = 690;

const Mapa: React.FC<{ t: number; a: number; fin: number }> = ({ t, a, fin }) => {
  const ap = sale(t, a - 0.1, 0.5) * (1 - lin(t, fin - 0.1, fin + 0.35)); if (ap <= 0) return null;
  const p = interpolate(t, [a + 0.7, a + 2], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }), w = 960 * Math.pow(360 / 960, p) * (1 - 0.008 * (t - a)), h = (w * 16) / 9, cx = 440 + (640 - 440) * p, cy = 560 + (372 - 560) * p, B = BARRIOS as Record<string, string>;
  const Tx: React.FC<{ x: number; y: number; k: string; s: number; c?: string }> = ({ x, y, k, s, c = TIN }) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={s} fill={c} opacity={lin(p, 0.7, 1)}>{k}</text>;
  return <AbsoluteFill style={{ background: '#a9d3e8', opacity: ap }}>
    <svg viewBox={`${cx - w / 2} ${cy - h / 2} ${w} ${h}`} width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Object.entries(B).map(([k, d]) => k === 'Recoleta' ? null : <path key={k} d={d} fill={['Palermo', 'Retiro'].includes(k) ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={3} vectorEffect="non-scaling-stroke" />)}
      <path d={B.Recoleta} fill={NAR} stroke={TIN} strokeWidth={8} vectorEffect="non-scaling-stroke" />
      <Tx x={612} y={346} k="RECOLETA" s={17} c="#fff" /><Tx x={762} y={352} k="RETIRO" s={16} /><Tx x={520} y={262} k="PALERMO" s={14} /><Tx x={722} y={222} k="RÍO DE LA PLATA" s={12} c="#2c5f86" />
    </svg>
    <div style={{ position: 'absolute', left: 80, bottom: 545, fontFamily: F, fontWeight: 700, fontSize: 20, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
  </AbsoluteFill>;
};
/** De dónde viene el nombre: los frailes recoletos. */
const Nombre: React.FC<{ t: number; f: number; a: number; fin: number; o: number }> = ({ t, f, a, fin, o }) => {
  const ap = sale(t, a, 0.35) * (1 - lin(t, fin, fin + 0.35)); if (ap <= 0) return null;
  const e = sale(t, a + 0.1, 0.6), z = sale(t, o, 0.5);
  return <AbsoluteFill style={{ background: 'linear-gradient(180deg,#2c2140,#4a3450 60%,#1d1428)', opacity: ap, fontFamily: F }}><svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><g transform={`translate(0 ${90 * (1 - e)})`} opacity={e}><path d="M250,1240 V760 Q250,480 540,480 Q830,480 830,760 V1240 Z" fill="#23315e" stroke="#c9a86c" strokeWidth={18} />{[[360, 640], [700, 620], [740, 780], [330, 800], [520, 560]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 12 + x)} />)}<ellipse cx={540} cy={960} rx={430} ry={400} fill="url(#halo)" opacity={0.75} /><rect y={1240} width={1080} height={700} fill="#1d1428" /><Fraile x={540} y={1236} s={1.55} f={f} id={0} modo="reza" />{[215, 865].map((q, i) => <g key={q}><rect x={q - 17} y={1130} width={34} height={110} fill="#fff8e8" /><path d={`M${q},1126 Q${q - 14 + 3 * Math.sin(f / 3 + i)},1100 ${q},1070 Q${q + 16},1100 ${q},1126 Z`} fill={SOL} /></g>)}</g><g opacity={z} transform={`translate(${760} ${1236}) scale(${0.55}) translate(-200 -384)`}><g dangerouslySetInnerHTML={{ __html: albus2({ cara: 'duerme', brazos: null, viento: 0.4 + 0.2 * Math.sin(f / 9), cola: 8 * Math.sin(f / 14) }).replace(/<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/, '') }} /></g></svg></AbsoluteFill>;
};
const PLANES: [number, string, string][] = [[0, 'EL CEMENTERIO', 'La ciudad en miniatura'], [1, 'BELLAS ARTES', 'Un cuadro original de Van Gogh'], [2, 'LA FLORALIS', 'Gratis, al aire libre'], [3, 'EL ATENEO', 'Un teatro que es librería']];
const Planes: React.FC<{ t: number; f: number; a: number; fin: number; en: number[] }> = ({ t, f, a, fin, en }) => {
  const o = sale(t, a, 0.4) * (1 - lin(t, fin, fin + 0.4)); if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, background: 'rgba(18,18,18,0.74)' }}>{PLANES.map(([ic, n, d], i) => { const r = reb(t, en[i] - 0.15, 13); return <div key={n} style={{ position: 'absolute', left: 90, top: 300 + i * 205, display: 'flex', alignItems: 'center', opacity: Math.min(1, r * 1.5), transform: `translateX(${-260 * (1 - r)}px)` }}>
    <svg viewBox="-130 -130 260 260" width={176} height={176}><circle r={112} fill="#f6ead2" stroke={TIN} strokeWidth={9} /><g transform={`scale(1.4) rotate(${2 * Math.sin(f / 12 + i)})`}>{ICONOS_RECOLETA[ic]}</g></svg>
    <div style={{ marginLeft: 24, fontFamily: F, color: '#fff' }}><div style={{ fontWeight: 900, fontSize: 70, letterSpacing: -2, lineHeight: 1 }}>{n}</div><div style={{ fontWeight: 700, fontSize: 36, color: SOL, marginTop: 8 }}>{d}</div></div>
  </div>; })}</AbsoluteFill>;
};

/* el cierre de siempre: bloque naranja con la web, «Che, hagamos.» y Albus festejando */
const CAP = 4;
/** Cartel «CAPÍTULO N»: va pegado al nombre del barrio cada vez que se lo presenta. */
const Capitulo: React.FC<{ s?: number }> = ({ s = 1 }) => <span style={{ display: 'inline-block', background: SOL, color: TIN, fontWeight: 900, fontSize: 50, letterSpacing: 3, lineHeight: 1, padding: '12px 26px 14px', borderRadius: 12, transform: `scale(${s})` }}>CAPÍTULO {CAP}</span>;
/** Placa final en dos momentos, sobre el atardecer del barrio (dueño, 30/12/2026): primero YouTube, después la web. Nunca las dos juntas. */
const Cierre: React.FC<{ t: number; a: number; web: number }> = ({ t, a, web }) => {
  if (t < a) return null;
  const b = web - 0.1, sal = lin(t, b - 0.05, b + 0.25), e1 = sale(t, a + 0.1, 0.5), e2 = sale(t, b + 0.15, 0.5), e3 = reb(t, b + 0.35, 15), url = 'chehagamos.com', n = Math.round(interpolate(t, [b + 0.45, b + 1.15], [0, url.length], cl));
  const T: React.CSSProperties = { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontWeight: 900, color: TIN, whiteSpace: 'nowrap' };
  return <AbsoluteFill style={{ fontFamily: F }}>
    {sal < 1 && <div style={{ opacity: e1 * (1 - sal), transform: `translateY(${40 * (1 - e1) - 50 * sal}px)` }}>
      <div style={{ ...T, top: 266, fontSize: 56, letterSpacing: -1 }}>El capítulo completo, en</div>
      <div style={{ ...T, top: 356, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <svg width={128} height={91} viewBox="0 3.5 24 17"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" fill="#e00000" /><path d="M9.545 15.568V8.432L15.818 12z" fill="#fff" /></svg>
        <span style={{ fontSize: 98, letterSpacing: -4, lineHeight: 1 }}>YouTube</span>
      </div>
    </div>}
    {t >= b && <>
      <div style={{ ...T, top: 266, fontSize: 56, letterSpacing: -1, opacity: e2, transform: `translateY(${40 * (1 - e2)}px)` }}>Más planes en Recoleta</div>
      <div style={{ position: 'absolute', left: 140, right: 140, top: 356, height: 116, borderRadius: 26, background: TIN, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e3})` }}><span style={{ fontWeight: 900, fontSize: 78, letterSpacing: -2, color: '#fff' }}>{url.slice(0, Math.min(n, 10))}<span style={{ color: SOL }}>{n > 10 ? url.slice(10, n) : ''}</span></span></div>
    </>}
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
  const rgb = (c('tinte').match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255), vb = `${cx - w / 2} ${interpolate(t, it, ie.map((q) => E[q].cy ?? CY), { ...cl, easing: Easing.inOut(Easing.cubic) }) - h / 2 - (portada ? (red === 'dig' ? 300 : 110) : 0)} ${w} ${h}`;
  const capa = (T: Record<Lugar, React.FC<A>>, tinte?: boolean) => <svg viewBox={vb} width={1080} height={1920} style={{ position: 'absolute', inset: 0, filter: tinte ? 'url(#tb)' : undefined }}>{tramos.map(({ l, q, z }, i) => { if (Math.abs(i * ANCHO - cx) > ANCHO / 2 + w / 2 + 20) return null; const C = T[l], a = P[q].a, b = P[z + 1]?.a ?? fin; return <g key={i} transform={`translate(${i * ANCHO} 0)`}><C f={f} t={t} a={a} k={P.slice(q, z + 1).find((u) => u.k !== undefined)?.k ?? a} b={b} /></g>; })}</svg>;
  const grupos: Palabra[][] = []; let g: Palabra[] = [];
  W.forEach((p) => { if (g.length && (g.map((q) => q.w).join(' ') + ' ' + p.w).length > 21) { grupos.push(g); g = []; } g.push(p); if (/[.,:?!]$/.test(p.w)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g);
  const gi = grupos.reduce((q, b, i) => (t >= b[0].t - 0.06 ? i : q), 0), sub = grupos[gi], ult = sub[sub.length - 1], verSub = !portada && t < Math.max(ult.t + ult.d + 0.5, 0.4);
  const ex = { ...cl, easing: Easing.out(Easing.exp) };
  const titulo = portada ? 1 : tTitulo !== undefined && t >= tTitulo && e === 'avenida' ? interpolate(t, [tTitulo, tTitulo + 0.8], [0, 1], ex) : e === 'fin' ? interpolate(t, [(P0.k ?? P0.a) - 0.1, (P0.k ?? P0.a) + 0.8], [0, 1], ex) : 0;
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
        {e === 'baldio' && <g opacity={noche}><circle cx={820} cy={portada ? 860 : 610} r={190} fill="url(#solg)" opacity={0.5} /><circle cx={820} cy={portada ? 860 : 610} r={74} fill="#f4ecd2" /><circle cx={800} cy={(portada ? 860 : 610) - 14} r={12} fill="#d9cfae" /></g>}
        <g opacity={sol} transform={`translate(540 ${900 - 260 * sol})`}><circle r={620} fill="url(#solg)" opacity={0.6} /><circle r={330} fill="#ffe59a" /></g>
        {Array.from({ length: 5 }, (_, i) => <g key={i} opacity={0.26} fill="#fff" transform={`translate(${((i * 380 + f * (0.8 + i * 0.15) - cx * 0.08) % 1500 + 1500) % 1500 - 200} ${290 + ((i * 131) % 380)})`}><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </svg>
      {titulo > 0 && !portada && <div style={{ position: 'absolute', left: 0, right: 0, top: (portada ? 262 : 290) + 420 * (1 - titulo), textAlign: 'center', opacity: Math.min(1, titulo * 1.6) }}><div style={{ fontWeight: 900, fontSize: 158, lineHeight: 1, letterSpacing: -5, color: '#fff', textShadow: `0 10px 0 ${NAR}, 0 18px 40px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap' }}>RECOLETA</div><div style={{ marginTop: 30 }}>{portada ? <span style={{ display: 'inline-block', background: SOL, color: TIN, fontWeight: 900, fontSize: 40, lineHeight: 1, padding: '14px 26px 16px', borderRadius: 12 }}>CAPÍTULO {CAP} · La historia del barrio</span> : <Capitulo />}</div></div>}
      {capa(Fondo, true)}
      {capa(Frente)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, bottom: 0, background: 'linear-gradient(180deg, rgba(18,18,18,0), rgba(18,18,18,0.72) 45%)' }} />
      {P.map((p, i) => p.e === 'mapa' ? <Mapa key={i} t={t} a={p.a} fin={P[i + 1].a} /> : p.e === 'planes' ? <Planes key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} en={tPlanes} /> : p.e === 'nombre' ? <Nombre key={i} t={t} f={f} a={p.a} fin={P[i + 1].a} o={tNombre} /> : null)}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.42) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 222, background: TIN }}><div style={{ position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', fontWeight: 800, fontSize: 29, letterSpacing: 3, whiteSpace: 'nowrap', color: SOL }}>BUENOS AIRES, BARRIO POR BARRIO<span style={{ color: '#fff' }}> · CAPÍTULO {CAP}</span></div></div>
      {portada && <div style={{ position: 'absolute', left: 60, right: 60, top: 268, textAlign: 'center', fontWeight: 900, color: '#fff', textShadow: '0 5px 0 rgba(18,18,18,0.55), 0 10px 40px rgba(0,0,0,0.75)' }}><span style={{ display: 'inline-block', background: SOL, color: TIN, fontSize: 54, lineHeight: 1, padding: '12px 26px 15px', borderRadius: 12, textShadow: 'none', whiteSpace: 'nowrap' }}>{red === 'dtt' ? 'CAPÍTULO 4' : 'CEMENTERIO DE LA RECOLETA'}</span><div style={{ marginTop: 26, fontSize: red === 'dtt' ? 94 : 88, whiteSpace: 'nowrap', lineHeight: 1.02, letterSpacing: -4 }}>{red === 'dtt' ? <>¿POR QUÉ<br />QUERÍAN <span style={{ color: SOL }}>CERRAR</span><br />EL CEMENTERIO<br />DE LA RECOLETA?</> : <>¿QUIÉN PASÓ<br />AÑOS ENTERRADA<br /><span style={{ color: SOL }}>CON OTRO<br />NOMBRE?</span></>}</div></div>}
      {!portada && P0.l1 && (() => { const s = sale(t, ix ? P0.a + 0.45 : -1, 0.45) * (1 - lin(t, (P[ix + 1]?.a ?? fin) - 0.2, P[ix + 1]?.a ?? fin)); return <div style={{ position: 'absolute', left: 80, top: 268, borderLeft: `10px solid ${NAR}`, background: 'rgba(18,18,18,0.8)', padding: '14px 32px 20px 26px', color: '#fff', opacity: s, transform: `translateX(${-34 * (1 - s)}px)` }}><div style={{ fontWeight: 900, fontSize: P0.l1.length > 14 ? 58 : 84, lineHeight: 1.05, letterSpacing: -2, whiteSpace: 'nowrap' }}>{P0.l1}</div>{P0.cap && <div style={{ margin: '14px 0 8px' }}><Capitulo /></div>}{P0.l2 && <div style={{ fontWeight: 700, fontSize: 38, color: SOL, marginTop: 4 }}>{P0.l2}</div>}</div>; })()}
      {P.filter((p) => p.e === 'cierre').map((p) => <Cierre key={p.a} t={t} a={p.a} web={p.k ?? p.a + 2.4} />)}
      {verSub && !(e === 'cierre' && /chehagamos|punto|\bcom\b/.test(sub.map((q) => q.w).join(' '))) && <div style={{ position: 'absolute', left: 80, right: 140, bottom: 600, display: 'flex', justifyContent: 'center' }}><div style={{ background: 'rgba(18,18,18,0.86)', borderRadius: 18, padding: '14px 30px 18px', fontWeight: 900, fontSize: 60, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap' }}>{sub.map((p, i, L) => <span key={i} style={{ color: t >= p.t - 0.04 && (i === L.length - 1 || t < L[i + 1].t - 0.04) ? SOL : '#fff' }}>{p.w}{i < L.length - 1 ? ' ' : ''}</span>)}</div></div>}
      {!portada && <Sonido red={red} cortes={P.slice(1).map((p) => p.a)} dig={P.find((p) => p.e === 'cierre')!.a} fin={fin} />}
    </AbsoluteFill>
  );
};
void Pilar;
