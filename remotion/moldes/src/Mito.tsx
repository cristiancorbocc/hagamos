/**
 * Formato 4, "¿Mito o verdad porteño?" v2: molde reusable de quiz con edición senior.
 * Arranque en frío (montaje a medio golpe con MITO/VERDAD que se pisan), barra de progreso tipo historias,
 * cada dato: planos cortados en cada golpe con punch y barrido con desenfoque, titular gráfico corto (no transcripción),
 * cuenta con paneles MITO/VERDAD que rebotan y aro que se llena, veredicto con flash, sacudida, separación RGB
 * y barrido circular del color, y después la PRUEBA animada (no se cuenta: se muestra).
 * Música propia afro groove a 100 bpm (golpe = 0,6 s); todo cae en la grilla.
 */
import { FOTOS16 } from './fotos16';
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp } from './Comercial2';
import { espaciar } from './ritmoFotos';
import { Linea, Cortina, Subs, Web } from './Ritmo';
import { AlbusAccion, type Accion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const BEAT_M = 0.6;
const BF = BEAT_M * FPS; // 18 cuadros por golpe
const fr = (s: number) => Math.round(s * FPS);
const GRADO = 'contrast(1.1) saturate(1.15) brightness(1.02)';
const CELESTE = '#74ACDF';

export const FOTOS_M: Record<string, [number, number]> = { 'p16/torre1.jpg': [3840, 5120],
  'rosada1.jpg': [3840, 5120], 'rosada2.jpg': [3000, 4000], 'barolo.jpg': [2934, 3912], 'barolo2.jpg': [3840, 2880], 'barolo3.jpg': [3840, 2880],
  'puente.jpg': [3840, 2830], 'puente2.jpg': [3840, 2880],
  'abasto1.jpg': [3840, 2880], 'abasto2.jpg': [3840, 2880], 'abasto45.jpg': [2601, 2850], 'libertad1.jpg': [3840, 2553], 'libertad2.jpg': [3840, 2560], 'ingles5.jpg': [3264, 1836], 'ingles2.jpg': [3264, 1836], 'ingles7.jpg': [3264, 1836],
};
type Enc = { x: number; y: number; w: number };
export type Plano = { src: string; a: Enc; b: Enc; credito: string };
export type Veredicto = 'MITO' | 'VERDAD' | 'NI UNO NI OTRO';
export type Prueba = 'colores' | 'puente' | 'dante' | 'filas';
export type Item = { titular: string[]; veredicto: Veredicto; prueba: Prueba; planos: Plano[];
  /** Prueba genérica para el armado automático (19/12): filas «dato → lo que prueba» y un sello. */
  filas?: [string, string][]; sello?: string; tClaim: number; tCount: number; tVer: number; tClave: number; tFin: number };
export type CorteM = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; loop: number; fuente?: string;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  intro: { lineas: string[]; tiempos: number[] }; items: Item[];
  fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number };
  fin2: number; albus: Accion;
};
export const COLOR: Record<Veredicto, string> = { MITO: NAR, VERDAD: SOL, 'NI UNO NI OTRO': PAP };

/* ---------- Foto con punch de entrada, deriva, desenfoque opcional ---------- */
export const Foto: React.FC<{ p: Plano; dur: number; oscuro?: number; blur?: number; empuje?: number }> = ({ p, dur, oscuro = 0, blur = 0, empuje = 0 }) => {
  const f = useCurrentFrame();
  const [iw, ih] = FOTOS_M[p.src] ?? FOTOS16[p.src];
  const W = 1080, H = 1920;
  const q = interpolate(f, [0, Math.max(1, dur)], [0, 1], clamp);
  const x = p.a.x + (p.b.x - p.a.x) * q, y = p.a.y + (p.b.y - p.a.y) * q;
  const w = Math.min((ih * W) / (iw * H), p.a.w + (p.b.w - p.a.w) * q);
  const s = W / (w * iw);
  const left = Math.min(0, Math.max(W - iw * s, W / 2 - x * iw * s));
  const top = Math.min(0, Math.max(H - ih * s, H / 2 - y * ih * s));
  const punch = interpolate(f, [0, 7], [1.18, 1], { ...clamp, easing: EXPO });
  const wb = interpolate(f, [0, 5], [1, 0], clamp); // barrido con desenfoque al entrar
  const z = punch * (1 + empuje * q);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, filter: `blur(${wb * 22 + blur}px)` }}>
        <Img src={staticFile(p.src)} style={{ position: 'absolute', left, top, width: iw * s, height: ih * s, filter: GRADO }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,10,10,0.7) 0%, rgba(10,10,10,0.15) 28%, rgba(10,10,10,0.1) 50%, rgba(10,10,10,0.72) 80%, rgba(10,10,10,0.88) 100%)' }} />
      {oscuro > 0 && <AbsoluteFill style={{ background: `rgba(10,10,10,${oscuro})` }} />}
    </AbsoluteFill>
  );
};

