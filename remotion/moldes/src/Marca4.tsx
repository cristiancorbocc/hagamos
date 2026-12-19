/**
 * Formato 14, pieza 4: «El Mapa» (17/12/2026, 22:00). Misma columna que la pieza 3 (la Agenda): gancho al golpe,
 * drop en «mapa» (golpe 12), látigo de fotos, celular con capturas reales de /mapa (17/12), SIN CUENTA / SIN VUELTAS,
 * marca con Albus y cierre con la web. Ficha: piezas/marca-04-mapa.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { NAR, TIN, SOL, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { WORDMARK_CHE, WORDMARK_REST, WORDMARK_WIDTH, WORDMARK_HEIGHT } from './wordmark';
import { B, T, FPS, M, EXPO, IN, BUBBLE, PAPEL, ent, sal, logz, sp, slam, rgb, temblor, Foto, Celular, Golpe, Chip, Fondo, Destello, Grano, Subtitulos, type CorteM } from './Marca';
import { F } from './Comercial2';

const BLANCO = '#f5f5f7';
const SOMBRA = '0 6px 28px rgba(0,0,0,0.55)';
const NAV = 'q-nav.png';
/* El celular termina arriba de los subtítulos (dueño: nada se pisa) */
const WP = 392, TOPC = 520, XC = 540 - WP / 2 - 16, K = WP / 390;

/* Látigo de fotos con una etiqueta por palabra */
type Item = { t: string; f: string; pos?: string; at: number };
const Latigo: React.FC<{ t: number; items: Item[] }> = ({ t, items }) => {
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
      <div style={{ position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', transform: `rotate(${i % 2 ? 3 : -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 124, color: TIN, background: '#fff', padding: '20px 60px 30px', borderRadius: 120, letterSpacing: -4, whiteSpace: 'nowrap', transform: `scale(${slam(t, items[i].at, 1.7)})`, filter: rgb(t, items[i].at, 12), boxShadow: `0 24px 0 ${NAR}` }}>{items[i].t}</div>
      </div>
    </AbsoluteFill>
  );
};

/* 1. Gancho: fotos de la ciudad al golpe, ¡CHE! → ¿QUÉ HAY PARA HACER → CERCA TUYO? y la cámara acelera al drop */
const STROBE = ['p16/pm1.jpg', 'p16/cor3.jpg', 'a-sax.jpg', 'floralis.jpg', 's-pue1.jpg', 'p16/ros3.jpg', 'p16/cerv2.jpg', 'p16/dor1.jpg', 'p16/cor7.jpg', 'p16/rex2.jpg'];
const POS: Record<string, string> = { 'p16/dor1.jpg': '50% 20%', 'p16/cerv2.jpg': '50% 40%', 's-pue1.jpg': '40% 50%' };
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
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.6) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${logz(1, 1.35, vuela)})`, transformOrigin: '540px 760px' }}>
        {t < w.que - 0.03
          ? <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={330} origen="center center" desde={3}>¡CHE!</Golpe></div>
          : t < w.cerca - 0.03
            ? <div style={{ position: 'absolute', left: M, top: 560, textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.que - 0.03} size={128}>¿QUÉ HAY</Golpe>
                <Golpe t={t} t0={w.hacer - 0.03} size={128} color={NAR}>PARA HACER</Golpe>
              </div>
            : <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', textShadow: SOMBRA }}>
                <Golpe t={t} t0={w.cerca - 0.03} size={210} color={SOL} origen="center center" desde={2.6}>CERCA</Golpe>
                <Golpe t={t} t0={w.tuyo - 0.03} size={210} color={SOL} origen="center center" desde={2.6}>TUYO?</Golpe>
              </div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2. DROP: EL MAPA en papel; una grilla de calles que se dibuja y pines que caen al golpe */
const PINES: [number, number][] = [[230, 1150], [610, 1090], [820, 1260], [390, 1350], [700, 1420], [180, 1500], [930, 1110], [520, 1560]];
const Mapa: React.FC<{ t: number; c: CorteM }> = ({ t }) => {
  const t0 = T(12);
  const [sx, sy] = temblor(t, t0, 34);
  const dib = ent(t, t0 + 0.04, 0.5);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px)` }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <g transform="rotate(-28 540 1300)" stroke="#d8d2c6" strokeWidth={14} strokeLinecap="round">
          {Array.from({ length: 9 }, (_, k) => <line key={'h' + k} x1={-300} y1={920 + k * 105} x2={-300 + 1700 * dib} y2={920 + k * 105} />)}
          {Array.from({ length: 13 }, (_, k) => <line key={'v' + k} x1={-160 + k * 120} y1={880} x2={-160 + k * 120} y2={880 + 960 * dib} />)}
        </g>
        <line x1={-40} y1={1480} x2={-40 + 1200 * dib} y2={1480 - 520 * dib} stroke={SOL} strokeWidth={30} strokeLinecap="round" />
      </svg>
      {PINES.map(([x, y], k) => {
        const tk = t0 + B * 0.5 + k * (B / 2);
        if (t < tk) return null;
        const a = sp(t, tk, 14, 260);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 36, top: y - 92, transform: `translateY(${(1 - a) * -260}px) scale(${0.5 + 0.5 * a})`, transformOrigin: '50% 100%' }}>
            <svg viewBox="0 0 24 32" width={72} height={96}><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z" fill={k === 3 ? TIN : NAR} /><circle cx={12} cy={11.5} r={4.6} fill="#fff" /></svg>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0} size={190} color={TIN} origen="center center" desde={2.8}>EL MAPA</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', justifyContent: 'center' }}>
        <Golpe t={t} t0={t0 + B * 0.5} size={92} color={NAR} origen="center center" desde={1.7}>DE BUENOS AIRES</Golpe>
      </div>
    </AbsoluteFill>
  );
};

