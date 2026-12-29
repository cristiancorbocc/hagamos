import React from 'react';
import { cortinaDe } from './Cortina';
import { espaciar } from './ritmoFotos';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import {
  NAR, TIN, SOL, PAP, F, clamp, Toma, Letras, Cromatico, temblor, Grano, Fuga, Destello, Web, Subtitulos,
  type Encuadre, type Palabra,
} from './Comercial2';

type Plano = { src: string; a: Encuadre; b: Encuadre; credito: string; oscuro?: number };
export type Dia = { dia: string; corto: string; num: string; lugar: string; barrio: string; que: string; nota?: string; punto: [number, number];
  planos: Plano[]; claves: string[] };
export type CorteG = {
  red: string; voz: string; palabras: Palabra[]; musica: string; musicaDesde: number; zonaAbajo: number;
  /** Tramos sin subtítulos (cuando Albus ocupa el pie; dueño 18/12). */
  sinSubs?: [number, number][];
  /** Para «Se termina» con el mismo molde (19/12): etiqueta de cada fila, total y remate del mapa. */
  etiqueta?: string; total?: [string, string]; remate?: string;
  web: { voz: string; desde: number; lineas: [string, string]; marca: number };
  gancho: { lineas: string[]; tiempos: number[]; sello: string; tSello: number; fecha?: string };
  a: { dias: [number, number, number]; tres: number; gratis: number; guarda: number; fin: number };
  guarda: [string, string]; icono: 'guardar' | 'comentar';
  dias: Dia[];
};
type MapaG = { bbox: [number, number, number, number]; vias: { k: string; p: [number, number][] }[]; verdes: [number, number][][]; costa: [number, number][][] };

/* ---------- Ticket de caja ---------- */
const Puntos: React.FC<{ izq: string; der: string; fuerte?: boolean; tam?: number }> = ({ izq, der, fuerte, tam = 34 }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, fontFamily: F, fontWeight: fuerte ? 900 : 700, fontSize: tam, color: TIN, lineHeight: 1.25 }}>
    <span style={{ whiteSpace: 'nowrap' }}>{izq}</span>
    <span style={{ flex: 1, borderBottom: `4px dotted ${TIN}`, opacity: 0.45, transform: 'translateY(-8px)' }} />
    <span style={{ whiteSpace: 'nowrap', color: fuerte ? NAR : TIN }}>{der}</span>
  </div>
);
const Zigzag: React.FC<{ arriba?: boolean }> = ({ arriba }) => (
  <svg width="100%" height={26} viewBox="0 0 760 26" preserveAspectRatio="none" style={{ display: 'block', transform: arriba ? 'scaleY(-1)' : undefined }}>
    <path d={'M0 0 ' + Array.from({ length: 39 }, (_, i) => `L${i * 20 + 10} 22 L${i * 20 + 20} 0`).join(' ') + ' Z'} fill={PAP} />
  </svg>
);

/** Tamaño del título para que nunca toque el borde (28/12/2026: «ESTA SEMANA» quedaba pegado a la derecha). La M y la W son
 *  más anchas; la I y el espacio, más angostos. 930 px es el ancho útil entre márgenes. */
export const tamTitulo = (l: string) => {
  const ancho = [...l].reduce((n, ch) => n + (/[MW]/i.test(ch) ? 1.35 : ch === 'I' ? 0.5 : ch === ' ' ? 0.35 : 1), 0);
  return Math.min(150, Math.round(930 / (0.7 * ancho)));
};