/* Cambia de plano en cada corte: lista de cuadros de corte → plano */
export const Montaje: React.FC<{ planos: Plano[]; cortes: number[]; total: number; oscuro?: (f: number) => number; blur?: (f: number) => number; empujeUltimo?: number; desde?: number; fijos?: number[] }> = ({ planos, cortes: todos, total, oscuro, blur, empujeUltimo = 0, desde = 0, fijos = [] }) => {
  const f = useCurrentFrame();
  const cortes = espaciar(todos, { fijos });
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const largo = (cortes[k + 1] ?? total) - cortes[k];
  const ultimo = k === cortes.length - 1;
  return (
    <Sequence from={cortes[k]} key={k}>
      <Foto p={planos[(k + desde) % planos.length]} dur={largo} oscuro={oscuro ? oscuro(f) : 0} blur={blur ? blur(f) : 0} empuje={ultimo ? empujeUltimo : 0.04} />
    </Sequence>
  );
};

/* ---------- Barra de progreso tipo historias ---------- */
export const Progreso: React.FC<{ c: CorteM; t: number }> = ({ c, t }) => (
  <div style={{ position: 'absolute', top: 170, left: M, right: M, display: 'flex', gap: 12 }}>
    {c.items.map((it, i) => {
      const q = Math.max(0, Math.min(1, (t - it.tClaim) / (it.tFin - it.tClaim)));
      return <div key={i} style={{ flex: 1, height: 8, borderRadius: 8, background: 'rgba(255,255,255,0.28)', overflow: 'hidden' }}>
        <div style={{ width: `${q * 100}%`, height: '100%', background: t >= it.tVer ? COLOR[it.veredicto] : '#fff' }} />
      </div>;
    })}
  </div>
);

