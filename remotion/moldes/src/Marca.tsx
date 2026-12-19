/**
 * Formato 14, "Che, hagamos: la marca" — v2 (dueño 13/12: "le falta ritmo… clase mundial").
 * Todo vive en la grilla de la música (148 bpm): cada golpe cambia algo. Corte al beat, zoom que atraviesa la "O"
 * de HOY (la foto de adentro es la escena siguiente), quiebre de música + subida antes del drop, celular que cae
 * con sacudón, números tragamonedas detrás del celular (profundidad), látigos con desenfoque de movimiento real,
 * pared de fotos al corchea y el logo oficial que "escribe" en tiempo. El sitio es el real (capturas del día).
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { WORDMARK_CHE, WORDMARK_REST, WORDMARK_WIDTH, WORDMARK_HEIGHT } from './wordmark';

export const BPM = 148;
export const B = 60 / BPM;
export const T = (b: number) => b * B;
export const FPS = 30, M = 72;
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const IN = Easing.bezier(0.7, 0, 0.84, 0);
export const BUBBLE = 'M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z';

export type CorteM = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  w: Record<string, number>; fin2: number;
};

/* Paleta del brandbook (DESIGN.md): fondos tinta y papel; el naranja de marca solo como acento (dueño 14/12) */
export const PAPEL = '#f6f5f2';
const CLARO = { placa: PAPEL, texto: TIN, sobre: NAR };
const OSCURO = { placa: TIN, texto: '#f5f5f7', sobre: NAR };

/* ---------- utilidades de movimiento ---------- */
export const ent = (t: number, t0: number, d = 0.28) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EXPO });
export const sal = (t: number, t0: number, d = 0.18) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: IN });
export const logz = (a: number, b: number, p: number) => a * Math.pow(b / a, p);
export const sp = (t: number, t0: number, damping = 12, stiffness = 140) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping, stiffness } }));
export const slam = (t: number, t0: number, desde = 2.2) => (t < t0 ? 0 : logz(desde, 1, ent(t, t0, 0.2)));
export const rgb = (t: number, t0: number, k = 10) => {
  const q = t - t0; if (q < 0 || q > 0.16) return 'none';
  const o = k * (1 - q / 0.16);
  return `drop-shadow(${o}px 0 0 rgba(255,40,90,0.85)) drop-shadow(${-o}px 0 0 rgba(0,220,255,0.85))`;
};
export const temblor = (t: number, t0: number, f = 26) => { const q = t - t0; if (q < 0 || q > 0.3) return [0, 0]; const s = f * (1 - q / 0.3); return [Math.sin(q * 87) * s, Math.cos(q * 111) * s]; };

export const Foto: React.FC<{ src: string; z?: number; x?: number; y?: number; style?: React.CSSProperties }> = ({ src, z = 1, x = 0, y = 0, style }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${z})`, ...style }} />
);

/* Celular con el sitio real */
export const Celular: React.FC<{ src: string; nav: string; y: number; w?: number; zoom?: number }> = ({ src, nav, y, w = 500, zoom = 1 }) => {
  const h = Math.round((w * 844) / 390), bz = Math.round(w * 0.042), px = w / 1170;
  return (
    <div style={{ width: w + bz * 2, height: h + bz * 2, borderRadius: w * 0.18, background: 'linear-gradient(145deg,#33363d,#0b0c0e 60%)', padding: bz, boxShadow: '0 50px 90px rgba(0,0,0,0.32), 0 0 0 3px #43464e inset', position: 'relative' }}>
      <div style={{ width: w, height: h, borderRadius: w * 0.14, overflow: 'hidden', position: 'relative', background: '#f6f3ee' }}>
        <div style={{ transform: `scale(${zoom})`, transformOrigin: '50% 42%' }}>
          <Img src={staticFile(src)} style={{ width: w, display: 'block', transform: `translateY(${-y * px}px)` }} />
        </div>
        <Img src={staticFile(nav)} style={{ position: 'absolute', left: 0, bottom: 0, width: w }} />
        <div style={{ position: 'absolute', top: w * 0.03, left: w / 2 - w * 0.13, width: w * 0.26, height: w * 0.072, borderRadius: 40, background: '#0b0c0e' }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: w * 0.18, background: 'linear-gradient(115deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 30%)' }} />
    </div>
  );
};

/* Número tragamonedas */
export const Slot: React.FC<{ n: string; t: number; t0: number; dur?: number; size: number; color: string }> = ({ n, t, t0, dur = 0.7, size, color }) => {
  const H = size * 0.9;
  return (
    <div style={{ display: 'flex', height: H, overflow: 'hidden' }}>
      {n.split('').map((d, i) => {
        const D = +d, tot = 10 * (1 + i) + D;
        const p = interpolate(t, [t0, t0 + dur * (0.55 + (0.45 * (i + 1)) / n.length)], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.7, 0.2, 1.04) });
        return (
          <div key={i} style={{ width: size * 0.6, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${-p * tot * H}px)` }}>
            {Array.from({ length: tot + 1 }, (_, k) => <div key={k} style={{ height: H, fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 0.9, letterSpacing: -size * 0.04, color }}>{k % 10}</div>)}
          </div>
        );
      })}
    </div>
  );
};

