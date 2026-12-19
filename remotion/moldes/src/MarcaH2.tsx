/**
 * Formato 14, pieza 2 «Escapadas», versión HORIZONTAL 16:9 para YouTube (pedido del 16/12/2026). Misma voz, mismos
 * golpes y mismas escenas que el vertical (`Marca2.tsx`), rearmadas para 1920×1080: texto a la izquierda, celular y
 * tarjetas a la derecha, nada importante debajo de y=880 (ahí van los subtítulos). La cortina arranca en el golpe 26 del
 * tema (`DESDE_H` en Root): el corte de bajo del tema cae en la subida y su drop, en «Escapate». Ficha:
 * piezas/marca-02-escapadas.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { WORDMARK_CHE, WORDMARK_REST, WORDMARK_WIDTH, WORDMARK_HEIGHT } from './wordmark';
import { B, T, FPS, EXPO, IN, BUBBLE, PAPEL, ent, sal, logz, sp, slam, rgb, temblor, Foto, Celular, Slot, Golpe, Chip, Destello, Subtitulos, type CorteM } from './Marca';

const W = 1920, H = 1080, M = 120;
const BLANCO = '#f5f5f7';
const SOMBRA = '0 6px 28px rgba(0,0,0,0.55)';
// Encuadres horizontales: el pueblo usa la foto original con el cielo y la iglesia (las personas quedan fuera, abajo)
const POS: Record<string, string> = { 'e2-pueblo.jpg': '50% 0%', 'e2-montana.jpg': '60% 45%', 'e2-campo.jpg': '70% 55%', 'e2-ushuaia.jpg': '55% 50%' };

const FondoH: React.FC<{ t: number; base?: string }> = ({ t, base = '#0e0f12' }) => (
  <AbsoluteFill style={{ background: base, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: -420 + 160 * Math.sin(t / 2.2), top: -620 + 120 * Math.cos(t / 2.6), background: 'radial-gradient(circle, rgba(255,74,28,0.32) 0%, rgba(255,74,28,0) 62%)' }} />
    <div style={{ position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: 1000 + 140 * Math.cos(t / 3), top: 60 + 150 * Math.sin(t / 2.4), background: 'radial-gradient(circle, rgba(255,194,26,0.16) 0%, rgba(255,194,26,0) 62%)' }} />
  </AbsoluteFill>
);

const GranoH: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.13, pointerEvents: 'none' }}>
    <svg width={W} height={H}><filter id={'grh2' + (f % 6)}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /></filter><rect width={W} height={H} filter={`url(#grh2${f % 6})`} /></svg>
  </AbsoluteFill>
);

/* Látigo de fotos a pantalla completa con una etiqueta por palabra */
type Item = { t: string; f: string; at: number };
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
        return <AbsoluteFill key={j} style={{ transform: `translateX(${enX + saleX}px)` }}><Foto src={k.f} z={logz(1.22, 1.04, ent(t, tin, B * 2))} style={{ objectPosition: POS[k.f] ?? '50% 50%' }} /></AbsoluteFill>;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.5) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', transform: `rotate(${i % 2 ? 3 : -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 130, color: TIN, background: '#fff', padding: '18px 64px 30px', borderRadius: 130, letterSpacing: -4, transform: `scale(${slam(t, items[i].at, 1.7)})`, filter: rgb(t, items[i].at, 12), boxShadow: `0 24px 0 ${NAR}` }}>{items[i].t}</div>
      </div>
    </AbsoluteFill>
  );
};

