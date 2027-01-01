/**
 * Formato 5, "¿De qué barrio es?": molde reusable de juego con la vara de edición del formato 4.
 * Cada ronda: revelado por pasos (la foto arranca en un detalle y se abre en cada golpe), nombre del lugar,
 * tres opciones que entran al ritmo, cuenta con aro y ruleta de opciones, veredicto (flash, sacudida, tilde y tachadas)
 * y después el MAPA REAL de barrios de la Ciudad (BA Data) con la cámara que entra al barrio, pin y dato.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp } from './Comercial2';
import { Linea, Cortina, Subs, Web } from './Ritmo';
import { Montaje, Progreso, Apertura, Puntaje, BEAT_M, type CorteM, type Plano } from './Mito';
import mapa from '../datos/barrios-svg.json';
import { llano } from './barrioLlano';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const BF = BEAT_M * FPS;
const fr = (s: number) => Math.round(s * FPS);
const MAPA = mapa as { W: number; H: number; barrios: Record<string, { d: string; cx: number; cy: number }> };
/** El mapa oficial escribe algunos nombres distinto («Villa Del Parque», «San Nicolas», «Villa Gral. Mitre»): se busca sin mirar
 *  mayúsculas, tildes ni la abreviatura. Con el nombre exacto, el video del 03/01/2027 se cortaba al abrir el mapa. */
const CLAVES = new Map(Object.keys(MAPA.barrios).map((k) => [llano(k), k]));

export type Ronda = {
  lugar: string; opciones: string[]; correcta: number; geo: string; datos: [string, string]; polaroid: Plano;
  planos: Plano[]; tClaim: number; tCount: number; tVer: number; tClave: number; tFin: number; veredicto: 'VERDAD';
  titular: string[]; prueba: 'colores';
};
export type CorteB = Omit<CorteM, 'items'> & { items: Ronda[] };

/* ---------- Mapa de barrios con cámara que entra ---------- */
export const MapaBarrio: React.FC<{ geo: string; f: number; nombre: string; VH: number }> = ({ geo: pedido, f, nombre, VH }) => {
  const geo = CLAVES.get(llano(pedido)) ?? pedido;
  const b = MAPA.barrios[geo];
  const VW = 900; // ventana (el alto lo da la zona segura de cada red)
  const entra = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const z = 0.9 + entra * 1.5;
  const cx = MAPA.W / 2 + (b.cx - MAPA.W / 2) * entra, cy = MAPA.H / 2 + (b.cy - MAPA.H / 2) * entra;
  const pulso = 1 + 0.04 * Math.sin(f / 4);
  const pin = interpolate(f, [18, 26], [-140, 0], { ...clamp, easing: Easing.out(Easing.bounce) });
  const relleno = interpolate(f, [8, 16], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: (1080 - VW) / 2, top: 600, width: VW, height: VH, borderRadius: 40, overflow: 'hidden', background: '#1b1b1b', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <g transform={`translate(${VW / 2} ${VH / 2}) scale(${z}) translate(${-cx} ${-cy})`}>
          {Object.entries(MAPA.barrios).map(([k, v]) => (
            <path key={k} d={v.d} fill={k === geo ? 'none' : '#262626'} stroke="#4a4a4a" strokeWidth={1.6 / z} />
          ))}
          <path d={b.d} fill={SOL} fillOpacity={relleno} stroke={TIN} strokeWidth={3 / z} transform={`translate(${b.cx} ${b.cy}) scale(${pulso}) translate(${-b.cx} ${-b.cy})`} />
          <g transform={`translate(${b.cx} ${b.cy + pin / z}) scale(${1 / z})`} opacity={f >= 18 ? 1 : 0}>
            <path d="M0 0 C-22 -30 -34 -46 -34 -66 A34 34 0 1 1 34 -66 C34 -46 22 -30 0 0 Z" fill={NAR} stroke="#fff" strokeWidth={5} />
            <circle cx={0} cy={-66} r={13} fill="#fff" />
          </g>
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 28, bottom: 22, fontFamily: F, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: '#fff', opacity: 0.7 }}>CIUDAD DE BUENOS AIRES · {nombre}</div>
    </div>
  );
};

