/**
 * Formato 8, "A o B": duelo de dos lugares parecidos. El porteño elige bando y lo dice en los comentarios.
 * - Gancho con la pantalla partida (A arriba, B abajo), cada mitad con su pregunta, y el sello "SIN TIBIOS".
 * - Lado A y lado B: letra gigante, nombre cuando se dice y datos comparables verificados que aparecen con la voz.
 * - Duelo: pantalla partida al medio con rayo y "VS"; cada fila cae con su golpe (PALERMO | BOEDO, ESTRELLA | TRADICIÓN).
 * - "Qué clase de porteño sos" (opinión de la marca, sin datos inventados) y cierre con Albus tirando la moneda A/B.
 * Música propia de MusicGen (cumbia), cortes en cada golpe.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { Linea, Subs, Web } from './Ritmo';
import { type Plano } from './Cielo';
import { Golpes, Sacudir, RGB } from './CieloV2';
import { AlbusAccion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const fr = (s: number) => Math.round(s * FPS);

export type Lado = { letra: 'A' | 'B'; nombre: string[]; tNombre: number; /** Dónde queda («PALERMO · CALLE 123»), debajo del nombre (dueño 29/12/2026). */ donde?: string; chips: { t: string; en: number }[]; planos: Plano[]; ilustrativa: boolean; t: number; fin: number };
export type Fila = { a: string; b: string; subA?: string; subB?: string; enA: number; enB: number };
export type CorteD = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; beat: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  gancho: { a: string[]; b: string[]; enB: number; tTibios: number; sello: string };
  lados: [Lado, Lado]; duelo: { t: number; filas: Fila[] }; porteno: { t: number; a: string[]; b: string[]; enA: number; enB: number };
  fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number;
};
const color = (l: 'A' | 'B') => (l === 'A' ? SOL : NAR);

/* Una mitad de pantalla con su montaje (recorta el cuadro completo) */
const Mitad: React.FC<{ planos: Plano[]; dur: number; paso: number; caja: React.CSSProperties; dx?: number; dy?: number; oscuro?: number }> = ({ planos, dur, paso, caja, dx = 0, dy = 0, oscuro = 0.3 }) => (
  <div style={{ position: 'absolute', overflow: 'hidden', ...caja }}>
    <div style={{ position: 'absolute', left: dx, top: dy, width: 1080, height: 1920 }}><Golpes planos={planos} dur={dur} paso={paso} oscuro={oscuro} /></div>
  </div>
);
const Letra: React.FC<{ l: 'A' | 'B'; desde: number; tam?: number }> = ({ l, desde, tam = 190 }) => {
  const f = useCurrentFrame() - desde;
  const s = interpolate(f, [0, 7], [desde === 0 ? 1.25 : 2.4, 1], { ...clamp, easing: EXPO });
  return (
    <div style={{ width: tam, height: tam, borderRadius: '50%', background: color(l), border: `8px solid ${TIN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${l === 'A' ? -6 : 6}deg)`, opacity: f >= 0 ? 1 : 0, boxShadow: '0 14px 40px rgba(0,0,0,0.45)' }}>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: tam * 0.68, color: TIN, lineHeight: 1, marginTop: -tam * 0.06 }}>{l}</span>
    </div>
  );
};
const Credito: React.FC<{ c: CorteD; planos: Plano[]; ilustrativa: boolean }> = ({ c, planos, ilustrativa }) => (
  <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
    {ilustrativa ? 'Foto ilustrativa: ' : 'Foto: '}{Array.from(new Set(planos.map((x) => x.credito))).join(' · ')}
  </div>
);
const Rayo: React.FC<{ f: number; vertical: boolean }> = ({ f, vertical }) => {
  const pts = Array.from({ length: 13 }, (_, i) => [(i % 2 ? 1 : -1) * (14 + ((i * 37 + Math.floor(f / 3) * 11) % 18)), (i / 12) * 1920]);
  const d = pts.map(([x, y], i) => (i ? 'L' : 'M') + (vertical ? 540 + x : y * 0.5625) + ' ' + (vertical ? y : 960 + x)).join(' ');
  return <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}><path d={d} fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 18px ${SOL})` }} /></svg>;
};
const VS: React.FC<{ desde: number; y?: number }> = ({ desde, y = 960 }) => {
  const f = useCurrentFrame() - desde;
  const s = interpolate(f, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.6)) });
  return <div style={{ position: 'absolute', left: 540 - 95, top: y - 95, width: 190, height: 190, borderRadius: '50%', background: TIN, border: `8px solid #fff`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${-8 + 3 * Math.sin(f / 3)}deg)` }}>
    <span style={{ fontFamily: F, fontWeight: 900, fontSize: 92, color: '#fff', letterSpacing: -4, marginTop: -8 }}>VS</span>
  </div>;
};

