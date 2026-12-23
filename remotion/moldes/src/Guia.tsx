/**
 * Formato 10, "Cómo hacer X sin sufrir": el error típico y tres consejos verificados para un plan clásico.
 * - Gancho desde el cuadro 0 con la pregunta del error («¿UN SÁBADO?») y sello «ERROR» con golpe.
 * - Tres pasos con número gigante, barra de progreso arriba y datos que aparecen cuando la voz los dice; una yapa.
 * - Cierre con la lista resumida (la captura que se guarda) y Albus apagando el despertador ("llegá temprano").
 * Música propia de MusicGen (electro tango), cortes en cada golpe.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { Linea, Subs, Web } from './Ritmo';
import { type Plano } from './Cielo';
import { Golpes, Sacudir, RGB } from './CieloV2';
import { AlbusAccion, type Accion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const fr = (s: number) => Math.round(s * FPS);

export type Paso = { n: string; t: number; titulo: string[]; tTitulo: number; chips: { t: string; en: number }[]; planos: Plano[]; resumen: string };
export type CorteG = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; beat: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  gancho: { tema: string; lineas: { t: string; en: number }[]; tError: number; sello: string[]; planos: Plano[] };
  pasos: Paso[]; yapa: Paso;
  fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number;
  albus?: Accion;
};

const Credito: React.FC<{ c: CorteG; planos: Plano[] }> = ({ c, planos }) => (
  <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
    {'Foto: ' + Array.from(new Set(planos.map((x) => x.credito))).join(' · ')}
  </div>
);

/* ---------- Gancho (dueño 13/12: "le falta fuerza para enganchar"): golpe y zoom en el cuadro 0, palabras que caen con la voz, sello que abre la pregunta ---------- */
const Gancho: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const g = c.gancho; const fe = fr(g.tError);
  const s = interpolate(f, [fe - 1, fe + 5], [3.2, 1], { ...clamp, easing: EXPO });
  const zoom = interpolate(f, [0, 9], [1.45, 1], { ...clamp, easing: EXPO });
  const tam = Math.min(210, Math.round(1300 / Math.max(...g.lineas.map((l) => l.t.length))));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}><Sacudir en={0} fuerza={22}><Golpes planos={g.planos} dur={dur} paso={(c.beat * FPS) / 2} oscuro={0.42} /></Sacudir></AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.45, 0], clamp) }} />
      {f >= fe - 1 && <AbsoluteFill style={{ background: NAR, mixBlendMode: 'multiply', opacity: interpolate(f, [fe, fe + 3, fe + 14], [0.9, 0.55, 0.45], clamp) }} />}
      <div style={{ position: 'absolute', top: 200, left: M }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: TIN, background: SOL, padding: '6px 22px 10px', borderRadius: 12, whiteSpace: 'nowrap' }}>{g.tema}</span>
      </div>
      {g.lineas.map((l, i) => {
        const d = fr(l.en);
        if (f < d - 1) return null;
        const k = interpolate(f, [d - 1, d + 5], [1.7, 1], { ...clamp, easing: EXPO });
        return <Sacudir key={i} en={d} fuerza={i ? 12 : 0}><div style={{ position: 'absolute', top: 320 + i * tam * 0.98, left: M, fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 0.95, letterSpacing: -7, color: i === g.lineas.length - 1 ? SOL : '#fff', whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: 'left center', textShadow: '0 8px 34px rgba(0,0,0,0.65)' }}>{l.t}</div></Sacudir>;
      })}
      {f >= fe - 1 && (
        <Sacudir en={fe} fuerza={40}>
          <div style={{ position: 'absolute', top: 1030 - 1.6 * Math.max(0, c.zonaAbajo - 420) /* en YouTube el subtítulo va 140 px más alto (22/12/2026) */, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${s}) rotate(-7deg)`, border: `16px solid ${NAR}`, borderRadius: 30, padding: '14px 50px 26px', background: 'rgba(18,18,18,0.8)', textAlign: 'center' }}>
              {g.sello.map((l, j) => <div key={j} style={{ fontFamily: F, fontWeight: 900, fontSize: j ? 92 : 200, lineHeight: 0.95, color: j ? '#fff' : NAR, letterSpacing: j ? -2 : -8, whiteSpace: 'nowrap' }}>{l}</div>)}
            </div>
          </div>
        </Sacudir>
      )}
    </AbsoluteFill>
  );
};

/* Barra de progreso de los pasos */
const Progreso: React.FC<{ total: number; hecho: number; f: number }> = ({ total, hecho, f }) => (
  <div style={{ position: 'absolute', top: 150, left: M, right: M, display: 'flex', gap: 14 }}>
    {Array.from({ length: total }, (_, i) => {
      const lleno = i < hecho - 1 ? 1 : i === hecho - 1 ? interpolate(f, [2, 12], [0, 1], { ...clamp, easing: EXPO }) : 0;
      return <div key={i} style={{ flex: 1, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.28)', overflow: 'hidden' }}><div style={{ width: `${lleno * 100}%`, height: '100%', background: SOL }} /></div>;
    })}
  </div>
);

/* ---------- Un paso ---------- */
const PasoV: React.FC<{ c: CorteG; p: Paso; dur: number; total: number; i: number; yapa?: boolean }> = ({ c, p, dur, total, i, yapa }) => {
  const f = useCurrentFrame();
  const ft = fr(p.tTitulo - p.t);
  const num = interpolate(f, [0, 7], [2.2, 1], { ...clamp, easing: EXPO });
  const tamT = Math.min(160, Math.round(1060 / Math.max(...p.titulo.map((x) => x.length))));
  return (
    <AbsoluteFill>
      <Golpes planos={p.planos} dur={dur} paso={c.beat * FPS} oscuro={0.42} />
      {!yapa && <Progreso total={total} hecho={i + 1} f={f} />}
      <div style={{ position: 'absolute', top: yapa ? 200 : 210, left: M, transform: `scale(${num})`, transformOrigin: 'left top' }}>
        {yapa
          ? <span style={{ fontFamily: F, fontWeight: 900, fontSize: 70, color: TIN, background: NAR, padding: '8px 26px 14px', borderRadius: 14, whiteSpace: 'nowrap', display: 'inline-block', transform: 'rotate(-3deg)' }}>{p.n}</span>
          : <span style={{ fontFamily: F, fontWeight: 900, fontSize: 260, lineHeight: 0.85, color: 'transparent', WebkitTextStroke: `10px ${SOL}`, letterSpacing: -10 }}>{p.n}</span>}
      </div>
      {f >= ft - 2 && <div style={{ position: 'absolute', top: yapa ? 340 : 470, left: M, right: M }}>
        {p.titulo.map((x, j) => <Linea key={j} desde={ft + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamT, lineHeight: 0.98, letterSpacing: -5, color: j ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{x}</div></Linea>)}
      </div>}
      <div style={{ position: 'absolute', top: (yapa ? 340 : 470) + p.titulo.length * tamT + 50, left: M, right: M, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: p.chips.length > 2 ? 30 : 16 }}>
        {p.chips.map((ch, j) => {
          const d = fr(ch.en - p.t);
          const a = interpolate(f, [d - 2, d + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
          return <span key={ch.t} style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(58, Math.round(900 / ch.t.length)), color: j % 2 ? TIN : '#fff', background: j % 2 ? SOL : 'rgba(18,18,18,0.85)', border: `4px solid ${SOL}`, padding: '8px 26px 12px', borderRadius: 14, transform: `scale(${a}) rotate(${(j % 2 ? 1 : -1) * (p.chips.length > 2 ? 1 : 2)}deg)`, transformOrigin: 'left center', opacity: a, whiteSpace: 'nowrap' }}>{ch.t}</span>;
        })}
      </div>
      <Credito c={c} planos={p.planos} />
    </AbsoluteFill>
  );
};

/* ---------- Cierre: la lista para guardar ---------- */
const Guarda: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const items = [...c.pasos, c.yapa];
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 70%, #2a1d12 0%, #0f1115 70%)' }}>
      <div style={{ position: 'absolute', top: 190, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => (
          <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(140, Math.round(1100 / l.length)), lineHeight: 0.98, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 520, left: M, right: M, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {items.map((it, i) => {
          const d = Math.round(6 + i * B);
          const a = interpolate(f, [d - 2, d + 5], [0, 1], { ...clamp, easing: EXPO });
          const tic = interpolate(f, [d + 2, d + 7], [0, 1], clamp);
          return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: a, transform: `translateX(${(1 - a) * -120}px)` }}>
            <div style={{ width: 74, height: 74, borderRadius: 18, background: tic > 0.5 ? SOL : 'transparent', border: `6px solid ${SOL}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width={50} height={50} viewBox="0 0 50 50"><path d="M8 26 L20 38 L42 12" fill="none" stroke={TIN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - tic)} /></svg>
            </div>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: '#fff', whiteSpace: 'nowrap', letterSpacing: -1 }}>{it.resumen}</span>
          </div>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 740 }}><AlbusAccion accion={c.albus ?? 'despertador'} W={1080} H={520} S={360} desde={2} /></div>
    </AbsoluteFill>
  );
};

