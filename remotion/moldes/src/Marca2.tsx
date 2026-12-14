/**
 * Formato 14, pieza 2: «Escapadas» (dueño 14/12: una función por pieza, nivel comercial).
 * Misma grilla del manifiesto (148 bpm, Stylish Beat a −30 LUFS) y mismas herramientas; el drop cae en «Escapate».
 * Sitio real: capturas del 14/12 de /escapadas y /escapadas/en-avion (GA4 y Meta bloqueados).
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { WORDMARK_CHE, WORDMARK_REST, WORDMARK_WIDTH, WORDMARK_HEIGHT } from './wordmark';
import { B, T, FPS, M, EXPO, IN, BUBBLE, PAPEL, ent, sal, logz, sp, slam, rgb, temblor, Foto, Celular, Slot, Golpe, Chip, Fondo, Destello, Grano, Subtitulos, type CorteM } from './Marca';

const BLANCO = '#f5f5f7';
const SOMBRA = '0 6px 28px rgba(0,0,0,0.55)';

/* Látigo de fotos con una etiqueta por palabra (como «con quién», pero sincronizado a la voz) */
type Item = { t: string; f: string; pos?: string; at: number };
const Latigo: React.FC<{ t: number; items: Item[]; arriba?: React.ReactNode }> = ({ t, items, arriba }) => {
  const i = items.reduce((k, it, j) => (t >= it.at ? j : k), 0);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {items.map((k, j) => {
        if (j < i - 1 || j > i) return null;
        const tin = k.at;
        const enX = j === 0 ? 0 : interpolate(t, [tin - 0.09, tin + 0.12], [1080 * (j % 2 ? -1 : 1), 0], { ...clamp, easing: EXPO });
        const sig = items[j + 1]?.at;
        const saleX = sig ? interpolate(t, [sig - 0.09, sig + 0.12], [0, -1080 * ((j + 1) % 2 ? -1 : 1) * 0.6], { ...clamp, easing: EXPO }) : 0;
        return <AbsoluteFill key={j} style={{ transform: `translateX(${enX + saleX}px)` }}><Foto src={k.f} z={logz(1.25, 1.05, ent(t, tin, B * 2))} style={{ objectPosition: k.pos ?? '50% 50%' }} /></AbsoluteFill>;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.45) 100%)' }} />
      {arriba}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', transform: `rotate(${i % 2 ? 3 : -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 124, color: TIN, background: '#fff', padding: '20px 60px 30px', borderRadius: 120, letterSpacing: -4, transform: `scale(${slam(t, items[i].at, 1.7)})`, filter: rgb(t, items[i].at, 12), boxShadow: `0 24px 0 ${NAR}` }}>{items[i].t}</div>
      </div>
    </AbsoluteFill>
  );
};