/* 1. Gancho: fotos de escapadas al golpe, ¡CHE! → ¿FINDE LARGO? → ¿ADÓNDE IR? y la cámara acelera hacia el drop */
const STROBE = ['e2-llao.jpg', 'e2-quebrada.jpg', 'e2-catarata.jpg', 'e2-laguna.jpg', 'e2-glaciar.jpg', 'e2-pueblo.jpg', 'e2-montana.jpg', 'e2-rio.jpg', 'e2-mendoza.jpg', 'e2-ushuaia.jpg'];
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
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.25) 65%, rgba(0,0,0,0.1) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${logz(1, 1.35, vuela)})`, transformOrigin: '600px 470px' }}>
        {t < w.finde - 0.03
          ? <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={340} origen="center center" desde={3}>¡CHE!</Golpe></div>
          : t < w.adonde - 0.03
            ? <div style={{ position: 'absolute', left: M, top: 300, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.finde - 0.03} size={210}>¿FINDE</Golpe>
                <Golpe t={t} t0={w.largo - 0.03} size={210} color={NAR}>LARGO?</Golpe>
              </div>
            : <div style={{ position: 'absolute', left: M, top: 300, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.adonde - 0.03} size={210}>¿ADÓNDE</Golpe>
                <Golpe t={t} t0={w.ir - 0.03} size={210} color={NAR}>IR?</Golpe>
              </div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2. DROP: ESCAPATE en papel con la ruta que corre a lo ancho */
const Escapate: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(10);
  const [sx, sy] = temblor(t, t0, 34);
  const v = (t - t0) * 2600;
  const ruta = ent(t, t0 + 0.05, 0.35);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={270} color={TIN} origen="center center" desde={2.8}>ESCAPATE</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={c.w.de - 0.03} size={110} color={NAR} origen="center center" desde={1.7}>DE BUENOS AIRES</Golpe>
      </div>
      <div style={{ position: 'absolute', left: -60, top: 640, width: W + 120, height: 190, background: TIN, transform: `translateX(${(1 - ruta) * -(W + 120)}px) skewY(-3deg)` }}>
        {Array.from({ length: 16 }, (_, k) => <div key={k} style={{ position: 'absolute', top: 83, left: ((k * 240 - v) % 3840 + 3840) % 3840 - 480, width: 140, height: 24, borderRadius: 12, background: SOL }} />)}
      </div>
    </AbsoluteFill>
  );
};

/* Tarjetas reales que saltan a la derecha del celular */
type Tj = { src: string; at: number; y: number; r: number };
const Tarjetas: React.FC<{ t: number; tjs: Tj[]; x: number }> = ({ t, tjs, x }) => (
  <>{tjs.map((tj, i) => {
    if (t < tj.at) return null;
    const s = sp(t, tj.at, 11, 170);
    return <div key={i} style={{ position: 'absolute', left: x + (1 - s) * 260, top: tj.y, width: 440, transform: `scale(${0.3 + 0.7 * s}) rotate(${tj.r * s}deg)`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.6)', border: `6px solid ${i === 1 ? SOL : '#fff'}`, background: '#fff', filter: rgb(t, tj.at, 10) }}>
      <Img src={staticFile(tj.src)} style={{ width: '100%', display: 'block' }} />
    </div>;
  })}</>
);

/* 4. A MENOS DE 4 HORAS EN AUTO → el celular con /escapadas y tres tarjetas reales */
const Auto: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const tc = T(24.5), t1 = T(29.5);
  const sube = ent(t, tc, 0.4);
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -2100], { ...clamp, easing: IN });
  const scroll = interpolate(t, [tc, t1], [700, 1700], { ...clamp, easing: EXPO });
  const tarjetas: Tj[] = [{ src: 'k-c1.png', at: T(25.5), y: 70, r: -4 }, { src: 'k-c2.png', at: T(26.5), y: 340, r: 3 }, { src: 'k-c3.png', at: T(27.5), y: 600, r: -2 }];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${sale}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: logz(250, 150, sube), transform: `scale(${1 - 0.12 * sube})`, transformOrigin: 'left top' }}>
        <Golpe t={t} t0={w.menos - 0.08} size={100} color={BLANCO} desde={1.6}>A MENOS DE</Golpe>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26 }}>
          {t >= w.cuatro - 0.08 && <Slot n="4" t={t} t0={w.cuatro - 0.08} dur={0.5} size={360} color={NAR} />}
          <div style={{ paddingBottom: 44 }}><Golpe t={t} t0={w.horas - 0.03} size={160} color={BLANCO} desde={1.8}>HORAS</Golpe></div>
        </div>
        <div style={{ marginTop: 18 }}><Chip t={t} t0={w.auto - 0.03} size={74} rot={-3}>EN AUTO</Chip></div>
      </div>
      {t >= tc && <div style={{ position: 'absolute', left: 930, top: 60 + (1 - sube) * 1100, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${-12 + 6 * Math.sin(t * 1.6)}deg) rotateX(5deg)` }}><Celular src="k-l-esc.jpg" nav="m-nav-escapadas.png" y={scroll} w={340} /></div>
      </div>}
      <Tarjetas t={t} tjs={tarjetas} x={1380} />
    </AbsoluteFill>
  );
};

