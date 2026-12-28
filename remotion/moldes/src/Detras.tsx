/**
 * «La historia detrás» para cualquier lugar (dueño, 28/12/2026: «Dale, conectá también los dos moldes que faltan»). Historia.tsx es la
 * pieza aprobada del Cabildo, dibujada a medida (los arcos que caen). Acá está su misma gramática con datos de la pieza:
 * gancho con el dato y su sello → historia en tres tiempos (cuenta de unidades, foto de archivo enmarcada, foto entera)
 * → qué pasa hoy → cierre con Albus y la mariposa. Todo entra con la palabra que lo dice; las fotos duran 2 s o más.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { Linea, Etiqueta, Cortina, Subs, Web } from './Ritmo';
import { Foto, type Plano } from './Cielo';
import { espaciar } from './ritmoFotos';
import { AlbusAccion, type Accion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const fr = (s: number) => Math.round(s * FPS);

type Dato = { n: string; t: string; en: number };
export type Tiempo = {
  tipo: 'cuenta' | 'archivo' | 'foto'; t: number; etiqueta: string; titulo: string[]; tTitulo: number; planos: Plano[]; dato?: Dato;
  /** cuenta: cuántos cuadritos se encienden (un día, un año, una sala) y cuándo. */ total?: number; enCuenta?: number;
  /** archivo: qué se ve en la foto. */ pie?: string; /** foto de hoy de ese mismo lugar: «Foto», no «Foto ilustrativa». */ ilustrativa?: boolean;
};
export type CorteD = {
  red: string; zonaAbajo: number; beat: number; segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  gancho: { lineas: string[]; tiempos: number[]; sello: string; tSello: number; planos: Plano[] };
  tiempos: Tiempo[]; fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number; albus: Accion;
};

const Tomas: React.FC<{ planos: Plano[]; dur: number; oscuro?: number }> = ({ planos, dur, oscuro }) => {
  const f = useCurrentFrame();
  const cortes = espaciar(planos.map((_, i) => Math.round((i * dur) / planos.length)));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  return <Sequence from={cortes[k]} key={k}><Foto p={planos[k]} dur={(cortes[k + 1] ?? dur) - cortes[k] + 4} oscuro={oscuro} /></Sequence>;
};
const Titulo: React.FC<{ lineas: string[]; desde: number; tope?: number }> = ({ lineas, desde, tope = 104 }) => {
  const tam = Math.min(tope, Math.round(1380 / Math.max(...lineas.map((l) => l.length))));
  return <>{lineas.map((l, i) => (
    <Linea key={i} desde={desde + i * 3}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: -4, color: i === lineas.length - 1 ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 30px rgba(0,0,0,0.55)' }}>{l}</div>
    </Linea>
  ))}</>;
};
const Sello: React.FC<{ texto: string; en: number; tam: number }> = ({ texto, en, tam }) => {
  const f = useCurrentFrame() - en;
  if (f < 0) return null;
  const s = interpolate(f, [0, 6], [1.9, 1], { ...clamp, easing: EXPO });
  return <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: -2, color: '#fff', background: NAR, padding: '14px 28px 20px', borderRadius: 14, transform: `scale(${s}) rotate(-4deg)`, whiteSpace: 'nowrap', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>{texto}</span>;
};
const Credito: React.FC<{ c: CorteD; t: { planos: Plano[]; ilustrativa?: boolean } }> = ({ c, t }) => (
  <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
    {t.ilustrativa ? 'Foto ilustrativa' : 'Foto'}: {Array.from(new Set(t.planos.map((x) => x.credito))).join(' · ')}
  </div>
);

const Gancho: React.FC<{ c: CorteD; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame(), g = c.gancho;
  const tam = Math.min(150, Math.round(1330 / Math.max(...g.lineas.map((x) => x.length))));
  return (
    <AbsoluteFill>
      <Tomas planos={g.planos} dur={dur} oscuro={0.3} />
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <div style={{ marginBottom: 26 }}><Etiqueta texto="LA HISTORIA DETRÁS" desde={0} color={SOL} /></div>
        {g.lineas.map((l, i) => f >= fr(g.tiempos[i]) - 2 && (
          <div key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: tam, whiteSpace: 'nowrap', lineHeight: 1.02, letterSpacing: -5, color: i === g.lineas.length - 1 ? SOL : '#fff', textShadow: '0 6px 40px rgba(0,0,0,0.6)',
            transform: `scale(${interpolate(f - fr(g.tiempos[i]) + 2, [0, 6], [i ? 1.25 : 1.06, 1], { ...clamp, easing: EXPO })})`, transformOrigin: '0 50%' }}>{l}</div>
        ))}
        <div style={{ marginTop: 40 }}><Sello texto={g.sello} en={fr(g.tSello)} tam={Math.min(110, Math.round(1300 / g.sello.length))} /></div>
      </div>
      <Credito c={c} t={{ planos: g.planos }} />
    </AbsoluteFill>
  );
};

