/**
 * Formato 14, pieza 4 «El Mapa», versión HORIZONTAL 16:9 (1920×1080) para YouTube. Mismo audio, misma grilla de 148 bpm,
 * mismos golpes y la misma voz que el vertical (Marca4.tsx): solo cambia la composición (texto a la izquierda, celular a la
 * derecha, calles y pines a todo el ancho). Nada importante por debajo de y=880: abajo van los subtítulos.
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
const NAV = 'q-nav.png';
/* El celular queda a la derecha y termina arriba de los subtítulos */
const WP = 318, TOPC = 140, XC = 1380, K = WP / 390, BZ = Math.round(WP * 0.042);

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
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.5) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', transform: `rotate(${i % 2 ? 3 : -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 150, color: TIN, background: '#fff', padding: '18px 76px 30px', borderRadius: 140, letterSpacing: -5, whiteSpace: 'nowrap', transform: `scale(${slam(t, items[i].at, 1.7)})`, filter: rgb(t, items[i].at, 12), boxShadow: `0 22px 0 ${NAR}` }}>{items[i].t}</div>
      </div>
    </AbsoluteFill>
  );
};

/* 1. Gancho: fotos de la ciudad al golpe, ¡CHE! → ¿QUÉ HAY PARA HACER → CERCA TUYO? y la cámara acelera al drop */
const STROBE = ['p16/pm1.jpg', 'p16/cor3.jpg', 'a-sax.jpg', 'floralis.jpg', 's-pue1.jpg', 'p16/ros3.jpg', 'p16/cerv2.jpg', 'p16/dor1-h.jpg', 'p16/cor7.jpg', 'p16/rex2.jpg'];
const POS: Record<string, string> = { 'p16/dor1-h.jpg': '50% 20%', 'p16/cerv2.jpg': '50% 40%', 's-pue1.jpg': '40% 50%' };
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
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.2) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${logz(1, 1.35, vuela)})`, transformOrigin: '960px 440px' }}>
        {t < w.que - 0.03
          ? <div style={{ position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={400} origen="center center" desde={3}>¡CHE!</Golpe></div>
          : t < w.cerca - 0.03
            ? <div style={{ position: 'absolute', left: M, top: 250, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.que - 0.03} size={200}>¿QUÉ HAY</Golpe>
                <Golpe t={t} t0={w.hacer - 0.03} size={200} color={NAR}>PARA HACER</Golpe>
              </div>
            : <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.cerca - 0.03} size={290} color={SOL} origen="center center" desde={2.6}>CERCA</Golpe>
                <Golpe t={t} t0={w.tuyo - 0.03} size={290} color={SOL} origen="center center" desde={2.6}>TUYO?</Golpe>
              </div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2. DROP: EL MAPA en papel; una grilla de calles a todo el ancho que se dibuja y pines que caen al golpe */
const PINES: [number, number][] = [[210, 620], [500, 810], [790, 590], [1060, 830], [1330, 640], [1590, 820], [1750, 580], [1180, 520]];
const Mapa: React.FC<{ t: number; c: CorteM }> = ({ t }) => {
  const t0 = T(12);
  const [sx, sy] = temblor(t, t0, 34);
  const dib = ent(t, t0 + 0.04, 0.5);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <g transform="rotate(-24 960 540)" stroke="#d8d2c6" strokeWidth={14} strokeLinecap="round">
          {Array.from({ length: 14 }, (_, k) => <line key={'h' + k} x1={-500} y1={-250 + k * 112} x2={-500 + 2900 * dib} y2={-250 + k * 112} />)}
          {Array.from({ length: 24 }, (_, k) => <line key={'v' + k} x1={-420 + k * 135} y1={-300} x2={-420 + k * 135} y2={-300 + 1700 * dib} />)}
        </g>
        <line x1={-60} y1={930} x2={-60 + 2100 * dib} y2={930 - 700 * dib} stroke={SOL} strokeWidth={30} strokeLinecap="round" />
      </svg>
      {PINES.map(([x, y], k) => {
        const tk = t0 + B * 0.5 + k * (B / 2);
        if (t < tk) return null;
        const a = sp(t, tk, 14, 260);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 40, top: y - 104, transform: `translateY(${(1 - a) * -300}px) scale(${0.5 + 0.5 * a})`, transformOrigin: '50% 100%' }}>
            <svg viewBox="0 0 24 32" width={80} height={107}><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z" fill={k === 3 ? TIN : NAR} /><circle cx={12} cy={11.5} r={4.6} fill="#fff" /></svg>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 100, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={260} color={TIN} origen="center center" desde={2.8}>EL MAPA</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 350, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0 + B * 0.5} size={104} color={NAR} origen="center center" desde={1.7}>DE BUENOS AIRES</Golpe>
      </div>
    </AbsoluteFill>
  );
};

/* Celular a la derecha (mismo marco para Cerca, Filtra y Punto) */
const Tel: React.FC<{ t: number; fase: number; tf: number; src: string; y?: number; zoom?: number; dir?: number; escala?: number; dy?: number }> = ({ t, fase, tf, src, y = 0, zoom = 1, dir = -1, escala = 1.05, dy = 0 }) => (
  <div style={{ position: 'absolute', left: XC, top: TOPC + dy, perspective: 2000 }}>
    <div key={fase} style={{ transform: `rotateY(${dir * (10 - 5 * Math.sin(t * 1.6))}deg) rotateX(4deg) scale(${fase ? slam(t, tf, escala) : 1})` }}><Celular src={src} nav={NAV} y={y} w={WP} zoom={zoom} /></div>
  </div>
);

/* 4. CERCA MÍO: la ciudad entera → tu barrio con el punto azul → la lista «a 1 cuadra» */
const Cerca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = T(24) - 0.12, t1 = w.filtra - 0.03;
  const entra = interpolate(t, [t0, t0 + 0.26], [W + 150, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -W - 150], { ...clamp, easing: IN });
  const fase = t < w.mio - 0.03 ? 0 : t < w.cuadras - 0.03 ? 1 : 2;
  const tf = [t0, w.mio, w.cuadras][fase] - 0.03;
  const pant = [{ src: 'mp/ciudad.jpg', y: 0 }, { src: 'mp/cerca.jpg', y: 0 }, { src: 'mp/larga.jpg', y: interpolate(t, [tf, tf + 1.1], [3900, 4330], { ...clamp, easing: EXPO }) }][fase];
  const zoom = fase === 0 ? logz(1, 1.12, ent(t, t0, 1.4)) : fase === 1 ? logz(1.25, 1, ent(t, tf, 0.35)) : 1;
  const pg = sp(t, t0, 12, 200);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra + sale}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 250 }}>
        {fase < 2
          ? <><Golpe t={t} t0={w.toca - 0.03} size={150} color={BLANCO}>TOCÁ</Golpe>
              {t >= w.cerca2 - 0.03 && <div style={{ fontFamily: F, fontWeight: 900, fontSize: 195, lineHeight: 1, letterSpacing: -8, color: SOL, whiteSpace: 'nowrap', transform: `scale(${slam(t, w.cerca2 - 0.03, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, w.cerca2 - 0.03, 12) }}>CERCA MÍO</div>}</>
          : <><Golpe t={t} t0={tf} size={150} color={BLANCO}>A UNAS</Golpe>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 195, lineHeight: 1, letterSpacing: -8, color: NAR, whiteSpace: 'nowrap', transform: `scale(${slam(t, tf, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, tf, 12) }}>CUADRAS</div></>}
      </div>
      <div style={{ opacity: 1, transform: `translateY(${(1 - pg) * 40}px)` }}>
        <Tel t={t} fase={fase} tf={tf} src={pant.src} y={pant.y} zoom={zoom} dir={-1} escala={1.06} />
      </div>
      {fase === 1 && <div style={{ position: 'absolute', left: XC + BZ + 195 * K - 60, top: TOPC + BZ + 485 * K - 60, width: 120, height: 120, borderRadius: 60, border: `8px solid ${SOL}`, transform: `scale(${0.4 + 1.2 * ent(t, tf, 0.5)})`, opacity: 1 - ent(t, tf + 0.3, 0.4) }} />}
    </AbsoluteFill>
  );
};

/* 5. FILTRÁ: el panel de filtros real y la palabra grande que cambia con la voz */
const Filtra: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.filtra - 0.03, t1 = w.y2 - 0.05;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [W + 150, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -W - 150], { ...clamp, easing: IN });
  const fase = t < w.comer - 0.03 ? 0 : t < w.salir - 0.03 ? 1 : t < w.aire - 0.03 ? 2 : 3;
  const pant = ['mp/filtros.jpg', 'mp/comer.jpg', 'mp/comer-mapa.jpg', 'mp/comer-cerca.jpg'][fase];
  const tf = [t0, w.comer, w.salir, w.aire][fase] - 0.03;
  const palabra = [['', ''], ['COMER', SOL], ['SALIR', '#fff'], ['AIRE LIBRE', NAR]][fase];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra + sale}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 200 }}>
        <Golpe t={t} t0={t0} size={150} color={BLANCO}>FILTRÁ</Golpe>
      </div>
      {fase > 0 && <div style={{ position: 'absolute', left: M, top: 370 }}>
        <div key={fase} style={{ fontFamily: F, fontWeight: 900, fontSize: 190, lineHeight: 1, letterSpacing: -8, color: palabra[1], whiteSpace: 'nowrap', transform: `scale(${slam(t, tf, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, tf, 12) }}>{palabra[0]}</div>
      </div>}
      <Tel t={t} fase={fase} tf={tf} src={pant} dir={1} escala={1.05} />
    </AbsoluteFill>
  );
};