/* Palabra que golpea */
export const Golpe: React.FC<{ t: number; t0: number; size: number; color?: string; children: React.ReactNode; style?: React.CSSProperties; desde?: number; origen?: string }> = ({ t, t0, size, color = '#fff', children, style, desde = 2.2, origen = 'left center' }) => {
  if (t < t0 - 0.001) return null;
  const k = slam(t, t0, desde);
  return <div style={{ fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 0.9, letterSpacing: -size * 0.045, color, whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: origen, filter: rgb(t, t0), opacity: interpolate(t, [t0, t0 + 0.04], [0.3, 1], clamp), ...style }}>{children}</div>;
};

export const Chip: React.FC<{ t: number; t0: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ t, t0, children, bg = SOL, color = TIN, size = 46, rot = -2 }) => {
  if (t < t0) return null;
  const a = sp(t, t0, 10, 220);
  return <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: size, color, background: bg, padding: `${size * 0.2}px ${size * 0.55}px ${size * 0.28}px`, borderRadius: size * 0.3, whiteSpace: 'nowrap', transform: `scale(${a}) rotate(${rot}deg)`, transformOrigin: 'left center' }}>{children}</span>;
};

/* Fondo oscuro con manchas de marca */
export const Fondo: React.FC<{ t: number; base?: string }> = ({ t, base = '#0e0f12' }) => (
  <AbsoluteFill style={{ background: base, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', width: 1400, height: 1400, borderRadius: '50%', left: -520 + 160 * Math.sin(t / 2.2), top: -420 + 120 * Math.cos(t / 2.6), background: 'radial-gradient(circle, rgba(255,74,28,0.32) 0%, rgba(255,74,28,0) 62%)' }} />
    <div style={{ position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: 340 + 140 * Math.cos(t / 3), top: 980 + 150 * Math.sin(t / 2.4), background: 'radial-gradient(circle, rgba(255,194,26,0.16) 0%, rgba(255,194,26,0) 62%)' }} />
  </AbsoluteFill>
);

/* ================= ESCENAS (tiempo global t) ================= */

/* A. ¡CHE! ¿QUÉ HACEMOS HOY? — fotos al beat, HOY lleno de foto, zoom a través de la O */
const STROBE = ['floralis.jpg', 'cupula.jpg', 'n-chori.jpg', 'barolo.jpg', 'd-dj1.jpg', 'abasto1.jpg', 'bowl1.jpg', 'cabnoche.jpg', 'usina.jpg', 'climb1.jpg'];
const Gancho: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const p = CLARO;
  const w = c.w;
  const tHoy = w.hoy - 0.03;
  const b = Math.floor(t / B);
  const fase = (t - b * B) / B;
  const zoom = t < T(7.5) ? 1 : logz(1, 70, interpolate(t, [T(7.5), T(9.5)], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.9, 0.6) }));
  const [sx, sy] = temblor(t, 0, 30);
  const [hx, hy] = temblor(t, tHoy, 22);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {t < tHoy && <>
        <Foto src={STROBE[b % STROBE.length]} z={logz(1.18, 1.0, Math.min(1, fase * 1.6))} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 100%)' }} />
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
          {t < w.que - 0.03
            ? <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={330} origen="center center" desde={3}>¡CHE!</Golpe></div>
            : <div style={{ position: 'absolute', left: M, top: 560 }}>
                <Golpe t={t} t0={w.que - 0.03} size={168}>¿QUÉ</Golpe>
                <Golpe t={t} t0={w.hacemos - 0.03} size={168} color={SOL}>HACEMOS</Golpe>
              </div>}
        </AbsoluteFill>
      </>}
      {t >= tHoy && (
        <AbsoluteFill style={{ background: p.placa, transform: `translate(${hx}px, ${hy}px)` }}>
          {t >= T(7.5) && <AbsoluteFill style={{ opacity: interpolate(t, [T(7.5), T(7.75)], [0, 1], clamp) }}><Foto src="madero.jpg" z={logz(1.6, 1.2, interpolate(t, [T(7.5), T(9.5)], [0, 1], clamp))} /></AbsoluteFill>}
          <div style={{ position: 'absolute', left: M, top: 300, opacity: 1 - interpolate(t, [T(7.5), T(8.1)], [0, 1], clamp) }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 110, lineHeight: 0.92, letterSpacing: -5, color: p.sobre }}>¿QUÉ<br />HACEMOS</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 960 - 210, height: 420, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `scale(${zoom * slam(t, tHoy, 1.8)})`, transformOrigin: '540px 210px' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 380, lineHeight: 0.9, letterSpacing: -16, backgroundImage: t < T(7.5) ? `url(${staticFile('cupula.jpg')})` : 'none', backgroundColor: t < T(7.5) ? undefined : TIN, backgroundSize: '1080px 1920px', backgroundPosition: 'center', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent', filter: t - tHoy < 0.16 ? rgb(t, tHoy, 14) : `drop-shadow(0 18px 0 ${NAR})` }}>HOY</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center', opacity: 1 - interpolate(t, [T(7.5), T(8)], [0, 1], clamp) }}><Golpe t={t} t0={w.buenos - 0.03} size={104} color={NAR} origen="center center" desde={1.7}>EN BUENOS AIRES</Golpe></div>
        </AbsoluteFill>
      )}
      
    </AbsoluteFill>
  );
};

