import { FOTOS16 } from './fotos16';
import React from 'react';
import { cortinaDe } from './Cortina';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import { AlbusAccion } from './AlbusAnim';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { loadFont } from '@remotion/fonts';

export const NAR = '#ff4a1c';
export const TIN = '#121212';
export const SOL = '#ffc21a';
export const PAP = '#f6f5f2';
export const F = 'Archivo';
for (const w of [700, 800, 900] as const) loadFont({ family: F, url: staticFile(`archivo-${w}.woff2`), weight: String(w) });

export type Palabra = { t: number; d: number; w: string };
export type Corte2 = {
  red: string; voz: string; palabras: Palabra[]; musica: string; musicaDesde: number;
  a: { slam: number; gratis: number | null; cine: number; centro: number; cultural: number; recoleta: number; t1: number; setenta: number;
    anios: number; t2: number; abuela: number; mapa: number; cierre: number; manda: number; fin: number };
  previa: string[]; // palabras grandes durante el contador
  golpe: { numero: string; palabra: string };
  tras: string; // frase del plano rápido después del golpe
  reserva: [string, string];
  manda: [string, string];
  zonaAbajo: number;
  web: { voz: string; desde: number; lineas: [string, string]; marca: number }; // cierre a la web (rota)
};

export const E = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/* ---------- Cámara virtual sobre una foto grande ---------- */
export type Encuadre = { x: number; y: number; w: number };
export const FOTOS: Record<string, [number, number]> = { 'cupula.jpg': [2876, 4565], 'cupula2.jpg': [3840, 5760], 'madero.jpg': [3008, 2000], 'casa.jpg': [3840, 2880], 'casa2.jpg': [3840, 2880], 'terraza.jpg': [2340, 4160], 'usina.jpg': [3296, 2472], 'floralis.jpg': [2847, 2982], 'calmo.jpg': [3508, 2480], 'feria.jpg': [2592, 1456], 'gauchos.jpg': [2510, 1673], 'hd-1.jpg': [2816, 2112], 'hd-2.jpg': [3840, 2543], 'hd-pilar.jpg': [3840, 2473] };
export const Toma: React.FC<{ src: string; a: Encuadre; b: Encuadre; dur: number; curva?: (t: number) => number; W?: number; H?: number; oscuro?: number }>
  = ({ src, a, b, dur, curva = Easing.inOut(Easing.cubic), W = 1080, H = 1920, oscuro = 0.25 }) => {
  const f = useCurrentFrame();
  const p = curva(Math.max(0, Math.min(1, f / Math.max(1, dur))));
  const [iw, ih] = FOTOS[src] ?? FOTOS16[src];
  const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
  const maxW = (ih * W) / (iw * H);
  const w = Math.min(maxW, a.w + (b.w - a.w) * p);
  const s = W / (w * iw);
  let left = W / 2 - x * iw * s, top = H / 2 - y * ih * s;
  left = Math.min(0, Math.max(W - iw * s, left));
  top = Math.min(0, Math.max(H - ih * s, top));
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: TIN }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', left, top, width: iw * s, height: ih * s }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,${oscuro + 0.25}) 0%, rgba(0,0,0,${oscuro * 0.3}) 40%, rgba(0,0,0,${oscuro + 0.3}) 100%)` }} />
    </div>
  );
};

/* ---------- Tipografía cinética ---------- */
export const Letras: React.FC<{ texto: string; desde?: number; size: number; color?: string; paso?: number; peso?: number; sombra?: boolean; track?: number }>
  = ({ texto, desde = 0, size, color = '#fff', paso = 1.2, peso = 900, sombra = true, track = -0.04 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <span style={{ display: 'inline-block', whiteSpace: 'pre', fontFamily: F, fontWeight: peso, fontSize: size, lineHeight: 0.92, letterSpacing: `${track}em`, color }}>
      {[...texto].map((ch, i) => {
        const s = spring({ frame: f - desde - i * paso, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
        return (
          <span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - s) * size * 0.55}px) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.6),
            filter: `blur(${(1 - s) * 10}px)`, textShadow: sombra ? '0 12px 40px rgba(0,0,0,0.55)' : 'none' }}>{ch}</span>
        );
      })}
    </span>
  );
};