/* 4. CERCA MÍO: la ciudad entera → tu barrio con el punto azul → la lista «a 1 cuadra» */
const Cerca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = T(24) - 0.12, t1 = w.filtra - 0.03;
  const entra = interpolate(t, [t0, t0 + 0.26], [1250, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -1250], { ...clamp, easing: IN });
  const fase = t < w.mio - 0.03 ? 0 : t < w.cuadras - 0.03 ? 1 : 2;
  const tf = [t0, w.mio, w.cuadras][fase] - 0.03;
  const pant = [{ src: 'mp/ciudad.jpg', y: 0 }, { src: 'mp/cerca.jpg', y: 0 }, { src: 'mp/larga.jpg', y: interpolate(t, [tf, tf + 1.1], [3900, 4330], { ...clamp, easing: EXPO }) }][fase];
  const zoom = fase === 0 ? logz(1, 1.12, ent(t, t0, 1.4)) : fase === 1 ? logz(1.25, 1, ent(t, tf, 0.35)) : 1;
  const pg = sp(t, t0, 12, 200);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra + sale}px)` }}>
      <Fondo t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 150 }}>
        {fase < 2
          ? <><Golpe t={t} t0={w.toca - 0.03} size={110} color={BLANCO}>TOCÁ</Golpe>
              {t >= w.cerca2 - 0.03 && <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: -6, color: SOL, whiteSpace: 'nowrap', transform: `scale(${slam(t, w.cerca2 - 0.03, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, w.cerca2 - 0.03, 12) }}>CERCA MÍO</div>}</>
          : <><Golpe t={t} t0={tf} size={110} color={BLANCO}>A UNAS</Golpe>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: -6, color: NAR, whiteSpace: 'nowrap', transform: `scale(${slam(t, tf, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, tf, 12) }}>CUADRAS</div></>}
      </div>
      <div style={{ position: 'absolute', left: XC, top: TOPC + (1 - pg) * 40, perspective: 2000 }}>
        <div key={fase} style={{ transform: `rotateY(${-10 + 5 * Math.sin(t * 1.6)}deg) rotateX(4deg) scale(${fase ? slam(t, tf, 1.06) : 1})` }}><Celular src={pant.src} nav={NAV} y={pant.y} w={WP} zoom={zoom} /></div>
      </div>
      {fase === 1 && <div style={{ position: 'absolute', left: XC + 16 + 195 * K - 60, top: TOPC + 16 + 485 * K - 60, width: 120, height: 120, borderRadius: 60, border: `8px solid ${SOL}`, transform: `scale(${0.4 + 1.2 * ent(t, tf, 0.5)})`, opacity: 1 - ent(t, tf + 0.3, 0.4) }} />}
    </AbsoluteFill>
  );
};

/* 5. FILTRÁ: el panel de filtros real y la palabra grande que cambia con la voz */
const Filtra: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.filtra - 0.03, t1 = w.y2 - 0.05;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [1250, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -1250], { ...clamp, easing: IN });
  const fase = t < w.comer - 0.03 ? 0 : t < w.salir - 0.03 ? 1 : t < w.aire - 0.03 ? 2 : 3;
  const pant = ['mp/filtros.jpg', 'mp/comer.jpg', 'mp/comer-mapa.jpg', 'mp/comer-cerca.jpg'][fase];
  const tf = [t0, w.comer, w.salir, w.aire][fase] - 0.03;
  const palabra = [['', ''], ['COMER', SOL], ['SALIR', '#fff'], ['AIRE LIBRE', NAR]][fase];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra + sale}px)` }}>
      <Fondo t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 150 }}>
        <Golpe t={t} t0={t0} size={110} color={BLANCO}>FILTRÁ</Golpe>
      </div>
      {fase > 0 && <div style={{ position: 'absolute', left: M, top: 290 }}>
        <div key={fase} style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: -6, color: palabra[1], whiteSpace: 'nowrap', transform: `scale(${slam(t, tf, 1.8)})`, transformOrigin: 'left center', filter: rgb(t, tf, 12) }}>{palabra[0]}</div>
      </div>}
      <div style={{ position: 'absolute', left: XC, top: TOPC, perspective: 2000 }}>
        <div key={fase} style={{ transform: `rotateY(${10 - 5 * Math.sin(t * 1.6)}deg) rotateX(4deg) scale(${slam(t, tf, 1.05)})` }}><Celular src={pant} nav={NAV} y={0} w={WP} /></div>
      </div>
    </AbsoluteFill>
  );
};