/* 6. CADA PUNTO: la ficha real y CÓMO LLEGAR */
const Punto: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.y2 - 0.05;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [W + 150, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 130 }}>
        <Golpe t={t} t0={w.cada - 0.03} size={190} color={BLANCO}>CADA</Golpe>
        <Golpe t={t} t0={w.punto - 0.03} size={190} color={NAR}>PUNTO</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 28 }}>
        <Chip t={t} t0={w.ficha - 0.03} size={64} rot={-2}>SU FICHA</Chip>
        <Chip t={t} t0={w.como - 0.03} size={64} rot={2} bg={NAR}>CÓMO LLEGAR</Chip>
      </div>
      <div style={{ position: 'absolute', left: XC, top: TOPC, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${-(10 - 5 * Math.sin(t * 1.6))}deg) rotateX(4deg)` }}><Celular src="mp/ficha.jpg" nav={NAV} y={0} w={WP} zoom={1} /></div>
      </div>
      {t >= w.como - 0.03 && <div style={{ position: 'absolute', left: XC + BZ + 194 * K, top: TOPC + BZ + 790 * K, width: 182 * K, height: 50 * K, borderRadius: 30, border: `7px solid ${SOL}`, transform: `scale(${0.6 + 0.4 * sp(t, w.como - 0.03, 12, 200)})` }} />}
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
          <div style={{ position: 'absolute', left: 1100, top: 140, width: 640, transform: `translateY(${(1 - form) * 1100 + cae * 1300}px) rotate(${cae * 28 - 4}deg)`, background: '#fff', borderRadius: 36, padding: '44px 52px', boxShadow: '0 40px 90px rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, letterSpacing: -2, marginBottom: 26 }}>Crear cuenta</div>
            {['Email', 'Contraseña', 'Repetir contraseña'].map((l) => <div key={l} style={{ border: '4px solid #d9d4cc', borderRadius: 18, padding: '18px 24px', marginBottom: 18, fontFamily: F, fontWeight: 600, fontSize: 34, color: '#9a948b' }}>{l}</div>)}
            <div style={{ background: '#d9d4cc', borderRadius: 18, padding: '20px 0', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff' }}>Registrarme</div>
            <svg width={640} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={-30} y1={-30} x2={-30 + 700 * x1} y2={-30 + 650 * x1} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
              <line x1={670} y1={-30} x2={670 - 700 * x2} y2={-30 + 650 * x2} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: M, top: 270 }}><Golpe t={t} t0={t0} size={190} desde={2.6} color={TIN}>SIN</Golpe><Golpe t={t} t0={tx - 0.03} size={190} color={NAR} desde={2.6}>CUENTA.</Golpe></div>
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
          <div style={{ position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: NAR, padding: '22px 56px 36px', borderRadius: 26, transform: `rotate(-3deg) scale(${slam(t, t1, 2.4)})`, filter: rgb(t, t1, 14) }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 170, lineHeight: 0.95, letterSpacing: -7, color: TIN, whiteSpace: 'nowrap' }}>SIN VUELTAS.</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 8. Marca: globo + palabra; Albus busca con la lupa (explora el mapa) */
const Marca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(52);
  const g = sp(t, t0, 9, 160);
  const tw = c.w.hagamos - 0.03;
  const p = ent(t, tw, 0.3);
  const WW = 980, HH = (WW * WORDMARK_HEIGHT) / WORDMARK_WIDTH;
  const [sx, sy] = temblor(t, tw, 18);
  const cx = 700;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: cx - 150, top: 170, transform: `scale(${g}) rotate(${(1 - g) * -40}deg)` }}>
        <svg viewBox="0 0 32 32" width={300} height={300}>
          <path d={BUBBLE} fill={NAR} />
          {[10.5, 16, 21.5].map((x, i) => { const q = ((t - t0) / B - i / 3) % 1; const up = t < tw && q >= 0 && q < 0.35 ? Math.sin((q / 0.35) * Math.PI) * 2.4 : 0; return <circle key={i} cx={x} cy={14.8 - up} r={2.1} fill={TIN} />; })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: cx - WW / 2, top: 540, width: WW, height: HH + 24, overflow: 'hidden' }}>
        <svg viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`} width={WW} height={HH} style={{ transform: `translateY(${(1 - p) * 115}%)` }}>
          <path d={WORDMARK_CHE} fill={NAR} /><path d={WORDMARK_REST} fill="#fff" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 1230, top: 300 }}><AlbusAccion accion="lupa" W={600} H={560} S={360} desde={Math.round(tw * FPS) + 4} /></div>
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
      <div style={{ position: 'absolute', left: 0, right: 0, top: 90, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Golpe t={t} t0={T(57.5)} size={140} color={TIN} origen="center center">TU PLAN,</Golpe>
        <div style={{ display: 'flex', gap: 36, marginTop: 6 }}>
          <Golpe t={t} t0={T(58)} size={140} color={NAR} origen="center center">A UNAS</Golpe>
          <Golpe t={t} t0={T(58.5)} size={140} color={TIN} origen="center center">CUADRAS</Golpe>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 960 - 520, width: 1040, top: 520, height: 170, background: '#fff', borderRadius: 90, display: 'flex', alignItems: 'center', padding: '0 54px', boxShadow: `0 22px 0 ${TIN}`, border: `5px solid ${TIN}`, transform: `scale(${pill})` }}>
        <svg viewBox="0 0 32 32" width={96} height={96} style={{ marginRight: 28 }}><path d={BUBBLE} fill={NAR} />{[10.5, 16, 21.5].map((x) => <circle key={x} cx={x} cy={14.8} r={2.1} fill="#fff" />)}</svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 1, letterSpacing: -3, color: TIN, display: 'flex', alignItems: 'center' }}>
          {url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
          <span style={{ display: 'inline-block', width: 8, height: 90, marginLeft: 6, background: NAR, verticalAlign: 'middle', opacity: Math.floor(t * 4) % 2 ? 1 : 0.15 }} />
        </div>
      </div>
      {n >= url.length && <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center' }}><Chip t={t} t0={tc + url.length * 0.045 + 0.1} bg={TIN} color={PAPEL} size={52} rot={2}>SIN REGISTRARTE · GRATIS</Chip></div>}
    </AbsoluteFill>
  );
};