/** Texto con separación de color (aberración cromática) que se apaga en pocos cuadros. */
export const Cromatico: React.FC<{ children: React.ReactNode; desde?: number; fuerza?: number }> = ({ children, desde = 0, fuerza = 14 }) => {
  const f = useCurrentFrame() - desde;
  const k = f < 0 ? 0 : fuerza * Math.exp(-f / 4);
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${-k}px, 0)`, mixBlendMode: 'screen', filter: 'drop-shadow(0 0 0 #f00)', opacity: k > 0.5 ? 0.8 : 0, color: '#ff2a2a' }}>{children}</div>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${k}px, 0)`, mixBlendMode: 'screen', opacity: k > 0.5 ? 0.8 : 0, color: '#18e0ff' }}>{children}</div>
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
};

export const temblor = (f: number, fuerza = 26, dura = 10) => (f >= 0 && f < dura ? [Math.sin(f * 2.9) * fuerza * (1 - f / dura), Math.cos(f * 3.7) * fuerza * 0.7 * (1 - f / dura)] : [0, 0]);

/* ---------- Capas de acabado ---------- */
export const Grano: React.FC<{ fuerza?: number }> = ({ fuerza = 0.1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', opacity: fuerza, mixBlendMode: 'overlay' }}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 9} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)' }} />
    </AbsoluteFill>
  );
};
export const Fuga: React.FC<{ dur?: number }> = ({ dur = 14 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 3, dur], [0, 0.75, 0], clamp);
  const x = interpolate(f, [0, dur], [-20, 120]);
  return <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: o,
    background: `radial-gradient(ellipse 60% 45% at ${x}% 30%, rgba(255,160,60,0.95), rgba(255,74,28,0.5) 40%, rgba(0,0,0,0) 75%)` }} />;
};
export const Destello: React.FC<{ color?: string; fuerza?: number }> = ({ color = '#fff', fuerza = 0.9 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: color, opacity: interpolate(f, [0, 1, 5], [fuerza, fuerza * 0.5, 0], clamp), pointerEvents: 'none' }} />;
};

/* ---------- Escenas ---------- */
/** Contador de película (3, 2...) con barrido, mientras habla la previa. */
const Contador: React.FC<{ c: Corte2 }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.round(c.a.slam * fps);
  const nums = ['3', '2'];
  const tramo = total / nums.length;
  const i = Math.min(nums.length - 1, Math.floor(f / tramo));
  const p = (f - i * tramo) / tramo;
  const salto = Math.sin(f * 1.7) * 3;
  return (
    <AbsoluteFill style={{ background: '#2b2925' }}>
      <AbsoluteFill style={{ transform: `translateY(${salto}px)` }}>
        <AbsoluteFill style={{ background: `conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.22) 0deg, rgba(255,255,255,0.22) ${p * 360}deg, rgba(0,0,0,0) ${p * 360}deg)` }} />
        <svg width={1080} height={1920} style={{ position: 'absolute' }}>
          <line x1={540} y1={0} x2={540} y2={1920} stroke="#d9d4c7" strokeWidth={4} opacity={0.6} />
          <line x1={0} y1={960} x2={1080} y2={960} stroke="#d9d4c7" strokeWidth={4} opacity={0.6} />
          <circle cx={540} cy={960} r={420} fill="none" stroke="#d9d4c7" strokeWidth={10} opacity={0.8} />
          <circle cx={540} cy={960} r={340} fill="none" stroke="#d9d4c7" strokeWidth={5} opacity={0.6} />
        </svg>
        <div style={{ position: 'absolute', top: 960 - 330, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 600, lineHeight: 1, color: '#efe9dc' }}>{nums[i]}</div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', top: 230, left: 60, right: 60, textAlign: 'center' }}>
        {(() => { const ts = c.previa.map((w) => c.palabras.find((x) => x.w.toUpperCase().replace(/[.,:]/g, '') === w)?.t ?? 0);
          let k = -1; ts.forEach((t, i) => { if (f >= Math.round(t * fps) - 1) k = i; });
          if (k < 0) return null; const w = c.previa[k];
          return <div key={k}><Letras texto={w} desde={Math.round(ts[k] * fps) - 1} size={w.length > 6 ? 150 : 190} color={k === c.previa.length - 1 ? SOL : '#fff'} paso={0.6} /></div>; })()}
      </div>
      <Grano fuerza={0.22} />
    </AbsoluteFill>
  );
};