/* B. DECIME CON QUIÉN SALÍS — una compañía por golpe, látigo de fotos */
const COMP = [{ t: 'EN PAREJA', f: 'madero.jpg' }, { t: 'CON AMIGOS', f: 'd-dj1.jpg' }, { t: 'EN GRUPO', f: 'bowl1.jpg' }, { t: 'EN FAMILIA', f: 'g1.jpg' }];
const ConQuien: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const golpes = [T(9.5), T(10.25), T(11), T(11.75)];
  const i = golpes.reduce((k, g, j) => (t >= g ? j : k), 0);
  const dir = i % 2 ? -1 : 1;
  const tGrid = T(99);
  const grid = ent(t, tGrid, 0.35);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {t < tGrid + 0.4 && COMP.map((k, j) => {
        if (j < i - 1 || j > i) return null;
        const tin = golpes[j];
        const enX = j === 0 ? 0 : interpolate(t, [tin - 0.09, tin + 0.12], [1080 * (j % 2 ? -1 : 1), 0], { ...clamp, easing: EXPO });
        const sig = golpes[j + 1];
        const saleX = sig ? interpolate(t, [sig - 0.09, sig + 0.12], [0, -1080 * ((j + 1) % 2 ? -1 : 1) * 0.6], { ...clamp, easing: EXPO }) : 0;
        return <AbsoluteFill key={j} style={{ transform: `translateX(${enX + saleX}px)` }}><Foto src={k.f} z={logz(1.25, 1.05, ent(t, tin, B))} /></AbsoluteFill>;
      })}
      {t < tGrid + 0.4 && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.5) 100%)', opacity: 1 - grid }} />}
      {t >= tGrid && COMP.map((k, j) => {
        const cx = (j % 2) * 540, cy = Math.floor(j / 2) * 960;
        const a = sp(t, tGrid + j * 0.07, 14, 170);
        return <div key={'g' + j} style={{ position: 'absolute', left: cx + 8, top: cy + 8, width: 524, height: 944, overflow: 'hidden', borderRadius: 30, transform: `scale(${0.4 + 0.6 * a})`, opacity: a }}>
          <Foto src={k.f} z={1.1} /><AbsoluteFill style={{ background: 'rgba(0,0,0,0.45)' }} />
          <div style={{ position: 'absolute', left: 30, bottom: 40, fontFamily: F, fontWeight: 900, fontSize: 54, color: '#fff', letterSpacing: -2 }}>{k.t}</div>
        </div>;
      })}
      {t < tGrid && <div style={{ position: 'absolute', left: M, top: 170 }}>
        {['DECIME CON', 'QUIÉN SALÍS'].map((l, j) => <Golpe key={j} t={t} t0={j ? c.w.quien - 0.03 : c.w.decime - 0.03} size={96} color={j ? SOL : '#fff'} desde={1.6}>{l}</Golpe>)}
      </div>}
      {t < tGrid && <div style={{ position: 'absolute', left: 0, right: 0, top: 840, display: 'flex', justifyContent: 'center', transform: `rotate(${dir * -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 118, color: TIN, background: '#fff', padding: '20px 56px 30px', borderRadius: 120, letterSpacing: -4, transform: `scale(${slam(t, golpes[i], 1.7)})`, filter: rgb(t, golpes[i], 12), boxShadow: '0 24px 0 rgba(255,74,28,1)' }}>{COMP[i].t}</div>
      </div>}
    </AbsoluteFill>
  );
};

/* C. Y TE TIRO 3 PLANES AL TOQUE */
const Tres: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const p = OSCURO;
  const w = c.w;
  const [sx, sy] = temblor(t, w.toque - 0.03, 24);
  const tira = interpolate(t, [T(15.8), T(17)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: p.placa, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px) scale(${1 + tira * 0.06})` }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: tira * 0.55 }}>
        {Array.from({ length: 28 }, (_, k) => { const a = (k / 28) * Math.PI * 2 + k; const r0 = 260 + ((t * 1900 + k * 97) % 900); return <line key={k} x1={540 + Math.cos(a) * r0} y1={880 + Math.sin(a) * r0} x2={540 + Math.cos(a) * (r0 + 220)} y2={880 + Math.sin(a) * (r0 + 220)} stroke={p.texto} strokeWidth={6} strokeLinecap="round" />; })}
      </svg>
      <div style={{ position: 'absolute', left: M, top: 250 }}>
        <Golpe t={t} t0={w.tiro - 0.03} size={92} color={p.sobre} desde={1.5}>Y TE TIRO</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 30 }}>
        {t >= w.tres - 0.05 && <div style={{ transform: `scale(${slam(t, w.tres - 0.05, 1.8)})`, filter: rgb(t, w.tres - 0.05, 14) }}><Slot n="3" t={t} t0={w.tres - 0.25} dur={0.25} size={620} color={p.texto} /></div>}
        {t >= w.planes - 0.03 && <div style={{ paddingBottom: 90 }}><Golpe t={t} t0={w.planes - 0.03} size={140} color={p.sobre} desde={1.6} style={{ lineHeight: 1 }}>PLANES</Golpe></div>}
      </div>
      {t >= w.toque - 0.03 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, color: TIN, background: NAR, padding: '14px 50px 26px', borderRadius: 24, letterSpacing: -5, transform: `rotate(-4deg) scale(${slam(t, w.toque - 0.03, 2.6)})`, filter: rgb(t, w.toque - 0.03, 16) }}>AL TOQUE</div>
      </div>}
    </AbsoluteFill>
  );
};