const Visual: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = c.w;
  const fase = (t % B) / B, enBarra = Math.round(t / B) % 4 === 0;
  const pump = 1 + (t >= T(12) && t < T(57) ? (enBarra ? 0.03 : 0.014) : 0.008) * Math.exp(-fase * 9);
  const tipos: Item[] = [{ t: 'LUGARES', f: 'p16/pm1.jpg', at: w.lugares - 0.03 }, { t: 'PLANES', f: 'a-sax.jpg', pos: '45% 50%', at: w.planes - 0.03 }, { t: 'ESCAPADAS', f: 'e-puente.jpg', at: w.escapadas - 0.03 }];
  return (
    <AbsoluteFill style={{ background: '#000', transform: `scale(${pump})` }}>
      {t < T(12) && <Gancho t={t} c={c} />}
      {t >= T(12) && t < w.lugares - 0.03 && <Mapa t={t} c={c} />}
      {t >= w.lugares - 0.03 && t < T(24) - 0.12 && <Latigo t={t} items={tipos} />}
      {t >= T(24) - 0.12 && t < w.filtra + 0.16 && <Cerca t={t} c={c} />}
      {t >= w.filtra - 0.12 && t < w.y2 + 0.16 && <Filtra t={t} c={c} />}
      {t >= w.y2 - 0.15 && t < T(47) && <Punto t={t} c={c} />}
      {t >= T(47) && t < T(52) && <Sin t={t} c={c} />}
      {t >= T(52) && t < T(57.5) && <Marca t={t} c={c} />}
      {t >= T(57) && <Cierre t={t} c={c} />}
    </AbsoluteFill>
  );
};

/* ---------- Montaje (mismo audio que el vertical) ---------- */
export const MarcaMapaH: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fr = (s: number) => Math.round(s * FPS);
  const w = c.w;
  const golpes = [0, w.que, w.hacer, w.cerca, w.tuyo, T(12), w.lugares, w.planes, w.escapadas, T(24), w.cerca2, w.mio, w.cuadras, w.filtra, w.comer, w.salir, w.aire, w.cada, w.punto, T(47), w.cuenta, w.sin2, w.hagamos, T(57.5), T(58), T(58.5)];
  const whoosh = [w.abri, w.planes - 0.15, w.escapadas - 0.15, T(23.7), w.filtra - 0.2, w.y2 - 0.2, T(46.8), T(51.8), T(56.9)];
  const pops = [w.ficha, w.como, ...Array.from({ length: 8 }, (_, i) => T(12) + B * 0.5 + i * (B / 2)), ...Array.from({ length: 9 }, (_, i) => w.sin2 + i * B * 0.25)];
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