/** El golpe: número gigante con temblor y separación de color. */
const Golpe: React.FC<{ c: Corte2 }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [tx, ty] = temblor(f, 34, 12);
  const s = spring({ frame: f, fps, config: { damping: 10, stiffness: 260, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px)` }}>
      <Toma src="hd-2.jpg" a={{ x: 0.45, y: 0.12, w: 0.16 }} b={{ x: 0.45, y: 0.16, w: 0.24 }} dur={30} curva={Easing.out(Easing.exp)} oscuro={0.5} />
      <div style={{ position: 'absolute', top: 300, width: '100%', textAlign: 'center', transform: `scale(${interpolate(s, [0, 1], [2.8, 1])})` }}>
        <Cromatico fuerza={22}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: c.golpe.numero.length > 1 ? 620 : 900, lineHeight: 0.85, letterSpacing: c.golpe.numero.length > 1 ? -30 : -40, color: NAR, textShadow: '0 40px 120px rgba(0,0,0,0.6)' }}>{c.golpe.numero}</div>
        </Cromatico>
      </div>
      <div style={{ position: 'absolute', top: 1140, width: '100%', textAlign: 'center' }}>
        <Letras texto={c.golpe.palabra} desde={4} size={c.golpe.palabra.length > 8 ? 120 : 168} paso={1} />
      </div>
    </AbsoluteFill>
  );
};

/** Plano rápido con barrido y desenfoque de movimiento. */
const Barrido: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => {
  const palabras = c.tras.split(' ');
  return (
    <AbsoluteFill>
      <CameraMotionBlur shutterAngle={200} samples={6}>
        <Toma src="hd-2.jpg" a={{ x: 0.12, y: 0.5, w: 0.3 }} b={{ x: 0.85, y: 0.45, w: 0.26 }} dur={dur} curva={Easing.inOut(Easing.quad)} oscuro={0.45} />
      </CameraMotionBlur>
      <div style={{ position: 'absolute', top: 560, left: 70, right: 70 }}>
        {palabras.map((w, i) => (
          <div key={i} style={{ marginBottom: 6 }}>
            <Letras texto={w} desde={i * 4} size={150} color={i === palabras.length - 1 ? NAR : '#fff'} paso={0.6} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** GRATIS: el cartel real del Centro Cultural y el sello. */
const Gratis: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 8, stiffness: 300, mass: 0.5 } });
  const [tx, ty] = temblor(f - 4, 18, 8);
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px)` }}>
      <Toma src="hd-2.jpg" a={{ x: 0.37, y: 0.88, w: 0.2 }} b={{ x: 0.39, y: 0.82, w: 0.3 }} dur={dur} oscuro={0.35} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ marginTop: -260, transform: `rotate(-8deg) scale(${interpolate(s, [0, 1], [3, 1])})`, opacity: Math.min(1, s * 3) }}>
          <Cromatico desde={4} fuerza={16}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 230, letterSpacing: -8, color: TIN, background: SOL, padding: '10px 60px 28px', borderRadius: 22,
              boxShadow: '0 40px 100px rgba(0,0,0,0.55)' }}>GRATIS</div>
          </Cromatico>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Llegada al barrio: plano general de la Basílica del Pilar, al lado del Centro Cultural. */
const Barrio: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => (
  <AbsoluteFill>
    <Toma src="hd-pilar.jpg" a={{ x: 0.45, y: 0.6, w: 0.36 }} b={{ x: 0.42, y: 0.42, w: 0.24 }} dur={dur} curva={Easing.out(Easing.cubic)} oscuro={0.3} />
    <div style={{ position: 'absolute', top: 260, left: 70 }}><Letras texto="CINE" size={300} color="#fff" paso={2} track={-0.06} /></div>
    <div style={{ position: 'absolute', left: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: '#fff', opacity: 0.6 }}>Foto: Butterfly austral / Wikimedia Commons</div>
  </AbsoluteFill>
);

