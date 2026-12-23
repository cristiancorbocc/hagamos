/**
 * Formato 12, "Escapada sin auto alquilado": un pueblo a menos de 4 h que se alcanza en tren o micro.
 * - Gancho desde el cuadro 0: «DESDE RETIRO / SALE UN TREN» y un boleto que se sella «PUEBLO DE 1615».
 * - Reveal con el recorrido origen (gancho.desde) → destino (un trencito que avanza) y los km.
 * - Tres paradas con el recorrido arriba (cada parada se enciende), fotos reales y datos que entran con la voz.
 * - Consejo (la vuelta) y cierre para guardar con Albus saludando desde la ventanilla.
 * Música de Pixabay (sin Content ID) como cortina fija, también en TikTok (dueño 13/12).
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { Linea, Subs, Web } from './Ritmo';
import { type Plano } from './Cielo';
import { Golpes, Sacudir } from './CieloV2';
import { AlbusAccion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const fr = (s: number) => Math.round(s * FPS);
const CREMA = '#f4ead2';
const Tren: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 160 100" style={{ display: 'block', overflow: 'visible' }}>
    <rect x={6} y={8} width={148} height={72} rx={22} fill={NAR} stroke={TIN} strokeWidth={7} />
    {[22, 62, 102].map((x) => <rect key={x} x={x} y={22} width={30} height={24} rx={6} fill={SOL} stroke={TIN} strokeWidth={5} />)}
    <rect x={14} y={56} width={132} height={8} rx={4} fill={SOL} />
    {[40, 120].map((x) => <circle key={x} cx={x} cy={84} r={12} fill={TIN} />)}
  </svg>
);

export type Parada = { t: number; titulo: string[]; tTitulo: number; chips: { t: string; en: number }[]; planos: Plano[]; resumen: string };
export type CorteE = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; beat: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  gancho: { tema: string; lineas: { t: string; en: number }[]; tSello: number; sello: string[]; desde: string; planos: Plano[] };
  reveal: { t: number; nombre: string; tNombre: number; km: { t: string; en: number }; planes: { t: string; en: number }; planos: Plano[] };
  paradas: Parada[];
  tip: { t: number; lineas: { t: string; en: number }[]; tVuelta: number; planos: Plano[] };
  fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number;
  fuente: string;
};

const Credito: React.FC<{ c: CorteE; planos: Plano[]; fuente?: boolean }> = ({ c, planos, fuente }) => (
  <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
    {(fuente ? 'Fuente: ' + c.fuente + ' · ' : '') + 'Foto: ' + Array.from(new Set(planos.map((x) => x.credito))).join(' · ')}
  </div>
);

/* Boleto de tren: origen → destino; el destino se revela o se sella */
const Boleto: React.FC<{ desde: string; hasta: string; sello?: string[]; tSello?: number; f: number; tipo?: string }> = ({ desde, hasta, sello, tSello = 9e9, f, tipo = 'IDA' }) => {
  const s = interpolate(f, [tSello - 1, tSello + 5], [3, 1], { ...clamp, easing: EXPO });
  return (
    <div style={{ position: 'relative', width: 936, height: 300, background: CREMA, borderRadius: 26, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', transform: 'rotate(-3deg)' }}>
      <div style={{ position: 'absolute', left: 660, top: 18, bottom: 18, borderLeft: `6px dashed ${TIN}`, opacity: 0.35 }} />
      {[-1, 1].map((k) => <div key={k} style={{ position: 'absolute', left: 638, top: k < 0 ? -24 : 276, width: 48, height: 48, borderRadius: 24, background: TIN }} />)}
      <div style={{ position: 'absolute', left: 44, top: 34, fontFamily: F, fontWeight: 800, fontSize: 30, color: TIN, opacity: 0.6, letterSpacing: 4 }}>{'BOLETO · ' + tipo}</div>
      <div style={{ position: 'absolute', left: 44, top: 86 + (88 - Math.min(88, Math.floor(596 / (desde.length * 0.66)))) / 2, fontFamily: F, fontWeight: 900, fontSize: Math.min(88, Math.floor(596 / (desde.length * 0.66))), color: TIN, letterSpacing: -3, whiteSpace: 'nowrap' }}>{desde}</div>
      <div style={{ position: 'absolute', left: 44, top: 190, fontFamily: F, fontWeight: 900, fontSize: 64, color: NAR, letterSpacing: -2 }}>→ {hasta}</div>
      <div style={{ position: 'absolute', left: 712, top: 90 }}><Tren w={180} /></div>
      {sello && f >= tSello - 1 && (
        <Sacudir en={tSello} fuerza={30}>
          <div style={{ position: 'absolute', left: 430, top: 46, transform: `scale(${s}) rotate(-12deg)`, border: `12px solid ${NAR}`, borderRadius: 26, padding: '8px 34px 16px', background: 'rgba(244,234,210,0.85)', textAlign: 'center' }}>
            {sello.map((l, j) => <div key={j} style={{ fontFamily: F, fontWeight: 900, fontSize: j ? 96 : 50, lineHeight: 0.95, color: NAR, letterSpacing: j ? -4 : 2, whiteSpace: 'nowrap' }}>{l}</div>)}
          </div>
        </Sacudir>
      )}
    </div>
  );
};

/* ---------- Gancho ---------- */
const Gancho: React.FC<{ c: CorteE; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const g = c.gancho; const fs = fr(g.tSello);
  const zoom = interpolate(f, [0, 9], [1.45, 1], { ...clamp, easing: EXPO });
  const tam = Math.min(190, Math.round(1400 / Math.max(...g.lineas.map((l) => l.t.length))));
  const bol = interpolate(f, [3, 12], [700, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}><Sacudir en={0} fuerza={22}><Golpes planos={g.planos} dur={dur} paso={c.beat * FPS} oscuro={0.45} /></Sacudir></AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.45, 0], clamp) }} />
      <div style={{ position: 'absolute', top: 200, left: M }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: TIN, background: SOL, padding: '6px 22px 10px', borderRadius: 12, whiteSpace: 'nowrap' }}>{g.tema}</span>
      </div>
      {g.lineas.map((l, i) => {
        const d = fr(l.en);
        if (f < d - 1) return null;
        const k = interpolate(f, [d - 1, d + 5], [1.7, 1], { ...clamp, easing: EXPO });
        return <Sacudir key={i} en={d} fuerza={i ? 12 : 0}><div style={{ position: 'absolute', top: 320 + i * tam * 0.98, left: M, fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 0.95, letterSpacing: -7, color: i === g.lineas.length - 1 ? SOL : '#fff', whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: 'left center', textShadow: '0 8px 34px rgba(0,0,0,0.65)' }}>{l.t}</div></Sacudir>;
      })}
      <div style={{ position: 'absolute', top: 880, left: 72, transform: `translateY(${bol}px)` }}>
        <Boleto desde={g.desde} hasta="¿ ? ? ?" sello={g.sello} tSello={fs} f={f} />
      </div>
      {f >= fs - 1 && <AbsoluteFill style={{ background: NAR, mixBlendMode: 'multiply', opacity: interpolate(f, [fs, fs + 3, fs + 12], [0.6, 0.25, 0], clamp) }} />}
    </AbsoluteFill>
  );
};

