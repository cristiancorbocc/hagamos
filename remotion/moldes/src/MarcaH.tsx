/**
 * Formato 14, pieza 1 «el manifiesto», versión HORIZONTAL 16:9 para YouTube (dueño 14/12: «Ese vídeo me encanta. Todos los
 * comerciales tienen que tener esa vibra. Arma uno para subir en YouTube horizontal»). Mismo audio, misma grilla de 148 bpm,
 * mismos golpes y la misma voz que el vertical: solo cambia la composición (texto a la izquierda, celular a la derecha).
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { WORDMARK_CHE, WORDMARK_REST, WORDMARK_WIDTH, WORDMARK_HEIGHT } from './wordmark';
import { B, T, FPS, EXPO, IN, BUBBLE, PAPEL, CorteM, ent, sal, logz, sp, slam, rgb, temblor, Foto, Celular, Slot, Golpe, Chip, Destello, Subtitulos } from './Marca';

const W = 1920, H = 1080, M = 120;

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

/* A. ¡CHE! ¿QUÉ HACEMOS HOY? */
const STROBE = ['floralis.jpg', 'cupula.jpg', 'n-chori.jpg', 'barolo.jpg', 'd-dj1.jpg', 'abasto1.jpg', 'bowl1.jpg', 'cabnoche.jpg', 'usina.jpg', 'climb1.jpg'];
const Gancho: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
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
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 70%)' }} />
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
          {t < w.que - 0.03
            ? <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}><Golpe t={t} t0={0} size={340} origen="center center" desde={3}>¡CHE!</Golpe></div>
            : <div style={{ position: 'absolute', left: M, top: 330 }}>
                <Golpe t={t} t0={w.que - 0.03} size={200}>¿QUÉ</Golpe>
                <Golpe t={t} t0={w.hacemos - 0.03} size={200} color={SOL}>HACEMOS</Golpe>
              </div>}
        </AbsoluteFill>
      </>}
      {t >= tHoy && (
        <AbsoluteFill style={{ background: PAPEL, transform: `translate(${hx}px, ${hy}px)` }}>
          {t >= T(7.5) && <AbsoluteFill style={{ opacity: interpolate(t, [T(7.5), T(7.75)], [0, 1], clamp) }}><Foto src="madero.jpg" z={logz(1.6, 1.2, interpolate(t, [T(7.5), T(9.5)], [0, 1], clamp))} /></AbsoluteFill>}
          <div style={{ position: 'absolute', left: M, top: 110, opacity: 1 - interpolate(t, [T(7.5), T(8.1)], [0, 1], clamp) }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 0.92, letterSpacing: -4, color: NAR }}>¿QUÉ HACEMOS</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 520 - 230, height: 460, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `scale(${zoom * slam(t, tHoy, 1.8)})`, transformOrigin: '960px 230px' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 440, lineHeight: 0.9, letterSpacing: -18, backgroundImage: t < T(7.5) ? `url(${staticFile('cupula.jpg')})` : 'none', backgroundColor: t < T(7.5) ? undefined : TIN, backgroundSize: '1920px 1080px', backgroundPosition: 'center', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent', filter: t - tHoy < 0.16 ? rgb(t, tHoy, 14) : `drop-shadow(0 18px 0 ${NAR})` }}>HOY</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center', opacity: 1 - interpolate(t, [T(7.5), T(8)], [0, 1], clamp) }}><Golpe t={t} t0={w.buenos - 0.03} size={104} color={NAR} origen="center center" desde={1.7}>EN BUENOS AIRES</Golpe></div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* B. DECIME CON QUIÉN SALÍS */
