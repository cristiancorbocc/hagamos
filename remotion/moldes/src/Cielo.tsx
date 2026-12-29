/**
 * Formato 6, "Plan según el cielo": molde reusable atado al pronóstico real (lluvia, calor, frío).
 * Variante lluvia: arranque con la tarjeta del pronóstico (datos reales y fuente), relámpagos, lluvia en diagonal
 * y gotas en el vidrio; cada plan se ve "a través de la ventana" y pasa al siguiente con el barrido de un limpiaparabrisas.
 * Cierre con Albus saltando en un charco. Música propia lofi a 82 bpm (cama-lofi-voz-82, MusicGen), cortes en la grilla.
 */
import { FOTOS16 } from './fotos16';
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp } from './Comercial2';
import { Linea, Subs, Web } from './Ritmo';
import { AlbusAccion, type Accion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const BEAT_S = 60 / 82;
const BF = BEAT_S * FPS;
const fr = (s: number) => Math.round(s * FPS);
const AZUL = '#6FA8DC';

const FOTOS: Record<string, [number, number]> = { 's-cont.jpg': [2804, 1864], 's-dorr.jpg': [3216, 2136], 's-edif.jpg': [3840, 5120], 's-file.jpg': [3840, 2571], 's-gente.jpg': [3456, 5184], 's-pies.jpg': [3008, 2000], 's-pue1.jpg': [3840, 2560], 's-pue2.jpg': [3840, 2560], 's-tang.jpg': [3648, 2736], 'i-rosa.jpg': [3264, 1836], 'i-lad.jpg': [3264, 1836], 'i-bla.jpg': [3264, 1836], 'i-vil.jpg': [3264, 1836], 'i-esq.jpg': [3264, 1836], 'i-cal.jpg': [3264, 1836], 'i-tr1.jpg': [3840, 1921], 'i-tr2.jpg': [3840, 2880], 'bowl1.jpg': [3264, 2448], 'bowl2.jpg': [3840, 2560], 'climb1.jpg': [3840, 2160], 'climb2.jpg': [3840, 1837], 'esc1.jpg': [3840, 2556], 'esc2.jpg': [3840, 2880], 'a-neg.jpg': [1920, 1280], 'a-ver.jpg': [1920, 2880], 'a-atl.jpg': [1920, 1440], 'a-mila.jpg': [1920, 1440], 'a-mila2.jpg': [1920, 1440], 'a-sax.jpg': [1920, 1280], 'a-trp.jpg': [1920, 1280], 'a-tenor.jpg': [1920, 1440], 'd-dj1.jpg': [3840, 2880], 'd-dj2.jpg': [3840, 2880], 'd-dj3.jpg': [1920, 1540], 'd-dj4.jpg': [3072, 4096], 'd-bo1.jpg': [2848, 2134], 'd-as2.jpg': [3072, 2304], 'd-pv.jpg': [3840, 2160], 'n-chori.jpg': [3840, 2160], 'n-provo.jpg': [3840, 2160], 'n-vieira.jpg': [3255, 1831], 'n-empa.jpg': [3840, 2553], 'n-bife.jpg': [3008, 2000], 'n-rossini.jpg': [3840, 2880], 'e-paseo.jpg': [2816, 1872], 'e-cartel.jpg': [2816, 1872], 'e-orilla.jpg': [2816, 1872], 'e-est1.jpg': [2048, 1536], 'e-est2.jpg': [2048, 1536], 'e-rio.jpg': [2304, 1536], 'e-vias.jpg': [2816, 1872], 'e-puente.jpg': [2816, 1872], 'e-vias2.jpg': [2816, 1872], 'e-suiza.jpg': [2816, 1872], 'e-reserva.jpg': [2896, 1944], 'e-plaza.jpg': [2816, 1872] };
type Enc = { x: number; y: number; w: number };
export type Plano = { src: string; a: Enc; b: Enc; credito: string };
export type PlanS = { n: string; nombre: string[]; chips: string[]; planos: Plano[]; t: number; fin: number };
export type CorteS = {
  red: string; zonaAbajo: number; musica: string; loop: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  pron: { dia: string; prob: number; mm: number; fuente: string }; intro: { lineas: string[]; tiempos: number[] };
  planes: PlanS[]; fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number; albus: Accion;
};

/* ---------- Lluvia y gotas en el vidrio ---------- */
export const Lluvia: React.FC<{ n?: number; fuerza?: number }> = ({ n = 90, fuerza = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={1080} height={1920}>
        {Array.from({ length: n }, (_, i) => {
          const v = 70 + random('v' + i) * 50, x0 = random('x' + i) * 1400 - 160, y0 = random('y' + i) * 1920;
          const y = ((y0 + f * v) % 2100) - 120, x = x0 - (y + 120) * 0.18;
          const l = 40 + random('l' + i) * 60;
          return <line key={i} x1={x} y1={y} x2={x - l * 0.18} y2={y + l} stroke="rgba(220,235,255,0.55)" strokeWidth={1.5 + random('w' + i) * 2} opacity={fuerza} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
export const Gotas: React.FC<{ semilla: string; n?: number }> = ({ semilla, n = 26 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const r = 10 + random(semilla + 'r' + i) * 26;
        const corre = random(semilla + 'c' + i) > 0.7;
        const x = random(semilla + 'x' + i) * 1080, y0 = random(semilla + 'y' + i) * 1920;
        const y = corre ? y0 + Math.max(0, f - random(semilla + 't' + i) * 60) * 4 : y0;
        return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2.2, borderRadius: '50% 50% 50% 50% / 45% 45% 55% 55%',
          background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0 12%, rgba(255,255,255,0.15) 30%, rgba(0,0,0,0.12) 70%, rgba(255,255,255,0.25) 100%)',
          boxShadow: '0 3px 6px rgba(0,0,0,0.25)', backdropFilter: 'blur(1px)' }} />;
      })}
    </AbsoluteFill>
  );
};
export const Relampago: React.FC<{ en: number[] }> = ({ en }) => {
  const f = useCurrentFrame();
  const o = Math.max(0, ...en.map((x) => interpolate(f - x, [0, 1, 3, 4, 7], [0, 0.85, 0.2, 0.6, 0], clamp)));
  return <AbsoluteFill style={{ background: '#EAF2FF', opacity: o, mixBlendMode: 'screen' }} />;
};

