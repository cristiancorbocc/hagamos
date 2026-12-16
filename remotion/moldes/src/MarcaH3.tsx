/**
 * Formato 14, pieza 3 «La Agenda», versión HORIZONTAL 16:9 para YouTube. Mismo audio, misma grilla de 148 bpm, mismos golpes
 * y la misma voz que el vertical (Marca3.tsx): solo cambia la composición (texto a la izquierda, celular a la derecha,
 * nada importante por debajo de y=880: ahí van los subtítulos).
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { WORDMARK_CHE, WORDMARK_REST, WORDMARK_WIDTH, WORDMARK_HEIGHT } from './wordmark';
import { B, T, FPS, EXPO, IN, BUBBLE, PAPEL, ent, sal, logz, sp, slam, rgb, temblor, Foto, Celular, Golpe, Chip, Destello, Subtitulos, type CorteM } from './Marca';

const W = 1920, H = 1080, M = 120;
const BLANCO = '#f5f5f7';
const SOMBRA = '0 6px 28px rgba(0,0,0,0.55)';

const FondoH: React.FC<{ t: number; base?: string }> = ({ t, base = '#0e0f12' }) => (
  <AbsoluteFill style={{ background: base, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: -420 + 160 * Math.sin(t / 2.2), top: -620 + 120 * Math.cos(t / 2.6), background: 'radial-gradient(circle, rgba(255,74,28,0.32) 0%, rgba(255,74,28,0) 62%)' }} />
    <div style={{ position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: 1000 + 140 * Math.cos(t / 3), top: 60 + 150 * Math.sin(t / 2.4), background: 'radial-gradient(circle, rgba(255,194,26,0.16) 0%, rgba(255,194,26,0) 62%)' }} />
  </AbsoluteFill>
);

const GranoH: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.13, pointerEvents: 'none' }}>
    <svg width={W} height={H}><filter id={'grh' + (f % 6)}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /></filter><rect width={W} height={H} filter={`url(#grh${f % 6})`} /></svg>
  </AbsoluteFill>
);

/* Encuadres para 16:9 (las fotos verticales o cuadradas se recortan a la franja con la acción) */
const POS: Record<string, string> = { 'p16/dor1-h.jpg': '50% 30%', 'p16/cerv2.jpg': '50% 40%', 's-pue1.jpg': '40% 50%', 'p16/cor3.jpg': '50% 40%', 'p16/cor7.jpg': '50% 40%', 'floralis.jpg': '50% 60%' };