const COMP = [{ t: 'EN PAREJA', f: 'madero.jpg' }, { t: 'CON AMIGOS', f: 'd-dj1.jpg' }, { t: 'EN GRUPO', f: 'bowl1.jpg' }, { t: 'EN FAMILIA', f: 'g1.jpg' }];
const ConQuien: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const golpes = [T(9.5), T(10.25), T(11), T(11.75)];
  const i = golpes.reduce((k, g, j) => (t >= g ? j : k), 0);
  const dir = i % 2 ? -1 : 1;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {COMP.map((k, j) => {
        if (j < i - 1 || j > i) return null;
        const tin = golpes[j];
        const enX = j === 0 ? 0 : interpolate(t, [tin - 0.09, tin + 0.12], [W * (j % 2 ? -1 : 1), 0], { ...clamp, easing: EXPO });
        const sig = golpes[j + 1];
        const saleX = sig ? interpolate(t, [sig - 0.09, sig + 0.12], [0, -W * ((j + 1) % 2 ? -1 : 1) * 0.6], { ...clamp, easing: EXPO }) : 0;
        return <AbsoluteFill key={j} style={{ transform: `translateX(${enX + saleX}px)` }}><Foto src={k.f} z={logz(1.25, 1.05, ent(t, tin, B))} /></AbsoluteFill>;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.5) 100%)' }} />
      <div style={{ position: 'absolute', left: M, top: 110 }}>
        {['DECIME CON', 'QUIÉN SALÍS'].map((l, j) => <Golpe key={j} t={t} t0={j ? c.w.quien - 0.03 : c.w.decime - 0.03} size={110} color={j ? SOL : '#fff'} desde={1.6}>{l}</Golpe>)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', transform: `rotate(${dir * -3}deg)` }}>
        <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: 130, color: TIN, background: '#fff', padding: '20px 64px 32px', borderRadius: 130, letterSpacing: -4, transform: `scale(${slam(t, golpes[i], 1.7)})`, filter: rgb(t, golpes[i], 12), boxShadow: '0 24px 0 rgba(255,74,28,1)' }}>{COMP[i].t}</div>
      </div>
    </AbsoluteFill>
  );
};