/* ---------- Foto con deriva ---------- */
export const Foto: React.FC<{ p: Plano; dur: number; oscuro?: number }> = ({ p, dur, oscuro = 0.15 }) => {
  const f = useCurrentFrame();
  const [iw, ih] = FOTOS[p.src] ?? FOTOS16[p.src];
  const q = interpolate(f, [0, Math.max(1, dur)], [0, 1], clamp);
  const x = p.a.x + (p.b.x - p.a.x) * q, y = p.a.y + (p.b.y - p.a.y) * q;
  const w = Math.min((ih * 1080) / (iw * 1920), p.a.w + (p.b.w - p.a.w) * q);
  const s = 1080 / (w * iw);
  const left = Math.min(0, Math.max(1080 - iw * s, 540 - x * iw * s)), top = Math.min(0, Math.max(1920 - ih * s, 960 - y * ih * s));
  const punch = interpolate(f, [0, 7], [1.12, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        <Img src={staticFile(p.src)} style={{ position: 'absolute', left, top, width: iw * s, height: ih * s, filter: 'contrast(1.08) saturate(1.05) brightness(0.95)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,14,22,0.75) 0%, rgba(10,14,22,${oscuro}) 35%, rgba(10,14,22,${oscuro}) 55%, rgba(10,14,22,0.85) 100%)` }} />
    </AbsoluteFill>
  );
};

/* ---------- Tarjeta del pronóstico ---------- */
const Pronostico: React.FC<{ c: CorteS; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EXPO });
  const prob = Math.round(interpolate(f, [8, 30], [0, c.pron.prob], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const mm = Math.round(interpolate(f, [14, 34], [0, c.pron.mm], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const rayos = [12, 52, 96].filter((x) => x < dur);
  const tam = Math.min(100, Math.round(1180 / Math.max(...c.intro.lineas.map((l) => l.length))));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #1a2433 0%, #0d1118 100%)' }}>
      <Lluvia n={120} />
      <Relampago en={rayos} />
      <div style={{ position: 'absolute', top: 250, left: M, right: M }}>
        {c.intro.lineas.map((l, i) => (
          <div key={i} style={{ opacity: f >= fr(c.intro.tiempos[i]) - 2 ? 1 : 0, transform: `translateX(${interpolate(f, [fr(c.intro.tiempos[i]) - 2, fr(c.intro.tiempos[i]) + 5], [-40, 0], { ...clamp, easing: EXPO })}px)` }}>
            <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: -3, color: i ? TIN : '#fff', background: i ? SOL : 'transparent', padding: i ? '8px 18px 14px' : '0 0 10px', marginBottom: 8, whiteSpace: 'nowrap' }}>{l}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: M, right: M, top: 640, borderRadius: 44, padding: '44px 48px', background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.18)',
        transform: `translateY(${(1 - a) * 80}px)`, opacity: a, backdropFilter: 'blur(8px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <svg width={220} height={180} viewBox="0 0 220 180">
            <path d="M50 120 A40 40 0 0 1 60 42 A55 55 0 0 1 165 50 A36 36 0 0 1 170 120 Z" fill="#c9d3e0" />
            <path d="M112 110 L92 150 L112 150 L98 180 L140 132 L118 132 L132 110 Z" fill={SOL} opacity={f % 40 < 30 ? 1 : 0.35} />
          </svg>
          <div>
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: AZUL }}>{c.pron.dia}</div>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 92, lineHeight: 1, color: '#fff', letterSpacing: -3 }}>TORMENTA</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 34 }}>
          {[[`${prob} %`, 'DE LLUVIA'], [`${mm} mm`, 'ACUMULADOS']].map(([v, l]) => (
            <div key={l} style={{ flex: 1, borderRadius: 26, background: 'rgba(0,0,0,0.3)', padding: '22px 26px' }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 90, color: SOL, lineHeight: 1 }}>{v}</div>
              <div style={{ fontFamily: F, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: '#fff', opacity: 0.8, marginTop: 8 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 22, color: '#fff', opacity: 0.55, marginTop: 22 }}>{c.pron.fuente}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Un plan, visto a través de la ventana ---------- */
const Plan: React.FC<{ c: CorteS; p: PlanS; dur: number; i: number }> = ({ c, p, dur, i }) => {
  const f = useCurrentFrame();
  const cortes: number[] = [];
  for (let x = 0; x < dur; x += 2 * BF) cortes.push(Math.round(x));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const largo = (cortes[k + 1] ?? dur) - cortes[k];
  const num = interpolate(f, [2, 9], [1.8, 1], { ...clamp, easing: EXPO });
  const tamN = Math.min(124, Math.round(1300 / Math.max(...p.nombre.map((l) => l.length))));
  return (
    <AbsoluteFill>
      <Sequence from={cortes[k]} key={k}><Foto p={p.planos[k % p.planos.length]} dur={largo + 4} /></Sequence>
      <Lluvia n={50} fuerza={0.6} />
      <Gotas semilla={'p' + i} />
      <div style={{ position: 'absolute', top: 230, left: M, right: M }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 210, lineHeight: 0.85, color: 'transparent', WebkitTextStroke: `4px ${SOL}`, transform: `scale(${num})`, transformOrigin: 'left top' }}>{p.n}</div>
        {p.nombre.map((l, j) => (
          <Linea key={j} desde={6 + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamN, lineHeight: 1, letterSpacing: -4, color: j ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{l}</div></Linea>
        ))}
        <div style={{ display: 'flex', gap: 14, marginTop: 26 }}>
          {p.chips.map((ch, j) => {
            const d = 14 + j * Math.round(BF / 2);
            const a = interpolate(f, [d, d + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
            return <span key={ch} style={{ fontFamily: F, fontWeight: 900, fontSize: 36, letterSpacing: 1, color: j ? TIN : '#fff', background: j ? SOL : AZUL, padding: '8px 20px 12px', borderRadius: 14, transform: `scale(${a})`, opacity: a, whiteSpace: 'nowrap' }}>{ch}</span>;
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
        Foto ilustrativa: {Array.from(new Set(p.planos.map((x) => x.credito))).join(' · ')}
      </div>
    </AbsoluteFill>
  );
};

/* Limpiaparabrisas: la escena nueva entra por un barrido circular desde abajo, con la escobilla */
export const Limpia: React.FC<{ children: React.ReactNode; escobilla?: boolean }> = ({ children, escobilla = true }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 12], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const mask = `conic-gradient(from -90deg at 50% 100%, #000 ${a}deg, transparent ${a}deg)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={f < 12 ? { WebkitMaskImage: mask, maskImage: mask } : undefined}>{children}</AbsoluteFill>
      {escobilla && f < 13 && <div style={{ position: 'absolute', left: 540, top: 1920, width: 2300, height: 26, marginTop: -13, background: '#111', borderRadius: 13, boxShadow: '0 0 30px rgba(0,0,0,0.6)',
        transformOrigin: '0 50%', transform: `rotate(${-180 + a}deg)` }} />}
    </AbsoluteFill>
  );
};

/* ---------- Cierre con Albus en el charco ---------- */
export const Guarda: React.FC<{ c: CorteS; dur: number; fondo?: string; ambiente?: React.ReactNode; top?: number }> = ({ c, dur, fondo = 'linear-gradient(180deg, #1a2433 0%, #0d1118 100%)', ambiente = <Lluvia n={70} fuerza={0.7} />, top = 480 }) => (
  <AbsoluteFill style={{ background: fondo }}>
    {ambiente}
    <div style={{ position: 'absolute', top: 280, left: M, right: M }}>
      {c.fin.lineas.map((l, i) => (
        <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(130, Math.round(1300 / l.length)), lineHeight: 0.98, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
      ))}
    </div>
    <div style={{ position: 'absolute', left: 0, top }}><AlbusAccion accion={c.albus} W={1080} H={820} S={460} desde={2} /></div>
  </AbsoluteFill>
);

/* Barra de progreso tipo historias: un tramo por plan */
export const Barra: React.FC<{ c: CorteS }> = ({ c }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  if (t < c.planes[0].t || t >= c.fin.t) return null;
  return (
    <div style={{ position: 'absolute', top: 150, left: M, right: M, display: 'flex', gap: 10 }}>
      {c.planes.map((p, i) => {
        const q = Math.max(0, Math.min(1, (t - p.t) / (p.fin - p.t)));
        return <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}><div style={{ width: q * 100 + '%', height: '100%', background: SOL }} /></div>;
      })}
    </div>
  );
};

/* ---------- Montaje ---------- */
export const Cielo: React.FC<{ c: CorteS }> = ({ c }) => {
  const pl = c.planes;
  const bordes = [0, ...pl.map((p) => p.t), c.fin.t, c.web.desde - 0.1, c.fin2];
  const escenas: React.ReactNode[] = [
    <Pronostico c={c} dur={fr(bordes[1])} />,
    ...pl.map((p, i) => <Limpia><Plan c={c} p={p} i={i} dur={fr(bordes[i + 2]) - fr(bordes[i + 1])} /></Limpia>),
    <Limpia><Guarda c={c} dur={fr(bordes[pl.length + 2]) - fr(bordes[pl.length + 1])} /></Limpia>,
    <Web c={c as any} dur={fr(c.fin2) - fr(bordes[pl.length + 2])} />,
  ];
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const vueltas = Math.ceil(c.fin2 / c.loop);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(bordes[i])} durationInFrames={Math.max(1, fr(bordes[i + 1]) - fr(bordes[i])) + (i < escenas.length - 1 ? 14 : 0)}>{el}</Sequence>)}
      <Barra c={c} />
      <Subs c={c as any} naranja={[0, 0]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {Array.from({ length: vueltas }, (_, k) => (
        <Sequence key={'m' + k} from={fr(k * c.loop)} durationInFrames={fr(c.loop) + 4}>
          <Audio src={staticFile(cortinaDe(c.musica))} volume={(x) => {
            const tt = k * c.loop + x / FPS;
            const base = 1; /* cortina fija (dueño 13/12) */
            const ini = k === 0 ? 1 : Math.min(1, x / 4); const sal = Math.min(1, (fr(c.loop) + 4 - x) / 4);
            const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
            return base * ini * sal * fin;
          }} />
        </Sequence>
      ))}
      {[12, 52, 96].filter((x) => x < fr(bordes[1])).map((x) => <Sequence key={'r' + x} from={x}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>)}
      {bordes.slice(1, pl.length + 2).map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('barrido.wav')} volume={0.55} /></Sequence>)}
      {pl.map((p, i) => <Sequence key={'n' + i} from={fr(p.t) + 2}><Audio src={staticFile('golpe.wav')} volume={0.45} /></Sequence>)}
      <Sequence from={fr(c.fin.t) + 32}><Audio src={staticFile('whoosh.wav')} volume={0.35} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
    </AbsoluteFill>
  );
};