/** Ticket que se imprime línea por línea mientras habla el gancho. */
const Ticket: React.FC<{ c: CorteG }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fin = c.a.dias[0];
  const g = c.gancho;
  const filas: React.ReactNode[] = [
    <div key="h" style={{ textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 62, color: TIN }}>Che, hagamos<span style={{ color: NAR }}>.</span></div>,
    <div key="f" style={{ textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: '0.16em', color: TIN, opacity: 0.7 }}>{g.fecha ?? 'FINDE · 18 AL 20 DE DICIEMBRE'}</div>,
    <div key="s1" style={{ borderTop: `4px dashed ${TIN}`, opacity: 0.35, margin: '6px 0' }} />,
    // Las tres filas con la misma letra (dueño 20/12: «te quedaron de tamaños diferentes»).
    ...c.dias.map((d) => { const l = d.lugar.replace(/ \/ /g, ' '); const largo = Math.max(...c.dias.map((x) => x.lugar.replace(/ \/ /g, ' ').length)); return <Puntos key={d.corto} izq={`${d.corto} ${d.num} · ${l}`} der={c.etiqueta ?? 'GRATIS'} tam={largo > 26 ? 28 : largo > 16 ? 34 : 38} />; }),
    <div key="s2" style={{ borderTop: `4px dashed ${TIN}`, opacity: 0.35, margin: '6px 0' }} />,
    <Puntos key="t" izq={c.total?.[0] ?? 'TOTAL'} der={c.total?.[1] ?? 'GRATIS'} fuerte tam={56} />,
  ];
  const hechas = filas.filter((_, i) => f >= Math.round(tTicket(g.tSello, i) * fps)).length;
  const alto = 260;
  const sello = spring({ frame: f - Math.round(g.tSello * fps), fps, config: { damping: 8, stiffness: 280, mass: 0.5 } });
  const [tx, ty] = temblor(f - Math.round(g.tSello * fps), 22, 9);
  const sale = interpolate(f, [Math.round(fin * fps) - 8, Math.round(fin * fps)], [0, 1], clamp);
  // Arranque con foto y título completo desde el cuadro 0 (auditoría RED-52, aprobada por el dueño el 21/12/2026: había de 5
  // a 7 s de fondo negro hasta la primera foto). Una foto por día detrás del ticket, 2 s como mínimo cada una.
  const total = Math.max(1, Math.round(fin * fps));
  const cortes = espaciar(c.dias.map((_, i) => Math.round((i * total) / c.dias.length)));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const pl = c.dias[k].planos[0];
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Sequence from={cortes[k]} key={k}>
        <Toma src={pl.src} a={pl.a} b={pl.b} dur={(cortes[k + 1] ?? total) - cortes[k]} oscuro={0.08} />
      </Sequence>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(18,18,18,0.7) 0%, rgba(18,18,18,0.45) 22%, rgba(18,18,18,0) 40%)' }} />
      <div style={{ position: 'absolute', top: 150, left: 70, right: 70 }}>
        {g.lineas.map((l, i) => (
          <div key={i}><Letras texto={l} desde={-60} size={tamTitulo(l)} color={i === g.lineas.length - 1 ? SOL : '#fff'} /></div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: '#fff', opacity: 0.6 }}>{pl.credito}</div>
      {hechas > 0 && <div style={{ position: 'absolute', top: 560 + sale * 1400, left: 90, width: 900, transform: `translate(${tx}px, ${ty}px) rotate(${-1.5 + sale * 8}deg)` }}>
        <div style={{ position: 'absolute', top: -30, left: -40, right: -40, height: 34, borderRadius: 17, background: '#0b0b0b', boxShadow: '0 6px 0 #333' }} />
        <div style={{ position: 'relative', background: PAP, padding: '34px 48px 22px', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', minHeight: 60 }}>
          {filas.slice(0, hechas)}
        </div>
        <Zigzag />
        {f >= Math.round(g.tSello * fps) && (
          <div style={{ position: 'absolute', top: alto * 0.35, left: 0, right: 0, textAlign: 'center', transform: `rotate(-9deg) scale(${interpolate(sello, [0, 1], [3, 1])})`, opacity: Math.min(1, sello * 3) }}>
            <Cromatico fuerza={16}>
              <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: g.sello.length > 10 ? 86 : 130, letterSpacing: -3, color: NAR,
                border: `10px solid ${NAR}`, borderRadius: 20, padding: '0 30px 10px', background: 'rgba(246,245,242,0.88)' }}>{g.sello}</span>
            </Cromatico>
          </div>
        )}
      </div>}
    </AbsoluteFill>
  );
};