/** Centro / Cultural / Recoleta: tres cortes, uno por palabra. */
const Centro: React.FC<{ c: Corte2 }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = c.a.centro;
  const cortes = [c.a.centro, c.a.cultural, c.a.recoleta].map((t) => Math.round((t - t0) * fps));
  const i = f >= cortes[2] ? 2 : f >= cortes[1] ? 1 : 0;
  const encuadres: [Encuadre, Encuadre][] = [
    [{ x: 0.42, y: 0.55, w: 0.3 }, { x: 0.46, y: 0.55, w: 0.26 }],
    [{ x: 0.57, y: 0.45, w: 0.2 }, { x: 0.6, y: 0.5, w: 0.24 }],
    [{ x: 0.5, y: 0.6, w: 0.42 }, { x: 0.5, y: 0.6, w: 0.36 }],
  ];
  const palabras = ['CENTRO', 'CULTURAL', 'RECOLETA'];
  return (
    <AbsoluteFill>
      <Sequence from={cortes[i]} key={i}>
        <Toma src="hd-1.jpg" a={encuadres[i][0]} b={encuadres[i][1]} dur={40} oscuro={0.45} />
        <Destello fuerza={0.5} />
      </Sequence>
      <div style={{ position: 'absolute', top: 380, left: 70, right: 40 }}>
        {palabras.map((w, k) => f >= cortes[k] && (
          <div key={k}><Letras texto={w} desde={cortes[k]} size={170} color={k === i ? SOL : '#fff'} paso={0.7} /></div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: '#fff', opacity: 0.6 }}>Foto: Claudio Elias / Wikimedia Commons</div>
    </AbsoluteFill>
  );
};

/** Tira de película que sube, con la película 1 y el contador de 75 años. */
const Tira: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sube = interpolate(f, [0, dur], [0, -700]);
  const ini = Math.round((c.a.setenta - c.a.t1) * fps) - 2;
  const finC = Math.round((c.a.anios - c.a.t1) * fps) + 4;
  const n = Math.round(interpolate(f, [ini, finC], [0, 75], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const ve = f >= ini;
  const [tx, ty] = temblor(f - finC, 20, 9);
  const cuadros: [string, Encuadre][] = [['hd-2.jpg', { x: 0.25, y: 0.42, w: 0.2 }], ['hd-pilar.jpg', { x: 0.6, y: 0.86, w: 0.22 }], ['hd-2.jpg', { x: 0.78, y: 0.42, w: 0.2 }], ['hd-pilar.jpg', { x: 0.42, y: 0.25, w: 0.18 }]];
  return (
    <AbsoluteFill style={{ background: '#0b0b0c' }}>
      <div style={{ position: 'absolute', left: 90, width: 900, top: 120 + sube, transform: 'rotate(-4deg)' }}>
        {cuadros.map(([src, e], k) => (
          <div key={k} style={{ position: 'relative', height: 620, background: '#000', padding: '30px 90px', boxSizing: 'border-box' }}>
            {[0, 1, 2, 3, 4].map((h) => <React.Fragment key={h}>
              <div style={{ position: 'absolute', left: 26, top: 40 + h * 115, width: 40, height: 56, borderRadius: 8, background: '#2a2a2a' }} />
              <div style={{ position: 'absolute', right: 26, top: 40 + h * 115, width: 40, height: 56, borderRadius: 8, background: '#2a2a2a' }} />
            </React.Fragment>)}
            <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: 6 }}>
              <Toma src={src} a={e} b={{ ...e, w: e.w * 0.85 }} dur={dur} W={720} H={560} oscuro={0.15} />
            </div>
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,11,12,0.9) 0%, rgba(11,11,12,0) 30%, rgba(11,11,12,0) 60%, rgba(11,11,12,0.85) 100%)' }} />
      <div style={{ position: 'absolute', top: 170, left: 70, right: 70 }}>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 34, letterSpacing: '0.3em', color: SOL }}>CORTO</div>
        <Letras texto="Extraordinaria" size={132} paso={0.9} />
      </div>
      {ve && (
        <div style={{ position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', transform: `translate(${tx}px, ${ty}px)` }}>
          <Cromatico desde={finC - ini} fuerza={14}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 520, lineHeight: 0.85, letterSpacing: -24, color: NAR, textShadow: '0 30px 90px rgba(0,0,0,0.7)' }}>{n}</div>
          </Cromatico>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: '#fff', marginTop: 10 }}>AÑOS · SUPERHEROÍNA RETIRADA</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Pantalla partida para el documental: dos encuadres que se cruzan. */