const Entra: React.FC<{ children: React.ReactNode; desde?: 'der' | 'izq' }> = ({ children, desde = 'der' }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [desde === 'der' ? 1080 : -1080, 0], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}<AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.35, 0], clamp), mixBlendMode: 'overlay' }} /></AbsoluteFill>;
};

/* ---------- Montaje ---------- */
export const GuiaSinSufrir: React.FC<{ c: CorteG }> = ({ c }) => {
  const ps = [...c.pasos, c.yapa];
  const ts = [0, ...ps.map((p) => p.t), c.fin.t, c.web.desde - 0.1, c.fin2];
  const d = (i: number) => fr(ts[i + 1]) - fr(ts[i]) + 10;
  const escenas: React.ReactNode[] = [
    <Gancho c={c} dur={d(0)} />,
    ...ps.map((p, i) => <Entra desde={i % 2 ? 'izq' : 'der'}><PasoV c={c} p={p} dur={d(i + 1)} total={c.pasos.length} i={i} yapa={i === c.pasos.length} /></Entra>),
    <Entra><Guarda c={c} dur={d(ps.length + 1) - 10} /></Entra>,
    <Web c={c as any} dur={fr(c.fin2) - fr(c.web.desde - 0.1)} />,
  ];
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const fe = fr(c.gancho.tError);
  const golpes = [0, fe, ...ps.flatMap((p) => [fr(p.t), fr(p.tTitulo), ...p.chips.map((x) => fr(x.en))])];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(ts[i])} durationInFrames={Math.max(1, fr(ts[i + 1]) - fr(ts[i])) + (i < escenas.length - 1 ? 10 : 0)}>{el}</Sequence>)}
      <Subs c={c as any} naranja={[c.gancho.tError - 0.1, c.gancho.tError + c.beat * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {c.musica && <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        const base = 1; /* cortina fija (dueño 13/12) */
        const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
        return base * fin;
      }} />}
      {golpes.map((x, i) => <Sequence key={'g' + i} from={x}><Audio src={staticFile('golpe.wav')} volume={x === fe ? 1 : 0.4} /></Sequence>)}
      {ts.slice(1, ps.length + 2).map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