/* ---------- Reveal: el recorrido ---------- */
const Reveal: React.FC<{ c: CorteE; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const r = c.reveal; const fn = fr(r.tNombre - r.t); const fk = fr(r.km.en - r.t);
  const avance = interpolate(f, [4, Math.max(20, fk + 10)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const k = interpolate(f, [fn - 1, fn + 6], [1.8, 1], { ...clamp, easing: EXPO });
  const tam = Math.min(200, Math.round(1180 / r.nombre.length));
  const x0 = M + 30, x1 = 1080 - M - 30, y = 1010;
  const km = interpolate(f, [fk - 2, fk + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  return (
    <AbsoluteFill>
      <Golpes planos={r.planos} dur={dur} paso={c.beat * FPS} oscuro={0.48} />
      {f >= fn - 1 && <Sacudir en={fn} fuerza={26}><div style={{ position: 'absolute', top: 380, left: M, fontFamily: F, fontWeight: 900, fontSize: tam, letterSpacing: -9, color: '#fff', whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: 'left center', textShadow: '0 10px 40px rgba(0,0,0,0.7)' }}>{r.nombre}</div></Sacudir>}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeOpacity={0.35} strokeWidth={14} strokeLinecap="round" strokeDasharray="2 28" />
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * avance} y2={y} stroke={SOL} strokeWidth={14} strokeLinecap="round" />
        <circle cx={x0} cy={y} r={26} fill={SOL} stroke={TIN} strokeWidth={7} />
        <circle cx={x1} cy={y} r={26} fill={avance > 0.98 ? NAR : '#fff'} stroke={TIN} strokeWidth={7} />
      </svg>
      <div style={{ position: 'absolute', left: x0 + (x1 - x0) * avance - 80, top: y - 130 }}><Tren w={160} /></div>
      <div style={{ position: 'absolute', left: x0 - 40, top: y + 50, fontFamily: F, fontWeight: 900, fontSize: 46, color: '#fff' }}>{c.gancho.desde}</div>
      <div style={{ position: 'absolute', right: M - 10, top: y + 50, fontFamily: F, fontWeight: 900, fontSize: 46, color: avance > 0.98 ? SOL : '#fff' }}>{r.nombre}</div>
      {/* En YouTube el subtítulo va 140 px más alto: el cartel de los planes ocupa el lugar del tren en vez de taparlo (22/12/2026) */}
      {f >= fk - 2 && !(c.zonaAbajo > 420 && f >= fr(r.planes.en - r.t) - 2) && <div style={{ position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(96, Math.round(1500 / r.km.t.length)), color: TIN, background: SOL, padding: '10px 40px 18px', borderRadius: 20, transform: `scale(${km}) rotate(-3deg)`, whiteSpace: 'nowrap' }}>{r.km.t}</span>
      </div>}
      {f >= fr(r.planes.en - r.t) - 2 && <div style={{ position: 'absolute', top: c.zonaAbajo > 420 ? 1060 : 1200, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 72, color: '#fff', background: NAR, padding: '10px 36px 16px', borderRadius: 18, whiteSpace: 'nowrap', transform: `scale(${interpolate(f, [fr(r.planes.en - r.t) - 2, fr(r.planes.en - r.t) + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) })}) rotate(2deg)` }}>{r.planes.t}</span>
      </div>}
      <Credito c={c} planos={r.planos} fuente />
    </AbsoluteFill>
  );
};

/* Recorrido arriba: tres paradas, se enciende la actual */
const Recorrido: React.FC<{ total: number; i: number; f: number }> = ({ total, i, f }) => {
  const x0 = M + 30, x1 = 1080 - M - 30, y = 170;
  const xs = Array.from({ length: total }, (_, k) => x0 + ((x1 - x0) * k) / (total - 1));
  const a = interpolate(f, [2, 12], [0, 1], { ...clamp, easing: EXPO });
  const hasta = i === 0 ? xs[0] : xs[i - 1] + (xs[i] - xs[i - 1]) * a;
  return (
    <svg width={1080} height={260} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={hasta} y2={y} stroke={SOL} strokeWidth={10} strokeLinecap="round" />
      {xs.map((x, k) => {
        const on = k < i || (k === i && a > 0.9);
        return <g key={k}><circle cx={x} cy={y} r={k === i ? 30 : 22} fill={on ? SOL : TIN} stroke={on ? TIN : '#fff'} strokeWidth={6} />
          <text x={x} y={y + 12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={k === i ? 34 : 26} fill={on ? TIN : '#fff'}>{k + 1}</text></g>;
      })}
    </svg>
  );
};

/* ---------- Una parada ---------- */
const ParadaV: React.FC<{ c: CorteE; p: Parada; dur: number; i: number }> = ({ c, p, dur, i }) => {
  const f = useCurrentFrame();
  const ft = fr(p.tTitulo - p.t);
  const tamT = Math.min(170, Math.round(1060 / Math.max(...p.titulo.map((x) => x.length))));
  const top = 300;
  return (
    <AbsoluteFill>
      <Golpes planos={p.planos} dur={dur} paso={c.beat * FPS} oscuro={0.42} />
      <Recorrido total={c.paradas.length} i={i} f={f} />
      <div style={{ position: 'absolute', top: 250, left: M }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 40, color: TIN, background: SOL, padding: '4px 18px 8px', borderRadius: 10, letterSpacing: 2 }}>{'PLAN ' + (i + 1)}</span>
      </div>
      {f >= ft - 2 && <div style={{ position: 'absolute', top: top + 70, left: M, right: M }}>
        {p.titulo.map((x, j) => <Linea key={j} desde={ft + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamT, lineHeight: 0.98, letterSpacing: -5, color: j ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{x}</div></Linea>)}
      </div>}
      <div style={{ position: 'absolute', top: top + 70 + p.titulo.length * tamT + 50, left: M, right: M, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: p.chips.length > 2 ? 30 : 16 }}>
        {p.chips.map((ch, j) => {
          const d = fr(ch.en - p.t);
          const a = interpolate(f, [d - 2, d + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
          return <span key={ch.t} style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(62, Math.round(900 / ch.t.length)), color: j % 2 ? TIN : '#fff', background: j % 2 ? SOL : 'rgba(18,18,18,0.85)', border: `4px solid ${SOL}`, padding: '8px 26px 12px', borderRadius: 14, transform: `scale(${a}) rotate(${(j % 2 ? 1 : -1) * (p.chips.length > 2 ? 1 : 2)}deg)`, transformOrigin: 'left center', opacity: a, whiteSpace: 'nowrap' }}>{ch.t}</span>;
        })}
      </div>
      <Credito c={c} planos={p.planos} />
    </AbsoluteFill>
  );
};

/* ---------- Consejo: la vuelta ---------- */
const Tip: React.FC<{ c: CorteE; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const tp = c.tip; const fv = fr(tp.tVuelta - tp.t);
  const tam = Math.min(150, Math.round(1100 / Math.max(...tp.lineas.map((l) => l.t.length))));
  const bol = interpolate(f, [fv - 3, fv + 6], [1100, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill>
      <Golpes planos={tp.planos} dur={dur} paso={c.beat * FPS} oscuro={0.5} />
      <div style={{ position: 'absolute', top: 210, left: M }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: TIN, background: NAR, padding: '6px 22px 10px', borderRadius: 12, whiteSpace: 'nowrap', display: 'inline-block', transform: 'rotate(-3deg)' }}>UN CONSEJO</span>
      </div>
      <div style={{ position: 'absolute', top: 340, left: M, right: M }}>
        {tp.lineas.map((l, i) => {
          const d = fr(l.en - tp.t);
          if (f < d - 2) return null;
          return <Linea key={i} desde={d}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 0.98, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{l.t}</div></Linea>;
        })}
      </div>
      {f >= fv - 3 && <div style={{ position: 'absolute', top: 820, left: 72, transform: `translateX(${bol}px)` }}>
        <Boleto desde={c.reveal.nombre} hasta={c.gancho.desde} tipo="VUELTA" f={f} />
      </div>}
      <Credito c={c} planos={tp.planos} />
    </AbsoluteFill>
  );
};

/* ---------- Cierre para guardar ---------- */
const Guarda: React.FC<{ c: CorteE; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 70%, #2a1d12 0%, #0f1115 70%)' }}>
      <div style={{ position: 'absolute', top: 190, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => (
          <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(140, Math.round(1100 / l.length)), lineHeight: 0.98, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 520, left: M, right: M, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {c.paradas.map((it, i) => {
          const d = Math.round(6 + i * B);
          const a = interpolate(f, [d - 2, d + 5], [0, 1], { ...clamp, easing: EXPO });
          return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: a, transform: `translateX(${(1 - a) * -120}px)` }}>
            <div style={{ width: 74, height: 74, borderRadius: 37, background: SOL, border: `6px solid ${TIN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: F, fontWeight: 900, fontSize: 40, color: TIN }}>{i + 1}</div>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: '#fff', whiteSpace: 'nowrap', letterSpacing: -1 }}>{it.resumen}</span>
          </div>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 670 }}><AlbusAccion accion="tren" W={1080} H={560} S={300} desde={2} /></div>
    </AbsoluteFill>
  );
};

const Entra: React.FC<{ children: React.ReactNode; desde?: 'der' | 'izq' }> = ({ children, desde = 'der' }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [desde === 'der' ? 1080 : -1080, 0], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}<AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.35, 0], clamp), mixBlendMode: 'overlay' }} /></AbsoluteFill>;
};

/* ---------- Montaje ---------- */
export const EscapadaSinAuto: React.FC<{ c: CorteE }> = ({ c }) => {
  const ts = [0, c.reveal.t, ...c.paradas.map((p) => p.t), c.tip.t, c.fin.t, c.web.desde - 0.1, c.fin2];
  const d = (i: number) => fr(ts[i + 1]) - fr(ts[i]) + 10;
  const n = c.paradas.length;
  const escenas: React.ReactNode[] = [
    <Gancho c={c} dur={d(0)} />,
    <Entra><Reveal c={c} dur={d(1)} /></Entra>,
    ...c.paradas.map((p, i) => <Entra desde={i % 2 ? 'der' : 'izq'}><ParadaV c={c} p={p} dur={d(i + 2)} i={i} /></Entra>),
    <Entra desde="izq"><Tip c={c} dur={d(n + 2)} /></Entra>,
    <Entra><Guarda c={c} dur={d(n + 3) - 10} /></Entra>,
    <Web c={c as any} dur={fr(c.fin2) - fr(c.web.desde - 0.1)} />,
  ];
  const fs = fr(c.gancho.tSello);
  const golpes = [0, fs, fr(c.reveal.tNombre), fr(c.reveal.km.en), fr(c.reveal.planes.en), ...c.paradas.flatMap((p) => [fr(p.tTitulo), ...p.chips.map((x) => fr(x.en))]), fr(c.tip.tVuelta)];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(ts[i])} durationInFrames={Math.max(1, fr(ts[i + 1]) - fr(ts[i])) + (i < escenas.length - 1 ? 10 : 0)}>{el}</Sequence>)}
      <Subs c={c as any} naranja={[c.gancho.tSello - 0.1, c.gancho.tSello + c.beat * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {c.musica && <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        return tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
      }} />}
      {golpes.map((x, i) => <Sequence key={'g' + i} from={x}><Audio src={staticFile('golpe.wav')} volume={x === fs ? 1 : 0.4} /></Sequence>)}
      {ts.slice(1, n + 4).map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