/* Látigo de fotos con una etiqueta por palabra */
type Item = { t: string; f: string; pos?: string; at: number };
const Latigo: React.FC<{ t: number; items: Item[] }> = ({ t, items }) => {
  const i = items.reduce((k, it, j) => (t >= it.at ? j : k), 0);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {items.map((k, j) => {
        if (j < i - 1 || j > i) return null;
        const tin = k.at;
        const enX = j === 0 ? 0 : interpolate(t, [tin - 0.09, tin + 0.12], [W * (j % 2 ? -1 : 1), 0], { ...clamp, easing: EXPO });
        const sig = items[j + 1]?.at;
        const saleX = sig ? interpolate(t, [sig - 0.09, sig + 0.12], [0, -W * ((j + 1) % 2 ? -1 : 1) * 0.6], { ...clamp, easing: EXPO }) : 0;
        return <AbsoluteFill key={j} style={{ transform: `translateX(${enX + saleX}px)` }}><Foto src={k.f} z={logz(1.25, 1.05, ent(t, tin, B * 2))} style={{ objectPosition: k.pos ?? '50% 50%' }} /></AbsoluteFill>;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.4) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', transform: `rotate(${i % 2 ? 3 : -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 150, color: TIN, background: '#fff', padding: '20px 76px 34px', borderRadius: 140, letterSpacing: -5, transform: `scale(${slam(t, items[i].at, 1.7)})`, filter: rgb(t, items[i].at, 12), boxShadow: `0 24px 0 ${NAR}` }}>{items[i].t}</div>
      </div>
    </AbsoluteFill>
  );
};

/* 1. Gancho: fotos de planes al golpe, ¡CHE! → ¿QUÉ HAY PARA HACER → HOY? y la cámara acelera hacia el drop */
const STROBE = ['p16/cor3.jpg', 'p16/cerv2.jpg', 'a-sax.jpg', 'floralis.jpg', 's-pue1.jpg', 'p16/pm1.jpg', 'p16/ros3.jpg', 'p16/dor1-h.jpg', 'p16/cor7.jpg', 'p16/rex2.jpg'];
const Gancho: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const b = Math.floor(t / B);
  const fase = (t - b * B) / B;
  const vuela = interpolate(t, [w.abri, T(12) - 0.02], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.9, 0.6) });
  const [sx, sy] = temblor(t, 0, 30);
  const src = STROBE[b % STROBE.length];
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${logz(1, 1.9, vuela)})` }}>
        <Foto src={src} z={logz(1.18, 1.0, Math.min(1, fase * 1.6))} style={{ objectPosition: POS[src] ?? '50% 50%' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0.2) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${logz(1, 1.35, vuela)})`, transformOrigin: '960px 430px' }}>
        {t < w.que - 0.03
          ? <div style={{ position: 'absolute', left: 0, right: 0, top: 310, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={380} origen="center center" desde={3}>¡CHE!</Golpe></div>
          : t < w.hoy - 0.03
            ? <div style={{ position: 'absolute', left: M, top: 270, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.que - 0.03} size={200}>¿QUÉ HAY</Golpe>
                <Golpe t={t} t0={w.hacer - 0.03} size={200} color={NAR}>PARA HACER</Golpe>
              </div>
            : <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.hoy - 0.03} size={380} color={SOL} origen="center center" desde={2.6}>HOY?</Golpe>
                {t >= w.buenos - 0.03 && <div style={{ marginTop: 30 }}><Chip t={t} t0={w.buenos - 0.03} size={70} rot={-3}>EN BUENOS AIRES</Chip></div>}
              </div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2. DROP: LA AGENDA en papel, con renglones que corren abajo */
const Agenda: React.FC<{ t: number; c: CorteM }> = ({ t }) => {
  const t0 = T(12);
  const [sx, sy] = temblor(t, t0, 34);
  const v = (t - t0) * 2600;
  const tira = ent(t, t0 + 0.05, 0.3);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={270} color={TIN} origen="center center" desde={2.8}>LA AGENDA</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0 + B * 0.5} size={130} color={NAR} origen="center center" desde={1.7}>DE BUENOS AIRES</Golpe>
      </div>
      <div style={{ position: 'absolute', left: -40, top: 690, width: W + 80, height: 180, background: TIN, transform: `translateX(${(1 - tira) * W}px) skewY(2deg)` }}>
        {Array.from({ length: 16 }, (_, k) => <div key={k} style={{ position: 'absolute', top: 36 + (k % 3) * 40, left: ((k * 300 + v) % 4800 + 4800) % 4800 - 520, width: 140 + (k % 4) * 70, height: 22, borderRadius: 11, background: k % 5 ? '#5a5a5a' : SOL }} />)}
      </div>
    </AbsoluteFill>
  );
};

/* 4. ELEGÍ: texto a la izquierda, el celular con la agenda real a la derecha */
const Elegi: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = T(24) - 0.12, t1 = w.cada - 0.03;
  const entra = interpolate(t, [t0, t0 + 0.26], [W + 100, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -(W + 100)], { ...clamp, easing: IN });
  const fase = t < w.finde - 0.03 ? 0 : t < w.toca - 0.03 ? 1 : 2;
  const pag = [{ src: 'q-hoy.jpg', y0: 2190, y1: 3300 }, { src: 'q-finde.jpg', y0: 2190, y1: 3500 }, { src: 'q-gratis.jpg', y0: 2050, y1: 2900 }][fase];
  const tf = [w.dia, w.finde, w.toca][fase] - 0.03;
  const scroll = interpolate(t, [tf, tf + 1.2], [pag.y0, pag.y1], { ...clamp, easing: EXPO });
  const palabra = [['HOY', SOL], ['ESTE FINDE', '#fff'], ['GRATIS', NAR]][fase];
  const pg = sp(t, tf, 12, 200);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra + sale}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 230 }}>
        <Golpe t={t} t0={w.elegi - 0.03} size={170} color={BLANCO}>ELEGÍ</Golpe>
      </div>
      {t >= w.dia - 0.03 && <div style={{ position: 'absolute', left: M, top: 470 }}>
        <div key={fase} style={{ fontFamily: F, fontWeight: 900, fontSize: 180, lineHeight: 1, letterSpacing: -7, color: palabra[1], whiteSpace: 'nowrap', transform: `scale(${slam(t, tf, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, tf, 12) }}>{palabra[0]}</div>
      </div>}
      <div style={{ position: 'absolute', left: 1330, top: 60 + (1 - pg) * 30, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${-10 + 5 * Math.sin(t * 1.6)}deg) rotateX(4deg)` }}><Celular src={pag.src} nav="q-nav.png" y={scroll} w={360} /></div>
      </div>
    </AbsoluteFill>
  );
};