/* ---------- Gancho (dueño, 13/12: "Lo empezaría así, bien fuerte"): el duelo partido al medio desde el cuadro 0 ---------- */
const Gancho: React.FC<{ c: CorteD; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const g = c.gancho; const fb = fr(g.enB), ft = fr(g.tTibios);
  const [A, Bl] = c.lados;
  const sello = interpolate(f, [ft - 1, ft + 5], [3, 1], { ...clamp, easing: EXPO });
  const lado = (l: 'A' | 'B', lineas: string[], desde: number) => {
    const a = desde === 0 ? 1 : interpolate(f, [desde - 1, desde + 5], [0, 1], { ...clamp, easing: EXPO });
    const tam = Math.min(100, Math.round(690 / Math.max(...lineas.map((x) => x.length))));
    return <div style={{ position: 'absolute', top: 540, left: l === 'A' ? 24 : 564, width: 492, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: a,
      transform: `translateX(${(1 - a) * (l === 'A' ? -220 : 220)}px) scale(${desde === 0 ? interpolate(f, [0, 6], [1.15, 1], { ...clamp, easing: EXPO }) : interpolate(f, [desde, desde + 5], [1.4, 1], { ...clamp, easing: EXPO })})` }}>
      {lineas.map((x, j) => <div key={j} style={{ fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap', padding: '10px 22px 16px', borderRadius: 16,
        color: j ? (l === 'A' ? TIN : '#fff') : '#fff', background: j ? color(l) : 'rgba(18,18,18,0.8)' }}>{x}</div>)}
    </div>;
  };
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Sacudir en={0} fuerza={16}><Mitad planos={A.planos} dur={dur} paso={B / 2} caja={{ left: 0, top: 0, width: 540, height: 1920 }} dx={-270} oscuro={0.45} /></Sacudir>
      <Sacudir en={fb} fuerza={16}><Mitad planos={Bl.planos} dur={dur} paso={B / 2} caja={{ left: 540, top: 0, width: 540, height: 1920 }} dx={-270} oscuro={0.45} /></Sacudir>
      <Rayo f={f} vertical />
      <div style={{ position: 'absolute', top: 200, left: 0, width: 540, display: 'flex', justifyContent: 'center' }}><Letra l="A" desde={0} tam={170} /></div>
      <div style={{ position: 'absolute', top: 200, left: 540, width: 540, display: 'flex', justifyContent: 'center' }}><Letra l="B" desde={0} tam={170} /></div>
      {lado('A', g.a, 0)}
      {f >= fb - 1 && lado('B', g.b, fb)}
      <VS desde={0} y={1200} />
      {f >= ft - 1 && (
        <Sacudir en={ft} fuerza={34}>
          <AbsoluteFill style={{ background: 'rgba(18,18,18,0.55)' }} />
          <div style={{ position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${sello}) rotate(-9deg)`, border: `14px solid ${NAR}`, borderRadius: 26, padding: '18px 44px 30px', background: 'rgba(18,18,18,0.7)' }}>
              <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(170, Math.round(1500 / g.sello.length)), color: NAR, letterSpacing: -6, whiteSpace: 'nowrap' }}>{g.sello}</span>
            </div>
          </div>
        </Sacudir>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Un lado ---------- */
const LadoV: React.FC<{ c: CorteD; l: Lado; dur: number }> = ({ c, l, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const fn = fr(l.tNombre - l.t);
  const tamN = Math.min(150, Math.round(1080 / Math.max(...l.nombre.map((x) => x.length))));
  return (
    <AbsoluteFill>
      <Golpes planos={l.planos} dur={dur} paso={B} oscuro={0.3} />
      <div style={{ position: 'absolute', top: 190, left: M }}><Letra l={l.letra} desde={0} /></div>
      {f >= fn - 2 && (
        <div style={{ position: 'absolute', top: 420, left: M, right: M }}>
          {l.nombre.map((x, j) => (
            <Linea key={j} desde={fn + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamN, lineHeight: 1, letterSpacing: -5, color: j ? color(l.letra) : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{x}</div></Linea>
          ))}
          {l.donde && <Linea desde={fn + 8}><div style={{ fontFamily: F, fontWeight: 800, fontSize: Math.min(46, Math.round(1500 / l.donde.length)), color: '#fff', marginTop: 16, whiteSpace: 'nowrap', textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>{l.donde}</div></Linea>}
        </div>
      )}
      <div style={{ position: 'absolute', top: 820, left: M, right: M, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18 }}>
        {l.chips.map((ch, j) => {
          const d = fr(ch.en - l.t);
          const a = interpolate(f, [d - 2, d + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
          return <span key={ch.t} style={{ fontFamily: F, fontWeight: 900, fontSize: 58, color: j % 2 ? TIN : '#fff', background: j % 2 ? color(l.letra) : 'rgba(18,18,18,0.85)', border: `4px solid ${color(l.letra)}`, padding: '8px 26px 12px', borderRadius: 14, transform: `scale(${a}) rotate(${j % 2 ? 2 : -2}deg)`, transformOrigin: 'left center', opacity: a, whiteSpace: 'nowrap' }}>{ch.t}</span>;
        })}
      </div>
      <Credito c={c} planos={l.planos} ilustrativa={l.ilustrativa} />
    </AbsoluteFill>
  );
};

/* ---------- Duelo: pantalla partida al medio ---------- */
const Duelo: React.FC<{ c: CorteD; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const [A, Bl] = c.lados;
  const t0 = c.duelo.t;
  const celda = (txt: string, sub: string | undefined, en: number, lado: 'A' | 'B', y: number) => {
    const d = fr(en - t0);
    const a = interpolate(f, [d - 1, d + 6], [0, 1], { ...clamp, easing: EXPO });
    const tam = Math.min(84, Math.round(600 / txt.length)); // nunca toca el borde (ALMAGRO, 14/12)
    return <div key={lado + y} style={{ position: 'absolute', top: y, left: lado === 'A' ? 24 : 564, width: 492, textAlign: 'center', opacity: a, transform: `translateX(${(1 - a) * (lado === 'A' ? -200 : 200)}px) scale(${interpolate(f, [d, d + 5], [1.3, 1], { ...clamp, easing: EXPO })})` }}>
      <div style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: tam, color: lado === 'A' ? TIN : '#fff', background: color(lado), padding: '10px 22px 16px', borderRadius: 16, whiteSpace: 'nowrap', letterSpacing: -2 }}>{txt}</div>
      {sub && <div style={{ fontFamily: F, fontWeight: 800, fontSize: 34, color: '#fff', marginTop: 10, textShadow: '0 4px 16px rgba(0,0,0,0.8)' }}>{sub}</div>}
    </div>;
  };
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Mitad planos={A.planos} dur={dur} paso={B} caja={{ left: 0, top: 0, width: 540, height: 1920 }} dx={-270} oscuro={0.5} />
      <Mitad planos={Bl.planos} dur={dur} paso={B} caja={{ left: 540, top: 0, width: 540, height: 1920 }} dx={-270} oscuro={0.5} />
      <Rayo f={f} vertical />
      <div style={{ position: 'absolute', top: 200, left: 0, width: 540, display: 'flex', justifyContent: 'center' }}><Letra l="A" desde={0} tam={150} /></div>
      <div style={{ position: 'absolute', top: 200, left: 540, width: 540, display: 'flex', justifyContent: 'center' }}><Letra l="B" desde={3} tam={150} /></div>
      {c.duelo.filas.flatMap((r, i) => [celda(r.a, r.subA, r.enA, 'A', 520 + i * 330), celda(r.b, r.subB, r.enB, 'B', 520 + i * 330)])}
      <VS desde={4} y={1200} />
      <Credito c={c} planos={[...A.planos, ...Bl.planos]} ilustrativa />
    </AbsoluteFill>
  );
};

/* ---------- Qué clase de porteño sos ---------- */
const Porteno: React.FC<{ c: CorteD; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const p = c.porteno;
  const carta = (l: 'A' | 'B', lineas: string[], en: number, y: number) => {
    const d = fr(en - p.t);
    const a = interpolate(f, [d - 2, d + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
    return <div key={l} style={{ position: 'absolute', top: y, left: M, right: M, display: 'flex', alignItems: 'center', gap: 30, padding: '30px 34px', borderRadius: 30, background: 'rgba(18,18,18,0.88)', border: `6px solid ${color(l)}`, transform: `scale(${a}) rotate(${l === 'A' ? -2 : 2}deg)`, opacity: a }}>
      <Letra l={l} desde={d} tam={140} />
      <div>{lineas.map((x, j) => <div key={j} style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(84, Math.round(1100 / Math.max(...lineas.map((z) => z.length)))), lineHeight: 1.05, color: j ? color(l) : '#fff', whiteSpace: 'nowrap', letterSpacing: -1.5 }}>{x}</div>)}</div>
    </div>;
  };
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Golpes planos={[...c.lados[0].planos, ...c.lados[1].planos]} dur={dur} paso={c.beat * FPS} oscuro={0.7} />
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <Linea desde={0}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, lineHeight: 1, letterSpacing: -3, color: '#fff', whiteSpace: 'nowrap' }}>¿QUÉ PORTEÑO SOS?</div></Linea>
      </div>
      {carta('A', p.a, p.enA, 460)}
      {carta('B', p.b, p.enB, 860)}
    </AbsoluteFill>
  );
};

/* ---------- Cierre: comentá A o B, con Albus tirando la moneda ---------- */
const Guarda: React.FC<{ c: CorteD; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const k = Math.floor(f / B) % 2;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 70%, #2a1d12 0%, #0f1115 70%)' }}>
      <div style={{ position: 'absolute', top: 230, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => (
          <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(150, Math.round(1150 / l.length)), lineHeight: 0.98, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 90 }}>
        {(['A', 'B'] as const).map((l, i) => <div key={l} style={{ transform: `scale(${k === i ? 1.12 : 0.92})`, transition: 'none' }}><Letra l={l} desde={4 + i * 3} tam={190} /></div>)}
      </div>
      {/* Albus sube para no pisar los subtítulos (dueño 18/12: los subtítulos se mantienen siempre). */}
      <div style={{ position: 'absolute', left: 0, top: 560 }}><AlbusAccion accion="moneda" W={1080} H={760} S={440} desde={2} /></div>
    </AbsoluteFill>
  );
};

const Entra: React.FC<{ children: React.ReactNode; desde?: 'der' | 'izq' }> = ({ children, desde = 'der' }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [desde === 'der' ? 1080 : -1080, 0], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}<AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.35, 0], clamp), mixBlendMode: 'overlay' }} /></AbsoluteFill>;
};

/* ---------- Montaje ---------- */
export const DueloAB: React.FC<{ c: CorteD }> = ({ c }) => {
  const [A, Bl] = c.lados;
  const escenas: [number, number, React.ReactNode][] = [
    [0, A.t, <Gancho c={c} dur={fr(A.t) + 10} />],
    [A.t, Bl.t, <Entra desde="izq"><LadoV c={c} l={A} dur={fr(Bl.t) - fr(A.t) + 10} /></Entra>],
    [Bl.t, c.duelo.t, <Entra><LadoV c={c} l={Bl} dur={fr(c.duelo.t) - fr(Bl.t) + 10} /></Entra>],
    [c.duelo.t, c.porteno.t, <Entra><Duelo c={c} dur={fr(c.porteno.t) - fr(c.duelo.t) + 10} /></Entra>],
    [c.porteno.t, c.fin.t, <Entra desde="izq"><Porteno c={c} dur={fr(c.fin.t) - fr(c.porteno.t) + 10} /></Entra>],
    [c.fin.t, c.web.desde - 0.1, <Entra><Guarda c={c} dur={fr(c.web.desde - 0.1) - fr(c.fin.t)} /></Entra>],
    [c.web.desde - 0.1, c.fin2, <Web c={c as any} dur={fr(c.fin2) - fr(c.web.desde - 0.1)} />],
  ];
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const ft = fr(c.gancho.tTibios);
  const golpes = [0, fr(c.gancho.enB), ft, ...c.duelo.filas.flatMap((r) => [fr(r.enA), fr(r.enB)]), fr(c.porteno.enA), fr(c.porteno.enB), ...c.lados.flatMap((l) => l.chips.map((ch) => fr(ch.en)))];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map(([a, b, el], i) => <Sequence key={i} from={fr(a)} durationInFrames={Math.max(1, fr(b) - fr(a)) + (i < escenas.length - 1 ? 10 : 0)}>{el}</Sequence>)}
      <Subs c={c as any} naranja={[c.gancho.tTibios - 0.1, c.gancho.tTibios + c.beat * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        const base = 1; /* cortina fija (dueño 13/12) */
        const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
        return base * fin;
      }} />
      {golpes.map((x, i) => <Sequence key={'g' + i} from={x}><Audio src={staticFile('golpe.wav')} volume={x === ft ? 1 : 0.4} /></Sequence>)}
      {[A.t, Bl.t, c.duelo.t, c.porteno.t, c.fin.t].map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