/* D. DROP: el celular cae con Armá tu salida y saltan las salidas reales */
const Drop: React.FC<{ t: number }> = ({ t }) => {
  const t0 = T(17);
  const cae = ent(t, t0, 0.32);
  const k = logz(3.2, 1, cae);
  const [sx, sy] = temblor(t, t0 + 0.12, 34);
  const sale = sal(t, T(21.2), 0.2);
  const scroll = interpolate(t, [t0, T(17.75)], [1700, 2050], { ...clamp, easing: EXPO });
  const tarjetas = [{ src: 'm-c1.png', b: 17.75, x: -330, y: -280, r: -9 }, { src: 'm-c2.png', b: 18.25, x: 330, y: 40, r: 7 }, { src: 'm-c3.png', b: 18.75, x: -300, y: 350, r: -5 }];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx - sale * 1300}px, ${sy}px)` }}>
      <Fondo t={t} />
      <div style={{ position: 'absolute', left: M, top: 130 }}>
        <Golpe t={t} t0={T(17.25)} size={112}>3 SALIDAS</Golpe>
        <Golpe t={t} t0={T(17.5)} size={112} color={SOL}>ARMADAS</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 540 - 271, top: 440, perspective: 2400 }}>
        <div style={{ transform: `scale(${k}) rotateX(${(1 - cae) * 30 + 6}deg) rotateY(${-10 + 6 * Math.sin(t * 1.8)}deg) rotateZ(${(1 - cae) * -14}deg)`, transformOrigin: '50% 40%' }}>
          <Celular src="m-ideas.jpg" nav="m-nav-ideas.png" y={scroll} w={500} />
        </div>
      </div>
      {tarjetas.map((tj, i) => {
        const t1 = T(tj.b);
        if (t < t1) return null;
        const s = sp(t, t1, 11, 170);
        const fuera = sal(t, T(20.6) + i * 0.06, 0.22);
        return <div key={i} style={{ position: 'absolute', left: 540 - 365 + tj.x * s + fuera * 1400 * (i % 2 ? 1 : -1), top: 860 + tj.y * s, width: 730, transform: `scale(${0.3 + 0.7 * s}) rotate(${tj.r * s + fuera * 30}deg)`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 34px 80px rgba(0,0,0,0.6)', border: `6px solid ${i === 1 ? SOL : '#fff'}`, background: '#f6f3ee', filter: rgb(t, t1, 10) }}>
          <Img src={staticFile(tj.src)} style={{ width: '100%', display: 'block' }} />
        </div>;
      })}
      <div style={{ position: 'absolute', left: M, top: 1455 }}><Chip t={t} t0={T(18.5)} size={40}>QUÉ HACER + DÓNDE COMER CERCA</Chip></div>
    </AbsoluteFill>
  );
};

/* E. Funciones: un compás cada una, látigo entre celulares */
type Fn = { b: number; fin: number; tNum?: number; src: string; nav: string; scroll: [number, number]; numero: string; pre?: string; label: string; titulo: string; sub: string; tSub: number; base: string; acento: string };
const Funcion: React.FC<{ t: number; f: Fn; children?: React.ReactNode }> = ({ t, f, children }) => {
  const t0 = T(f.b), t1 = T(f.fin), tn = f.tNum ?? t0;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [1250, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -1250], { ...clamp, easing: IN });
  const q = interpolate(t, [t0, t1], [0, 1], clamp);
  const ramp = 1 - Math.pow(1 - q, 3);
  const y = f.scroll[0] + (f.scroll[1] - f.scroll[0]) * ramp;
  const k = 1 + 0.035 * Math.exp(-(((t - t0) % B + B) % B) * 14);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: f.base }} />
      <div style={{ position: 'absolute', left: M, top: 330, display: 'flex', alignItems: 'flex-end', gap: 24, transform: `translateX(${(entra + sale) * 0.5}px)` }}>
        {f.pre && <div style={{ paddingBottom: 30 }}><Golpe t={t} t0={tn - 0.08} size={62} color={f.base === PAPEL ? TIN : '#f5f5f7'} desde={1.6}>{f.pre}</Golpe></div>}
        {t < tn - 0.08 ? null : /^[0-9]+$/.test(f.numero) ? <Slot n={f.numero} t={t} t0={tn - 0.05} dur={0.9} size={f.pre ? 200 : 250} color={f.acento} /> : <Golpe t={t} t0={tn - 0.03} size={Math.min(132, Math.round(1480 / f.numero.length))} color={f.acento} desde={1.8}>{f.numero}</Golpe>}
        <div style={{ paddingBottom: 26 }}><Golpe t={t} t0={tn + B} size={f.pre ? 54 : 64} color={f.base === PAPEL ? TIN : '#f5f5f7'} desde={1.6}>{f.label}</Golpe></div>
      </div>
      {children}
      <div style={{ position: 'absolute', left: M, top: 590, zIndex: 3, transform: `translateX(${(entra + sale) * 0.9}px)` }}><Chip t={t} t0={f.tSub} size={44} rot={-2} bg={SOL} color={TIN}>{f.sub}</Chip></div>
      <div style={{ position: 'absolute', left: 540 - 206, top: 700, transform: `translateX(${entra + sale}px) rotate(${(entra + sale) / -90}deg) scale(${k})`, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${-14 + 8 * q}deg) rotateX(5deg)` }}><Celular src={f.src} nav={f.nav} y={y} w={380} /></div>
      </div>
      <div style={{ position: 'absolute', left: M, top: 150, transform: `translateX(${(entra + sale) * 0.7}px)` }}>
        <Golpe t={t} t0={t0} size={f.titulo.length > 8 ? 128 : 150} color={f.base === PAPEL ? TIN : '#f5f5f7'}>{f.titulo}</Golpe>
        
      </div>
    </AbsoluteFill>
  );
};