/* ---------- Arranque en frío ---------- */
export const Apertura: React.FC<{ c: CorteM; dur: number; palabras?: string[] }> = ({ c, dur, palabras = ['MITO', 'VERDAD'] }) => {
  const f = useCurrentFrame();
  const todos = c.items.flatMap((it) => it.planos);
  const paso = BF / 2; // medio golpe
  const cortes = Array.from({ length: Math.ceil(dur / paso) }, (_, i) => i * paso);
  const k = Math.floor(f / BF);
  const palabra = palabras[k % palabras.length];
  const lf = f % BF;
  const golpe = interpolate(lf, [0, 5], [1.5, 1], { ...clamp, easing: EXPO });
  const sh = interpolate(lf, [0, 6], [14, 0], clamp);
  const tam = Math.min(104, Math.round(1500 / Math.max(...c.intro.lineas.map((l) => l.length))));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Montaje planos={todos} cortes={cortes} total={dur} oscuro={() => 0.38} />
      <div style={{ position: 'absolute', top: 760, width: '100%', textAlign: 'center', transform: `translate(${(random('x' + k) - 0.5) * sh}px, ${(random('y' + k) - 0.5) * sh}px) rotate(${k % 2 ? 4 : -4}deg) scale(${golpe})` }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(300, Math.round(1500 / palabra.length)), whiteSpace: 'nowrap', letterSpacing: -12, color: k % 2 ? SOL : NAR,
          textShadow: `${k % 2 ? -8 : 8}px 0 0 rgba(255,74,28,0.35), ${k % 2 ? 8 : -8}px 0 0 rgba(116,172,223,0.35)` }}>{palabra}</span>
      </div>
      <div style={{ position: 'absolute', top: 250, left: M, right: M }}>
        {c.intro.lineas.map((l, i) => (
          <div key={i} style={{ opacity: f >= fr(c.intro.tiempos[i]) - 2 ? 1 : 0, transform: `translateX(${interpolate(f, [fr(c.intro.tiempos[i]) - 2, fr(c.intro.tiempos[i]) + 4], [-40, 0], { ...clamp, easing: EXPO })}px)` }}>
            <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: -3, color: i ? TIN : '#fff', background: i ? SOL : TIN, padding: '8px 20px 16px', marginBottom: 10 }}>{l}</span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Pruebas animadas ---------- */
const Ficha: React.FC<{ color: string; label: string; a: number; giro?: number; tachada?: number }> = ({ color, label, a, giro = 0, tachada = 0 }) => (
  <div style={{ width: 230, textAlign: 'center', transform: `scale(${a})`, opacity: Math.min(1, a * 2) }}>
    <div style={{ width: 190, height: 190, margin: '0 auto', borderRadius: 999, background: color, border: '6px solid rgba(255,255,255,0.9)', boxShadow: '0 12px 40px rgba(0,0,0,0.5)', transform: `rotateY(${giro}deg)`, position: 'relative' }}>
      {tachada > 0 && <div style={{ position: 'absolute', left: 10, right: 10, top: 88, height: 14, background: NAR, transform: `rotate(-40deg) scaleX(${tachada})`, borderRadius: 7 }} />}
    </div>
    <div style={{ marginTop: 16, fontFamily: F, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: '#fff' }}>{label}</div>
  </div>
);
const Op: React.FC<{ s: string; a: number; tachado?: number }> = ({ s, a, tachado = 0 }) => (
  <div style={{ position: 'relative', fontFamily: F, fontWeight: 900, fontSize: 110, color: '#fff', opacity: a, marginTop: 30 }}>{s}
    {tachado > 0 && <div style={{ position: 'absolute', left: -6, right: -6, top: 62, height: 12, background: NAR, transform: `scaleX(${tachado})` }} />}
  </div>
);

const Prueba: React.FC<{ tipo: Prueba; p: number; clave: number; it?: Item }> = ({ tipo, p, clave, it }) => {
  const ap = (d: number) => interpolate(p, [d, d + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const k = p - clave;
  if (tipo === 'colores') {
    const giro = interpolate(k, [0, 10], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const col = giro > 90 ? CELESTE : '#FFFFFF';
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 4 }}>
        <Ficha color={col} label={giro > 90 ? 'UNITARIOS' : 'BLANCO'} a={ap(0)} giro={giro > 90 ? giro - 180 : giro} />
        <Op s="+" a={ap(4)} />
        <Ficha color="#C8102E" label="FEDERALES" a={ap(8)} />
        <Op s="=" a={ap(12)} tachado={interpolate(k, [12, 18], [0, 1], clamp)} />
        <Ficha color="#F2A7B1" label="ROSA" a={ap(16)} tachada={interpolate(k, [14, 20], [0, 1], clamp)} />
      </div>
    );
  }
  if (tipo === 'puente') {
    const giro = interpolate(k, [0, 30], [0, -90], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const seg = Math.round(interpolate(k, [0, 30], [0, 119], clamp));
    const barco = interpolate(k, [26, 60], [560, -80], clamp);
    return (
      <div style={{ textAlign: 'center', opacity: ap(0) }}>
        <svg width={920} height={560} viewBox="0 0 920 560">
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={0} x2={920} y1={40 + i * 80} y2={40 + i * 80} stroke="rgba(116,172,223,0.25)" strokeWidth={3} strokeDasharray="30 26" strokeDashoffset={-p * 2} />)}
          <rect x={0} y={240} width={150} height={60} fill="#3a3a3a" />
          <rect x={770} y={240} width={150} height={60} fill="#3a3a3a" />
          <rect x={150} y={256} width={110} height={28} fill={PAP} rx={4} />
          <rect x={660} y={256} width={110} height={28} fill={PAP} rx={4} />
          <g transform={`rotate(${giro} 330 270)`}>
            <rect x={260} y={254} width={400} height={32} fill={SOL} rx={6} />
            <line x1={330} y1={270} x2={600} y2={270} stroke={TIN} strokeWidth={3} strokeDasharray="12 10" />
          </g>
          <circle cx={330} cy={270} r={26} fill="#fff" stroke={TIN} strokeWidth={6} />
          <g transform={`translate(470 ${barco})`}><path d="M -26 40 L 0 -40 L 26 40 Z" fill="#fff" /></g>
        </svg>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 96, color: SOL, marginTop: -10 }}>{`${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`}</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', opacity: 0.8 }}>VISTA DESDE ARRIBA</div>
      </div>
    );
  }
  // dante
  const fila = (i: number, a: string, b: string) => {
    const q = ap(i * 8);
    const l = interpolate(p, [i * 8 + 4, i * 8 + 14], [0, 1], clamp);
    return (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 34, opacity: k > 0 ? interpolate(k, [0, 8], [1, 0.35], clamp) : 1 }}>
        <div style={{ width: 380, textAlign: 'right', whiteSpace: 'nowrap', fontFamily: F, fontWeight: 900, fontSize: Math.min(64, Math.round(620 / a.length)), color: '#fff', transform: `scale(${q})` }}>{a}</div>
        <svg width={120} height={20}><line x1={0} x2={120 * l} y1={10} y2={10} stroke={SOL} strokeWidth={8} strokeLinecap="round" /></svg>
        <div style={{ width: 380, whiteSpace: 'nowrap', fontFamily: F, fontWeight: 900, fontSize: Math.min(64, Math.round(620 / b.length)), color: SOL, opacity: l }}>{b}</div>
      </div>
    );
  };
  const sello = interpolate(k, [0, 6], [2.2, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: 'relative', paddingTop: 30 }}>
      {(tipo === 'filas' && it?.filas ? it.filas : [['100 m', '100 cantos'], ['9 bóvedas', '9 círculos']] as [string, string][]).map(([a, b], i) => fila(i, a, b))}
      {k >= 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', transform: `rotate(-5deg) scale(${sello})`, fontFamily: F, fontWeight: 900, fontSize: 76, whiteSpace: 'nowrap', color: TIN, background: PAP, padding: '6px 34px 16px', borderRadius: 16, boxShadow: '0 16px 50px rgba(0,0,0,0.6)' }}>{tipo === 'filas' && it?.sello ? it.sello : 'PRUEBAS EN DUDA'}</span>
      </div>}
    </div>
  );
};