const Partida: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f, fps, config: { damping: 18, stiffness: 140 } });
  const ab = Math.round((c.a.abuela - c.a.t2) * fps);
  const a = spring({ frame: f - ab, fps, config: { damping: 10, stiffness: 240, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 950, overflow: 'hidden', transform: `translateX(${(1 - entra) * -1080}px)` }}>
        <Toma src="hd-pilar.jpg" a={{ x: 0.55, y: 0.85, w: 0.5 }} b={{ x: 0.6, y: 0.8, w: 0.42 }} dur={dur} H={950} oscuro={0.2} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 970, height: 950, overflow: 'hidden', transform: `translateX(${(1 - entra) * 1080}px)` }}>
        <Toma src="hd-1.jpg" a={{ x: 0.2, y: 0.4, w: 0.55 }} b={{ x: 0.3, y: 0.45, w: 0.5 }} dur={dur} H={950} oscuro={0.35} />
      </div>
      <div style={{ position: 'absolute', top: 905, left: 0, right: 0, height: 130, background: NAR, transform: `scaleX(${entra})`, display: 'flex', alignItems: 'center', paddingLeft: 70 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 92, letterSpacing: -3, color: TIN, whiteSpace: 'nowrap' }}>El campo en mí</div>
      </div>
      <div style={{ position: 'absolute', top: 760, left: 70, fontFamily: F, fontWeight: 800, fontSize: 36, letterSpacing: '0.3em', color: '#fff', opacity: entra }}>DOCUMENTAL</div>
      {f >= ab && (
        <div style={{ position: 'absolute', top: 1110, width: '100%', textAlign: 'center', transform: `scale(${interpolate(a, [0, 1], [2.4, 1])})` }}>
          <Cromatico desde={ab} fuerza={12}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 210, letterSpacing: -8, color: '#fff', textShadow: '0 20px 70px rgba(0,0,0,0.7)' }}>ABUELA</div>
          </Cromatico>
        </div>
      )}
    </AbsoluteFill>
  );
};

export type MapaDatos = { bbox: [number, number, number, number]; vias: { k: string; p: [number, number][] }[]; verdes: [number, number][][] };
const Mapa: React.FC<{ datos: MapaDatos; c: Corte2; dur: number }> = ({ datos, c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = 1500;
  const [s, w, n, e] = datos.bbox;
  const xy = ([la, lo]: [number, number]) => [((lo - w) / (e - w)) * L, ((n - la) / (n - s)) * L];
  const d = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${xy(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const dib = interpolate(f, [0, 26], [0, 1], { ...clamp, easing: E });
  const incl = interpolate(f, [0, dur], [62, 38], { ...clamp, easing: Easing.out(Easing.cubic) });
  const zoom = interpolate(f, [0, dur], [0.9, 1.35], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const giro = interpolate(f, [0, dur], [-18, -4], clamp);
  const [px, py] = xy([-34.5863, -58.39251]);
  const pin = spring({ frame: f - 16, fps, config: { damping: 8, stiffness: 180, mass: 0.6 } });
  const onda = ((f - 20) % 24) / 24;
  const cal = spring({ frame: f - 8, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ background: PAP, perspective: 1400 }}>
      <div style={{ position: 'absolute', left: 540 - px, top: 1050 - py, width: L, height: L, transformOrigin: `${px}px ${py}px`,
        transform: `rotateX(${incl}deg) rotateZ(${giro}deg) scale(${zoom})` }}>
        <svg width={L} height={L}>
          {datos.verdes.map((p, i) => <path key={i} d={d(p) + 'Z'} fill={NAR} fillOpacity={0.13 * dib} />)}
          {datos.vias.map((v, i) => {
            const g = ['primary', 'secondary', 'trunk'].includes(v.k) ? 9 : v.k === 'tertiary' ? 6 : 3.4;
            const dem = (i % 17) / 50;
            const k = Math.max(0, Math.min(1, (dib - dem) / (1 - dem)));
            return <path key={'r' + i} d={d(v.p)} fill="none" stroke={TIN} strokeOpacity={g > 5 ? 0.75 : 0.4} strokeWidth={g} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />;
          })}
          {f > 20 && <circle cx={px} cy={py} r={20 + onda * 130} fill="none" stroke={NAR} strokeWidth={7} opacity={1 - onda} />}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 540 - 48, top: 1050 - 130 - (1 - pin) * 500, transform: `scale(${0.5 + pin * 0.5})`, opacity: Math.min(1, pin * 2) }}>
        <svg width={96} height={130} viewBox="0 0 24 32"><path fill={NAR} stroke={TIN} strokeWidth={0.6} d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0z" /><circle cx={12} cy={11.5} r={4.5} fill={PAP} /></svg>
      </div>
      <div style={{ position: 'absolute', top: 170, left: 70, transform: `perspective(800px) rotateX(${(1 - cal) * -90}deg)`, transformOrigin: 'top' }}>
        <div style={{ width: 340, borderRadius: 26, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.3)', textAlign: 'center' }}>
          <div style={{ background: NAR, fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, padding: '10px 0' }}>JUEVES</div>
          <div style={{ background: '#fff', fontFamily: F, fontWeight: 900, fontSize: 210, lineHeight: 1.05, color: TIN, paddingBottom: 10 }}>17</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 270, left: 450, right: 50, opacity: cal }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, lineHeight: 1, color: TIN }}>Junín 1930</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 44, color: NAR, marginTop: 10 }}>Recoleta</div>
      </div>
      <div style={{ position: 'absolute', right: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: TIN, opacity: 0.5 }}>© OpenStreetMap</div>
    </AbsoluteFill>
  );
};