/* 6. CADA PUNTO: la ficha real y CÓMO LLEGAR */
const Punto: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w, t0 = w.y2 - 0.05;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [1250, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translateX(${entra}px)` }}>
      <Fondo t={t} base={TIN} />
      <div style={{ position: 'absolute', left: M, top: 150 }}>
        <Golpe t={t} t0={w.cada - 0.03} size={112} color={BLANCO}>CADA</Golpe>
        <Golpe t={t} t0={w.punto - 0.03} size={112} color={NAR}>PUNTO</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 420, display: 'flex', gap: 22 }}>
        <Chip t={t} t0={w.ficha - 0.03} size={44} rot={-2}>SU FICHA</Chip>
        <Chip t={t} t0={w.como - 0.03} size={44} rot={2} bg={NAR}>CÓMO LLEGAR</Chip>
      </div>
      <div style={{ position: 'absolute', left: XC, top: TOPC + 20, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${10 - 5 * Math.sin(t * 1.6)}deg) rotateX(4deg)` }}><Celular src="mp/ficha.jpg" nav={NAV} y={0} w={WP} zoom={1} /></div>
      </div>
      {t >= w.como - 0.03 && <div style={{ position: 'absolute', left: XC + 16 + 194 * K, top: TOPC + 20 + 16 + 790 * K, width: 182 * K, height: 50 * K, borderRadius: 30, border: `7px solid ${SOL}`, transform: `scale(${0.6 + 0.4 * sp(t, w.como - 0.03, 12, 200)})` }} />}
    </AbsoluteFill>
  );
};

/* 7. SIN CUENTA / SIN VUELTAS (con fotos de planes) */
const PARED = ['p16/cerv2.jpg', 'a-sax.jpg', 'p16/cor3.jpg', 'floralis.jpg', 'p16/rex2.jpg', 's-pue1.jpg', 'p16/ros3.jpg', 'p16/dor1.jpg', 'p16/pm2.jpg'];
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

/* 8. Marca: globo + palabra; Albus busca con la lupa (explora el mapa) */
const Marca: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(52);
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
      <div style={{ position: 'absolute', left: 0, top: 960 }}><AlbusAccion accion="lupa" W={1080} H={480} S={300} desde={Math.round(tw * FPS) + 4} /></div>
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
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', clipPath: `circle(${logz(20, 2300, ent(t, t0, 0.4))}px at 540px 590px)` }}>
      <div style={{ position: 'absolute', left: M, top: 420 }}>
        <Golpe t={t} t0={T(57.5)} size={118} color={TIN}>TU PLAN,</Golpe>
        <Golpe t={t} t0={T(58)} size={118} color={NAR}>A UNAS</Golpe>
        <Golpe t={t} t0={T(58.5)} size={118} color={TIN}>CUADRAS</Golpe>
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

/* ---------- Montaje ---------- */
export const MarcaMapa: React.FC<{ c: CorteM }> = ({ c }) => {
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
      <Grano f={f} />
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