/* 5. CADA PLAN: la ficha real, con dónde es y de dónde sale el dato */
const Plan: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.cada - 0.03, t1 = w.actualiza - 0.05;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [W + 100, 0], { ...clamp, easing: EXPO });
  const sale = sal(t, t1 - 0.15, 0.2);
  const scroll = t < w.donde - 0.03 ? interpolate(t, [t0, w.donde], [0, 600], clamp)
    : t < w.sale - 0.03 ? interpolate(t, [w.donde - 0.03, w.donde + 0.5], [600, 1950], { ...clamp, easing: EXPO })
      : interpolate(t, [w.sale - 0.03, w.sale + 0.6], [1950, 4300], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra - sale * (W + 200)}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 170 }}>
        <Golpe t={t} t0={t0} size={190} color={BLANCO}>CADA</Golpe>
        <Golpe t={t} t0={w.plan - 0.03} size={190} color={NAR}>PLAN</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 30 }}>
        <Chip t={t} t0={w.donde - 0.03} size={64} rot={-2}>DÓNDE ES</Chip>
        <Chip t={t} t0={w.sale - 0.03} size={64} rot={2} bg={NAR}>DE DÓNDE SALE</Chip>
      </div>
      <div style={{ position: 'absolute', left: 1290, top: 60, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${10 - 5 * Math.sin(t * 1.6)}deg) rotateX(4deg)` }}><Celular src="q-plan.jpg" nav="q-nav.png" y={scroll} w={360} /></div>
      </div>
    </AbsoluteFill>
  );
};

/* 6. SE ACTUALIZA TODOS LOS DÍAS: el almanaque que se pinta al golpe */
const Todos: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.actualiza - 0.05;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [W + 100, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translateX(${entra}px)` }}>
      <div style={{ position: 'absolute', left: M, top: 130 }}>
        <Golpe t={t} t0={t0} size={170} color={TIN}>SE ACTUALIZA</Golpe>
        <Golpe t={t} t0={w.todos - 0.03} size={170} color={NAR}>TODOS LOS DÍAS</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 560, display: 'grid', gridTemplateColumns: 'repeat(14, 104px)', gap: 16 }}>
        {Array.from({ length: 28 }, (_, k) => {
          const on = t >= w.todos + k * (B / 4);
          const a = on ? sp(t, w.todos + k * (B / 4), 12, 220) : 0;
          return <div key={k} style={{ width: 104, height: 104, borderRadius: 20, border: `5px solid ${TIN}`, background: on ? (k === 27 ? NAR : TIN) : 'transparent', transform: `scale(${0.6 + 0.4 * a})`, opacity: 0.25 + 0.75 * a, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {on && <svg viewBox="0 0 24 24" width={58} height={58}><path d="M5 12.5 L10 17 L19 7" fill="none" stroke={k === 27 ? TIN : PAPEL} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 7. SIN CUENTA / SIN VUELTAS (con fotos de planes) */
const PARED = ['p16/cerv2.jpg', 'a-sax.jpg', 'p16/cor3.jpg', 'floralis.jpg', 'p16/rex2.jpg', 's-pue1.jpg', 'p16/ros3.jpg', 'p16/dor1-h.jpg', 'p16/pm2.jpg'];
const Sin: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(47), t1 = c.w.sin2 - 0.03;
  const form = sp(t, t0 - 0.05, 13, 150);
  const tx = c.w.cuenta;
  const x1 = ent(t, tx, 0.12), x2 = ent(t, tx + 0.06, 0.12);
  const cae = sal(t, T(48.2), 0.3);
  const [sx, sy] = temblor(t, t < t1 ? tx : t1, 28);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      {t < t1 ? (
        <AbsoluteFill style={{ background: PAPEL }}>
          <div style={{ position: 'absolute', left: 1200, top: 150, width: 600, transform: `translateY(${(1 - form) * 1100 + cae * 1300}px) rotate(${cae * 28 - 4}deg)`, background: '#fff', borderRadius: 36, padding: '46px 52px', boxShadow: '0 40px 90px rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, letterSpacing: -2, marginBottom: 28 }}>Crear cuenta</div>
            {['Email', 'Contraseña', 'Repetir contraseña'].map((l) => <div key={l} style={{ border: '4px solid #d9d4cc', borderRadius: 18, padding: '18px 24px', marginBottom: 18, fontFamily: F, fontWeight: 600, fontSize: 34, color: '#9a948b' }}>{l}</div>)}
            <div style={{ background: '#d9d4cc', borderRadius: 18, padding: '20px 0', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff' }}>Registrarme</div>
            <svg width={600} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={-30} y1={-30} x2={-30 + 660 * x1} y2={-30 + 660 * x1} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
              <line x1={630} y1={-30} x2={630 - 660 * x2} y2={-30 + 660 * x2} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: M, top: 280 }}><Golpe t={t} t0={t0} size={175} desde={2.6} color={TIN}>SIN</Golpe><Golpe t={t} t0={tx - 0.03} size={175} color={NAR} desde={2.6}>CUENTA.</Golpe></div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: TIN }}>
          {PARED.map((p, i) => {
            const tt = t1 + i * (B / 4);
            const a = sp(t, tt, 13, 220);
            const cx = (i % 3) * 640, cy = Math.floor(i / 3) * 360;
            return <div key={i} style={{ position: 'absolute', left: cx + 6, top: cy + 6, width: 628, height: 348, overflow: 'hidden', borderRadius: 22, transform: `scale(${a}) rotate(${(1 - a) * (i % 2 ? 12 : -12)}deg)` }}><Foto src={p} z={1.15 - 0.1 * ent(t, tt, 1.2)} style={{ objectPosition: POS[p] ?? '50% 50%' }} /></div>;
          })}
          <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: NAR, padding: '22px 56px 36px', borderRadius: 26, transform: `rotate(-3deg) scale(${slam(t, t1, 2.4)})`, filter: rgb(t, t1, 14) }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 190, lineHeight: 0.95, letterSpacing: -8, color: TIN, whiteSpace: 'nowrap' }}>SIN VUELTAS.</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 8. Marca: globo + palabra; Albus mira la agenda en el celular, a la derecha */
const Marca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(52);
  const g = sp(t, t0, 9, 160);
  const tw = c.w.hagamos - 0.03;
  const p = ent(t, tw, 0.3);
  const WW = 980, HH = (WW * WORDMARK_HEIGHT) / WORDMARK_WIDTH;
  const [sx, sy] = temblor(t, tw, 18);
  const cx = 720;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: cx - 150, top: 150, transform: `scale(${g}) rotate(${(1 - g) * -40}deg)` }}>
        <svg viewBox="0 0 32 32" width={300} height={300}>
          <path d={BUBBLE} fill={NAR} />
          {[10.5, 16, 21.5].map((x, i) => { const q = ((t - t0) / B - i / 3) % 1; const up = t < tw && q >= 0 && q < 0.35 ? Math.sin((q / 0.35) * Math.PI) * 2.4 : 0; return <circle key={i} cx={x} cy={14.8 - up} r={2.1} fill={TIN} />; })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: cx - WW / 2, top: 520, width: WW, height: HH + 24, overflow: 'hidden' }}>
        <svg viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`} width={WW} height={HH} style={{ transform: `translateY(${(1 - p) * 115}%)` }}>
          <path d={WORDMARK_CHE} fill={NAR} /><path d={WORDMARK_REST} fill="#fff" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 1250, top: 300 }}><AlbusAccion accion="celular" W={600} H={560} S={380} desde={Math.round(tw * FPS) + 4} /></div>
    </AbsoluteFill>
  );
};

/* 9. Cierre: revelado circular y la web que se escribe sola */
const Cierre: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(57);
  const url = 'chehagamos.com';
  const tc = c.w.chehagamos - 0.05;
  const n = Math.max(0, Math.min(url.length, Math.floor((t - tc) / 0.045)));
  const pill = sp(t, t0 + 0.1, 12, 160);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', clipPath: `circle(${logz(20, 2400, ent(t, t0, 0.4))}px at 960px 420px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 36, alignItems: 'baseline' }}>
          <Golpe t={t} t0={T(57.5)} size={130} color={TIN} origen="center center">TU PLAN</Golpe>
          <Golpe t={t} t0={T(58)} size={130} color={NAR} origen="center center">DE HOY,</Golpe>
        </div>
        <Golpe t={t} t0={T(58.5)} size={130} color={TIN} origen="center center" style={{ marginTop: 14 }}>AL TOQUE</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 960 - 520, width: 1040, top: 540, height: 170, background: '#fff', borderRadius: 90, display: 'flex', alignItems: 'center', padding: '0 54px', boxShadow: `0 22px 0 ${TIN}`, border: `5px solid ${TIN}`, transform: `scale(${pill})` }}>
        <svg viewBox="0 0 32 32" width={96} height={96} style={{ marginRight: 28 }}><path d={BUBBLE} fill={NAR} />{[10.5, 16, 21.5].map((x) => <circle key={x} cx={x} cy={14.8} r={2.1} fill="#fff" />)}</svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 1, letterSpacing: -3, color: TIN, display: 'flex', alignItems: 'center' }}>
          {url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
          <span style={{ display: 'inline-block', width: 8, height: 90, marginLeft: 6, background: NAR, verticalAlign: 'middle', opacity: Math.floor(t * 4) % 2 ? 1 : 0.15 }} />
        </div>
      </div>
      {n >= url.length && <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center' }}><Chip t={t} t0={tc + url.length * 0.045 + 0.1} bg={TIN} color={PAPEL} size={52} rot={2}>SIN REGISTRARTE · GRATIS</Chip></div>}
    </AbsoluteFill>
  );
};