/* 1. Gancho: fotos de escapadas al golpe, ¡CHE! → ¿FINDE LARGO? → ¿ADÓNDE IR? y la cámara acelera hacia el drop */
const STROBE = ['e2-llao.jpg', 'e2-quebrada.jpg', 'e2-catarata.jpg', 'e2-laguna.jpg', 'e2-glaciar.jpg', 'e2-pueblo-v.jpg', 'e2-montana.jpg', 'e2-rio.jpg', 'e2-mendoza.jpg', 'e2-ushuaia.jpg'];
const POS: Record<string, string> = { 'e2-montana.jpg': '78% 50%', 'e2-pueblo-v.jpg': '42% 40%', 'e2-campo.jpg': '80% 50%', 'e2-ushuaia.jpg': '62% 50%' };
const Gancho: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const b = Math.floor(t / B);
  const fase = (t - b * B) / B;
  const vuela = interpolate(t, [T(8), T(9.4)], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.9, 0.6) });
  const [sx, sy] = temblor(t, 0, 30);
  const src = STROBE[b % STROBE.length];
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${logz(1, 1.9, vuela)})` }}>
        <Foto src={src} z={logz(1.18, 1.0, Math.min(1, fase * 1.6))} style={{ objectPosition: POS[src] ?? '50% 50%' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.55) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${logz(1, 1.35, vuela)})`, transformOrigin: '540px 760px' }}>
        {t < w.finde - 0.03
          ? <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={330} origen="center center" desde={3}>¡CHE!</Golpe></div>
          : t < w.adonde - 0.03
            ? <div style={{ position: 'absolute', left: M, top: 560, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.finde - 0.03} size={176}>¿FINDE</Golpe>
                <Golpe t={t} t0={w.largo - 0.03} size={176} color={NAR}>LARGO?</Golpe>
              </div>
            : <div style={{ position: 'absolute', left: M, top: 560, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.adonde - 0.03} size={176}>¿ADÓNDE</Golpe>
                <Golpe t={t} t0={w.ir - 0.03} size={176} color={NAR}>IR?</Golpe>
              </div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2. DROP: ESCAPATE en papel con la ruta que corre abajo */
const Escapate: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(10);
  const [sx, sy] = temblor(t, t0, 34);
  const v = (t - t0) * 2600;
  const ruta = ent(t, t0 + 0.05, 0.35);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={176} color={TIN} origen="center center" desde={2.8}>ESCAPATE</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={c.w.de - 0.03} size={96} color={NAR} origen="center center" desde={1.7}>DE BUENOS AIRES</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 1060, width: 1080, height: 260, background: TIN, transform: `translateX(${(1 - ruta) * -1080}px) skewY(-4deg)` }}>
        {Array.from({ length: 12 }, (_, k) => <div key={k} style={{ position: 'absolute', top: 118, left: ((k * 220 - v) % 2640 + 2640) % 2640 - 440, width: 130, height: 24, borderRadius: 12, background: SOL }} />)}
      </div>
    </AbsoluteFill>
  );
};

/* 4. A MENOS DE 4 H EN AUTO → el celular con /escapadas y tres tarjetas reales */
const Auto: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const tc = T(24.5), t1 = T(29.5);
  const sube = ent(t, tc, 0.4);
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -1250], { ...clamp, easing: IN });
  const scroll = interpolate(t, [tc, t1], [700, 1700], { ...clamp, easing: EXPO });
  const tarjetas = [{ src: 'k-c1.png', b: 25.5, x: -60, y: 0, r: -5 }, { src: 'k-c2.png', b: 26.5, x: 60, y: 300, r: 4 }, { src: 'k-c3.png', b: 27.5, x: -40, y: 600, r: -3 }];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${sale}px)` }}>
      <Fondo t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: logz(330, 120, sube), transform: `scale(${1 - 0.35 * sube})`, transformOrigin: 'left top' }}>
        <Golpe t={t} t0={w.menos - 0.08} size={84} color={BLANCO} desde={1.6}>A MENOS DE</Golpe>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26 }}>
          {t >= w.cuatro - 0.08 && <Slot n="4" t={t} t0={w.cuatro - 0.08} dur={0.5} size={330} color={NAR} />}
          <div style={{ paddingBottom: 40 }}><Golpe t={t} t0={w.horas - 0.03} size={150} color={BLANCO} desde={1.8}>HORAS</Golpe></div>
        </div>
        <div style={{ marginTop: 14 }}><Chip t={t} t0={w.auto - 0.03} size={70} rot={-3}>EN AUTO</Chip></div>
      </div>
      {t >= tc && <div style={{ position: 'absolute', left: 540 - 200, top: 640 + (1 - sube) * 1300, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${-12 + 6 * Math.sin(t * 1.6)}deg) rotateX(5deg)` }}><Celular src="k-l-esc.jpg" nav="m-nav-escapadas.png" y={scroll} w={360} /></div>
      </div>}
      {tarjetas.map((tj, i) => {
        const ta = T(tj.b);
        if (t < ta) return null;
        const s = sp(t, ta, 11, 170);
        return <div key={i} style={{ position: 'absolute', left: 540 - 400 + tj.x * s, top: 640 + tj.y, width: 800, transform: `scale(${0.3 + 0.7 * s}) rotate(${tj.r * s}deg)`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 34px 80px rgba(0,0,0,0.6)', border: `6px solid ${i === 1 ? SOL : '#fff'}`, background: '#fff', filter: rgb(t, ta, 10) }}>
          <Img src={staticFile(tj.src)} style={{ width: '100%', display: 'block' }} />
        </div>;
      })}
    </AbsoluteFill>
  );
};