/* C. Y TE TIRO 3 PLANES AL TOQUE */
const Tres: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const w = c.w;
  const [sx, sy] = temblor(t, w.toque - 0.03, 24);
  const tira = interpolate(t, [T(15.8), T(17)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: TIN, overflow: 'hidden', transform: `translate(${sx}px, ${sy}px) scale(${1 + tira * 0.06})` }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: tira * 0.55 }}>
        {Array.from({ length: 34 }, (_, k) => { const a = (k / 34) * Math.PI * 2 + k; const r0 = 300 + ((t * 1900 + k * 97) % 1000); return <line key={k} x1={960 + Math.cos(a) * r0} y1={520 + Math.sin(a) * r0} x2={960 + Math.cos(a) * (r0 + 240)} y2={520 + Math.sin(a) * (r0 + 240)} stroke="#f5f5f7" strokeWidth={6} strokeLinecap="round" />; })}
      </svg>
      <div style={{ position: 'absolute', left: M, top: 100 }}>
        <Golpe t={t} t0={w.tiro - 0.03} size={96} color={NAR} desde={1.5}>Y TE TIRO</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 50 }}>
        {t >= w.tres - 0.05 && <div style={{ transform: `scale(${slam(t, w.tres - 0.05, 1.8)})`, filter: rgb(t, w.tres - 0.05, 14) }}><Slot n="3" t={t} t0={w.tres - 0.25} dur={0.25} size={560} color="#f5f5f7" /></div>}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 40, width: 640 }}>
          {t >= w.planes - 0.03 && <Golpe t={t} t0={w.planes - 0.03} size={170} color={NAR} desde={1.6} style={{ lineHeight: 1 }}>PLANES</Golpe>}
          {t >= w.toque - 0.03 && <div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, color: TIN, background: NAR, padding: '14px 50px 26px', borderRadius: 24, letterSpacing: -5, whiteSpace: 'nowrap', transform: `rotate(-4deg) scale(${slam(t, w.toque - 0.03, 2.6)})`, filter: rgb(t, w.toque - 0.03, 16) }}>AL TOQUE</div>}
        </div>
      </div>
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
  const tarjetas = [{ src: 'm-c1.png', b: 17.75, x: 0, y: 110, r: -4 }, { src: 'm-c2.png', b: 18.25, x: 40, y: 380, r: 3 }, { src: 'm-c3.png', b: 18.75, x: 0, y: 650, r: -2 }];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sx - sale * 2200}px, ${sy}px)` }}>
      <FondoH t={t} />
      <div style={{ position: 'absolute', left: M, top: 300 }}>
        <Golpe t={t} t0={T(17.25)} size={124}>3 SALIDAS</Golpe>
        <Golpe t={t} t0={T(17.5)} size={124} color={SOL}>ARMADAS</Golpe>
        <div style={{ marginTop: 50 }}><Chip t={t} t0={T(18.5)} size={36}>QUÉ HACER + DÓNDE COMER CERCA</Chip></div>
      </div>
      <div style={{ position: 'absolute', left: 1010, top: 80, perspective: 2400 }}>
        <div style={{ transform: `scale(${k}) rotateX(${(1 - cae) * 30 + 6}deg) rotateY(${-10 + 6 * Math.sin(t * 1.8)}deg) rotateZ(${(1 - cae) * -14}deg)`, transformOrigin: '50% 40%' }}>
          <Celular src="m-ideas.jpg" nav="m-nav-ideas.png" y={scroll} w={380} />
        </div>
      </div>
      {tarjetas.map((tj, i) => {
        const t1 = T(tj.b);
        if (t < t1) return null;
        const s = sp(t, t1, 11, 170);
        const fuera = sal(t, T(20.6) + i * 0.06, 0.22);
        return <div key={i} style={{ position: 'absolute', left: 1420 + tj.x * s + (1 - s) * 300 + fuera * 900, top: tj.y, width: 450, transform: `scale(${0.3 + 0.7 * s}) rotate(${tj.r * s + fuera * 30}deg)`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 34px 80px rgba(0,0,0,0.6)', border: `6px solid ${i === 1 ? SOL : '#fff'}`, background: '#f6f3ee', filter: rgb(t, t1, 10) }}>
          <Img src={staticFile(tj.src)} style={{ width: '100%', display: 'block' }} />
        </div>;
      })}
    </AbsoluteFill>
  );
};

/* E. Funciones: texto a la izquierda, celular a la derecha, látigo entre funciones */
type Fn = { b: number; fin: number; tNum?: number; src: string; nav: string; scroll: [number, number]; numero: string; pre?: string; label: string; titulo: string; sub: string; tSub: number; base: string; acento: string };
const Funcion: React.FC<{ t: number; f: Fn; children?: React.ReactNode }> = ({ t, f, children }) => {
  const t0 = T(f.b), t1 = T(f.fin), tn = f.tNum ?? t0;
  const entra = interpolate(t, [t0 - 0.1, t0 + 0.16], [2100, 0], { ...clamp, easing: EXPO });
  const sale = interpolate(t, [t1 - 0.1, t1 + 0.16], [0, -2100], { ...clamp, easing: IN });
  const q = interpolate(t, [t0, t1], [0, 1], clamp);
  const ramp = 1 - Math.pow(1 - q, 3);
  const y = f.scroll[0] + (f.scroll[1] - f.scroll[0]) * ramp;
  const k = 1 + 0.035 * Math.exp(-(((t - t0) % B + B) % B) * 14);
  const claro = f.base === PAPEL;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: f.base }} />
      {children}
      <div style={{ position: 'absolute', left: M, top: 130, transform: `translateX(${(entra + sale) * 0.7}px)` }}>
        <Golpe t={t} t0={t0} size={f.titulo.length > 8 ? 150 : 180} color={claro ? TIN : '#f5f5f7'}>{f.titulo}</Golpe>
      </div>
      <div style={{ position: 'absolute', left: M, top: 360, display: 'flex', alignItems: 'flex-end', gap: 24, transform: `translateX(${(entra + sale) * 0.5}px)` }}>
        {f.pre && <div style={{ paddingBottom: 30 }}><Golpe t={t} t0={tn - 0.08} size={70} color={claro ? TIN : '#f5f5f7'} desde={1.6}>{f.pre}</Golpe></div>}
        {t < tn - 0.08 ? null : /^[0-9]+$/.test(f.numero) ? <Slot n={f.numero} t={t} t0={tn - 0.05} dur={0.9} size={230} color={f.acento} /> : <Golpe t={t} t0={tn - 0.03} size={120} color={f.acento} desde={1.8}>{f.numero}</Golpe>}
        {f.label && <div style={{ paddingBottom: 26 }}><Golpe t={t} t0={tn + B} size={70} color={claro ? TIN : '#f5f5f7'} desde={1.6}>{f.label}</Golpe></div>}
      </div>
      <div style={{ position: 'absolute', left: M, top: f.pre ? 640 : 560, zIndex: 3, transform: `translateX(${(entra + sale) * 0.9}px)` }}><Chip t={t} t0={f.tSub} size={48} rot={-2} bg={SOL} color={TIN}>{f.sub}</Chip></div>
      <div style={{ position: 'absolute', left: 1290, top: 60, transform: `translateX(${entra + sale}px) rotate(${(entra + sale) / -120}deg) scale(${k})`, perspective: 2000 }}>
        <div style={{ transform: `rotateY(${-14 + 8 * q}deg) rotateX(5deg)` }}><Celular src={f.src} nav={f.nav} y={y} w={410} /></div>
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

const Latidos: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const pts = [[1180, 220], [1820, 300], [1240, 760], [1790, 820], [980, 520], [1700, 560]];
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
          <div style={{ position: 'absolute', left: 1040, top: 170, width: 700, transform: `translateY(${(1 - form) * 1100 + cae * 1300}px) rotate(${cae * 28 - 4}deg)`, background: '#fff', borderRadius: 36, padding: '46px 52px', boxShadow: '0 40px 90px rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, letterSpacing: -2, marginBottom: 28 }}>Crear cuenta</div>
            {['Email', 'Contraseña', 'Repetir contraseña'].map((l) => <div key={l} style={{ border: '4px solid #d9d4cc', borderRadius: 18, padding: '18px 24px', marginBottom: 18, fontFamily: F, fontWeight: 600, fontSize: 34, color: '#9a948b' }}>{l}</div>)}
            <div style={{ background: '#d9d4cc', borderRadius: 18, padding: '20px 0', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff' }}>Registrarme</div>
            <svg width={700} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <line x1={-30} y1={-30} x2={-30 + 760 * x1} y2={-30 + 660 * x1} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
              <line x1={730} y1={-30} x2={730 - 760 * x2} y2={-30 + 660 * x2} stroke={TIN} strokeWidth={44} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: M, top: 300 }}><Golpe t={t} t0={t0} size={190} desde={2.6} color={TIN}>SIN</Golpe><Golpe t={t} t0={tx - 0.03} size={190} color={NAR} desde={2.6}>CUENTA.</Golpe></div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: TIN }}>
          {PARED.map((p, i) => {
            const tt = t1 + i * (B / 4);
            const a = sp(t, tt, 13, 220);
            const cx = (i % 3) * 640, cy = Math.floor(i / 3) * 360;
            return <div key={i} style={{ position: 'absolute', left: cx + 6, top: cy + 6, width: 628, height: 348, overflow: 'hidden', borderRadius: 22, transform: `scale(${a}) rotate(${(1 - a) * (i % 2 ? 12 : -12)}deg)` }}><Foto src={p} z={1.15 - 0.1 * ent(t, tt, 1.2)} /></div>;
          })}
          <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: NAR, padding: '22px 56px 36px', borderRadius: 26, transform: `rotate(-3deg) scale(${slam(t, t1, 2.4)})`, filter: rgb(t, t1, 14) }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 170, lineHeight: 0.95, letterSpacing: -7, color: TIN, whiteSpace: 'nowrap' }}>SIN VUELTAS.</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* G. Marca: globo + palabra; Albus con el celular a la derecha */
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
      <div style={{ position: 'absolute', left: cx - 150, top: 130, transform: `scale(${g}) rotate(${(1 - g) * -40}deg)` }}>
        <svg viewBox="0 0 32 32" width={300} height={300}>
          <path d={BUBBLE} fill={NAR} />
          {[10.5, 16, 21.5].map((x, i) => { const q = ((t - t0) / B - i / 3) % 1; const up = t < tw && q >= 0 && q < 0.35 ? Math.sin((q / 0.35) * Math.PI) * 2.4 : 0; return <circle key={i} cx={x} cy={14.8 - up} r={2.1} fill={TIN} />; })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: cx - WW / 2, top: 500, width: WW, height: HH + 24, overflow: 'hidden' }}>
        <svg viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`} width={WW} height={HH} style={{ transform: `translateY(${(1 - p) * 115}%)` }}>
          <path d={WORDMARK_CHE} fill={NAR} /><path d={WORDMARK_REST} fill="#fff" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 1250, top: 330 }}><AlbusAccion accion="celular" W={600} H={560} S={380} desde={Math.round(tw * FPS) + 4} /></div>
    </AbsoluteFill>
  );
};