const Escena: React.FC<{ c: CorteD; t: Tiempo; dur: number; i: number }> = ({ c, t, dur, i }) => {
  const f = useCurrentFrame();
  const en = (x: number) => fr(x - t.t);
  const abajo = 1920 - c.zonaAbajo - 150; // hasta acá llega el contenido: más abajo van los subtítulos
  const a = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EXPO });
  // El dato va pegado abajo; la grilla y el marco terminan antes para que no se tapen.
  const alto = abajo - 560 - (t.dato ? 190 : 0);
  const cols = Math.ceil(Math.sqrt(((t.total ?? 1) * 936) / alto)), filas = Math.ceil((t.total ?? 1) / cols);
  const lado = Math.min(936 / cols, alto / filas);
  const llenos = Math.round(interpolate(f, [en(t.enCuenta ?? 0) - 4, en(t.enCuenta ?? 0) + 22], [0, t.total ?? 0], clamp));
  return (
    <AbsoluteFill style={{ background: '#1b1814' }}>
      {t.tipo === 'archivo'
        ? <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 45%, rgba(255,194,26,0.12), rgba(0,0,0,0) 70%)' }} />
        : <Tomas planos={t.planos} dur={dur} oscuro={t.tipo === 'cuenta' ? 0.62 : 0.15} />}
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <Etiqueta texto={`0${i + 1} · ${t.etiqueta}`} desde={3} color={SOL} />
        <div style={{ marginTop: 18 }}><Titulo lineas={t.titulo} desde={en(t.tTitulo) - 2} /></div>
      </div>
      {t.tipo === 'archivo' && (
        <div style={{ position: 'absolute', left: 90, top: 560, width: 900, height: alto, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', background: '#efe6d4', padding: 20, opacity: a, transform: `translateY(${(1 - a) * 120}px) rotate(-1.5deg)`, boxShadow: '0 50px 110px rgba(0,0,0,0.6)' }}>
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <Img src={staticFile(t.planos[0].src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${t.planos[0].a.x * 100}% ${t.planos[0].a.y * 100}%`, transform: `scale(${interpolate(f, [0, dur], [1.02, 1.1], clamp)})` }} />
          </div>
          <div style={{ fontFamily: F, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: '#5a5045', marginTop: 14, whiteSpace: 'nowrap' }}>{t.pie}</div>
        </div>
      )}
      {t.tipo === 'cuenta' && (
        <div style={{ position: 'absolute', left: M, top: 560, width: lado * cols, display: 'flex', flexWrap: 'wrap' }}>
          {Array.from({ length: t.total ?? 0 }, (_, k) => (
            <div key={k} style={{ width: lado, height: lado, boxSizing: 'border-box', padding: lado * 0.07 }}>
              <div style={{ width: '100%', height: '100%', borderRadius: lado * 0.14, boxSizing: 'border-box', border: '4px solid rgba(255,255,255,0.4)', background: k < llenos ? SOL : 'rgba(18,18,18,0.35)', transform: `scale(${k === llenos - 1 ? 1.08 : 1})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: lado * 0.36, color: k < llenos ? TIN : 'rgba(255,255,255,0.45)' }}>{k + 1}</div>
            </div>
          ))}
        </div>
      )}
      {t.dato && (
        <div style={{ position: 'absolute', left: M, bottom: c.zonaAbajo + 170 }}><Sello texto={t.dato.t ? `${t.dato.n} ${t.dato.t}` : t.dato.n} en={en(t.dato.en)} tam={Math.min(100, Math.round(1250 / `${t.dato.n} ${t.dato.t}`.length))} /></div>
      )}
      <Credito c={c} t={t} />
    </AbsoluteFill>
  );
};

const Guarda: React.FC<{ c: CorteD; dur: number }> = ({ c, dur }) => {
  // Albus apoya las patas arriba de los subtítulos, también en YouTube (franja de abajo más alta).
  const top = Math.min(700, 1920 - c.zonaAbajo - 150 - 560);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 60%, #3a2a08 0%, #121212 75%)' }}>
      <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => (
          <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(120, Math.round(1330 / Math.max(...c.fin.lineas.map((x) => x.length)))), lineHeight: 1, letterSpacing: -4, color: i % 2 ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top }}><AlbusAccion accion={c.albus} W={1080} H={560} S={340} desde={2} /></div>
    </AbsoluteFill>
  );
};

export const Detras: React.FC<{ c: CorteD }> = ({ c }) => {
  const b = [0, ...c.tiempos.map((t) => t.t), c.fin.t, c.web.desde - 0.1, c.fin2];
  const n = c.tiempos.length;
  const largo = (i: number) => Math.max(1, fr(b[i + 1]) - fr(b[i]));
  const escenas = [
    <Gancho c={c} dur={largo(0)} />,
    ...c.tiempos.map((t, i) => <Escena c={c} t={t} i={i} dur={largo(i + 1)} />),
    <Guarda c={c} dur={largo(n + 1)} />,
    <Web c={c as any} dur={largo(n + 2)} />,
  ];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(b[i])} durationInFrames={largo(i)}>{el}</Sequence>)}
      {b.slice(1, n + 3).map((t, i) => <Sequence key={'k' + i} from={fr(t) - 5} durationInFrames={10}><Cortina color={i % 2 ? TIN : NAR} /></Sequence>)}
      <Subs c={c as any} naranja={[0, 0]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Sequence from={0}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
      <Sequence from={fr(c.gancho.tSello)}><Audio src={staticFile('sello.wav')} volume={0.6} /></Sequence>
      {b.slice(1, n + 3).map((t, i) => <Sequence key={'w' + i} from={Math.max(0, fr(t) - 6)}><Audio src={staticFile('whoosh.wav')} volume={0.32} /></Sequence>)}
      {c.tiempos.filter((t) => t.dato).map((t, i) => <Sequence key={'d' + i} from={fr(t.dato!.en)}><Audio src={staticFile('golpe.wav')} volume={0.5} /></Sequence>)}
      {c.tiempos.filter((t) => t.tipo === 'cuenta').map((t, i) => <Sequence key={'s' + i} from={Math.max(0, fr(t.enCuenta!) - 4)}><Audio src={staticFile('subida.wav')} volume={0.25} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
    </AbsoluteFill>
  );
};