/* 5. ¿TENÉS MÁS DÍAS? — un almanaque que se pinta al golpe */
const MasDias: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = T(29.5);
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [1250, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translateX(${entra}px)` }}>
      <div style={{ position: 'absolute', left: M, top: 260 }}>
        <Golpe t={t} t0={w.tenes - 0.03} size={150} color={TIN}>¿TENÉS</Golpe>
        <Golpe t={t} t0={w.mas - 0.03} size={150} color={NAR}>MÁS DÍAS?</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 720, display: 'grid', gridTemplateColumns: 'repeat(7, 100px)', gap: 16 }}>
        {Array.from({ length: 28 }, (_, k) => {
          const on = t >= w.dias + k * (B / 4);
          const a = on ? sp(t, w.dias + k * (B / 4), 12, 220) : 0;
          return <div key={k} style={{ width: 100, height: 100, borderRadius: 18, border: `5px solid ${TIN}`, background: k % 7 >= 4 && on ? NAR : on ? TIN : 'transparent', transform: `scale(${0.6 + 0.4 * a})`, opacity: 0.25 + 0.75 * a }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 6. EN AVIÓN: el avión cruza la pantalla con su estela */
const Avion: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = c.w.avion - 0.03;
  const q = interpolate(t, [t0 - 0.25, t0 + 0.9], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.2, 0.2, 1) });
  const x = -300 + q * 1700, y = 1250 - q * 700;
  const [sx, sy] = temblor(t, t0, 26);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <Fondo t={t} base={TIN} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M-300 1250 L${x} ${y}`} stroke={BLANCO} strokeWidth={10} strokeDasharray="40 30" strokeLinecap="round" opacity={0.5} />
        <g transform={`translate(${x} ${y}) rotate(-24) scale(3.2)`}>
          <path d="M-46 0 L40 -6 Q56 -2 40 6 L-46 4 Z" fill="#fff" stroke={TIN} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-4 -2 L-26 -34 L-12 -34 L16 -3 Z M-4 4 L-22 30 L-9 30 L14 5 Z" fill={NAR} stroke={TIN} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-44 0 L-54 -18 L-44 -18 L-34 -2 Z" fill={NAR} stroke={TIN} strokeWidth={3} strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={200} color={BLANCO} origen="center center" desde={2.6}>EN AVIÓN</Golpe>
      </div>
    </AbsoluteFill>
  );
};

/* 8. DE 2 A 4 DÍAS */
const Dias: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const [sx, sy] = temblor(t, w.dias2 - 0.03, 22);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <div style={{ position: 'absolute', left: M, top: 420 }}><Golpe t={t} t0={w.de3 - 0.05} size={110} color={TIN}>DE</Golpe></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 40 }}>
        {t >= w.dos - 0.08 && <Slot n="2" t={t} t0={w.dos - 0.08} dur={0.35} size={400} color={TIN} />}
        {t >= w.a2 - 0.03 && <div style={{ paddingBottom: 80 }}><Golpe t={t} t0={w.a2 - 0.03} size={130} color={TIN} desde={1.6}>A</Golpe></div>}
        {t >= w.cuatro2 - 0.08 && <Slot n="4" t={t} t0={w.cuatro2 - 0.08} dur={0.35} size={400} color={NAR} />}
      </div>
      {t >= w.dias2 - 0.03 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1010, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, color: PAPEL, background: TIN, padding: '10px 60px 26px', borderRadius: 26, letterSpacing: -6, transform: `rotate(-3deg) scale(${slam(t, w.dias2 - 0.03, 2.4)})`, filter: rgb(t, w.dias2 - 0.03, 14) }}>DÍAS</div>
      </div>}
    </AbsoluteFill>
  );
};