/** La sala que se llena mientras dice "reservá". */
const Sala: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols = 9, filas = 7;
  const orden = Array.from({ length: cols * filas }, (_, i) => ((i * 37) % (cols * filas)));
  const llenas = Math.floor(interpolate(f, [4, dur - 6], [0, cols * filas], { ...clamp, easing: Easing.in(Easing.quad) }));
  const [tx, ty] = temblor(f, 22, 9);
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <div style={{ position: 'absolute', top: 150, left: 70, right: 70, transform: `translate(${tx}px, ${ty}px)` }}>
        <Cromatico fuerza={18}><Letras texto={c.reserva[0]} size={Math.min(200, Math.round(900 / (c.reserva[0].length * 0.66)))} color={NAR} paso={0.8} /></Cromatico>
        <div style={{ marginTop: 10 }}><Letras texto={c.reserva[1]} desde={8} size={78} color="#fff" paso={0.5} /></div>
      </div>
      <div style={{ position: 'absolute', top: 700, left: 105, display: 'grid', gridTemplateColumns: `repeat(${cols}, 84px)`, gap: 18 }}>
        {Array.from({ length: cols * filas }, (_, i) => {
          const llena = orden.indexOf(i) < llenas;
          return <div key={i} style={{ width: 84, height: 70, borderRadius: '18px 18px 8px 8px', background: llena ? NAR : '#2d2d31',
            transform: `scale(${llena ? 1 : 0.92})`, boxShadow: llena ? '0 0 30px rgba(255,74,28,0.45)' : 'none' }} />;
        })}
      </div>
      <div style={{ position: 'absolute', top: 640, left: 105, width: 864, height: 12, borderRadius: 6, background: SOL, opacity: 0.85 }} />
    </AbsoluteFill>
  );
};