/* 5. ¿TENÉS MÁS DÍAS? — un almanaque que se pinta al golpe */
const MasDias: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = T(29.5);
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [2100, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translateX(${entra}px)` }}>
      <div style={{ position: 'absolute', left: M, top: 260 }}>
        <Golpe t={t} t0={w.tenes - 0.03} size={170} color={TIN}>¿TENÉS</Golpe>
        <Golpe t={t} t0={w.mas - 0.03} size={170} color={NAR}>MÁS DÍAS?</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 1170, top: 250, display: 'grid', gridTemplateColumns: 'repeat(7, 82px)', gap: 14 }}>
        {Array.from({ length: 28 }, (_, k) => {
          const on = t >= w.dias + k * (B / 4);
          const a = on ? sp(t, w.dias + k * (B / 4), 12, 220) : 0;
          return <div key={k} style={{ width: 82, height: 82, borderRadius: 16, border: `5px solid ${TIN}`, background: k % 7 >= 4 && on ? NAR : on ? TIN : 'transparent', transform: `scale(${0.6 + 0.4 * a})`, opacity: 0.25 + 0.75 * a }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 6. EN AVIÓN: el avión cruza la pantalla a lo ancho con su estela */
const Avion: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = c.w.avion - 0.03;
  const q = interpolate(t, [t0 - 0.25, t0 + 0.9], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.2, 0.2, 1) });
  const x = -300 + q * 2500, y = 900 - q * 760;
  const [sx, sy] = temblor(t, t0, 26);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <FondoH t={t} base={TIN} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M-300 900 L${x} ${y}`} stroke={BLANCO} strokeWidth={10} strokeDasharray="40 30" strokeLinecap="round" opacity={0.5} />
        <g transform={`translate(${x} ${y}) rotate(-17) scale(3.2)`}>
          <path d="M-46 0 L40 -6 Q56 -2 40 6 L-46 4 Z" fill="#fff" stroke={TIN} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-4 -2 L-26 -34 L-12 -34 L16 -3 Z M-4 4 L-22 30 L-9 30 L14 5 Z" fill={NAR} stroke={TIN} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-44 0 L-54 -18 L-44 -18 L-34 -2 Z" fill={NAR} stroke={TIN} strokeWidth={3} strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={250} color={BLANCO} origen="center center" desde={2.6}>EN AVIÓN</Golpe>
      </div>
    </AbsoluteFill>
  );
};

/* 8. DE 2 A 4 DÍAS, en una sola línea */
const Dias: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const [sx, sy] = temblor(t, w.dias2 - 0.03, 22);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 44 }}>
        <div style={{ paddingBottom: 70, width: 210 }}><Golpe t={t} t0={w.de3 - 0.05} size={130} color={TIN}>DE</Golpe></div>
        <div style={{ width: 250 }}>{t >= w.dos - 0.08 && <Slot n="2" t={t} t0={w.dos - 0.08} dur={0.35} size={440} color={TIN} />}</div>
        <div style={{ paddingBottom: 70, width: 110 }}>{t >= w.a2 - 0.03 && <Golpe t={t} t0={w.a2 - 0.03} size={130} color={TIN} desde={1.6}>A</Golpe>}</div>
        <div style={{ width: 250 }}>{t >= w.cuatro2 - 0.08 && <Slot n="4" t={t} t0={w.cuatro2 - 0.08} dur={0.35} size={440} color={NAR} />}</div>
      </div>
      {t >= w.dias2 - 0.03 && <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 1, color: PAPEL, background: TIN, padding: '10px 70px 26px', borderRadius: 26, letterSpacing: -6, transform: `rotate(-3deg) scale(${slam(t, w.dias2 - 0.03, 2.4)})`, filter: rgb(t, w.dias2 - 0.03, 14) }}>DÍAS</div>
      </div>}
    </AbsoluteFill>
  );
};