const FNS: Fn[] = [
  { b: 21.5, fin: 32.5, tNum: T(25.45), src: 'm-agenda.jpg', nav: 'm-nav-agenda.png', scroll: [0, 2600], numero: '1000', pre: 'CASI', label: 'PLANES', titulo: 'AGENDA', sub: 'SE ACTUALIZA TODOS LOS DÍAS', tSub: T(28), base: TIN, acento: NAR },
  { b: 32.5, fin: 38, tNum: T(35), src: 'm-mapa.jpg', nav: 'm-nav-mapa.png', scroll: [230, 230], numero: 'CERCA TUYO', label: '', titulo: 'MAPA', sub: 'TODA LA CIUDAD EN UN MAPA', tSub: T(33.5), base: PAPEL, acento: NAR },
  { b: 38, fin: 42, tNum: T(39), src: 'm-escapadas.jpg', nav: 'm-nav-escapadas.png', scroll: [0, 1500], numero: 'AUTO O AVIÓN', label: '', titulo: 'ESCAPADAS', sub: 'PARA EL FINDE', tSub: T(40), base: TIN, acento: NAR },
  { b: 42, fin: 47, tNum: T(43), src: 'm-juegos.jpg', nav: 'm-nav-juegos.png', scroll: [0, 480], numero: 'DESAFÍO DIARIO', label: '', titulo: 'JUEGOS', sub: 'PARA JUGAR EN LA MESA', tSub: T(43.5), base: PAPEL, acento: NAR },
];