/* H. Cierre: la web se escribe sola */
const Cierre: React.FC<{ t: number; c: CorteM }> = ({ t, c }) => {
  const t0 = T(57);
  const url = 'chehagamos.com';
  const tc = c.w.chehagamos - 0.05;
  const n = Math.max(0, Math.min(url.length, Math.floor((t - tc) / 0.045)));
  const pill = sp(t, t0 + 0.1, 12, 160);
  return (
    <AbsoluteFill style={{ background: PAPEL, overflow: 'hidden', clipPath: `circle(${logz(20, 2400, ent(t, t0, 0.4))}px at 960px 420px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Golpe t={t} t0={T(57.5)} size={130} color={TIN} origen="center center">TU PRÓXIMO</Golpe>
        <Golpe t={t} t0={T(58)} size={130} color={NAR} origen="center center">PLAN, AL TOQUE</Golpe>
      </div>
      <div style={{ position: 'absolute', left: 960 - 520, width: 1040, top: 520, height: 170, background: '#fff', borderRadius: 90, display: 'flex', alignItems: 'center', padding: '0 54px', boxShadow: `0 22px 0 ${TIN}`, border: `5px solid ${TIN}`, transform: `scale(${pill})` }}>
        <svg viewBox="0 0 32 32" width={96} height={96} style={{ marginRight: 28 }}><path d={BUBBLE} fill={NAR} />{[10.5, 16, 21.5].map((x) => <circle key={x} cx={x} cy={14.8} r={2.1} fill="#fff" />)}</svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 1, letterSpacing: -3, color: TIN, display: 'flex', alignItems: 'center' }}>
          {url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
          <span style={{ display: 'inline-block', width: 8, height: 90, marginLeft: 6, background: NAR, verticalAlign: 'middle', opacity: Math.floor(t * 4) % 2 ? 1 : 0.15 }} />
        </div>
      </div>
      {n >= url.length && <div style={{ position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center' }}><Chip t={t} t0={tc + url.length * 0.045 + 0.1} bg={TIN} color={PAPEL} size={52} rot={2}>SIN REGISTRARTE · GRATIS</Chip></div>}
    </AbsoluteFill>
  );
};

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

/* ---------- Montaje (mismo audio que el vertical) ---------- */
export const MarcaManifiestoH: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fr = (s: number) => Math.round(s * FPS);
  const w = c.w;
  const golpes = [0, w.que, w.hacemos, w.hoy, T(10.25), T(11), T(11.75), w.tres, w.toque, T(17), T(17.75), T(18.25), T(18.75), T(21.5), T(32.5), T(38), T(42), T(47), w.cuenta, w.sin2, w.hagamos, T(57.5), T(58)];
  const whoosh = [T(7.3), T(10.1), T(10.85), T(11.6), T(21.3), T(32.3), T(37.8), T(41.8), T(46.8), T(51.8), T(56.9)];
  const pops = [w.decime, T(18.5), T(28), T(33.5), T(40), T(43.5), ...Array.from({ length: 9 }, (_, i) => w.sin2 + i * B * 0.25)];
  const corte = (x: number) => (x >= T(16.4) && x < T(17) ? 0 : 1);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CameraMotionBlur shutterAngle={180} samples={7}><Visual c={c} /></CameraMotionBlur>
      <Destello t={t} en={[T(17), T(21.5), T(47), T(52)]} />
      <GranoH f={f} />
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