/* 9. CADA ESCAPADA: el celular con /escapadas/en-avion, tarjetas reales y qué te dice cada una */
const AvionSitio: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.cada - 0.03, t1 = T(57);
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [2100, 0], { ...clamp, easing: EXPO });
  const sale = sal(t, t1 - 0.15, 0.2);
  const scroll = interpolate(t, [t0, t1], [1200, 3600], { ...clamp, easing: EXPO });
  const tarjetas: Tj[] = [{ src: 'k-b1.png', at: w.escapada - 0.03, y: 110, r: -4 }, { src: 'k-b2.png', at: w.dice - 0.03, y: 360, r: 3 }, { src: 'k-b3.png', at: w.cuanto - 0.23, y: 590, r: -2 }];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra - sale * 2100}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 170 }}>
        <Golpe t={t} t0={t0} size={150} color={BLANCO}>CADA</Golpe>
        <Golpe t={t} t0={w.escapada - 0.03} size={150} color={NAR}>ESCAPADA</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 28 }}>
        <Chip t={t} t0={w.cuanto - 0.03} size={58} rot={-2}>CUÁNTO TARDÁS</Chip>
        <Chip t={t} t0={w.que - 0.03} size={58} rot={2} bg={NAR}>QUÉ HACER</Chip>
      </div>
      <div style={{ position: 'absolute', left: 1010, top: 60, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${12 - 6 * Math.sin(t * 1.6)}deg) rotateX(5deg)` }}><Celular src="k-l-avion.jpg" nav="m-nav-escapadas.png" y={scroll} w={340} /></div>
      </div>
      <Tarjetas t={t} tjs={tarjetas} x={1420} />
    </AbsoluteFill>
  );
};

/* 10. SIN CUENTA / SIN VUELTAS (pared de fotos de escapadas) */
const PARED = ['e2-glaciar.jpg', 'e2-pueblo.jpg', 'e2-catarata.jpg', 'e2-laguna.jpg', 'e2-montana.jpg', 'e2-rio.jpg', 'e2-quebrada.jpg', 'e2-llao.jpg', 'e2-campo.jpg'];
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
          <div style={{ position: 'absolute', left: 1040, top: 130, width: 700, transform: `translateY(${(1 - form) * 1100 + cae * 1300}px) rotate(${cae * 28 - 4}deg)`, background: '#fff', borderRadius: 36, padding: '46px 52px', boxShadow: '0 40px 90px rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, letterSpacing: -2, marginBottom: 28 }}>Crear cuenta</div>
            {['Email', 'Contraseña', 'Repetir contraseña'].map((l) => <div key={l} style={{ border: '4px solid #d9d4cc', borderRadius: 18, padding: '18px 24px', marginBottom: 18, fontFamily: F, fontWeight: 600, fontSize: 34, color: '#9a948b' }}>{l}</div>)}
            <div style={{ background: '#d9d4cc', borderRadius: 18, padding: '20px 0', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff' }}>Registrarme</div>
            <svg width={700} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={-30} y1={-30} x2={-30 + 760 * x1} y2={-30 + 660 * x1} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
              <line x1={730} y1={-30} x2={730 - 760 * x2} y2={-30 + 660 * x2} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: M, top: 280 }}><Golpe t={t} t0={t0} size={190} desde={2.6} color={TIN}>SIN</Golpe><Golpe t={t} t0={tx - 0.03} size={190} color={NAR} desde={2.6}>CUENTA.</Golpe></div>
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
          <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: NAR, padding: '22px 56px 36px', borderRadius: 26, transform: `rotate(-3deg) scale(${slam(t, t1, 2.4)})`, filter: rgb(t, t1, 14) }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 170, lineHeight: 0.95, letterSpacing: -7, color: TIN, whiteSpace: 'nowrap' }}>SIN VUELTAS.</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 11. Marca: globo + palabra a la izquierda; Albus se va de escapada con su valija a la derecha */
const Marca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(62);
  const g = sp(t, t0, 9, 160);
  const tw = c.w.hagamos - 0.03;
  const p = ent(t, tw, 0.3);
  const WW = 900, HH = (WW * WORDMARK_HEIGHT) / WORDMARK_WIDTH;
  const [sx, sy] = temblor(t, tw, 18);
  const cx = 640;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <FondoH t={t} base={TIN} />
      <div style={{ position: 'absolute', left: cx - 150, top: 150, transform: `scale(${g}) rotate(${(1 - g) * -40}deg)` }}>
        <svg viewBox="0 0 32 32" width={300} height={300}>
          <path d={BUBBLE} fill={NAR} />
          {[10.5, 16, 21.5].map((x, i) => { const q = ((t - t0) / B - i / 3) % 1; const up = t < tw && q >= 0 && q < 0.35 ? Math.sin((q / 0.35) * Math.PI) * 2.4 : 0; return <circle key={i} cx={x} cy={14.8 - up} r={2.1} fill={TIN} />; })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: cx - WW / 2, top: 510, width: WW, height: HH + 24, overflow: 'hidden' }}>
        <svg viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`} width={WW} height={HH} style={{ transform: `translateY(${(1 - p) * 115}%)` }}>
          <path d={WORDMARK_CHE} fill={NAR} /><path d={WORDMARK_REST} fill="#fff" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 1120, top: 300 }}><AlbusAccion accion="valija" W={720} H={540} S={330} desde={Math.round(tw * FPS) + 4} /></div>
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
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', clipPath: `circle(${logz(20, 2400, ent(t, t0, 0.4))}px at 960px 420px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 34 }}>
          <Golpe t={t} t0={T(67.5)} size={124} color={TIN} origen="center center">TU PRÓXIMA</Golpe>
          <Golpe t={t} t0={T(68)} size={124} color={NAR} origen="center center">ESCAPADA,</Golpe>
        </div>
        <Golpe t={t} t0={T(68.5)} size={124} color={TIN} origen="center center">AL TOQUE</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 960 - 520, width: 1040, top: 450, height: 170, background: '#fff', borderRadius: 90, display: 'flex', alignItems: 'center', padding: '0 54px', boxShadow: `0 22px 0 ${TIN}`, border: `5px solid ${TIN}`, transform: `scale(${pill})` }}>
        <svg viewBox="0 0 32 32" width={96} height={96} style={{ marginRight: 28 }}><path d={BUBBLE} fill={NAR} />{[10.5, 16, 21.5].map((x) => <circle key={x} cx={x} cy={14.8} r={2.1} fill="#fff" />)}</svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 1, letterSpacing: -3, color: TIN, display: 'flex', alignItems: 'center' }}>
          {url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
          <span style={{ display: 'inline-block', width: 8, height: 90, marginLeft: 6, background: NAR, verticalAlign: 'middle', opacity: Math.floor(t * 4) % 2 ? 1 : 0.15 }} />
        </div>
      </div>
      {n >= url.length && <div style={{ position: 'absolute', left: 0, right: 0, top: 710, display: 'flex', justifyContent: 'center' }}><Chip t={t} t0={tc + url.length * 0.045 + 0.1} bg={TIN} color={PAPEL} size={52} rot={2}>SIN REGISTRARTE · GRATIS</Chip></div>}
    </AbsoluteFill>
  );
};