/** Cierre: la frase para compartir y el logo con el círculo de película que cierra. */
const Cierre: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const iris = interpolate(f, [dur - 14, dur], [130, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const [tx, ty] = temblor(f, 26, 10);
  const tam = Math.min(200, Math.round(900 / (c.manda[0].length * 0.66)));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 45%)`, background: NAR }}>
        <div style={{ position: 'absolute', top: 360, left: 70, right: 60, transform: `translate(${tx}px, ${ty}px)` }}>
          <Cromatico fuerza={16}><Letras texto={c.manda[0]} size={tam} color={TIN} paso={0.8} sombra={false} /></Cromatico>
          <div style={{ marginTop: 26, maxWidth: 900 }}>
            {c.manda[1].split(' / ').map((l, i) => <div key={i}><Letras texto={l} desde={10 + i * 6} size={96} color="#fff" paso={0.5} sombra={false} /></div>)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Cierre a la web: la frase que rota y chehagamos.com que cae de golpe. */
export const Web: React.FC<{ c: Corte2; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = Math.round((c.web.marca - c.web.desde) * fps);
  const s = spring({ frame: f - m, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const [tx, ty] = temblor(f - m, 24, 10);
  const logo = spring({ frame: f - m - 12, fps, config: { damping: 14 } });
  const sube = interpolate(s, [0, 1], [0, -60]);
  // En TikTok y YouTube el subtítulo va más arriba: Albus se achica y sube para no quedar tapado (21/12/2026).
  const alza = Math.max(0, (c.zonaAbajo ?? 420) - 420);
  const albus = Math.min(320, Math.round((320 - alza) / 0.906));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 48%, rgba(255,74,28,0.28), rgba(0,0,0,0) 70%)', opacity: s }} />
      <div style={{ position: 'absolute', top: 400, left: 70, right: 70, transform: `translateY(${sube}px)` }}>
        {c.web.lineas.map((l, i) => <div key={i}><Letras texto={l} desde={2 + i * 7} size={104} color={i === 0 ? '#fff' : SOL} paso={0.6} /></div>)}
      </div>
      {f >= m && (
        <div style={{ position: 'absolute', top: 740, width: '100%', textAlign: 'center', transform: `translate(${tx}px, ${ty}px) scale(${interpolate(s, [0, 1], [2.6, 1])})` }}>
          <Cromatico fuerza={18}>
            <div style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 104, letterSpacing: -4, color: TIN, background: NAR, padding: '8px 34px 20px', borderRadius: 22,
              boxShadow: '0 30px 90px rgba(255,74,28,0.45)' }}>chehagamos.com</div>
          </Cromatico>
        </div>
      )}
      <div style={{ position: 'absolute', top: 940, width: '100%', textAlign: 'center', opacity: logo, transform: `translateY(${(1 - logo) * 30}px)` }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, letterSpacing: -2, color: '#fff' }}>Che, hagamos<span style={{ color: NAR }}>.</span></div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 900 }}><AlbusAccion accion="pelotita" W={1080} H={450 - alza} S={albus} desde={4} /></div>
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(f, [dur - 10, dur], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

/* ---------- Subtítulos ---------- */
export const Subtitulos: React.FC<{ c: Corte2 }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const grupos: Palabra[][] = [];
  let g: Palabra[] = [];
  c.palabras.forEach((p, i) => {
    const prev = c.palabras[i - 1];
    if (g.length && (g.length >= 3 || (prev && p.t - (prev.t + prev.d) > 0.28))) { grupos.push(g); g = []; }
    g.push(p);
  });
  if (g.length) grupos.push(g);
  const k = grupos.findIndex((gr, i) => t >= gr[0].t - 0.05 && t < (grupos[i + 1]?.[0].t ?? gr[gr.length - 1].t + 0.9) - 0.05);
  if (k < 0) return null;
  const actual = grupos[k];
  const s = spring({ frame: f - Math.round(actual[0].t * fps), fps, config: { damping: 14, stiffness: 300 } });
  return (
    <div style={{ position: 'absolute', left: 60, right: 140, bottom: c.zonaAbajo + 60, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(12,12,14,0.82)', padding: '12px 26px 16px', borderRadius: 16, fontFamily: F, fontWeight: 800, fontSize: 44, color: '#fff',
        transform: `scale(${0.85 + 0.15 * s})`, textAlign: 'center' }}>
        {actual.map((p, i) => (
          <span key={i} style={{ color: t >= p.t - 0.03 && t < p.t + p.d + 0.12 ? SOL : '#fff' }}>{p.w}{i < actual.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </div>
  );
};

/* ---------- Montaje ---------- */
export const Comercial2: React.FC<{ c: Corte2; mapa: MapaDatos }> = ({ c, mapa }) => {
  const { fps } = useVideoConfig();
  const fr = (s: number) => Math.round(s * fps);
  const A = c.a;
  const g = A.gratis ?? A.cine - 1.5;
  const tras = A.slam + 0.85;
  const escenas: [number, number, React.ReactNode][] = [
    [0, A.slam, <Contador c={c} />],
    [A.slam, tras, <Golpe c={c} />],
    [tras, g, <Barrido c={c} dur={fr(g - tras)} />],
    [g, A.cine, <Gratis dur={fr(A.cine - g)} />],
    [A.cine, A.centro, <Barrio c={c} dur={fr(A.centro - A.cine)} />],
    [A.centro, A.t1, <Centro c={c} />],
    [A.t1, A.t2, <Tira c={c} dur={fr(A.t2 - A.t1)} />],
    [A.t2, A.mapa, <Partida c={c} dur={fr(A.mapa - A.t2)} />],
    [A.mapa, A.cierre, <Mapa datos={mapa} c={c} dur={fr(A.cierre - A.mapa)} />],
    [A.cierre, A.manda, <Sala c={c} dur={fr(A.manda - A.cierre)} />],
    [A.manda, c.web.desde - 0.15, <Cierre c={c} dur={fr(c.web.desde - 0.15 - A.manda)} />],
    [c.web.desde - 0.15, A.fin, <Web c={c} dur={fr(A.fin - c.web.desde + 0.15)} />],
  ];
  const cortes = escenas.slice(1).map(([d]) => d);
  // Música: entra en el golpe; baja bajo la voz y sube en los huecos.
  const hablando = (t: number) => c.palabras.some((p) => t >= p.t - 0.15 && t <= p.t + p.d + 0.15);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.filter(([d, h]) => h - d > 0.1).map(([d, h, el], i) => <Sequence key={i} from={fr(d)} durationInFrames={Math.max(1, fr(h) - fr(d))}>{el}</Sequence>)}
      <Grano fuerza={0.09} />
      {cortes.map((d, i) => <Sequence key={'f' + i} from={fr(d)} durationInFrames={16}>{i % 2 === 0 ? <Destello fuerza={0.7} /> : <Fuga />}</Sequence>)}
      <Subtitulos c={c} />
      <Audio src={staticFile(c.voz)} />
      <Sequence from={fr(c.web.desde)}><Audio src={staticFile(c.web.voz)} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.85} /></Sequence>
      <Sequence from={fr(c.web.desde) - 6}><Audio src={staticFile('barrido.wav')} volume={0.5} /></Sequence>
      <Sequence from={fr(A.slam)}>
        <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)}
          volume={(f) => { const t = A.slam + f / fps; const base = 1; /* cortina fija (dueño 13/12) */ return t > A.fin - 0.8 ? base * Math.max(0, (A.fin - t) / 0.8) : base; }} />
      </Sequence>
      <Audio src={staticFile('proyector.wav')} volume={0.5} endAt={fr(A.slam)} />
      <Audio src={staticFile('subida.wav')} volume={0.55} startFrom={Math.max(0, fr(1.1 - A.slam))} endAt={fr(1.1)} />
      {[0, A.slam / 2].map((t, i) => <Sequence key={'t' + i} from={fr(t)}><Audio src={staticFile('tic.wav')} volume={0.7} /></Sequence>)}
      <Sequence from={fr(A.slam)}><Audio src={staticFile('golpe.wav')} volume={0.95} /></Sequence>
      <Sequence from={fr(tras) - 3}><Audio src={staticFile('barrido.wav')} volume={0.6} /></Sequence>
      <Sequence from={fr(g) + 4}><Audio src={staticFile('sello.wav')} volume={0.9} /></Sequence>
      {[A.cine, A.centro, A.cultural, A.recoleta, A.t1, A.t2, A.mapa].map((t, i) => <Sequence key={'b' + i} from={fr(t) - 4}><Audio src={staticFile('barrido.wav')} volume={0.35} /></Sequence>)}
      <Sequence from={fr(A.anios) + 4}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
      <Sequence from={fr(A.abuela)}><Audio src={staticFile('sello.wav')} volume={0.6} /></Sequence>
      <Sequence from={fr(A.mapa) + 16}><Audio src={staticFile('pop.wav')} volume={0.6} /></Sequence>
      <Sequence from={fr(A.cierre)}><Audio src={staticFile('golpe.wav')} volume={0.8} /></Sequence>
      <Sequence from={fr(A.manda)}><Audio src={staticFile('golpe.wav')} volume={0.7} /></Sequence>
      <Sequence from={fr(A.fin) - 18}><Audio src={staticFile('tic.wav')} volume={0.8} /></Sequence>
    </AbsoluteFill>
  );
};