/* Anillos de "pin" que laten detrás del mapa */
const Latidos: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const pts = [[200, 900], [860, 760], [330, 1350], [760, 1250], [140, 1500], [920, 1480]];
  return <>{pts.map(([x, y], i) => {
    const b0 = t0 + (i % 4) * B; const q = (((t - b0) % (B * 4)) + B * 4) % (B * 4) / (B * 1.6);
    if (t < b0 || q > 1) return null;
    const r = 20 + q * 150;
    return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `8px solid ${NAR}`, opacity: 1 - q }} />;
  })}</>;
};

/* F. SIN CUENTA / SIN VUELTAS */
const PARED = ['floralis.jpg', 'cupula.jpg', 'n-empa.jpg', 'barolo.jpg', 'madero.jpg', 'abasto1.jpg', 'climb1.jpg', 'libertad1.jpg', 'usina.jpg'];
const Sin: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const p = CLARO;
  const t0 = T(47), t1 = c.w.sin2 - 0.03;
  const form = sp(t, t0 - 0.05, 13, 150);
  const tx = c.w.cuenta;
  const x1 = ent(t, tx, 0.12), x2 = ent(t, tx + 0.06, 0.12);
  const cae = sal(t, T(48.2), 0.3);
  const [sx, sy] = temblor(t, t < t1 ? tx : t1, 28);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      {t < t1 ? (
        <AbsoluteFill style={{ background: p.placa }}>
          <div style={{ position: 'absolute', left: 170, top: 640, width: 740, transform: `translateY(${(1 - form) * 1200 + cae * 1700}px) rotate(${cae * 28 - 4}deg)`, background: '#fff', borderRadius: 36, padding: '50px 56px', boxShadow: '0 40px 90px rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 58, color: TIN, letterSpacing: -2, marginBottom: 30 }}>Crear cuenta</div>
            {['Email', 'Contraseña', 'Repetir contraseña'].map((l) => <div key={l} style={{ border: '4px solid #d9d4cc', borderRadius: 18, padding: '20px 26px', marginBottom: 20, fontFamily: F, fontWeight: 600, fontSize: 36, color: '#9a948b' }}>{l}</div>)}
            <div style={{ background: '#d9d4cc', borderRadius: 18, padding: '22px 0', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 38, color: '#fff' }}>Registrarme</div>
            <svg width={740} height={640} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={-30} y1={-30} x2={-30 + 800 * x1} y2={-30 + 700 * x1} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
              <line x1={770} y1={-30} x2={770 - 800 * x2} y2={-30 + 700 * x2} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: M, top: 250 }}><Golpe t={t} t0={t0} size={150} desde={2.6} color={p.texto}>SIN</Golpe><Golpe t={t} t0={tx - 0.03} size={150} color={p.sobre} desde={2.6}>CUENTA.</Golpe></div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: TIN }}>
          {PARED.map((p, i) => {
            const tt = t1 + i * (B / 4);
            const a = sp(t, tt, 13, 220);
            const cx = (i % 3) * 360, cy = Math.floor(i / 3) * 640;
            return <div key={i} style={{ position: 'absolute', left: cx + 6, top: cy + 6, width: 348, height: 628, overflow: 'hidden', borderRadius: 22, transform: `scale(${a}) rotate(${(1 - a) * (i % 2 ? 12 : -12)}deg)` }}><Foto src={p} z={1.15 - 0.1 * ent(t, tt, 1.2)} /></div>;
          })}
          <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: NAR, padding: '22px 46px 36px', borderRadius: 26, transform: `rotate(-3deg) scale(${slam(t, t1, 2.4)})`, filter: rgb(t, t1, 14) }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -6, color: TIN, whiteSpace: 'nowrap' }}>SIN VUELTAS.</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* G. Marca: el globo escribe al beat y la palabra cae */
const Marca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(52);
  const g = sp(t, t0, 9, 160);
  const tw = c.w.hagamos - 0.03;
  const p = ent(t, tw, 0.3);
  const W = 860, H = (W * WORDMARK_HEIGHT) / WORDMARK_WIDTH;
  const [sx, sy] = temblor(t, tw, 18);
  const sube = 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy - sube * 1920}px)` }}>
      <Fondo t={t} base={TIN} />
      <div style={{ position: 'absolute', left: 540 - 160, top: 430, transform: `scale(${g}) rotate(${(1 - g) * -40}deg)` }}>
        <svg viewBox="0 0 32 32" width={320} height={320}>
          <path d={BUBBLE} fill={NAR} />
          {[10.5, 16, 21.5].map((cx, i) => { const q = ((t - t0) / B - i / 3) % 1; const up = t < tw && q >= 0 && q < 0.35 ? Math.sin((q / 0.35) * Math.PI) * 2.4 : 0; return <circle key={i} cx={cx} cy={14.8 - up} r={2.1} fill={TIN} />; })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 540 - W / 2, top: 820, width: W, height: H + 24, overflow: 'hidden' }}>
        <svg viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`} width={W} height={H} style={{ transform: `translateY(${(1 - p) * 115}%)` }}>
          <path d={WORDMARK_CHE} fill={NAR} /><path d={WORDMARK_REST} fill="#fff" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 1000 }}><AlbusAccion accion="celular" W={1080} H={480} S={300} desde={Math.round(tw * FPS) + 4} /></div>
    </AbsoluteFill>
  );
};

