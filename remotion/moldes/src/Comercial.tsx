import React from 'react';
import { cortinaDe } from './Cortina';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import { loadFont } from '@remotion/fonts';

const NARANJA = '#ff4a1c';
const TINTA = '#121212';
const SOL = '#ffc21a';
const PAPEL = '#f6f5f2';
const F = 'Archivo';

for (const w of [700, 800, 900] as const) {
  loadFont({ family: F, url: staticFile(`archivo-${w}.woff2`), weight: String(w) });
}

export type Palabra = { t: number; d: number; w: string };
export type Corte = {
  red: 'instagram' | 'tiktok' | 'youtube';
  voz: string;
  palabras: Palabra[];
  musica: string;
  // segundos de cada bloque
  t: { gratis: number | null; cine: number; t1: number; t2: number; mapa: number; cierre: number; manda: number; fin: number };
  gancho: { numero: string; palabra: string; etiqueta: string };
  cta: string;
  manda: string;
  zonaAbajo: number; // px reservados abajo para la interfaz de la red
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Foto con movimiento de cámara lento (empuje y paneo). */
const Foto: React.FC<{ src: string; desde?: number; hasta?: number; x?: [number, number]; y?: [number, number]; dur: number; oscuro?: number; techo?: number }>
  = ({ src, desde = 1.18, hasta = 1.04, x = [0, 0], y = [0, 0], dur, oscuro = 0.35, techo = 0 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const s = desde + (hasta - desde) * p;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: TINTA }}>
      <Img src={staticFile(src)} style={{
        width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${s}) translate(${x[0] + (x[1] - x[0]) * p}px, ${y[0] + (y[1] - y[0]) * p}px)`,
      }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${oscuro * 0.9}) 0%, rgba(0,0,0,${oscuro * 0.2}) 35%, rgba(0,0,0,${oscuro * 0.4}) 60%, rgba(0,0,0,${oscuro + 0.35}) 100%)` }} />
      {techo > 0 && <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,12,${techo}) 0%, rgba(10,10,12,${techo * 0.8}) 22%, rgba(10,10,12,0) 45%)` }} />}
    </AbsoluteFill>
  );
};

/** Grano de película y viñeta: le saca el aspecto "plantilla". */
const Pelicula: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', opacity: 0.09, mixBlendMode: 'overlay' }}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)' }} />
    </AbsoluteFill>
  );
};

/** Destello blanco en el corte. */
const Flash: React.FC<{ fuerza?: number }> = ({ fuerza = 0.85 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 2, 7], [fuerza, fuerza * 0.6, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ background: '#fff', opacity: o, pointerEvents: 'none' }} />;
};

const Credito: React.FC<{ texto: string; abajo: number }> = ({ texto, abajo }) => (
  <div style={{ position: 'absolute', left: 40, bottom: abajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: '#fff', opacity: 0.55, letterSpacing: 0.2 }}>{texto}</div>
);

/** Bloque 1: el número gigante cae y golpea. */
const Gancho: React.FC<{ c: Corte }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const golpe = spring({ frame: f - 2, fps, config: { damping: 11, stiffness: 180, mass: 0.7 } });
  const esc = interpolate(golpe, [0, 1], [3.2, 1]);
  const temblor = f < 12 ? Math.sin(f * 2.4) * (12 - f) * 0.9 : 0;
  const pal = spring({ frame: f - 9, fps, config: { damping: 16, stiffness: 160 } });
  const eti = spring({ frame: f - 14, fps, config: { damping: 18 } });
  const g = c.t.gratis == null ? 1e9 : Math.round(c.t.gratis * fps);
  const sale = interpolate(f, [g - 3, g + 5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Foto src="hd-2.jpg" dur={Math.round(c.t.cine * fps)} desde={1.35} hasta={1.12} x={[40, -20]} oscuro={0.55} />
      <Credito texto="Foto: Kaled Naya / Wikimedia Commons (CC BY-SA 3.0)" abajo={c.zonaAbajo} />
      <AbsoluteFill style={{ transform: `translate(${temblor}px, ${temblor * 0.6}px) scale(${0.85 + sale * 0.15})`, opacity: sale }}>
        <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center' }}>
          <div style={{
            display: 'inline-block', fontFamily: F, fontWeight: 800, fontSize: 40, letterSpacing: 6, color: TINTA,
            background: SOL, padding: '10px 26px', borderRadius: 6, transform: `translateY(${(1 - eti) * -40}px)`, opacity: eti,
          }}>{c.gancho.etiqueta}</div>
        </div>
        <div style={{
          position: 'absolute', top: 330, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 900,
          fontSize: 760, lineHeight: 1, color: NARANJA, transform: `scale(${esc})`, opacity: Math.min(1, golpe * 2),
          textShadow: '0 30px 80px rgba(0,0,0,0.55)', letterSpacing: -30,
        }}>{c.gancho.numero}</div>
        <div style={{
          position: 'absolute', top: 1080, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 900,
          fontSize: c.gancho.palabra.length > 8 ? 116 : 150, letterSpacing: -4, color: "#fff", transform: `translateY(${(1 - pal) * 60}px)`, opacity: pal,
          textShadow: '0 10px 40px rgba(0,0,0,0.6)',
        }}>{c.gancho.palabra}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Sello GRATIS que se estampa. */
const Gratis: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        marginTop: -80, fontFamily: F, fontWeight: 900, fontSize: 210, color: TINTA, background: SOL, padding: '18px 54px 26px',
        borderRadius: 18, transform: `rotate(-7deg) scale(${interpolate(s, [0, 1], [2.6, 1])})`, opacity: Math.min(1, s * 3),
        boxShadow: '0 30px 90px rgba(0,0,0,0.5)', letterSpacing: -6,
      }}>GRATIS</div>
    </AbsoluteFill>
  );
};

/** Franjas de cine (letterbox) que entran. */
const Franjas: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 12], [0, 150], { extrapolateRight: 'clamp', easing: ease });
  return (
    <>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: h, background: '#000' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h, background: '#000' }} />
    </>
  );
};

/** Entrada de cine con perforado. */
const Entrada: React.FC<{ titulo: string; bajada: string; tipo: string; desde: number; top: number; giro: number }>
  = ({ titulo, bajada, tipo, desde, top, giro }) => {
  const f = useCurrentFrame() - desde;
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 15, stiffness: 120 } });
  if (f < -1) return null;
  return (
    <div style={{
      position: 'absolute', left: 70, right: 70, top, transform: `translateX(${(1 - s) * (giro > 0 ? 1200 : -1200)}px) rotate(${giro * s}deg)`,
      display: 'flex', background: PAPEL, borderRadius: 22, boxShadow: '0 30px 80px rgba(0,0,0,0.45)', overflow: 'hidden',
    }}>
      <div style={{ width: 70, background: NARANJA }} />
      <div style={{ borderLeft: `6px dashed ${TINTA}22`, padding: '30px 40px 38px', flex: 1 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 28, letterSpacing: 6, color: NARANJA, marginBottom: 10 }}>{tipo}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 70, lineHeight: 1, letterSpacing: -2, color: TINTA }}>{titulo}</div>
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 38, lineHeight: 1.2, marginTop: 16, color: '#3a3a3e' }}>{bajada}</div>
      </div>
    </div>
  );
};

const Cine: React.FC<{ c: Corte }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lugar = spring({ frame: f - 2, fps, config: { damping: 18 } });
  const s1 = Math.round((c.t.t1 - c.t.cine) * fps) - 4;
  const s2 = Math.round((c.t.t2 - c.t.cine) * fps) - 4;
  const dur = Math.round((c.t.mapa - c.t.cine) * fps);
  return (
    <AbsoluteFill>
      <Foto src="hd-1.jpg" dur={dur} desde={1.28} hasta={1.14} x={[-50, 50]} oscuro={0.5} techo={0.7} />
      <Franjas />
      <div style={{ position: 'absolute', top: 210, left: 70, right: 70, opacity: lugar, transform: `translateY(${(1 - lugar) * 30}px)` }}>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 36, letterSpacing: 8, color: SOL }}>CINE · RECOLETA</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 0.95, letterSpacing: -3, color: '#fff', marginTop: 12, textShadow: '0 8px 30px rgba(0,0,0,0.5)' }}>
          Centro Cultural Recoleta
        </div>
      </div>
      <Entrada desde={s1} top={640} giro={-2} tipo="CORTO" titulo="Extraordinaria" bajada="Una superheroína retirada, de 75 años." />
      <Entrada desde={s2} top={940} giro={1.5} tipo="DOCUMENTAL" titulo="El campo en mí" bajada="La vida de la abuela de la directora." />
      <Credito texto="Foto: Claudio Elias / Wikimedia Commons (dominio público)" abajo={150} />
    </AbsoluteFill>
  );
};

type MapaDatos = { bbox: [number, number, number, number]; vias: { k: string; p: [number, number][] }[]; verdes: [number, number][][]; tren: [number, number][][] };

const Mapa: React.FC<{ datos: MapaDatos; c: Corte }> = ({ datos, c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = 1080;
  const [s, w, n, e] = datos.bbox;
  const xy = ([la, lo]: [number, number]) => [((lo - w) / (e - w)) * L, ((n - la) / (n - s)) * L * 1.35];
  const d = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${xy(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const dibujo = interpolate(f, [0, 34], [0, 1], { extrapolateRight: 'clamp', easing: ease });
  const zoom = interpolate(f, [0, 80], [1.0, 1.55], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const [px, py] = xy([-34.5863, -58.39251]);
  const pin = spring({ frame: f - 22, fps, config: { damping: 8, stiffness: 160, mass: 0.6 } });
  const onda = ((f - 28) % 30) / 30;
  const dia = spring({ frame: f - 30, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${px}px ${py + 120}px` }}>
        <svg width={L} height={1920} style={{ position: 'absolute', top: 120 }}>
          {datos.verdes.map((p, i) => <path key={'v' + i} d={d(p) + 'Z'} fill={NARANJA} fillOpacity={0.12 * dibujo} />)}
          {datos.tren.map((p, i) => <path key={'t' + i} d={d(p)} fill="none" stroke={TINTA} strokeOpacity={0.35} strokeWidth={2.4} strokeDasharray="8 6" pathLength={1} style={{ strokeDashoffset: 0 }} opacity={dibujo} />)}
          {datos.vias.map((v, i) => {
            const grueso = ['primary', 'secondary', 'trunk'].includes(v.k) ? 7 : ['tertiary'].includes(v.k) ? 4.5 : 2.6;
            const demora = (i % 23) / 60;
            const k = Math.max(0, Math.min(1, (dibujo - demora) / (1 - demora)));
            return <path key={'r' + i} d={d(v.p)} fill="none" stroke={TINTA} strokeOpacity={grueso > 4 ? 0.7 : 0.38} strokeWidth={grueso}
              strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />;
          })}
          {f > 28 && <circle cx={px} cy={py} r={20 + onda * 90} fill="none" stroke={NARANJA} strokeWidth={5} opacity={1 - onda} />}
          <g transform={`translate(${px} ${py - (1 - pin) * 300}) scale(${0.6 + pin * 0.4})`} opacity={Math.min(1, pin * 2)}>
            <path transform="translate(-36 -96) scale(3)" fill={NARANJA} stroke={TINTA} strokeWidth={0.6} d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0z" />
            <circle cx={0} cy={-61} r={13} fill={PAPEL} />
          </g>
        </svg>
      </div>
      <div style={{ position: 'absolute', top: 150, left: 70, right: 70, transform: `translateY(${(1 - dia) * -50}px)`, opacity: dia }}>
        <div style={{ display: 'inline-block', background: TINTA, color: '#fff', fontFamily: F, fontWeight: 900, fontSize: 120, letterSpacing: -4, padding: '6px 30px 16px', borderRadius: 14 }}>
          Jueves 17
        </div>
        <div style={{ marginTop: 18, fontFamily: F, fontWeight: 800, fontSize: 44, color: TINTA }}>Junín 1930 · Recoleta</div>
      </div>
      <div style={{ position: 'absolute', right: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: TINTA, opacity: 0.5 }}>© OpenStreetMap</div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{ c: Corte }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f, fps, config: { damping: 20 } });
  const manda = Math.round((c.t.manda - c.t.cierre) * fps);
  const m = spring({ frame: f - manda, fps, config: { damping: 13 } });
  const logo = spring({ frame: f - manda - 18, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: NARANJA, clipPath: `circle(${entra * 150}% at 50% 40%)` }}>
      <div style={{ position: 'absolute', top: 230, left: 70, right: 70 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 290, lineHeight: 0.85, letterSpacing: -12, color: TINTA }}>1</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 112, lineHeight: 0.95, letterSpacing: -4, color: TINTA, marginTop: 10 }}>{c.cta}</div>
      </div>
      <div style={{
        position: 'absolute', top: 960, left: 70, right: 70, fontFamily: F, fontWeight: 800, fontSize: 62, lineHeight: 1.08,
        color: '#fff', background: TINTA, padding: '28px 36px 34px', borderRadius: 20,
        transform: `translateY(${(1 - m) * 80}px) rotate(${(1 - m) * -3}deg)`, opacity: m,
      }}>{c.manda}</div>
      <div style={{ position: 'absolute', top: 1210, left: 70, right: 70, opacity: logo, transform: `translateY(${(1 - logo) * 30}px)` }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 66, color: TINTA, letterSpacing: -2 }}>Che, hagamos.</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, color: TINTA }}>chehagamos.com · confirmalo en la fuente</div>
      </div>
    </AbsoluteFill>
  );
};