/* 9. CADA ESCAPADA: el celular con /escapadas/en-avion, tarjetas reales y qué te dice cada una */
const AvionSitio: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.cada - 0.03, t1 = T(57);
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [1250, 0], { ...clamp, easing: EXPO });
  const sale = sal(t, t1 - 0.15, 0.2);
  const scroll = interpolate(t, [t0, t1], [1200, 3600], { ...clamp, easing: EXPO });
  const tarjetas = [{ src: 'k-b1.png', at: w.escapada, x: -60, y: 0, r: -4 }, { src: 'k-b2.png', at: w.dice, x: 60, y: 260, r: 4 }, { src: 'k-b3.png', at: w.cuanto - 0.2, x: -40, y: 520, r: -3 }];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra - sale * 1300}px)` }}>
      <Fondo t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 150 }}>
        <Golpe t={t} t0={t0} size={112} color={BLANCO}>CADA</Golpe>
        <Golpe t={t} t0={w.escapada - 0.03} size={112} color={NAR}>ESCAPADA</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 420, display: 'flex', gap: 22 }}>
        <Chip t={t} t0={w.cuanto - 0.03} size={44} rot={-2}>CUÁNTO TARDÁS</Chip>
        <Chip t={t} t0={w.que - 0.03} size={44} rot={2} bg={NAR}>QUÉ HACER</Chip>
      </div>
      <div style={{ position: 'absolute', left: 540 - 200, top: 640, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${12 - 6 * Math.sin(t * 1.6)}deg) rotateX(5deg)` }}><Celular src="k-l-avion.jpg" nav="m-nav-escapadas.png" y={scroll} w={360} /></div>
      </div>
      {tarjetas.map((tj, i) => {
        const ta = tj.at - 0.03;
        if (t < ta) return null;
        const s = sp(t, ta, 11, 170);
        return <div key={i} style={{ position: 'absolute', left: 540 - 400 + tj.x * s, top: 660 + tj.y, width: 800, transform: `scale(${0.3 + 0.7 * s}) rotate(${tj.r * s}deg)`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 34px 80px rgba(0,0,0,0.6)', border: `6px solid ${i === 1 ? SOL : '#fff'}`, background: '#fff', filter: rgb(t, ta, 10) }}>
          <Img src={staticFile(tj.src)} style={{ width: '100%', display: 'block' }} />
        </div>;
      })}
    </AbsoluteFill>
  );
};