/* ---------- Un día ---------- */
const DiaEscena: React.FC<{ c: CorteG; d: Dia; desde: number; dur: number }> = ({ c, d, desde, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cortes = [0, ...d.claves.map((w) => {
    const p = c.palabras.find((x) => x.w === w && x.t >= desde);
    return p ? Math.round((p.t - desde - 0.05) * fps) : dur;
  })];
  cortes.splice(0, cortes.length, ...espaciar(cortes));
  let i = 0; cortes.forEach((k, j) => { if (f >= k) i = j; });
  const pl = d.planos[i];
  const finPl = (cortes[i + 1] ?? dur) - cortes[i];
  // Cortina de papel: baja, muestra el día y sigue de largo.
  const baja = interpolate(f, [0, 5], [-100, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sigue = interpolate(f, [13, 19], [0, 105], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cort = f < 13 ? baja : sigue;
  const info = spring({ frame: f - 16, fps, config: { damping: 15, stiffness: 160 } });
  const circulo = spring({ frame: f - 12, fps, config: { damping: 9, stiffness: 220 } });
  return (
    <AbsoluteFill>
      <Sequence from={cortes[i]} key={i}>
        <Toma src={pl.src} a={pl.a} b={pl.b} dur={finPl} oscuro={pl.oscuro ?? 0.3} />
        {i > 0 && <Destello fuerza={0.55} />}
      </Sequence>
      <div style={{ position: 'absolute', top: 150, left: 60, display: 'flex', alignItems: 'center', gap: 22, opacity: info }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: NAR, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${circulo})`, boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}>
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: 86, color: TIN, letterSpacing: -3 }}>{d.num}</span>
        </div>
        <Letras texto={d.dia} desde={16} size={112} paso={0.7} />
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: c.zonaAbajo + 200, transform: `translateY(${(1 - info) * 60}px)`, opacity: info }}>
        <div style={{ display: 'inline-block', background: PAP, color: TIN, fontFamily: F, fontWeight: 800, fontSize: 38, padding: '8px 22px 12px', borderRadius: 12, marginBottom: 16 }}>{d.que}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: d.lugar.length > 16 ? 84 : 100, lineHeight: 0.95, letterSpacing: -3, color: '#fff', textShadow: '0 10px 40px rgba(0,0,0,0.6)' }}>{d.lugar.split(' / ').map((x, i) => <div key={i}>{x}</div>)}</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 46, color: SOL, marginTop: 6, textShadow: '0 6px 24px rgba(0,0,0,0.6)' }}>{d.barrio}{d.nota ? <span style={{ color: '#fff', fontWeight: 700, fontSize: 32 }}>{'  ·  ' + d.nota}</span> : null}</div>
      </div>
      <div style={{ position: 'absolute', left: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: '#fff', opacity: 0.6 }}>{pl.credito}</div>
      {f < 20 && (
        <AbsoluteFill style={{ transform: `translateY(${cort}%)` }}>
          <div style={{ position: 'absolute', inset: 0, background: PAP, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 250, letterSpacing: -10, color: TIN, lineHeight: 0.9 }}>{d.corto}</div>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 360, letterSpacing: -14, color: NAR, lineHeight: 0.9 }}>{d.num}</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: -24 }}><Zigzag /></div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Mapa de la ciudad con los tres puntos ---------- */
const MapaCiudad: React.FC<{ c: CorteG; m: MapaG; dur: number }> = ({ c, m, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = 1000;
  const [s, w, n, e] = m.bbox;
  const xy = ([la, lo]: [number, number]): [number, number] => [((lo - w) / (e - w)) * L, ((n - la) / (n - s)) * L];
  const d = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${xy(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const dib = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const incl = interpolate(f, [0, dur], [34, 18], clamp);
  const zoom = interpolate(f, [0, dur], [1.0, 1.12], clamp);
  const pts = c.dias.map((x) => xy(x.punto));
  const ruta = `M${pts[0].join(' ')} Q${(pts[0][0] + pts[1][0]) / 2 + 60} ${(pts[0][1] + pts[1][1]) / 2} ${pts[1].join(' ')} Q${(pts[1][0] + pts[2][0]) / 2 - 40} ${(pts[1][1] + pts[2][1]) / 2 - 120} ${pts[2].join(' ')}`;
  const rk = interpolate(f, [14, 40], [0, 0.9], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const c1: [number, number] = [(pts[0][0] + pts[1][0]) / 2 + 60, (pts[0][1] + pts[1][1]) / 2];
  const c2: [number, number] = [(pts[1][0] + pts[2][0]) / 2 - 40, (pts[1][1] + pts[2][1]) / 2 - 120];
  const q = (a: [number, number], k: [number, number], b: [number, number], t: number) => [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * (1 - t) * t * k[j] + t * t * b[j]);
  const [bx, by] = rk < 0.5 ? q(pts[0], c1, pts[1], rk * 2) : q(pts[1], c2, pts[2], (rk - 0.5) * 2);
  const salto = Math.abs(Math.sin(f * 0.9)) * (rk > 0 && rk < 1 ? 10 : 3);
  const bus = spring({ frame: f - 10, fps, config: { damping: 12 } });
  const gr = Math.round((c.a.gratis - c.a.tres) * fps);
  const sello = spring({ frame: f - gr, fps, config: { damping: 8, stiffness: 280, mass: 0.5 } });
  const [tx, ty] = temblor(f - gr, 24, 10);
  return (
    <AbsoluteFill style={{ background: TIN, perspective: 1500 }}>
      <div style={{ position: 'absolute', left: 40, top: 470, width: L, height: L, transform: `translate(${tx}px, ${ty}px) rotateX(${incl}deg) scale(${zoom})`, transformOrigin: '50% 60%' }}>
        <svg width={L} height={L}>
          {m.verdes.map((p, i) => <path key={'v' + i} d={d(p) + 'Z'} fill={NAR} fillOpacity={0.16 * dib} />)}
          {m.costa.map((p, i) => <path key={'c' + i} d={d(p)} fill="none" stroke={SOL} strokeOpacity={0.5} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - dib} />)}
          {m.vias.map((v, i) => {
            const dem = (i % 13) / 40;
            const k = Math.max(0, Math.min(1, (dib - dem) / (1 - dem)));
            return <path key={'r' + i} d={d(v.p)} fill="none" stroke={PAP} strokeOpacity={v.k === 'primary' ? 0.28 : 0.5} strokeWidth={v.k === 'primary' ? 2 : 3.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />;
          })}
          <path d={ruta} fill="none" stroke={SOL} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rk}
            style={{ filter: 'drop-shadow(0 0 12px rgba(255,194,26,0.8))' }} />
          {pts.map(([x, y], i) => {
            const p = spring({ frame: f - 8 - i * 6, fps, config: { damping: 8, stiffness: 200, mass: 0.6 } });
            return (
              <g key={i} transform={`translate(${x} ${y - (1 - p) * 300})`} opacity={Math.min(1, p * 2)}>
                <circle r={26} fill={NAR} stroke={TIN} strokeWidth={6} />
                <text y={11} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={TIN}>{c.dias[i].num}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {c.dias.map((x, i) => {
        const p = spring({ frame: f - 12 - i * 6, fps, config: { damping: 14 } });
        return (
          <div key={i} style={{ position: 'absolute', left: 70, top: 150 + i * 86, opacity: p, transform: `translateX(${(1 - p) * -80}px)`, display: 'flex', gap: 18, alignItems: 'baseline' }}>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: NAR, width: 230, whiteSpace: 'nowrap' }}>{x.corto} {x.num}</span>
            <span style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: '#fff' }}>{x.barrio}</span>
          </div>
        );
      })}
      {f >= gr && (
        <div style={{ position: 'absolute', top: Math.min(1150, 1570 - c.zonaAbajo) /* siempre arriba del subtítulo: en YouTube va 140 px más alto (21/12/2026) */, width: '100%', textAlign: 'center', transform: `rotate(-6deg) scale(${interpolate(sello, [0, 1], [3, 1])})`, opacity: Math.min(1, sello * 3) }}>
          <Cromatico fuerza={16}>
            <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 100, letterSpacing: -4, color: TIN, background: SOL, padding: '4px 40px 16px', whiteSpace: 'nowrap', borderRadius: 22,
              boxShadow: '0 40px 100px rgba(0,0,0,0.6)' }}>{c.remate ?? 'LOS 3, GRATIS'}</span>
          </Cromatico>
        </div>
      )}
      <div style={{ position: 'absolute', right: 40, bottom: c.zonaAbajo + 8, fontFamily: F, fontWeight: 700, fontSize: 17, color: '#fff', opacity: 0.5 }}>© OpenStreetMap</div>
    </AbsoluteFill>
  );
};

/* ---------- Guardalo / Comentá ---------- */
const Guarda: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [tx, ty] = temblor(f, 26, 10);
  const ic = spring({ frame: f - 6, fps, config: { damping: 9, stiffness: 220 } });
  const llena = interpolate(f, [14, 24], [0, 1], clamp);
  const al = spring({ frame: f - 10, fps, config: { damping: 13, stiffness: 150 } });
  const iris = interpolate(f, [dur - 14, dur], [130, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const tam = Math.min(200, Math.round(820 / (c.guarda[0].length * 0.66)));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 45%)`, background: NAR }}>
        <div style={{ position: 'absolute', top: 300, left: 70, right: 60, transform: `translate(${tx}px, ${ty}px)` }}>
          <Cromatico fuerza={16}><Letras texto={c.guarda[0]} size={tam} color={TIN} paso={0.8} sombra={false} /></Cromatico>
          <div style={{ marginTop: 20 }}>{c.guarda[1].split(' / ').map((l, i) => <div key={i}><Letras texto={l} desde={8 + i * 6} size={96} color="#fff" paso={0.5} sombra={false} /></div>)}</div>
        </div>
        <div style={{ position: 'absolute', left: 30, top: 820 + (1 - al) * 420, width: 380, height: 380 }}>
          <Img src={staticFile(c.icono === 'guardar' ? 'albus-senala.png' : 'albus-guino.png')} style={{ width: 380, height: 380 }} />
        </div>
        <div style={{ position: 'absolute', top: 840, left: 400, right: 60, display: 'flex', justifyContent: 'center', transform: `scale(${ic}) rotate(${(1 - ic) * -30}deg)` }}>
          {c.icono === 'guardar' ? (
            <svg width={240} height={300} viewBox="0 0 24 30"><path d="M3 2h18v26l-9-7-9 7z" fill={llena > 0.5 ? TIN : 'none'} stroke={TIN} strokeWidth={2.4} strokeLinejoin="round" /></svg>
          ) : (
            <svg width={280} height={260} viewBox="0 0 28 26"><path d="M3 3h22v15H12l-6 5v-5H3z" fill={llena > 0.5 ? TIN : 'none'} stroke={TIN} strokeWidth={2.2} strokeLinejoin="round" /></svg>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Tiempos del ticket: los usan la imagen y el tic, así quedan en sync ---------- */
// El ticket se imprime rápido, a ritmo (dueño 19/12: «al principio va muy lento, el tic, tic, tic»).
// Entra después de la foto y el título, que son lo primero que se ve (RED-52, 21/12/2026).
const T0_TICKET = 0.9;
// La cabecera sale rápido y cada plan tiene su momento; el sello espera a que se lean los tres (dueño 29/12: «no se llegan
// a ver uno por uno los planes»). Con un gancho corto se achica todo en proporción. El sello lo atrasa auto-pieza.mjs.
const PASOS_TICKET = [0, 0.12, 0.24, 0.4, 1.05, 1.7, 2.2, 2.3];
const tTicket = (tSello: number, i: number) => T0_TICKET + PASOS_TICKET[i] * Math.min(1, Math.max(0.6, tSello - 1 - T0_TICKET) / 2.3);

/* ---------- Montaje ---------- */
export const Gratis: React.FC<{ c: CorteG; mapa: MapaG }> = ({ c, mapa }) => {
  const { fps } = useVideoConfig();
  const fr = (s: number) => Math.round(s * fps);
  const A = c.a;
  const wd = c.web.desde - 0.15;
  const escenas: [number, number, React.ReactNode][] = [
    [0, A.dias[0], <Ticket c={c} />],
    [A.dias[0], A.dias[1], <DiaEscena c={c} d={c.dias[0]} desde={A.dias[0]} dur={fr(A.dias[1] - A.dias[0])} />],
    [A.dias[1], A.dias[2], <DiaEscena c={c} d={c.dias[1]} desde={A.dias[1]} dur={fr(A.dias[2] - A.dias[1])} />],
    [A.dias[2], A.tres, <DiaEscena c={c} d={c.dias[2]} desde={A.dias[2]} dur={fr(A.tres - A.dias[2])} />],
    [A.tres, A.guarda, <MapaCiudad c={c} m={mapa} dur={fr(A.guarda - A.tres)} />],
    [A.guarda, wd, <Guarda c={c} dur={fr(wd - A.guarda)} />],
    [wd, A.fin, <Web c={c as any} dur={fr(A.fin - wd)} />],
  ];
  const hablando = (t: number) => c.palabras.some((p) => t >= p.t - 0.15 && t <= p.t + p.d + 0.15);
  const lineas = 8;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map(([d, h, el], i) => <Sequence key={i} from={fr(d)} durationInFrames={Math.max(1, fr(h) - fr(d))}>{el}</Sequence>)}
      <Grano fuerza={0.08} />
      {[A.tres, A.guarda].map((d, i) => <Sequence key={'f' + i} from={fr(d)} durationInFrames={16}>{i ? <Fuga /> : <Destello fuerza={0.7} />}</Sequence>)}
      {A.dias.map((d, i) => <Sequence key={'l' + i} from={fr(d) + 18} durationInFrames={16}><Fuga /></Sequence>)}
      <Subtitulos c={c as any} />
      <Audio src={staticFile(c.voz)} />
      <Sequence from={fr(c.web.desde)}><Audio src={staticFile(c.web.voz)} /></Sequence>
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)}
        volume={(f) => { const t = f / fps; const base = 1; /* cortina fija (dueño 13/12) */ return t > A.fin - 0.8 ? base * Math.max(0, (A.fin - t) / 0.8) : base; }} />
      {/* Un tic por fila, en el mismo cuadro en que aparece (dueño 20/12: «el sonido debería estar en sync»). */}
      {Array.from({ length: lineas }, (_, i) => <Sequence key={'t' + i} from={fr(tTicket(c.gancho.tSello, i))}><Audio src={staticFile('tic.wav')} volume={0.55} /></Sequence>)}
      <Sequence from={fr(c.gancho.tSello)}><Audio src={staticFile('sello.wav')} volume={0.95} /></Sequence>
      <Sequence from={fr(c.gancho.tSello)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
      {A.dias.map((d, i) => <Sequence key={'b' + i} from={fr(d) - 2}><Audio src={staticFile('barrido.wav')} volume={0.6} /></Sequence>)}
      {A.dias.map((d, i) => <Sequence key={'g' + i} from={fr(d) + 4}><Audio src={staticFile('golpe.wav')} volume={0.45} /></Sequence>)}
      {[0, 1, 2].map((i) => <Sequence key={'p' + i} from={fr(A.tres) + 8 + i * 6 + 6}><Audio src={staticFile('pop.wav')} volume={0.6} /></Sequence>)}
      <Sequence from={fr(A.gratis)}><Audio src={staticFile('sello.wav')} volume={0.9} /></Sequence>
      <Sequence from={fr(A.gratis)}><Audio src={staticFile('golpe.wav')} volume={0.7} /></Sequence>
      <Sequence from={fr(A.guarda)}><Audio src={staticFile('golpe.wav')} volume={0.75} /></Sequence>
      <Sequence from={fr(c.web.desde) - 6}><Audio src={staticFile('barrido.wav')} volume={0.5} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.85} /></Sequence>
    </AbsoluteFill>
  );
};