/* H. Cierre: la web se escribe sola */
const Cierre: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const p = CLARO;
  const t0 = T(57);
  const url = 'chehagamos.com';
  const tc = c.w.chehagamos - 0.05;
  const n = Math.max(0, Math.min(url.length, Math.floor((t - tc) / 0.045)));
  const pill = sp(t, t0 + 0.1, 12, 160);
  return (
    <AbsoluteFill style={{ background: p.placa, overflow: 'hidden', clipPath: `circle(${logz(20, 2300, ent(t, t0, 0.4))}px at 540px 590px)` }}>
      <div style={{ position: 'absolute', left: M, top: 560 }}>
        <Golpe t={t} t0={T(57.5)} size={118} color={p.texto}>TU PRÓXIMO</Golpe>
        <Golpe t={t} t0={T(58)} size={118} color={p.sobre}>PLAN, AL TOQUE</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1000, height: 170, background: '#fff', borderRadius: 90, display: 'flex', alignItems: 'center', padding: '0 50px', boxShadow: `0 22px 0 ${TIN}`, border: `5px solid ${TIN}`, transform: `scale(${pill})` }}>
        <svg viewBox="0 0 32 32" width={92} height={92} style={{ marginRight: 26 }}><path d={BUBBLE} fill={NAR} />{[10.5, 16, 21.5].map((cx) => <circle key={cx} cx={cx} cy={14.8} r={2.1} fill="#fff" />)}</svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, lineHeight: 1, letterSpacing: -3, color: TIN, display: 'flex', alignItems: 'center' }}>
          {url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
          <span style={{ display: 'inline-block', width: 8, height: 80, marginLeft: 6, background: NAR, verticalAlign: 'middle', opacity: Math.floor(t * 4) % 2 ? 1 : 0.15 }} />
        </div>
      </div>
            {n >= url.length && <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, display: 'flex', justifyContent: 'center' }}><Chip t={t} t0={tc + url.length * 0.045 + 0.1} bg={TIN} color={PAPEL} size={52} rot={2}>SIN REGISTRARTE · GRATIS</Chip></div>}
    </AbsoluteFill>
  );
};

/* Destello de luz en los cambios grandes (fusión "screen") */
export const Destello: React.FC<{ t: number; en: number[] }> = ({ t, en }) => (
  <>{en.map((e, i) => {
    const q = (t - e + 0.12) / 0.45; if (q < 0 || q > 1) return null;
    return <AbsoluteFill key={i} style={{ mixBlendMode: 'screen', opacity: Math.sin(q * Math.PI) * 0.85, background: `radial-gradient(ellipse 70% 50% at ${-20 + q * 140}% ${30 + q * 30}%, rgba(255,194,26,0.95) 0%, rgba(255,74,28,0.6) 35%, rgba(255,74,28,0) 70%)` }} />;
  })}</>
);

/* Grano de película */
export const Grano: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.13, pointerEvents: 'none' }}>
    <svg width={1080} height={1920}><filter id={'gr' + (f % 6)}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /></filter><rect width={1080} height={1920} filter={`url(#gr${f % 6})`} /></svg>
  </AbsoluteFill>
);

const Visual: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fase = (t % B) / B, enBarra = Math.round(t / B) % 4 === 0;
  const pump = 1 + (t >= T(17) && t < T(57) ? (enBarra ? 0.03 : 0.014) : 0.008) * Math.exp(-fase * 9);
  return (
    <AbsoluteFill style={{ background: '#000', transform: `scale(${pump})` }}>
      {t < T(9.5) && <Gancho t={t} c={c} />}
      {t >= T(9.5) && t < T(12.5) && <ConQuien t={t} c={c} />}
      {t >= T(12.5) && t < T(17) && <Tres t={t} c={c} />}
      {t >= T(17) && t < T(21.8) && <Drop t={t} />}
      {FNS.map((fn, i) => t >= T(fn.b) - 0.12 && t < T(fn.fin) + 0.18 && (
        <Funcion key={i} t={t} f={fn}>{i === 1 && <Latidos t={t} t0={T(fn.b)} />}</Funcion>
      ))}
      {t >= T(47) && t < T(52) && <Sin t={t} c={c} />}
      {t >= T(52) && t < T(57.5) && <Marca t={t} c={c} />}
      {t >= T(57) && <Cierre t={t} c={c} />}
    </AbsoluteFill>
  );
};