/* 10. SIN CUENTA / SIN VUELTAS (con fotos de escapadas) */
const PARED = ['e2-glaciar.jpg', 'e2-pueblo-v.jpg', 'e2-catarata.jpg', 'e2-laguna.jpg', 'e2-montana.jpg', 'e2-rio.jpg', 'e2-quebrada.jpg', 'e2-llao.jpg', 'e2-campo.jpg'];
const Sin: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(57), t1 = c.w.sin2 - 0.03;
  const form = sp(t, t0 - 0.05, 13, 150);
  const tx = c.w.cuenta;
  const x1 = ent(t, tx, 0.12), x2 = ent(t, tx + 0.06, 0.12);
  const cae = sal(t, T(58.2), 0.3);
  const [sx, sy] = temblor(t, t < t1 ? tx : t1, 28);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      {t < t1 ? (
        <AbsoluteFill style={{ background: PAPEL }}>
          <div style={{ position: 'absolute', left: 170, top: 640, width: 740, transform: `translateY(${(1 - form) * 1200 + cae * 1700}px) rotate(${cae * 28 - 4}deg)`, background: '#fff', borderRadius: 36, padding: '50px 56px', boxShadow: '0 40px 90px rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 58, color: TIN, letterSpacing: -2, marginBottom: 30 }}>Crear cuenta</div>
            {['Email', 'Contraseña', 'Repetir contraseña'].map((l) => <div key={l} style={{ border: '4px solid #d9d4cc', borderRadius: 18, padding: '20px 26px', marginBottom: 20, fontFamily: F, fontWeight: 600, fontSize: 36, color: '#9a948b' }}>{l}</div>)}
            <div style={{ background: '#d9d4cc', borderRadius: 18, padding: '22px 0', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 38, color: '#fff' }}>Registrarme</div>
            <svg width={740} height={640} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={-30} y1={-30} x2={-30 + 800 * x1} y2={-30 + 700 * x1} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
              <line x1={770} y1={-30} x2={770 - 800 * x2} y2={-30 + 700 * x2} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: M, top: 250 }}><Golpe t={t} t0={t0} size={150} desde={2.6} color={TIN}>SIN</Golpe><Golpe t={t} t0={tx - 0.03} size={150} color={NAR} desde={2.6}>CUENTA.</Golpe></div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: TIN }}>
          {PARED.map((p, i) => {
            const tt = t1 + i * (B / 4);
            const a = sp(t, tt, 13, 220);
            const cx = (i % 3) * 360, cy = Math.floor(i / 3) * 640;
            return <div key={i} style={{ position: 'absolute', left: cx + 6, top: cy + 6, width: 348, height: 628, overflow: 'hidden', borderRadius: 22, transform: `scale(${a}) rotate(${(1 - a) * (i % 2 ? 12 : -12)}deg)` }}><Foto src={p} z={1.15 - 0.1 * ent(t, tt, 1.2)} style={{ objectPosition: POS[p] ?? '50% 50%' }} /></div>;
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

/* 11. Marca: globo + palabra; Albus se va de escapada con su valija */
const Marca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(62);
  const g = sp(t, t0, 9, 160);
  const tw = c.w.hagamos - 0.03;
  const p = ent(t, tw, 0.3);
  const W = 860, H = (W * WORDMARK_HEIGHT) / WORDMARK_WIDTH;
  const [sx, sy] = temblor(t, tw, 18);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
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
      <div style={{ position: 'absolute', left: 0, top: 960 }}><AlbusAccion accion="valija" W={1080} H={480} S={300} desde={Math.round(tw * FPS) + 4} /></div>
    </AbsoluteFill>
  );
};

/* 12. Cierre: revelado circular y la web que se escribe sola */
const Cierre: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(67);
  const url = 'chehagamos.com';
  const tc = c.w.chehagamos - 0.05;
  const n = Math.max(0, Math.min(url.length, Math.floor((t - tc) / 0.045)));
  const pill = sp(t, t0 + 0.1, 12, 160);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', clipPath: `circle(${logz(20, 2300, ent(t, t0, 0.4))}px at 540px 590px)` }}>
      <div style={{ position: 'absolute', left: M, top: 420 }}>
        <Golpe t={t} t0={T(67.5)} size={118} color={TIN}>TU PRÓXIMA</Golpe>
        <Golpe t={t} t0={T(68)} size={118} color={NAR}>ESCAPADA,</Golpe>
        <Golpe t={t} t0={T(68.5)} size={118} color={TIN}>AL TOQUE</Golpe>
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

const Visual: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = c.w;
  const fase = (t % B) / B, enBarra = Math.round(t / B) % 4 === 0;
  const pump = 1 + (t >= T(10) && t < T(67) ? (enBarra ? 0.03 : 0.014) : 0.008) * Math.exp(-fase * 9);
  const auto: Item[] = [{ t: 'PUEBLOS', f: 'e2-pueblo-v.jpg', pos: '50% 50%', at: w.pueblos - 0.03 }, { t: 'LAGUNAS', f: 'e2-laguna.jpg', at: w.lagunas - 0.03 }, { t: 'RÍOS', f: 'e2-rio.jpg', at: w.rios - 0.03 }, { t: 'CAMPO', f: 'e2-campo.jpg', pos: '80% 50%', at: w.campo - 0.03 }];
  const lejos: Item[] = [{ t: 'MONTAÑAS', f: 'e2-montana.jpg', pos: '78% 50%', at: w.montanas - 0.03 }, { t: 'GLACIARES', f: 'e2-glaciar.jpg', pos: '40% 50%', at: w.glaciares - 0.03 }, { t: 'CATARATAS', f: 'e2-catarata.jpg', at: w.cataratas - 0.03 }, { t: 'QUEBRADAS', f: 'e2-quebrada.jpg', pos: '55% 50%', at: w.quebradas - 0.03 }];
  return (
    <AbsoluteFill style={{ background: '#000', transform: `scale(${pump})` }}>
      {t < T(10) && <Gancho t={t} c={c} />}
      {t >= T(10) && t < w.pueblos - 0.03 && <Escapate t={t} c={c} />}
      {t >= w.pueblos - 0.03 && t < w.menos - 0.08 && <Latigo t={t} items={auto} />}
      {t >= w.menos - 0.08 && t < T(29.5) + 0.18 && <Auto t={t} c={c} />}
      {t >= T(29.5) - 0.12 && t < w.avion - 0.03 && <MasDias t={t} c={c} />}
      {t >= w.avion - 0.03 && t < w.montanas - 0.03 && <Avion t={t} c={c} />}
      {t >= w.montanas - 0.03 && t < w.de3 - 0.05 && <Latigo t={t} items={lejos} />}
      {t >= w.de3 - 0.05 && t < w.cada - 0.03 && <Dias t={t} c={c} />}
      {t >= w.cada - 0.03 && t < T(57) && <AvionSitio t={t} c={c} />}
      {t >= T(57) && t < T(62) && <Sin t={t} c={c} />}
      {t >= T(62) && t < T(67.5) && <Marca t={t} c={c} />}
      {t >= T(67) && <Cierre t={t} c={c} />}
    </AbsoluteFill>
  );
};