const Polaroid: React.FC<{ p: Plano; f: number; top: number }> = ({ p, f, top }) => {
  const a = interpolate(f, [20, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: 'absolute', right: 56, top, width: 300, padding: '16px 16px 52px', background: PAP, boxShadow: '0 18px 50px rgba(0,0,0,0.55)',
      transform: `rotate(${interpolate(a, [0, 1], [18, 6])}deg) scale(${a})`, opacity: a }}>
      <div style={{ width: 268, height: 268, overflow: 'hidden' }}>
        <Img src={staticFile(p.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${p.b.x * 100}% ${p.b.y * 100}%` }} />
      </div>
    </div>
  );
};

/* ---------- Una ronda ---------- */
const RondaV: React.FC<{ c: CorteB; r: Ronda; i: number; dur: number }> = ({ c, r, i, dur }) => {
  const f = useCurrentFrame();
  const t0 = r.tClaim;
  const cnt = fr(r.tCount - t0), ver = fr(r.tVer - t0), clave = fr(r.tClave - t0);
  const cortes: number[] = [];
  for (let x = 0; x < cnt; x += BF) cortes.push(Math.round(x));
  const enCuenta = f >= cnt && f < ver;
  const despues = f >= ver;
  const dv = f - ver;
  const n = enCuenta ? 3 - Math.floor((f - cnt) / BF) : 0;
  const lf = (f - cnt) % BF;
  const ruleta = enCuenta ? Math.floor((f - cnt) / (BF / 3)) % 3 : -1;
  const flash = interpolate(dv, [0, 1, 4], [0, 0.85, 0], clamp);
  const shake = despues ? interpolate(dv, [0, 12], [22, 0], clamp) : 0;
  const mapaYa = dv >= 18;
  const fm = dv - 18;
  const nombre = r.opciones[r.correcta];
  // Todo termina arriba del subtítulo de cada red (dueño 11/12: nada se pisa): Instagram 420, TikTok 480, YouTube 560.
  const piso = 1920 - c.zonaAbajo - 150;
  const topOp = Math.min(960, piso - 3 * 116 - 2 * 18), topAro = Math.min(560, topOp - 370), altoMapa = Math.min(900, piso - 600);
  const tamN = Math.min(150, Math.round(1250 / nombre.length));
  return (
    <AbsoluteFill style={{ transform: `translate(${(random('bx' + f) - 0.5) * shake}px, ${(random('by' + f) - 0.5) * shake}px)` }}>
      {!mapaYa ? (
        <Montaje planos={r.planos} cortes={cortes} total={ver + 18} oscuro={(x) => (x >= cnt ? 0.35 : 0.08)} blur={(x) => (x >= cnt ? interpolate(x - cnt, [0, 10], [0, 6], clamp) : 0)} empujeUltimo={0.1} />
      ) : (
        <AbsoluteFill style={{ background: TIN }} />
      )}
      {/* lugar */}
      {!mapaYa && (
        <div style={{ position: 'absolute', top: 250, left: M, right: M }}>
          <Linea desde={2}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: SOL }}>RONDA {i + 1} · ¿DE QUÉ BARRIO ES?</div></Linea>
          <Linea desde={5}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(120, Math.round(1300 / r.lugar.length)), lineHeight: 1, letterSpacing: -4, color: '#fff', marginTop: 12, whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{r.lugar}</div></Linea>
        </div>
      )}
      {/* opciones */}
      {!mapaYa && (
        <div style={{ position: 'absolute', left: M, right: M, top: topOp }}>
          {r.opciones.map((o, j) => {
            const d = Math.max(4, cnt - 3 * BF / 2) + j * (BF / 2);
            const a = interpolate(f, [d, d + 7], [0, 1], { ...clamp, easing: EXPO });
            const ok = j === r.correcta;
            const activo = ruleta === j;
            const resuelto = despues;
            const bg = resuelto ? (ok ? SOL : 'rgba(18,18,18,0.55)') : activo ? '#fff' : 'rgba(18,18,18,0.72)';
            const col = resuelto ? (ok ? TIN : 'rgba(255,255,255,0.4)') : activo ? TIN : '#fff';
            const esc = resuelto && ok ? interpolate(dv, [0, 5], [1.18, 1.05], { ...clamp, easing: EXPO }) : activo ? 1.03 : 1;
            return (
              <div key={o} style={{ position: 'relative', height: 116, marginBottom: 18, borderRadius: 26, background: bg, border: `5px solid ${resuelto && ok ? SOL : 'rgba(255,255,255,0.85)'}`,
                display: 'flex', alignItems: 'center', padding: '0 36px', transform: `translateX(${(1 - a) * (j % 2 ? 700 : -700)}px) scale(${esc})`, opacity: a }}>
                <div style={{ width: 70, fontFamily: F, fontWeight: 900, fontSize: 54, color: col, opacity: 0.8 }}>{'ABC'[j]}</div>
                <div style={{ flex: 1, fontFamily: F, fontWeight: 900, fontSize: 62, letterSpacing: -1.5, color: col, whiteSpace: 'nowrap' }}>{o}</div>
                {resuelto && ok && <div style={{ fontFamily: F, fontWeight: 900, fontSize: 70, color: TIN, transform: `scale(${interpolate(dv, [2, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) })})` }}>✓</div>}
                {resuelto && !ok && <div style={{ position: 'absolute', left: 30, right: 30, top: 53, height: 10, background: NAR, transform: `scaleX(${interpolate(dv, [2, 8], [0, 1], clamp)})`, transformOrigin: 'left' }} />}
              </div>
            );
          })}
        </div>
      )}
      {/* aro de cuenta */}
      {enCuenta && (
        <div style={{ position: 'absolute', top: topAro, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <svg width={330} height={330} style={{ position: 'absolute' }}>
            <circle cx={165} cy={165} r={140} fill="rgba(18,18,18,0.6)" stroke="rgba(255,255,255,0.2)" strokeWidth={16} />
            <circle cx={165} cy={165} r={140} fill="none" stroke={SOL} strokeWidth={16} strokeLinecap="round" strokeDasharray={880} strokeDashoffset={880 * (1 - (f - cnt) / (ver - cnt))} transform="rotate(-90 165 165)" />
          </svg>
          <div style={{ width: 330, height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: 200, color: '#fff', transform: `scale(${interpolate(lf, [0, 6], [1.4, 1], { ...clamp, easing: EXPO })})` }}>{n}</div>
        </div>
      )}
      {/* mapa, nombre del barrio, dato y polaroid */}
      {mapaYa && (
        <>
          <div style={{ position: 'absolute', top: 250, left: M, right: M }}>
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: SOL, opacity: interpolate(fm, [0, 6], [0, 1], clamp) }}>ES DE</div>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: tamN, lineHeight: 1, letterSpacing: -5, color: '#fff', whiteSpace: 'nowrap',
              transform: `scale(${interpolate(fm, [0, 6], [1.5, 1], { ...clamp, easing: EXPO })})`, transformOrigin: 'left center', opacity: interpolate(fm, [0, 3], [0, 1], clamp) }}>{nombre}</div>
            {f >= clave && r.datos.map((l, j) => (
              <div key={j} style={{ marginTop: j ? 8 : 18, opacity: interpolate(f - clave - j * 4, [0, 5], [0, 1], clamp), transform: `translateX(${interpolate(f - clave - j * 4, [0, 6], [-30, 0], { ...clamp, easing: EXPO })}px)` }}>
                <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 40, letterSpacing: 1, color: j ? TIN : '#fff', background: j ? SOL : NAR, padding: '6px 18px 10px', borderRadius: 10, whiteSpace: 'nowrap' }}>{l}</span>
              </div>
            ))}
          </div>
          <MapaBarrio geo={r.geo} f={fm} nombre={nombre} VH={altoMapa} />
          <Polaroid p={r.polaroid} f={fm} top={600 + altoMapa - 356} />
        </>
      )}
      {despues && <AbsoluteFill style={{ background: '#fff', opacity: flash }} />}
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>
        Fotos: {Array.from(new Set([...r.planos, r.polaroid].map((p) => p.credito))).join(' · ')} · Mapa: BA Data, CC BY 2.5 AR
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Montaje general ---------- */
export const Barrio: React.FC<{ c: CorteB }> = ({ c }) => {
  const f = useCurrentFrame();
  const its = c.items;
  const bordes = [0, ...its.map((x) => x.tClaim), c.fin.t, c.web.desde - 0.1, c.fin2];
  const cm = c as unknown as CorteM;
  const escenas: React.ReactNode[] = [
    <Apertura c={cm} dur={fr(bordes[1])} palabras={['¿PALERMO?', '¿BOEDO?', '¿FLORES?', '¿ALMAGRO?', '¿RETIRO?', '¿NÚÑEZ?']} />,
    ...its.map((r, i) => <RondaV c={c} r={r} i={i} dur={fr(bordes[i + 2]) - fr(bordes[i + 1])} />),
    <Puntaje c={cm} dur={fr(bordes[its.length + 2]) - fr(bordes[its.length + 1])} />,
    <Web c={c as any} dur={fr(c.fin2) - fr(bordes[its.length + 2])} />,
  ];
  const t = f / FPS;
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const vueltas = Math.ceil(c.fin2 / c.loop);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(bordes[i])} durationInFrames={Math.max(1, fr(bordes[i + 1]) - fr(bordes[i]))}>{el}</Sequence>)}
      {[c.fin.t, c.web.desde - 0.1].map((x, i) => <Sequence key={'k' + i} from={fr(x) - 6} durationInFrames={12}><Cortina color={i % 2 ? SOL : NAR} /></Sequence>)}
      {t >= its[0].tClaim && t < c.fin.t && <Progreso c={cm} t={t} />}
      <Subs c={c as any} naranja={[0, 0]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {Array.from({ length: vueltas }, (_, k) => (
        <Sequence key={'m' + k} from={fr(k * c.loop)} durationInFrames={fr(c.loop) + 4}>
          <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
            const tt = k * c.loop + x / FPS;
            const cuenta = its.some((r) => tt >= r.tCount && tt < r.tVer);
            const corte = its.some((r) => tt >= r.tVer && tt < r.tVer + 0.35);
            const base = 1; /* cortina fija (dueño 13/12) */
            const ini = k === 0 ? 1 : Math.min(1, x / 4); const sal = Math.min(1, (fr(c.loop) + 4 - x) / 4);
            const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
            return base * ini * sal * fin;
          }} />
        </Sequence>
      ))}
      {Array.from({ length: Math.floor(its[0].tClaim / BEAT_M) }, (_, b) => <Sequence key={'a' + b} from={fr(b * BEAT_M)}><Audio src={staticFile(b % 2 ? 'tic.wav' : 'golpe.wav')} volume={b % 2 ? 0.35 : 0.3} /></Sequence>)}
      {its.map((r, i) => (
        <React.Fragment key={'s' + i}>
          <Sequence from={fr(r.tClaim) - 5}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>
          <Sequence from={fr(r.tCount)}><Audio src={staticFile('subida.wav')} volume={0.5} /></Sequence>
          {Array.from({ length: 9 }, (_, b) => <Sequence key={b} from={fr(r.tCount) + Math.round(b * BF / 3)}><Audio src={staticFile('tic.wav')} volume={b % 3 === 0 ? 0.75 : 0.3} /></Sequence>)}
          <Sequence from={fr(r.tVer) - 1}><Audio src={staticFile('sello.wav')} volume={1} /></Sequence>
          <Sequence from={fr(r.tVer)}><Audio src={staticFile('golpe.wav')} volume={0.7} /></Sequence>
          <Sequence from={fr(r.tVer) + 16}><Audio src={staticFile('barrido.wav')} volume={0.35} /></Sequence>
          <Sequence from={fr(r.tVer) + 36}><Audio src={staticFile('golpe.wav')} volume={0.4} /></Sequence>
          <Sequence from={fr(r.tClave)}><Audio src={staticFile('tic.wav')} volume={0.5} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
    </AbsoluteFill>
  );
};