/** Subtítulos: grupos de hasta 3 palabras, la palabra que suena en naranja. */
const Subtitulos: React.FC<{ c: Corte; oscuroFondo: (t: number) => boolean }> = ({ c, oscuroFondo }) => {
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
  const actual = grupos.find((gr, i) => t >= gr[0].t - 0.05 && t < (grupos[i + 1]?.[0].t ?? gr[gr.length - 1].t + 0.9) - 0.05);
  if (!actual) return null;
  const sobreNaranja = !oscuroFondo(t);
  return (
    <div style={{ position: 'absolute', left: 60, right: 140, bottom: c.zonaAbajo + 60, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: sobreNaranja ? TINTA : 'rgba(0,0,0,0.62)', padding: '12px 26px 16px', borderRadius: 14, fontFamily: F, fontWeight: 800, fontSize: 54, color: '#fff', letterSpacing: -0.5, textAlign: 'center' }}>
        {actual.map((p, i) => (
          <span key={i} style={{ color: t >= p.t - 0.03 && t < p.t + p.d + 0.12 ? (sobreNaranja ? SOL : NARANJA) : '#fff' }}>
            {p.w}{i < actual.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Comercial: React.FC<{ c: Corte; mapa: MapaDatos }> = ({ c, mapa }) => {
  const { fps } = useVideoConfig();
  const fr = (s: number) => Math.round(s * fps);
  const T = c.t;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Sequence durationInFrames={fr(T.cine)}><Gancho c={c} /></Sequence>
      {T.gratis != null && <Sequence from={fr(T.gratis)} durationInFrames={fr(T.cine - T.gratis)}><Gratis /></Sequence>}
      <Sequence from={fr(T.cine)} durationInFrames={fr(T.mapa - T.cine)}><Cine c={c} /></Sequence>
      <Sequence from={fr(T.mapa)} durationInFrames={fr(T.cierre - T.mapa)}><Mapa datos={mapa} c={c} /></Sequence>
      <Sequence from={fr(T.cierre)}><Cierre c={c} /></Sequence>
      <Pelicula />
      {[0, T.gratis, T.cine, T.mapa].filter((x) => x != null).map((s, i) => <Sequence key={i} from={fr(s)} durationInFrames={8}><Flash fuerza={i === 0 ? 0 : 0.7} /></Sequence>)}
      <Subtitulos c={c} oscuroFondo={(t) => t < T.mapa} />
      <Audio src={staticFile(c.voz)} />
      <Audio src={staticFile(cortinaDe(c.musica))} volume={(f) => interpolate(f, [0, 10, fr(T.fin) - 25, fr(T.fin)], [1, 1, 1, 0], { extrapolateRight: 'clamp' })} />
      {[T.gratis, T.cine, T.mapa, T.cierre].filter((x) => x != null).map((s, i) => (
        <Sequence key={'w' + i} from={Math.max(0, fr(s) - 6)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>
      ))}
      <Sequence from={2}><Audio src={staticFile('pop.wav')} volume={0.8} /></Sequence>
      {T.gratis != null && <Sequence from={fr(T.gratis)}><Audio src={staticFile("pop.wav")} volume={0.7} /></Sequence>}
      <Sequence from={fr(T.t1) - 4}><Audio src={staticFile('pop.wav')} volume={0.4} /></Sequence>
      <Sequence from={fr(T.t2) - 4}><Audio src={staticFile('pop.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