const Visual: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = c.w;
  const fase = (t % B) / B, enBarra = Math.round(t / B) % 4 === 0;
  const pump = 1 + (t >= T(12) && t < T(57) ? (enBarra ? 0.03 : 0.014) : 0.008) * Math.exp(-fase * 9);
  const tipos: Item[] = [{ t: 'TEATRO', f: 'p16/cerv2.jpg', pos: '50% 40%', at: w.teatro - 0.03 }, { t: 'MÚSICA', f: 'a-sax.jpg', pos: '45% 50%', at: w.musica - 0.03 }, { t: 'CINE', f: 'p16/rex2.jpg', at: w.cine - 0.03 }, { t: 'FERIAS', f: 's-pue1.jpg', pos: '40% 50%', at: w.ferias - 0.03 }, { t: 'GRATIS', f: 'floralis.jpg', pos: '45% 70%', at: w.gratis - 0.03 }];
  return (
    <AbsoluteFill style={{ background: '#000', transform: `scale(${pump})` }}>
      {t < T(12) && <Gancho t={t} c={c} />}
      {t >= T(12) && t < w.teatro - 0.03 && <Agenda t={t} c={c} />}
      {t >= w.teatro - 0.03 && t < T(24) - 0.12 && <Latigo t={t} items={tipos} />}
      {t >= T(24) - 0.12 && t < w.cada + 0.16 && <Elegi t={t} c={c} />}
      {t >= w.cada - 0.12 && t < w.actualiza + 0.16 && <Plan t={t} c={c} />}
      {t >= w.actualiza - 0.15 && t < T(47) && <Todos t={t} c={c} />}
      {t >= T(47) && t < T(52) && <Sin t={t} c={c} />}
      {t >= T(52) && t < T(57.5) && <Marca t={t} c={c} />}
      {t >= T(57) && <Cierre t={t} c={c} />}
    </AbsoluteFill>
  );
};

