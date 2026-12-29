/**
 * Formato 11, "La ciudad en números": un dato con fuente hecho imagen.
 * - Gancho desde el cuadro 0: el número gigante cuenta hasta el dato mientras la voz lo dice.
 * - Desglose: una grilla de puntos (uno por unidad) que se pinta por grupo cuando la voz nombra cada parte.
 * - El dato que sorprende, con sello; la lista de nombres con estrella; cierre con pregunta para comentar.
 * Música de Pixabay (sin Content ID), cortes en los golpes. Fotos "ilustrativas" de Commons con crédito.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { Linea, Subs, Web } from './Ritmo';
import { type Plano } from './Cielo';
import { Golpes, Sacudir } from './CieloV2';
import { AlbusAccion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const POP = Easing.out(Easing.back(2.2));
const fr = (s: number) => Math.round(s * FPS);

export type Parte = { /** Lo que la voz nombra: se muestra entero, uno debajo del otro (dueño, 22/12/2026). */ nombres?: { t: string; en: number }[]; n: number; label: string; en: number; color: string; estrella?: boolean };
export type CorteN = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; beat: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  fuente: string; icono?: 'estrella' | 'entrada' | 'flor'; pieFoto?: string;
  gancho: { numero: number; mas?: boolean; arriba: string; tFin: number; abajo: { t: string; en: number }; chip: { t: string; en: number }; planos: Plano[] };
  desg: { t: number; total: number; titulo?: string; col?: number; p?: number; g?: number; partes: Parte[]; /** Fotos de fondo: sin ellas quedaban 9 s de solo texto (dueño, 28/12/2026). */ planos?: Plano[] };
  dato: { t: number; lineas: { t: string; en: number }[]; sello: { t: string; en: number }; nombre: { t: string; en: number }; planos: Plano[] };
  lista: { t: number; titulo: string; nombres: { t: string; en: number; chip?: { t: string; en: number } }[]; planos: Plano[] };
  fin: { t: number; lineas: string[]; chip: { t: string; en: number } | null };
  web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number;
};

const Pie: React.FC<{ c: CorteN; planos?: Plano[] }> = ({ c, planos }) => (
  <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6, lineHeight: 1.3 }}>
    <div>{'Fuente: ' + c.fuente}</div>
    {planos && <div>{(c.pieFoto ?? 'Foto ilustrativa: ') + Array.from(new Set(planos.map((x) => x.credito))).join(' · ')}</div>}
  </div>
);