const Visual: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = c.w;
  const fase = (t % B) / B, enBarra = Math.round(t / B) % 4 === 0;
  const pump = 1 + (t >= T(10) && t < T(67) ? (enBarra ? 0.03 : 0.014) : 0.008) * Math.exp(-fase * 9);
  const auto: Item[] = [{ t: 'PUEBLOS', f: 'e2-pueblo.jpg', at: w.pueblos - 0.03 }, { t: 'LAGUNAS', f: 'e2-laguna.jpg', at: w.lagunas - 0.03 }, { t: 'RÍOS', f: 'e2-rio.jpg', at: w.rios - 0.03 }, { t: 'CAMPO', f: 'e2-campo.jpg', at: w.campo - 0.03 }];
  const lejos: Item[] = [{ t: 'MONTAÑAS', f: 'e2-montana.jpg', at: w.montanas - 0.03 }, { t: 'GLACIARES', f: 'e2-glaciar.jpg', at: w.glaciares - 0.03 }, { t: 'CATARATAS', f: 'e2-catarata.jpg', at: w.cataratas - 0.03 }, { t: 'QUEBRADAS', f: 'e2-quebrada.jpg', at: w.quebradas - 0.03 }];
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

/* ---------- Montaje: mismos efectos y voces que el vertical; la cortina entra desde el golpe 26 del tema ---------- */
export const MarcaEscapadasH: React.FC<{ c: CorteM }> = ({ c }) => {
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
      <GranoH f={f} />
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