/* ---------- Montaje (mismo audio que el vertical) ---------- */
export const MarcaAgendaH: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fr = (s: number) => Math.round(s * FPS);
  const w = c.w;
  const golpes = [0, w.que, w.hacer, w.hoy, T(12), w.teatro, w.musica, w.cine, w.ferias, w.gratis, T(24), w.dia, w.finde, w.toca, w.cada, w.plan, w.actualiza, w.todos, T(47), w.cuenta, w.sin2, w.hagamos, T(57.5), T(58), T(58.5)];
  const whoosh = [w.abri, w.musica - 0.15, w.cine - 0.15, w.ferias - 0.15, w.gratis - 0.15, T(23.7), w.cada - 0.2, w.actualiza - 0.2, T(46.8), T(51.8), T(56.9)];
  const pops = [w.donde, w.sale, ...Array.from({ length: 9 }, (_, i) => w.sin2 + i * B * 0.25)];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CameraMotionBlur shutterAngle={180} samples={7}><Visual c={c} /></CameraMotionBlur>
      <Destello t={t} en={[T(12), T(24), T(47), T(52)]} />
      <GranoH f={f} />
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(t, [T(12), T(12) + 0.03, T(12) + 0.12], [0, 0.9, 0], clamp) }} />
      <Subtitulos c={c} t={t} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Sequence from={fr(T(2))}><Audio src={staticFile(c.musica)} startFrom={fr(c.musicaDesde)} volume={(x) => { const tt = x / FPS + T(2); return tt > c.fin2 - 0.9 ? Math.max(0, (c.fin2 - tt) / 0.9) : 1; }} /></Sequence>
      <Sequence from={fr(T(8.5))} durationInFrames={fr(T(12) - T(8.5))}><Audio src={staticFile('subida.wav')} volume={0.55} /></Sequence>
      {golpes.map((x, i) => <Sequence key={'g' + i} from={fr(x)}><Audio src={staticFile('golpe.wav')} volume={i === 0 || x === T(12) ? 0.9 : 0.42} /></Sequence>)}
      {whoosh.map((x, i) => <Sequence key={'w' + i} from={fr(x)}><Audio src={staticFile('whoosh.wav')} volume={0.5} /></Sequence>)}
      {pops.map((x, i) => <Sequence key={'p' + i} from={fr(x)}><Audio src={staticFile('pop.wav')} volume={0.4} /></Sequence>)}
      <Sequence from={fr(w.cuenta)}><Audio src={staticFile('sello.wav')} volume={0.7} /></Sequence>
      {Array.from({ length: 14 }, (_, i) => <Sequence key={'k' + i} from={fr(w.chehagamos - 0.05 + i * 0.045)}><Audio src={staticFile('tic.wav')} volume={0.3} /></Sequence>)}
    </AbsoluteFill>
  );
};
