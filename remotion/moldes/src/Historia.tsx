/**
 * Formato 3, "La historia detrás de…": archivo contra hoy, con el mismo oficio de Ritmo.tsx
 * (grilla de la música, cortes J, punch, sonido en capas) pero sobre una cama lofi propia a 82,5 bpm.
 * Cada dato tiene su recurso: copia de archivo, año que corre, rayo dibujado que borra letras,
 * y el plano de la fachada que pierde sus arcos y se funde con la foto de hoy.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp } from './Comercial2';
import { Linea, Etiqueta, Cortina, Subs, Web } from './Ritmo';
import { AlbusAccion, type Accion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
export const BEAT_H = 60 / 82.5;
const piso = (t: number) => Math.floor(t / BEAT_H + 1e-6) * BEAT_H;
const fr = (s: number) => Math.round(s * FPS);
const pulso = (t: number) => Math.exp(-(t - piso(t)) * 12);
const GRADO = 'contrast(1.08) saturate(1.1) brightness(1.02)';

export const FOTOS_H: Record<string, [number, number]> = {
  'cabhoy.jpg': [3840, 2560], 'cab1842.jpg': [1831, 1394], 'cab1817.jpg': [2624, 3840], 'cabtorre.jpg': [1726, 1931], 'cabnoche.jpg': [1728, 2304],
};
type Enc = { x: number; y: number; w: number };
export type CorteH = {
  red: string; voz: string; palabras: { t: number; d: number; w: string }[]; musica: string; zonaAbajo: number;
  web: { voz: string; desde: number; lineas: [string, string]; marca: number };
  gancho: { lineas: string[]; tiempos: number[] };
  t: { once: number; cinco: number; carcel: number; chocolate: number; rayo: number; dicen: number; jus: number; arcos1: number; cortaron: number; otros: number; ultimo: number; guarda: number; fin: number; pagaron: number; cuarto: number; quinto: number; anios: number };
  guarda: [string, string]; icono: 'guardar' | 'comentar'; albus: Accion;
};

/** Foto con cámara continua, punch de entrada y pulso suave en cada golpe. */
const Foto: React.FC<{ src: string; a: Enc; b: Enc; dur: number; t0: number; sombra?: number; oscuro?: number; punch?: boolean }> = ({ src, a, b, dur, t0, sombra = 0.6, oscuro = 0, punch = true }) => {
  const f = useCurrentFrame();
  const [iw, ih] = FOTOS_H[src];
  const W = 1080, H = 1920;
  const q = interpolate(f, [0, Math.max(1, dur)], [0, 1], clamp);
  const x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q;
  const w = Math.min((ih * W) / (iw * H), a.w + (b.w - a.w) * q);
  const s = W / (w * iw);
  const left = Math.min(0, Math.max(W - iw * s, W / 2 - x * iw * s));
  const top = Math.min(0, Math.max(H - ih * s, H / 2 - y * ih * s));
  const z = (punch ? interpolate(f, [0, 7], [1.12, 1], { ...clamp, easing: EXPO }) : 1) * (1 + 0.012 * pulso(t0 + f / FPS));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left, top, width: iw * s, height: ih * s, filter: GRADO }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,10,0.6) 0%, rgba(10,10,10,0) 28%, rgba(10,10,10,0) 44%, rgba(10,10,10,${sombra}) 76%, rgba(10,10,10,0.8) 100%)` }} />
      {oscuro > 0 && <AbsoluteFill style={{ background: `rgba(10,10,10,${oscuro})` }} />}
    </AbsoluteFill>
  );
};
const Credito: React.FC<{ c: CorteH; texto: string; color?: string }> = ({ c, texto, color = '#fff' }) => (
  <div style={{ position: 'absolute', left: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color, opacity: 0.55 }}>{texto}</div>
);
const Titulo: React.FC<{ lineas: string[]; desde: number; sale?: number; tam?: number; color2?: string }> = ({ lineas, desde, sale, tam = 104, color2 = SOL }) => (
  <>
    {lineas.map((l, i) => (
      <Linea key={i} desde={desde + i * 3} sale={sale}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 0.96, letterSpacing: -4, color: i === lineas.length - 1 ? color2 : '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 30px rgba(0,0,0,0.45)' }}>{l}</div>
      </Linea>
    ))}
  </>
);

/* ---------- 1. Gancho: la fachada de hoy y la cuenta 11 → 5 ---------- */
const Gancho: React.FC<{ c: CorteH; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const g = c.gancho;
  const tam = Math.min(116, Math.round(1440 / Math.max(...g.lineas.map((x) => x.length))));
  const once = fr(c.t.once), cinco = fr(c.t.cinco);
  const n11 = interpolate(f, [once - 2, once + 6], [0, 1], { ...clamp, easing: EXPO });
  const tacha = interpolate(f, [cinco - 3, cinco + 3], [0, 1], { ...clamp, easing: EXPO });
  const n5 = interpolate(f, [cinco, cinco + 7], [0, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill>
      <Foto src="cabhoy.jpg" a={{ x: 0.5, y: 0.47, w: 0.36 }} b={{ x: 0.5, y: 0.45, w: 0.3 }} dur={dur} t0={0} punch={false} oscuro={0.15} />
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <div style={{ marginBottom: 22 }}><Etiqueta texto="LA HISTORIA DETRÁS" desde={2} color={SOL} /></div>
        {g.lineas.map((l, i) => (
          <Linea key={i} desde={fr(g.tiempos[i]) - 2} sale={dur - 8}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: tam, whiteSpace: 'nowrap', lineHeight: 0.98, letterSpacing: -4, color: i === g.lineas.length - 1 ? SOL : '#fff', textShadow: '0 4px 30px rgba(0,0,0,0.5)' }}>{l}</div>
          </Linea>
        ))}
      </div>
      {f >= once - 2 && (
        <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 200, display: 'flex', alignItems: 'flex-end', gap: 40 }}>
          <div style={{ position: 'relative', transform: `translateY(${(1 - n11) * 60}px)`, opacity: n11 }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 260, lineHeight: 0.8, letterSpacing: -14, color: '#fff' }}>11</div>
            <div style={{ position: 'absolute', left: -10, right: -10, top: '46%', height: 16, background: NAR, transform: `scaleX(${tacha})`, transformOrigin: '0 50%' }} />
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: '0.2em', color: '#fff', opacity: 0.8, marginTop: 14 }}>ARCOS</div>
          </div>
          {f >= cinco && (
            <div style={{ transform: `translateY(${(1 - n5) * 60}px) scale(${1 + 0.04 * pulso(f / FPS)})`, opacity: n5, transformOrigin: '0 100%' }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: 260, lineHeight: 0.8, letterSpacing: -14, color: SOL }}>5</div>
              <div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: '0.2em', color: SOL, marginTop: 14 }}>HOY</div>
            </div>
          )}
        </div>
      )}
      <Credito c={c} texto="Foto: Dennis G. Jarvis / Wikimedia Commons, CC BY-SA 2.0" />
    </AbsoluteFill>
  );
};

/* ---------- 2. Cárcel: copia de archivo y años que corren ---------- */
const Carcel: React.FC<{ c: CorteH; dur: number; t0: number }> = ({ c, dur, t0 }) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EXPO });
  const anio = Math.round(interpolate(f, [fr(c.t.anios - t0) - 18, fr(c.t.anios - t0) + 8], [1608, 1877], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  const z = interpolate(f, [0, dur], [1.02, 1.1], clamp);
  return (
    <AbsoluteFill style={{ background: '#1b1814' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 45%, rgba(255,194,26,0.10), rgba(0,0,0,0) 70%)' }} />
      <div style={{ position: 'absolute', left: 90, top: 560, width: 900, transform: `translateY(${(1 - e) * 120}px) rotate(${-2 + e * 0.5}deg) scale(${z})`, transformOrigin: '50% 50%', opacity: e,
        background: '#efe6d4', padding: 22, boxShadow: '0 50px 110px rgba(0,0,0,0.6)' }}>
        <Img src={staticFile('cab1842.jpg')} style={{ width: '100%', display: 'block' }} />
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 22, letterSpacing: '0.2em', color: '#5a5045', marginTop: 14 }}>EL CABILDO EN 1842 · PRIMER DAGUERROTIPO</div>
      </div>
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <Etiqueta texto="01 · CÁRCEL" desde={3} color={SOL} />
        <div style={{ marginTop: 18 }}><Titulo lineas={['Cárcel por más', 'de 250 años']} desde={fr(c.t.carcel - t0) - 2} sale={dur - 7} tam={96} /></div>
      </div>
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 200, display: 'flex', alignItems: 'baseline', gap: 22 }}>
        <Linea desde={8}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 120, letterSpacing: -5, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>1608</span></Linea>
        <Linea desde={10}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 120, color: NAR }}>—</span></Linea>
        <Linea desde={12}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 120, letterSpacing: -5, color: SOL, fontVariantNumeric: 'tabular-nums' }}>{anio}</span></Linea>
      </div>
      <Credito c={c} texto="Daguerrotipo de 1842 · dominio público" />
    </AbsoluteFill>
  );
};

/* ---------- 3. Chocolate ---------- */
const Barra: React.FC<{ p: number }> = ({ p }) => (
  <svg width={360} height={200} viewBox="0 0 360 200" style={{ overflow: 'visible', transform: `translateY(${(1 - p) * -500}px) rotate(${-14 + (1 - p) * 30}deg)`, opacity: p > 0 ? 1 : 0 }}>
    <rect x={6} y={6} width={348} height={188} rx={18} fill="#5b3a26" stroke={TIN} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => [0, 1].map((j) => (
      <rect key={i + '-' + j} x={22 + i * 84} y={22 + j * 84} width={70} height={70} rx={10} fill="#6e4730" stroke="#3e2617" strokeWidth={5} />
    )))}
    <path d="M30 30 l40 0" stroke="#9a6a4a" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Chocolate: React.FC<{ c: CorteH; dur: number; t0: number }> = ({ c, dur, t0 }) => {
  const f = useCurrentFrame();
  const ch = fr(c.t.chocolate - t0);
  const p = interpolate(f, [ch - 2, ch + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill>
      <Foto src="cab1817.jpg" a={{ x: 0.55, y: 0.5, w: 0.62 }} b={{ x: 0.62, y: 0.58, w: 0.5 }} dur={dur} t0={t0} />
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <Etiqueta texto="02 · 1748" desde={3} color={SOL} />
        <div style={{ marginTop: 18 }}><Titulo lineas={['Les pagaron', 'con chocolate']} desde={fr(c.t.pagaron - t0) - 2} sale={dur - 7} tam={100} /></div>
      </div>
      <div style={{ position: 'absolute', right: 70, bottom: c.zonaAbajo + 230 }}><Barra p={p} /></div>
      <Credito c={c} texto="Emeric Essex Vidal, 1817 · dominio público" />
    </AbsoluteFill>
  );
};

/* ---------- 4. El rayo que borró "JUS" ---------- */
const Rayo: React.FC<{ c: CorteH; dur: number; t0: number }> = ({ c, dur, t0 }) => {
  const f = useCurrentFrame();
  const ry = fr(c.t.rayo - t0), di = fr(c.t.dicen - t0), ju = fr(c.t.jus - t0);
  const dib = interpolate(f, [ry - 2, ry + 3], [0, 1], clamp);
  const brillo = interpolate(f, [ry + 2, ry + 14], [1, 0], clamp);
  const borra = interpolate(f, [ju, ju + 8], [1, 0], clamp);
  const chispa = f >= ju && f < ju + 4;
  const letras = ['CASA DE ', 'JUS', 'TICIA'];
  return (
    <AbsoluteFill>
      <Foto src="cabtorre.jpg" a={{ x: 0.42, y: 0.42, w: 0.95 }} b={{ x: 0.4, y: 0.36, w: 0.8 }} dur={dur} t0={t0} oscuro={0.38} />
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M640 -20 L560 300 L640 300 L520 640 L600 640 L470 1000" fill="none" stroke={SOL} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round"
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - dib} opacity={0.25 + 0.75 * brillo} style={{ filter: `drop-shadow(0 0 ${30 * brillo}px ${SOL})` }} />
      </svg>
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <div style={{ opacity: f < di - 2 ? 1 : 0 }}><Etiqueta texto="03 · 1779" desde={3} color={SOL} /></div>
        <div style={{ marginTop: 18 }}><Titulo lineas={['Un rayo', 'en la torre']} desde={ry - 3} sale={di - 4} tam={104} /></div>
      </div>
      {f >= di - 2 && (
        <div style={{ position: 'absolute', left: M, right: M, top: 300 }}>
          <Linea desde={di - 2} dur={10}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: '0.22em', color: SOL }}>SEGÚN ALGUNAS VERSIONES</div></Linea>
          <Linea desde={di} dur={12}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 92, letterSpacing: -3, color: '#fff', whiteSpace: 'nowrap', marginTop: 16, textShadow: '0 4px 30px rgba(0,0,0,0.5)' }}>
              {letras[0]}
              <span style={{ display: 'inline-block', verticalAlign: 'bottom', overflow: 'hidden', maxWidth: `${interpolate(f, [ju + 6, ju + 14], [190, 0], { ...clamp, easing: EXPO })}px`, color: chispa ? SOL : '#fff', opacity: borra, filter: borra < 1 ? `blur(${(1 - borra) * 8}px)` : undefined }}>{letras[1]}</span>
              <span>{letras[2]}</span>
            </div>
          </Linea>
          {f >= ju + 8 && <div style={{ fontFamily: F, fontWeight: 800, fontSize: 34, color: '#fff', opacity: 0.85, marginTop: 10 }}>“Casa de ticia”</div>}
        </div>
      )}
      <Credito c={c} texto="Foto: Leandro Kibisz / Wikimedia Commons, CC BY-SA 3.0" />
    </AbsoluteFill>
  );
};

/* ---------- 5. El plano de la fachada pierde sus arcos ---------- */
const Arcos: React.FC<{ c: CorteH; dur: number; t0: number }> = ({ c, dur, t0 }) => {
  const f = useCurrentFrame();
  const W = 940, n = 11, bw = W / n;
  const c1 = fr(c.t.cortaron - t0), c2 = fr(c.t.otros - t0), fin = fr(c.t.ultimo - t0);
  // Avenida de Mayo pasa por el norte (a la derecha mirando desde la plaza); la Diagonal Sur, por el sur (izquierda)
  const cae = (i: number) => {
    const g = i >= 8 ? c1 : i <= 2 ? c2 : null;
    if (g === null) return 0;
    return interpolate(f, [g + (i >= 8 ? (i - 8) * 2 : (2 - i) * 2), g + 12 + (i >= 8 ? (i - 8) * 2 : (2 - i) * 2)], [0, 1], { ...clamp, easing: IN });
  };
  const marca = (g: number) => interpolate(f, [g - 4, g + 4], [0, 1], { ...clamp, easing: EXPO });
  const fusion = interpolate(f, [fin, fin + 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dibujo = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: EXPO });
  const resto = interpolate(f, [c2 + 18, c2 + 28], [0, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: '#151413' }}>
      <AbsoluteFill style={{ opacity: fusion }}>
        <Foto src="cabhoy.jpg" a={{ x: 0.5, y: 0.47, w: 0.34 }} b={{ x: 0.5, y: 0.46, w: 0.31 }} dur={dur - fin} t0={t0} punch={false} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - fusion * 0.9 }}>
        <g transform={`translate(${(1080 - W) / 2} 900)`}>
          {/* torre sobre el arco central */}
          <g opacity={dibujo}>
            <rect x={5 * bw + 6} y={-250} width={bw - 12} height={250} fill="none" stroke={PAP} strokeWidth={5} />
            <rect x={5 * bw + 18} y={-300} width={bw - 36} height={50} fill="none" stroke={PAP} strokeWidth={5} />
            <circle cx={5.5 * bw} cy={-150} r={18} fill="none" stroke={PAP} strokeWidth={4} />
            <path d={`M${5 * bw + 26} -80 a${bw / 2 - 26} ${bw / 2 - 26} 0 0 1 ${bw - 52} 0 v50 h${-(bw - 52)} z`} fill="none" stroke={PAP} strokeWidth={4} />
          </g>
          {Array.from({ length: n }, (_, i) => {
            const k = cae(i);
            const lado = i >= 8 ? 1 : -1;
            return (
              <g key={i} opacity={(1 - k) * dibujo} transform={`translate(${i * bw + lado * k * 80} ${k * 260}) rotate(${lado * k * 16} ${bw / 2} 300)`}>
                <rect x={0} y={0} width={bw} height={300} fill={k > 0 ? 'rgba(255,74,28,0.18)' : 'none'} stroke={k > 0 ? NAR : PAP} strokeWidth={4} />
                <path d={`M${bw * 0.2} 130 v-34 a${bw * 0.3} ${bw * 0.3} 0 0 1 ${bw * 0.6} 0 v34 z`} fill="none" stroke={k > 0 ? NAR : PAP} strokeWidth={4} />
                <path d={`M${bw * 0.14} 300 v-90 a${bw * 0.36} ${bw * 0.36} 0 0 1 ${bw * 0.72} 0 v90`} fill="none" stroke={k > 0 ? NAR : PAP} strokeWidth={4} />
              </g>
            );
          })}
          <line x1={-20} y1={300} x2={W + 20} y2={300} stroke={PAP} strokeWidth={5} opacity={dibujo} />
          {/* líneas de corte */}
          <line x1={8 * bw} y1={-40} x2={8 * bw} y2={340} stroke={NAR} strokeWidth={5} strokeDasharray="14 10" opacity={marca(c1) * (1 - resto * 0.6)} />
          <line x1={3 * bw} y1={-40} x2={3 * bw} y2={340} stroke={NAR} strokeWidth={5} strokeDasharray="14 10" opacity={marca(c2) * (1 - resto * 0.6)} />
        </g>
      </svg>
      <div style={{ position: 'absolute', top: 210, left: M, right: M, opacity: 1 - fusion }}>
        <Etiqueta texto="04 · LOS ARCOS" desde={3} color={SOL} />
      </div>
      <div style={{ position: 'absolute', top: 330, right: M, textAlign: 'right', opacity: 1 - fusion }}>
        {f >= c1 - 4 && <Linea desde={c1 - 4}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, letterSpacing: -4, color: '#fff' }}>1889</div></Linea>}
        {f >= c1 && <Linea desde={c1}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 36, color: NAR }}>− 3 arcos · Avenida de Mayo</div></Linea>}
      </div>
      <div style={{ position: 'absolute', top: 1310, left: M, opacity: 1 - fusion }}>
        {f >= c2 - 4 && <Linea desde={c2 - 4}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, letterSpacing: -4, color: '#fff' }}>1931</div></Linea>}
        {f >= c2 && <Linea desde={c2}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 36, color: NAR }}>− 3 arcos · Diagonal Sur</div></Linea>}
      </div>
      {fusion > 0 && (
        <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
          <Titulo lineas={['Por eso hoy', 'tiene cinco.']} desde={fin + 6} tam={104} />
        </div>
      )}
      {fusion > 0.5 && <Credito c={c} texto="Foto: Dennis G. Jarvis / Wikimedia Commons, CC BY-SA 2.0" />}
    </AbsoluteFill>
  );
};

/* ---------- 6. Guardalo, con Albus ---------- */
const Guarda: React.FC<{ c: CorteH; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const ic = interpolate(f, [10, 18], [0, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: NAR }}>
      <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
        <Linea desde={0} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(168, Math.round(1150 / c.guarda[0].length)), lineHeight: 0.9, letterSpacing: -6, color: TIN }}>{c.guarda[0]}</div></Linea>
        {c.guarda[1].split(' / ').map((l, j) => (
          <Linea key={j} desde={3 + j * 2} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 76, lineHeight: 1.04, letterSpacing: -2, color: '#fff' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', right: M, top: 620, opacity: ic, transform: `translateY(${(1 - ic) * 30}px)` }}>
        {c.icono === 'guardar' ? (
          <svg width={110} height={138} viewBox="0 0 24 30"><path d="M3 2h18v26l-9-7-9 7z" fill={TIN} fillOpacity={ic} stroke={TIN} strokeWidth={2.2} strokeLinejoin="round" /></svg>
        ) : (
          <svg width={132} height={122} viewBox="0 0 28 26"><path d="M3 3h22v15H12l-6 5v-5H3z" fill={TIN} fillOpacity={ic} stroke={TIN} strokeWidth={2} strokeLinejoin="round" /></svg>
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 880 }}><AlbusAccion accion={c.albus} W={1080} H={560} S={340} desde={2} /></div>
    </AbsoluteFill>
  );
};

/* ---------- Montaje ---------- */
export const Historia: React.FC<{ c: CorteH }> = ({ c }) => {
  const T = c.t;
  const J = (t: number) => piso(t - 0.04);
  const b = [0, J(T.carcel), J(T.cuarto), J(T.rayo), J(T.quinto), J(T.guarda), J(c.web.desde - 0.1), T.fin];
  const escenas: React.ReactNode[] = [
    <Gancho c={c} dur={fr(b[1])} />,
    <Carcel c={c} t0={b[1]} dur={fr(b[2]) - fr(b[1])} />,
    <Chocolate c={c} t0={b[2]} dur={fr(b[3]) - fr(b[2])} />,
    <Rayo c={c} t0={b[3]} dur={fr(b[4]) - fr(b[3])} />,
    <Arcos c={c} t0={b[4]} dur={fr(b[5]) - fr(b[4])} />,
    <Guarda c={c} dur={fr(b[6]) - fr(b[5])} />,
    <Web c={c as any} dur={fr(b[7]) - fr(b[6])} />,
  ];
  const hablando = (t: number) => c.palabras.some((p) => t >= p.t - 0.12 && t <= p.t + p.d + 0.12);
  const LOOP = 20 * BEAT_H; // la cama dura 15 s: se repite cada 5 compases exactos
  const vueltas = Math.ceil(T.fin / LOOP);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(b[i])} durationInFrames={Math.max(1, fr(b[i + 1]) - fr(b[i]))}>{el}</Sequence>)}
      {[b[1], b[2], b[3], b[4]].map((t, i) => <Sequence key={'k' + i} from={fr(t) - 5} durationInFrames={10}><Cortina color={i % 2 ? TIN : NAR} /></Sequence>)}
      <Sequence from={fr(b[5]) - 6} durationInFrames={12}><Cortina color={TIN} /></Sequence>
      <Sequence from={fr(b[6]) - 6} durationInFrames={12}><Cortina color={NAR} /></Sequence>
      <Subs c={c as any} naranja={[b[5], b[6]]} />
      <Audio src={staticFile(c.voz)} />
      <Sequence from={fr(c.web.desde)}><Audio src={staticFile(c.web.voz)} /></Sequence>
      {Array.from({ length: vueltas }, (_, k) => (
        <Sequence key={'m' + k} from={fr(k * LOOP)} durationInFrames={fr(LOOP) + 6}>
          <Audio src={staticFile(cortinaDe(c.musica))} volume={(f) => {
            const t = k * LOOP + f / FPS; const base = 1; /* cortina fija (dueño 13/12) */
            const ini = k === 0 ? 1 : Math.min(1, f / 6); const sal = Math.min(1, (fr(LOOP) + 6 - f) / 6);
            const fin = t > T.fin - 1 ? Math.max(0, T.fin - t) : 1;
            return base * ini * sal * fin;
          }} />
        </Sequence>
      ))}
      <Sequence from={0}><Audio src={staticFile('golpe.wav')} volume={0.4} /></Sequence>
      <Sequence from={fr(T.cinco)}><Audio src={staticFile('golpe.wav')} volume={0.5} /></Sequence>
      {[b[1], b[2], b[3], b[4], b[5], b[6]].map((t, i) => <Sequence key={'w' + i} from={fr(t) - 6}><Audio src={staticFile('whoosh.wav')} volume={0.32} /></Sequence>)}
      <Sequence from={fr(T.anios) - 18}><Audio src={staticFile('subida.wav')} volume={0.25} /></Sequence>
      <Sequence from={fr(T.chocolate)}><Audio src={staticFile('pop.wav')} volume={0.5} /></Sequence>
      <Sequence from={fr(T.rayo) - 1}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
      <Sequence from={fr(T.rayo)}><Audio src={staticFile('barrido.wav')} volume={0.35} /></Sequence>
      <Sequence from={fr(T.jus)}><Audio src={staticFile('tic.wav')} volume={0.5} /></Sequence>
      <Sequence from={fr(T.cortaron)}><Audio src={staticFile('golpe.wav')} volume={0.45} /></Sequence>
      <Sequence from={fr(T.otros)}><Audio src={staticFile('golpe.wav')} volume={0.45} /></Sequence>
      <Sequence from={fr(T.ultimo) - 20}><Audio src={staticFile('subida.wav')} volume={0.25} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
    </AbsoluteFill>
  );
};