/* Subtítulos: grupos cortos, palabra activa en amarillo, se apagan al terminar */
export const Subtitulos: React.FC<{ c: CorteM; t: number }> = ({ c, t }) => {
  const g: CorteM['palabras'][] = [];
  c.palabras.forEach((p, i) => { const prev = c.palabras[i - 1]; const ult = g[g.length - 1];
    if (!ult || ult.length >= 3 || (prev && p.t - (prev.t + prev.d) > 0.25)) g.push([p]); else ult.push(p); });
  const cur = g.find((x) => t >= x[0].t - 0.05 && t <= x[x.length - 1].t + x[x.length - 1].d + 0.2);
  if (!cur) return null;
  return <div style={{ position: 'absolute', left: 60, right: 60, bottom: c.zonaAbajo + 60, display: 'flex', justifyContent: 'center' }}>
    <div style={{ fontFamily: F, fontWeight: 800, fontSize: 50, letterSpacing: -1, color: '#fff', background: 'rgba(18,18,18,0.82)', padding: '8px 26px 14px', borderRadius: 18, textShadow: '0 4px 18px rgba(0,0,0,0.75), 0 2px 3px rgba(0,0,0,0.9)', whiteSpace: 'nowrap' }}>
      {cur.map((p, i) => { const on = t >= p.t - 0.03 && t < p.t + p.d + 0.05; return <span key={i} style={{ color: on ? SOL : '#fff', display: 'inline-block', marginRight: i < cur.length - 1 ? '0.26em' : 0, transform: `scale(${on ? 1.08 : 1})` }}>{p.w}</span>; })}
    </div>
  </div>;
};

/* ---------- Montaje ---------- */
export const MarcaManifiesto: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fr = (s: number) => Math.round(s * FPS);
  const w = c.w;
  const golpes = [0, w.que, w.hacemos, w.hoy, T(10.25), T(11), T(11.75), w.tres, w.toque, T(17), T(17.75), T(18.25), T(18.75), T(21.5), T(32.5), T(38), T(42), T(47), w.cuenta, w.sin2, w.hagamos, T(57.5), T(58)];
  const whoosh = [T(7.3), T(10.1), T(10.85), T(11.6), T(99), T(21.3), T(32.3), T(37.8), T(41.8), T(46.8), T(51.8), T(56.9)];
  const pops = [w.decime, T(18.5), T(28), T(33.5), T(40), T(43.5), ...Array.from({ length: 9 }, (_, i) => w.sin2 + i * B * 0.25)];
  const corte = (x: number) => (x >= T(16.4) && x < T(17) ? 0 : 1); // quiebre: la música se corta un instante antes del drop
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CameraMotionBlur shutterAngle={180} samples={7}><Visual c={c} /></CameraMotionBlur>
      <Destello t={t} en={[T(17), T(21.5), T(47), T(52)]} />
      <Grano f={f} />
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(t, [T(17), T(17) + 0.03, T(17) + 0.12], [0, 0.9, 0], clamp) }} />
      <Subtitulos c={c} t={t} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Audio src={staticFile(c.musica)} startFrom={fr(c.musicaDesde)} volume={(x) => { const tt = x / FPS; return corte(tt) * (tt > c.fin2 - 0.9 ? Math.max(0, (c.fin2 - tt) / 0.9) : 1); }} />
      <Sequence from={fr(T(13.5))} durationInFrames={fr(T(17) - T(13.5))}><Audio src={staticFile('subida.wav')} volume={0.55} /></Sequence>
      {golpes.map((x, i) => <Sequence key={'g' + i} from={fr(x)}><Audio src={staticFile('golpe.wav')} volume={i === 0 || x === T(17) ? 0.9 : 0.42} /></Sequence>)}
      {whoosh.map((x, i) => <Sequence key={'w' + i} from={fr(x)}><Audio src={staticFile('whoosh.wav')} volume={0.5} /></Sequence>)}
      {pops.map((x, i) => <Sequence key={'p' + i} from={fr(x)}><Audio src={staticFile('pop.wav')} volume={0.4} /></Sequence>)}
      <Sequence from={fr(w.cuenta)}><Audio src={staticFile('sello.wav')} volume={0.7} /></Sequence>
      {Array.from({ length: 14 }, (_, i) => <Sequence key={'k' + i} from={fr(w.chehagamos - 0.05 + i * 0.045)}><Audio src={staticFile('tic.wav')} volume={0.3} /></Sequence>)}
      <Img src={staticFile('madero.jpg')} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};