/* Entrada de teatro (16/12/2026, los teatros de la guía): el icono de la pieza cuando no es de estrellas */
const Entrada: React.FC<{ r: number; color?: string }> = ({ r, color = NAR }) => {
  const w = r * 2, h = r * 1.15, n = r * 0.2;
  const d = `M${-w / 2} ${-h / 2} H${w / 2} V${-n} A${n} ${n} 0 0 0 ${w / 2} ${n} V${h / 2} H${-w / 2} V${n} A${n} ${n} 0 0 0 ${-w / 2} ${-n} Z`;
  return <svg width={w} height={r * 2} viewBox={`${-w / 2 - 8} ${-r - 6} ${w + 16} ${2 * r + 12}`} style={{ display: 'inline-block', overflow: 'visible' }}>
    <g transform="rotate(-8)"><path d={d} fill={color} stroke={TIN} strokeWidth={Math.max(3, r * 0.07)} strokeLinejoin="round" />
    <line x1={w * 0.2} y1={-h / 2 + h * 0.12} x2={w * 0.2} y2={h / 2 - h * 0.12} stroke="#fff" strokeWidth={Math.max(2.5, r * 0.06)} strokeDasharray={`${r * 0.1} ${r * 0.09}`} strokeLinecap="round" /></g></svg>;
};
const Icono: React.FC<{ c: CorteN; r: number }> = ({ c, r }) => (c.icono === 'entrada' ? <Entrada r={r} /> : c.icono === 'flor' ? <Flor r={r} /> : <Estrella r={r} />);
/* Flor de jacarandá (17/12/2026, los jacarandás de la Ciudad): cinco pétalos violeta con centro claro */
export const JACARANDA = '#8f6fd6';
const Flor: React.FC<{ r: number }> = ({ r }) => (
  <svg width={r * 2} height={r * 2} viewBox={`${-r - 6} ${-r - 6} ${2 * r + 12} ${2 * r + 12}`} style={{ display: 'inline-block', overflow: 'visible' }}>
    {[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return <ellipse key={i} cx={Math.cos(a) * r * 0.5} cy={Math.sin(a) * r * 0.5} rx={r * 0.46} ry={r * 0.36} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * r * 0.5} ${Math.sin(a) * r * 0.5})`} fill={JACARANDA} stroke={TIN} strokeWidth={r * 0.09} />; })}
    <circle r={r * 0.22} fill="#f3e9ff" stroke={TIN} strokeWidth={r * 0.08} />
  </svg>
);
const Estrella: React.FC<{ r: number; color?: string }> = ({ r, color = NAR }) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); }).join(' ');
  return <svg width={r * 2} height={r * 2} viewBox={`${-r - 6} ${-r - 6} ${2 * r + 12} ${2 * r + 12}`} style={{ display: 'inline-block', overflow: 'visible' }}><polygon points={pts} fill={color} stroke={TIN} strokeWidth={r * 0.12} strokeLinejoin="round" /></svg>;
};

/* ---------- Gancho: el número cuenta desde el cuadro 0 hasta el dato ---------- */
const Gancho: React.FC<{ c: CorteN; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const g = c.gancho; const fe = fr(g.tFin);
  const cuenta = Math.round(interpolate(f, [0, fe], [1, g.numero], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const golpe = interpolate(f, [fe - 1, fe + 6], [1.35, 1], { ...clamp, easing: EXPO });
  const zoom = interpolate(f, [0, 9], [1.45, 1], { ...clamp, easing: EXPO });
  const da = fr(g.abajo.en), dc = fr(g.chip.en);
  const ab = interpolate(f, [da - 2, da + 5], [0, 1], { ...clamp, easing: EXPO });
  const ch = interpolate(f, [dc - 2, dc + 5], [0, 1], { ...clamp, easing: POP });
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}><Golpes planos={g.planos} dur={dur} paso={(c.beat * FPS) / 2} oscuro={0.55} /></AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.45, 0], clamp) }} />
      {f >= fe - 1 && <AbsoluteFill style={{ background: NAR, mixBlendMode: 'multiply', opacity: interpolate(f, [fe, fe + 3, fe + 14], [0.8, 0.45, 0.35], clamp) }} />}
      <div style={{ position: 'absolute', top: 230, left: M, fontFamily: F, fontWeight: 900, fontSize: Math.min(120, Math.round(1300 / String(g.arriba).length)), lineHeight: 0.95, letterSpacing: -5, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 8px 34px rgba(0,0,0,0.65)' }}>{g.arriba}</div>
      <Sacudir en={fe} fuerza={34}>
        <div style={{ position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', transform: `scale(${golpe})` }}>
          {/* El número entra siempre en el ancho: 2 cifras a 600 px; «+300» se achica solo, contando con el golpe de 1,35 mientras cuenta (dueño 15/12/2026: nada cortado). */}
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: (((g.mas ? 1 : 0) + String(g.numero).length) <= 2 ? 600 : Math.round(1050 / ((g.mas ? 1 : 0) + String(g.numero).length))), lineHeight: 1, letterSpacing: -30, color: SOL, textShadow: '0 14px 50px rgba(0,0,0,0.6)', fontVariantNumeric: 'tabular-nums' }}>{(g.mas ? '+' : '') + cuenta}</span>
        </div>
      </Sacudir>
      <div style={{ position: 'absolute', top: 960, left: M, right: M, textAlign: 'center', opacity: ab, transform: `translateY(${(1 - ab) * 60}px)` }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(150, Math.round(1250 / g.abajo.t.length)), letterSpacing: -5, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 8px 34px rgba(0,0,0,0.65)' }}>{g.abajo.t}</span>
      </div>
      <div style={{ position: 'absolute', top: 1150, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(64, Math.round(1330 / g.chip.t.length)), color: TIN, background: SOL, padding: '10px 32px 16px', borderRadius: 16, whiteSpace: 'nowrap', transform: `scale(${ch}) rotate(-3deg)`, opacity: ch }}>{g.chip.t}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Desglose: un punto por unidad, pintado por grupo ---------- */
const Desglose: React.FC<{ c: CorteN; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  // Grilla configurable: con 300 y pico de puntos (uno por sala oficial) va más chica y las etiquetas bajan solas.
  const d = c.desg; const COL = d.col ?? 10, P = d.p ?? 70, G = d.g ?? 18;
  const topEtiquetas = Math.max(d.partes.some((p) => p.nombres) ? 520 : 880, 300 + Math.ceil(d.total / COL) * (P + G) + 40);
  let base = 0;
  const color: (string | null)[] = Array(d.total).fill(null); const desde: number[] = Array(d.total).fill(0);
  d.partes.forEach((p) => { const e = fr(p.en - d.t); for (let i = 0; i < p.n; i++) { color[base + i] = p.color; desde[base + i] = e + Math.round((i / Math.max(1, p.n)) * 10); } base += p.n; });
  const ancho = COL * P + (COL - 1) * G;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, #2a1d12 0%, #0f1115 70%)' }}>
      {d.planos && <Golpes planos={d.planos} dur={dur} paso={c.beat * FPS} oscuro={0.5} />}
      <div style={{ position: 'absolute', top: 190, left: M, fontFamily: F, fontWeight: 900, fontSize: 64, color: '#fff', opacity: 0.85, whiteSpace: 'nowrap' }}>{d.titulo ?? 'DE LOS ' + d.total + ':'}</div>
      <div style={{ position: 'absolute', top: 300, left: (1080 - ancho) / 2, width: ancho, display: 'flex', flexWrap: 'wrap', gap: G }}>
        {color.map((col, i) => {
          const a = col ? interpolate(f, [desde[i], desde[i] + 5], [0, 1], { ...clamp, easing: POP }) : 0;
          return <div key={i} style={{ width: P, height: P, borderRadius: P / 2, border: (P < 50 ? 3 : 4) + 'px solid rgba(255,255,255,0.22)', boxSizing: 'border-box', position: 'relative' }}>
            {a > 0 && <div style={{ position: 'absolute', inset: -4, borderRadius: P / 2, background: col!, transform: `scale(${a})` }} />}
          </div>;
        })}
      </div>
      <div style={{ position: 'absolute', top: topEtiquetas, left: M, right: M, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {d.partes.map((p, i) => {
          const e = fr(p.en - d.t);
          const a = interpolate(f, [e - 2, e + 5], [0, 1], { ...clamp, easing: EXPO });
          return <div key={i} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 26, opacity: a, transform: `translateX(${(1 - a) * -140}px)` }}>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 0.9, letterSpacing: -6, color: p.color, minWidth: 210, fontVariantNumeric: 'tabular-nums', textShadow: '0 6px 24px rgba(0,0,0,0.5)' }}>{p.n}</span>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(70, Math.round(820 / p.label.length)), color: '#fff', whiteSpace: 'nowrap', letterSpacing: -1 }}>{p.label}</span>
            {p.estrella && <Estrella r={36} />}
            {p.nombres && <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 22 }}>
              {p.nombres.map((x) => {
                const en = fr(x.en - d.t);
                const b = interpolate(f, [en - 2, en + 5], [0, 1], { ...clamp, easing: EXPO });
                return <span key={x.t} style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(76, Math.round(1200 / x.t.length)), lineHeight: 1, color: TIN, background: SOL, padding: '10px 26px 16px', borderRadius: 14, whiteSpace: 'nowrap', opacity: b, transform: `translateX(${(1 - b) * -140}px)` }}>{x.t}</span>;
              })}
            </div>}
          </div>;
        })}
      </div>
      <Pie c={c} planos={d.planos} />
    </AbsoluteFill>
  );
};

/* ---------- El dato que sorprende ---------- */
const Dato: React.FC<{ c: CorteN; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const d = c.dato;
  const es = fr(d.sello.en - d.t), en = fr(d.nombre.en - d.t);
  const s = interpolate(f, [es - 1, es + 6], [3, 1], { ...clamp, easing: EXPO });
  const n = interpolate(f, [en - 1, en + 6], [1.8, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill>
      <Golpes planos={d.planos} dur={dur} paso={c.beat * FPS} oscuro={0.5} />
      {f >= en - 1 && <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [en, en + 5], [0.5, 0], clamp) }} />}
      <div style={{ position: 'absolute', top: 250, left: M, right: M }}>
        {d.lineas.map((l, j) => <Linea key={j} desde={fr(l.en - d.t)}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(170, Math.round(1125 / l.t.length)), lineHeight: 0.95, letterSpacing: -7, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 8px 34px rgba(0,0,0,0.65)' }}>{l.t}</div></Linea>)}
      </div>
      {f >= es - 1 && <Sacudir en={es} fuerza={30}>
        <div style={{ position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, transform: `scale(${s})` }}>
          {c.icono === 'entrada' ? <Entrada r={130} /> : c.icono === 'flor' ? <Flor r={120} /> : c.icono === 'estrella' ? <Estrella r={130} /> : <><Estrella r={130} /><Estrella r={130} /></>}
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(d.sello.t.length > 9 ? 80 : 90, Math.round((c.icono === 'estrella' || c.icono === 'entrada' || c.icono === 'flor' ? 820 : 700) / d.sello.t.length)), color: '#fff', whiteSpace: 'nowrap', marginLeft: 18, textShadow: '0 6px 24px rgba(0,0,0,0.6)' }}>{d.sello.t}</span>
        </div>
      </Sacudir>}
      {f >= en - 1 && <Sacudir en={en} fuerza={36}>
        <div style={{ position: 'absolute', top: 980, left: 0, right: 0, textAlign: 'center', transform: `scale(${n})` }}>
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(180, Math.round(1200 / d.nombre.t.length)), letterSpacing: d.nombre.t.length > 12 ? -2 : -8, color: SOL, whiteSpace: 'nowrap', textShadow: '0 10px 40px rgba(0,0,0,0.7)' }}>{d.nombre.t}</span>
        </div>
      </Sacudir>}
      <Pie c={c} planos={d.planos} />
    </AbsoluteFill>
  );
};

/* ---------- La lista con estrella ---------- */
const Lista: React.FC<{ c: CorteN; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const l = c.lista;
  return (
    <AbsoluteFill>
      <Golpes planos={l.planos} dur={dur} paso={c.beat * FPS} oscuro={0.6} />
      <div style={{ position: 'absolute', top: 210, left: M, display: 'flex', alignItems: 'center', gap: 22 }}>
        <Linea desde={0}><div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(110, Math.round(1220 / l.titulo.length)), letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap' }}>{l.titulo}</span><Icono c={c} r={50} /></div></Linea>
      </div>
      <div style={{ position: 'absolute', top: 420, left: M, right: M, display: 'flex', flexDirection: 'column', gap: 34 }}>
        {l.nombres.map((x, i) => {
          const e = fr(x.en - l.t);
          const a = interpolate(f, [e - 2, e + 5], [0, 1], { ...clamp, easing: EXPO });
          const st = interpolate(f, [e, e + 6], [0, 1], { ...clamp, easing: POP });
          const ce = x.chip ? fr(x.chip.en - l.t) : 0;
          const ca = x.chip ? interpolate(f, [ce - 2, ce + 5], [0, 1], { ...clamp, easing: POP }) : 0;
          return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26, opacity: a, transform: `translateX(${(1 - a) * 160}px)` }}>
            <div style={{ transform: `scale(${st}) rotate(${(1 - st) * -120}deg)` }}><Icono c={c} r={46} /></div>
            {/* El chip va DEBAJO del nombre, nunca al costado: al costado de «CERVANTES» se salía del cuadro (dueño 15/12/2026). */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
              <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(120, Math.round((x.t.length > 12 ? 1120 : 1250) / x.t.length)), lineHeight: 1, letterSpacing: x.t.length > 12 ? -3 : -5, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{x.t}</span>
              {x.chip && <span style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: TIN, background: SOL, padding: '6px 22px 10px', borderRadius: 12, whiteSpace: 'nowrap', transform: `scale(${ca}) rotate(-4deg)`, transformOrigin: 'left center', opacity: ca }}>{x.chip.t}</span>}
            </div>
          </div>;
        })}
      </div>
      <Pie c={c} planos={l.planos} />
    </AbsoluteFill>
  );
};

/* ---------- Cierre: la pregunta para comentar ---------- */
const Pregunta: React.FC<{ c: CorteN; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const ce = c.fin.chip ? fr(c.fin.chip.en - c.fin.t) : 0;
  const ca = c.fin.chip ? interpolate(f, [ce - 2, ce + 5], [0, 1], { ...clamp, easing: POP }) : 0;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 70%, #2a1d12 0%, #0f1115 70%)' }}>
      <div style={{ position: 'absolute', top: 230, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(170, Math.round(1150 / l.length)), lineHeight: 0.98, letterSpacing: -6, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>)}
      </div>
      {c.fin.chip && <div style={{ position: 'absolute', top: 640, left: M }}>
        <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: Math.min(60, Math.round(1150 / c.fin.chip.t.length)), color: '#fff', background: NAR, padding: '10px 30px 16px', borderRadius: 16, whiteSpace: 'nowrap', transform: `scale(${ca}) rotate(-3deg)`, transformOrigin: 'left center', opacity: ca }}>{c.fin.chip.t}</span>
      </div>}
      <div style={{ position: 'absolute', left: 0, top: 700 }}><AlbusAccion accion={c.icono === 'flor' ? 'flor' : 'estrella'} W={1080} H={560} S={360} desde={2} /></div>
    </AbsoluteFill>
  );
};

const Entra: React.FC<{ children: React.ReactNode; desde?: 'der' | 'izq' }> = ({ children, desde = 'der' }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [desde === 'der' ? 1080 : -1080, 0], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}<AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.35, 0], clamp), mixBlendMode: 'overlay' }} /></AbsoluteFill>;
};

/* ---------- Montaje ---------- */
export const CiudadNumeros: React.FC<{ c: CorteN }> = ({ c }) => {
  const ts = [0, c.desg.t, c.dato.t, c.lista.t, c.fin.t, c.web.desde - 0.1, c.fin2];
  const d = (i: number) => fr(ts[i + 1]) - fr(ts[i]) + 10;
  const escenas: React.ReactNode[] = [
    <Gancho c={c} dur={d(0)} />,
    <Entra><Desglose c={c} dur={d(1)} /></Entra>,
    <Entra desde="izq"><Dato c={c} dur={d(2)} /></Entra>,
    <Entra><Lista c={c} dur={d(3)} /></Entra>,
    <Entra desde="izq"><Pregunta c={c} dur={d(4) - 10} /></Entra>,
    <Web c={c as any} dur={fr(c.fin2) - fr(c.web.desde - 0.1)} />,
  ];
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const fe = fr(c.gancho.tFin);
  const golpes = [0, fe, fr(c.gancho.abajo.en), fr(c.gancho.chip.en), ...c.desg.partes.map((p) => fr(p.en)), fr(c.dato.sello.en), fr(c.dato.nombre.en), ...c.lista.nombres.map((x) => fr(x.en)), ...(c.fin.chip ? [fr(c.fin.chip.en)] : [])];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(ts[i])} durationInFrames={Math.max(1, fr(ts[i + 1]) - fr(ts[i])) + (i < escenas.length - 1 ? 10 : 0)}>{el}</Sequence>)}
      <Subs c={c as any} naranja={[c.dato.nombre.en - 0.1, c.dato.nombre.en + c.beat * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {c.musica && <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        const base = 1; /* cortina fija (dueño 13/12) */
        const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
        return base * fin;
      }} />}
      {golpes.map((x, i) => <Sequence key={'g' + i} from={x}><Audio src={staticFile('golpe.wav')} volume={x === fe ? 1 : 0.4} /></Sequence>)}
      {ts.slice(1, 5).map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