/* ---------- Montaje ---------- */
export const MarcaEscapadas: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fr = (s: number) => Math.round(s * FPS);
  const w = c.w;
  const golpes = [0, w.finde, w.largo, w.adonde, w.ir, T(10), w.de, w.pueblos, w.lagunas, w.rios, w.campo, w.cuatro, w.horas, w.auto, T(29.5), w.mas, w.avion, w.montanas, w.glaciares, w.cataratas, w.quebradas, w.dos, w.cuatro2, w.dias2, w.cada, w.escapada, T(57), w.cuenta, w.sin2, w.hagamos, T(67.5), T(68), T(68.5)];
  const whoosh = [T(8), w.lagunas - 0.15, w.rios - 0.15, w.campo - 0.15, T(24.3), T(29.3), w.avion - 0.35, w.glaciares - 0.15, w.cataratas - 0.15, w.quebradas - 0.15, w.cada - 0.2, T(56.8), T(61.8), T(66.9)];
  const pops = [T(25.5), T(26.5), T(27.5), w.escapada, w.dice, w.cuanto - 0.2, w.cuanto, w.que, ...Array.from({ length: 9 }, (_, i) => w.sin2 + i * B * 0.25)];
  const corte = (x: number) => ((x >= T(9.4) && x < T(10)) || (x >= w.avion - 0.33 && x < w.avion - 0.03) ? 0 : 1);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CameraMotionBlur shutterAngle={180} samples={7}><Visual c={c} /></CameraMotionBlur>
      <Destello t={t} en={[T(10), w.avion, T(57), T(62)]} />
      <Grano f={f} />
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(t, [T(10), T(10) + 0.03, T(10) + 0.12], [0, 0.9, 0], clamp) }} />
      <Subtitulos c={c} t={t} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Audio src={staticFile(c.musica)} startFrom={fr(c.musicaDesde)} volume={(x) => { const tt = x / FPS; return corte(tt) * (tt > c.fin2 - 0.9 ? Math.max(0, (c.fin2 - tt) / 0.9) : 1); }} />
      <Sequence from={fr(T(6.5))} durationInFrames={fr(T(10) - T(6.5))}><Audio src={staticFile('subida.wav')} volume={0.55} /></Sequence>
      {golpes.map((x, i) => <Sequence key={'g' + i} from={fr(x)}><Audio src={staticFile('golpe.wav')} volume={i === 0 || x === T(10) ? 0.9 : 0.42} /></Sequence>)}
      {whoosh.map((x, i) => <Sequence key={'w' + i} from={fr(x)}><Audio src={staticFile('whoosh.wav')} volume={0.5} /></Sequence>)}
      {pops.map((x, i) => <Sequence key={'p' + i} from={fr(x)}><Audio src={staticFile('pop.wav')} volume={0.4} /></Sequence>)}
      <Sequence from={fr(w.cuenta)}><Audio src={staticFile('sello.wav')} volume={0.7} /></Sequence>
      {Array.from({ length: 14 }, (_, i) => <Sequence key={'k' + i} from={fr(w.chehagamos - 0.05 + i * 0.045)}><Audio src={staticFile('tic.wav')} volume={0.3} /></Sequence>)}
    </AbsoluteFill>
  );
};