/* ---------- Un dato ---------- */
const Dato: React.FC<{ c: CorteM; it: Item; i: number; dur: number }> = ({ c, it, i, dur }) => {
  const f = useCurrentFrame();
  const t0 = it.tClaim;
  const cnt = fr(it.tCount - t0), ver = fr(it.tVer - t0), clave = fr(it.tClave - t0);
  // planos: uno por golpe hasta la cuenta; en la cuenta se queda el último y empuja; tras el veredicto, uno cada dos golpes
  const cortes: number[] = [];
  for (let x = 0; x < cnt; x += BF) cortes.push(Math.round(x));
  cortes.push(ver);
  for (let x = ver + 2 * BF; x < dur - 6; x += 2 * BF) cortes.push(Math.round(x));
  const enCuenta = f >= cnt && f < ver;
  const despues = f >= ver;
  const lf = (f - cnt) % BF;
  const n = enCuenta ? 3 - Math.floor((f - cnt) / BF) : 0;
  const lado = enCuenta ? Math.floor((f - cnt) / (BF / 2)) % 2 : 0;
  const col = COLOR[it.veredicto];
  const dv = f - ver;
  const flash = interpolate(dv, [0, 1, 4], [0, 0.9, 0], clamp);
  const shake = despues ? interpolate(dv, [0, 12], [26, 0], clamp) : 0;
  const rgb = despues ? interpolate(dv, [0, 10], [14, 0], clamp) : 0;
  const circ = interpolate(dv, [0, 6, 14, 20], [0, 1500, 1500, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const subeSello = interpolate(dv, [12, 22], [0, 1], { ...clamp, easing: EXPO });
  const selloEsc = interpolate(dv, [0, 6], [2.4, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * interpolate(subeSello, [0, 1], [1, 0.62]);
  const selloTop = interpolate(subeSello, [0, 1], [760, 300]);
  const tamV = it.veredicto === 'NI UNO NI OTRO' ? 92 : 200;
  const tamT = Math.min(it.titular.length > 2 ? 96 : 118, Math.round(1280 / Math.max(...it.titular.map((l) => l.length))));
  return (
    <AbsoluteFill style={{ transform: `translate(${(random('sx' + f) - 0.5) * shake}px, ${(random('sy' + f) - 0.5) * shake}px)` }}>
      <Montaje planos={it.planos} cortes={cortes} fijos={[ver]} total={dur} oscuro={(x) => (x >= cnt && x < ver ? 0.42 : x >= ver + 20 ? 0.5 : 0.05)} blur={(x) => (x >= cnt && x < ver ? interpolate(x - cnt, [0, 10], [0, 10], clamp) : 0)} empujeUltimo={0.12} />
      {/* titular gráfico corto */}
      {!despues && (
        <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
          {it.titular.map((l, j) => (
            <Linea key={j} desde={3 + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamT, lineHeight: 1, letterSpacing: -4, color: j === it.titular.length - 1 ? SOL : '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>{l}</div></Linea>
          ))}
        </div>
      )}
      {/* cuenta: paneles que rebotan y aro */}
      {enCuenta && (
        <>
          {(['MITO', 'VERDAD'] as const).map((v, j) => {
            const entra = interpolate(f - cnt, [0, 7], [1, 0], { ...clamp, easing: EXPO });
            const activo = lado === j;
            return <div key={v} style={{ position: 'absolute', top: 1060, [j ? 'right' : 'left']: M, width: 440, height: 170, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `translateX(${(j ? 1 : -1) * entra * 600}px) scale(${activo ? 1.06 : 0.96})`, background: activo ? COLOR[v] : 'rgba(18,18,18,0.6)', border: `6px solid ${COLOR[v]}`,
              fontFamily: F, fontWeight: 900, fontSize: 84, color: activo ? TIN : '#fff' }}>{v}</div>;
          })}
          <div style={{ position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <svg width={420} height={420} style={{ position: 'absolute' }}>
              <circle cx={210} cy={210} r={180} fill="rgba(18,18,18,0.55)" stroke="rgba(255,255,255,0.2)" strokeWidth={18} />
              <circle cx={210} cy={210} r={180} fill="none" stroke={SOL} strokeWidth={18} strokeLinecap="round" strokeDasharray={1131} strokeDashoffset={1131 * (1 - (f - cnt) / (ver - cnt))} transform="rotate(-90 210 210)" />
            </svg>
            <div style={{ width: 420, height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: 260, color: '#fff', transform: `scale(${interpolate(lf, [0, 6], [1.4, 1], { ...clamp, easing: EXPO })})` }}>{n}</div>
          </div>
        </>
      )}
      {/* veredicto */}
      {despues && (
        <>
          <div style={{ position: 'absolute', left: 540 - circ, top: 960 - circ, width: circ * 2, height: circ * 2, borderRadius: '50%', background: col, opacity: dv < 20 ? 1 : 0 }} />
          <div style={{ position: 'absolute', top: selloTop, width: '100%', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', transform: `rotate(-5deg) scale(${selloEsc})`, fontFamily: F, fontWeight: 900, fontSize: tamV, letterSpacing: -6, whiteSpace: 'nowrap',
              color: dv < 14 ? TIN : col, border: `14px solid ${dv < 14 ? TIN : col}`, borderRadius: 30, padding: '0 44px 22px',
              textShadow: rgb ? `${rgb}px 0 0 rgba(255,0,60,0.6), ${-rgb}px 0 0 rgba(0,200,255,0.6)` : undefined }}>{it.veredicto}</div>
          </div>
          {dv >= 20 && <div style={{ position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}><Prueba tipo={it.prueba} p={dv - 20} clave={clave - ver - 20} it={it} /></div>}
          <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
        </>
      )}
      <div style={{ position: 'absolute', left: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>Fotos: {Array.from(new Set(it.planos.map((p) => p.credito))).join(' · ')}{c.fuente ? ` · Fuente: ${c.fuente}` : ''}</div>
    </AbsoluteFill>
  );
};

/* ---------- Puntaje ---------- */
export const Puntaje: React.FC<{ c: CorteM; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => (
          <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(126, Math.round(1250 / Math.max(...c.fin.lineas.map((x) => x.length)))) /* entra siempre (dueño 15/12/2026) */, lineHeight: 0.95, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 600, left: M, right: M, display: 'flex', gap: 26, perspective: 900 }}>
        {[0, 1, 2, 3].map((n) => {
          const d = 4 + n * (BF / 2);
          const g = interpolate(f, [d, d + 8], [90, 0], { ...clamp, easing: Easing.out(Easing.back(2)) });
          const brillo = n === 3 && f > d + 8 ? 1 + 0.06 * Math.exp(-((f - d - 8) % BF) / 4) : 1;
          return <div key={n} style={{ width: 200, height: 200, borderRadius: 34, border: `6px solid ${n === 3 ? SOL : PAP}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: F, fontWeight: 900, fontSize: 130, color: n === 3 ? TIN : PAP, background: n === 3 ? SOL : 'transparent', transform: `rotateX(${g}deg) scale(${brillo})`, opacity: f >= d ? 1 : 0 }}>{n}</div>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 620 }}><AlbusAccion accion={c.albus} W={1080} H={560} S={340} desde={4} /></div>
    </AbsoluteFill>
  );
};

/* ---------- Montaje general ---------- */
export const Mito: React.FC<{ c: CorteM }> = ({ c }) => {
  const f = useCurrentFrame();
  const its = c.items;
  const bordes = [0, ...its.map((x) => x.tClaim), c.fin.t, c.web.desde - 0.1, c.fin2];
  const escenas: React.ReactNode[] = [
    <Apertura c={c} dur={fr(bordes[1])} />,
    ...its.map((it, i) => <Dato c={c} it={it} i={i} dur={fr(bordes[i + 2]) - fr(bordes[i + 1])} />),
    <Puntaje c={c} dur={fr(bordes[its.length + 2]) - fr(bordes[its.length + 1])} />,
    <Web c={c as any} dur={fr(c.fin2) - fr(bordes[its.length + 2])} />,
  ];
  const t = f / FPS;
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const vueltas = Math.ceil(c.fin2 / c.loop);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(bordes[i])} durationInFrames={Math.max(1, fr(bordes[i + 1]) - fr(bordes[i]))}>{el}</Sequence>)}
      {[c.fin.t, c.web.desde - 0.1].map((x, i) => <Sequence key={'k' + i} from={fr(x) - 6} durationInFrames={12}><Cortina color={i % 2 ? SOL : NAR} /></Sequence>)}
      {t >= its[0].tClaim && t < c.fin.t && <Progreso c={c} t={t} />}
      <Subs c={c as any} naranja={[0, 0]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {Array.from({ length: vueltas }, (_, k) => (
        <Sequence key={'m' + k} from={fr(k * c.loop)} durationInFrames={fr(c.loop) + 4}>
          <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
            const tt = k * c.loop + x / FPS;
            const cuenta = its.some((it) => tt >= it.tCount && tt < it.tVer);
            const corte = its.some((it) => tt >= it.tVer && tt < it.tVer + 0.35); // la música respira en el impacto
            const base = 1; /* cortina fija (dueño 13/12) */
            const ini = k === 0 ? 1 : Math.min(1, x / 4); const sal = Math.min(1, (fr(c.loop) + 4 - x) / 4);
            const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
            return base * ini * sal * fin;
          }} />
        </Sequence>
      ))}
      {Array.from({ length: Math.floor(its[0].tClaim / BEAT_M) }, (_, b) => <Sequence key={'a' + b} from={fr(b * BEAT_M)}><Audio src={staticFile(b % 2 ? 'tic.wav' : 'golpe.wav')} volume={b % 2 ? 0.35 : 0.3} /></Sequence>)}
      {its.map((it, i) => (
        <React.Fragment key={'s' + i}>
          <Sequence from={fr(it.tClaim) - 5}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>
          <Sequence from={fr(it.tCount)}><Audio src={staticFile('subida.wav')} volume={0.5} /></Sequence>
          {[0, 1, 2].map((b) => <Sequence key={b} from={fr(it.tCount + b * BEAT_M)}><Audio src={staticFile('tic.wav')} volume={0.7} /></Sequence>)}
          <Sequence from={fr(it.tVer) - 1}><Audio src={staticFile('sello.wav')} volume={1} /></Sequence>
          <Sequence from={fr(it.tVer)}><Audio src={staticFile('golpe.wav')} volume={0.7} /></Sequence>
          <Sequence from={fr(it.tVer) + 14}><Audio src={staticFile('barrido.wav')} volume={0.3} /></Sequence>
          <Sequence from={fr(it.tClave)}><Audio src={staticFile('golpe.wav')} volume={0.35} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
    </AbsoluteFill>
  );
};
