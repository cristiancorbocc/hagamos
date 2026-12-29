/**
 * Edición con ritmo (nivel comercial): todo vive sobre la grilla de la música (122,4 bpm, un golpe cada 0,49 s).
 * - Apertura en golpes: un plano por golpe de los tres lugares, con el gancho encima.
 * - Cada plan corta cada dos golpes, con "punch" de cámara en el corte y un pulso suave en cada bombo.
 * - Entre días, barrido rápido (whip) con desenfoque de movimiento; el número del día cae en el golpe.
 * - Mapa con cámara que viaja de pin a pin en golpes y después abre al recorrido entero.
 * - La imagen se adelanta apenas a la voz (corte J): el corte cae en el golpe anterior a la palabra.
 * - Sonido en capas: subida antes de los momentos clave, barrido en cada whip, golpe en los dos remates.
 */
import { FOTOS16 } from './fotos16';
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp, FOTOS, type Encuadre } from './Comercial2';
import type { CorteG, Dia } from './Gratis';

const M = 72;
const FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
const GRADO = 'contrast(1.1) saturate(1.14) brightness(1.02)';
export const BEAT = 60 / 122.4;
const piso = (t: number) => Math.floor(t / BEAT + 1e-6) * BEAT;
const fr = (s: number) => Math.round(s * FPS);
/** 1 justo en el golpe, se apaga en ~0,15 s. */
const pulso = (t: number) => Math.exp(-(t - piso(t)) * 16);

/* ---------- Piezas básicas ---------- */
export const Linea: React.FC<{ children: React.ReactNode; desde?: number; sale?: number; dur?: number; style?: React.CSSProperties }> = ({ children, desde = 0, sale, dur = 12, style }) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [desde, desde + dur], [110, 0], { ...clamp, easing: EXPO });
  const s = sale === undefined ? 0 : interpolate(f, [sale, sale + 8], [0, -110], { ...clamp, easing: IN });
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.08em', ...style }}>
      <div style={{ transform: `translateY(${e + s}%)` }}>{children}</div>
    </div>
  );
};
export const Etiqueta: React.FC<{ texto: string; desde?: number; color?: string }> = ({ texto, desde = 0, color = '#fff' }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [desde, desde + 10], [0, 1], { ...clamp, easing: EXPO });
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 64 * r, height: 4, background: color }} />
      <Linea desde={desde + 2} dur={10}><span style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: '0.24em', color, textShadow: '0 2px 14px rgba(0,0,0,0.75)' }}>{texto}</span></Linea>
    </div>
  );
};
type Plano = Dia['planos'][number];
/** Foto: punch en el corte (entra 14 % más cerca y se asienta en 6 cuadros), deriva continua y pulso en cada bombo. */
const Foto: React.FC<{ p: Plano; dur: number; t0: number; sombra?: number; oscuro?: number }> = ({ p, dur, t0, sombra = 0.55, oscuro = 0 }) => {
  const f = useCurrentFrame();
  const [iw, ih] = FOTOS[p.src] ?? FOTOS16[p.src];
  const W = 1080, H = 1920;
  const q = interpolate(f, [0, Math.max(1, dur)], [0, 1], clamp);
  const x = p.a.x + (p.b.x - p.a.x) * q, y = p.a.y + (p.b.y - p.a.y) * q;
  const w = Math.min((ih * W) / (iw * H), p.a.w + (p.b.w - p.a.w) * q);
  const s = W / (w * iw);
  const left = Math.min(0, Math.max(W - iw * s, W / 2 - x * iw * s));
  const top = Math.min(0, Math.max(H - ih * s, H / 2 - y * ih * s));
  const punch = interpolate(f, [0, 6], [1.14, 1], { ...clamp, easing: EXPO });
  const z = punch * (1 + 0.016 * pulso(t0 + f / FPS));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: TIN }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Img src={staticFile(p.src)} style={{ position: 'absolute', left, top, width: iw * s, height: ih * s, filter: GRADO }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,10,0.62) 0%, rgba(10,10,10,0) 26%, rgba(10,10,10,0) 46%, rgba(10,10,10,${sombra}) 78%, rgba(10,10,10,0.75) 100%)` }} />
      {oscuro > 0 && <AbsoluteFill style={{ background: `rgba(10,10,10,${oscuro})` }} />}
    </AbsoluteFill>
  );
};
export const Cortina: React.FC<{ color?: string }> = ({ color = NAR }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 6], [100, 0], { ...clamp, easing: IN });
  const b = interpolate(f, [6, 12], [0, -100], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ background: color, transform: `translateX(${f < 6 ? a : b}%)` }} />;
};

/* ---------- 1. Apertura en golpes ---------- */
const Apertura: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const planos: Plano[] = [];
  for (let k = 0; k < 4; k++) c.dias.forEach((d) => d.planos[k] && planos.push(d.planos[k]));
  const n = Math.max(1, Math.ceil(dur / (BEAT * FPS)));
  const cortes = Array.from({ length: n }, (_, i) => fr(i * BEAT));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const largo = (cortes[k + 1] ?? dur) - cortes[k];
  return (
    <AbsoluteFill>
      <Sequence from={cortes[k]} key={k}><Foto p={planos[k % planos.length]} dur={largo + 10} t0={k * BEAT} oscuro={0.32} /></Sequence>
    </AbsoluteFill>
  );
};
/** El gancho flota sobre la apertura y el ticket; sale justo antes del primer día. */
const Gancho: React.FC<{ c: CorteG; hasta: number }> = ({ c, hasta }) => {
  const g = c.gancho;
  const tam = Math.min(112, Math.round(1420 / Math.max(...g.lineas.map((x) => x.length))));
  return (
    <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
      <div style={{ marginBottom: 22 }}><Etiqueta texto={g.fecha ?? ''} desde={2} color={SOL} /></div>
      {g.lineas.map((l, i) => (
        <Linea key={i} desde={fr(g.tiempos[i]) - 2} sale={hasta - 8}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: tam, whiteSpace: 'nowrap', lineHeight: 0.98, letterSpacing: -4,
            color: i === g.lineas.length - 1 ? SOL : '#fff', textShadow: '0 4px 30px rgba(0,0,0,0.5)' }}>{l}</div>
        </Linea>
      ))}
    </div>
  );
};

/* ---------- 2. Ticket que entra golpeando ---------- */
const Ticket: React.FC<{ c: CorteG; dur: number; t0: number }> = ({ c, dur, t0 }) => {
  const f = useCurrentFrame();
  const g = c.gancho;
  const filas = [
    { t: 'Che, hagamos.', k: 'h' },
    ...c.dias.map((d) => ({ t: `${d.corto} ${d.num}`, l: d.lugar.split(' / ').join(' '), k: d.corto })),
    { t: 'TOTAL', k: 't' },
  ];
  const z = interpolate(f, [0, 9], [1.7, 1.0], { ...clamp, easing: EXPO }) * (1 + 0.012 * pulso(t0 + f / FPS));
  const sello = fr(g.tSello - t0);
  const st = interpolate(f, [sello, sello + 4], [1.35, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: IN });
  return (
    <AbsoluteFill style={{ background: '#151413' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 58%, rgba(255,194,26,0.12), rgba(0,0,0,0) 70%)' }} />
      <div style={{ position: 'absolute', left: 140, width: 800, top: 640, transformOrigin: '50% 30%', transform: `scale(${z}) translateY(${sale * 1500}px)` }}>
        <div style={{ height: 22, margin: '0 -26px', borderRadius: 11, background: '#050505' }} />
        <div style={{ background: PAP, padding: '40px 52px 30px', boxShadow: '0 40px 90px rgba(0,0,0,0.55)' }}>
          {filas.map((r, i) => f >= i * 3 && (
            r.k === 'h' ? (
              <div key={r.k} style={{ textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, letterSpacing: -1, marginBottom: 18 }}>
                Che, hagamos<span style={{ color: NAR }}>.</span>
              </div>
            ) : r.k === 't' ? (
              <div key={r.k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `3px solid ${TIN}`, marginTop: 14, paddingTop: 16 }}>
                <span style={{ fontFamily: F, fontWeight: 900, fontSize: 54, color: TIN }}>TOTAL</span>
                <span style={{ fontFamily: F, fontWeight: 900, fontSize: 54, color: NAR }}>GRATIS</span>
              </div>
            ) : (
              <div key={r.k} style={{ display: 'flex', gap: 22, alignItems: 'baseline', fontFamily: F, fontSize: 34, color: TIN, padding: '8px 0', borderBottom: '2px dashed rgba(18,18,18,0.22)' }}>
                <span style={{ fontWeight: 900, width: 132, whiteSpace: 'nowrap' }}>{r.t}</span>
                <span style={{ fontWeight: 700, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.l}</span>
                <span style={{ fontWeight: 800, letterSpacing: '0.08em' }}>GRATIS</span>
              </div>
            )
          ))}
        </div>
        <svg width="100%" height={22} viewBox="0 0 800 22" preserveAspectRatio="none" style={{ display: 'block' }}>
          <path d={'M0 0 ' + Array.from({ length: 40 }, (_, i) => `L${i * 20 + 10} 20 L${i * 20 + 20} 0`).join(' ') + ' Z'} fill={PAP} />
        </svg>
        {f >= sello && (
          <div style={{ position: 'absolute', right: -40, bottom: -70, transform: `rotate(-8deg) scale(${st})` }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 60, letterSpacing: 2, color: NAR, border: `7px solid ${NAR}`, borderRadius: 16, padding: '6px 26px 12px',
              background: 'rgba(246,245,242,0.92)', mixBlendMode: 'multiply', whiteSpace: 'nowrap' }}>{g.sello}</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3. Un plan, cortado cada dos golpes ---------- */
const Plan: React.FC<{ c: CorteG; d: Dia; desde: number; dur: number; i: number }> = ({ c, d, desde, dur, i }) => {
  const f = useCurrentFrame();
  const durS = dur / FPS;
  const cortes = [0];
  for (let t = piso(desde) + 2 * BEAT; t < desde + durS - 0.4; t += 2 * BEAT) if (t - desde > 0.45) cortes.push(fr(t - desde));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const pl = d.planos[k % d.planos.length];
  const largo = (cortes[k + 1] ?? dur) - cortes[k];
  const salida = dur - 7;
  // whip de entrada: el cuadro llega desde la derecha con desenfoque de movimiento
  const w = interpolate(f, [0, 7], [1, 0], { ...clamp, easing: EXPO });
  const num = interpolate(f, [3, 8], [1.7, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + w * 0.35})`, filter: w > 0.02 ? `blur(${w * 28}px)` : undefined }}>
      <Sequence from={cortes[k]} key={k}><Foto p={pl} dur={largo} t0={desde + cortes[k] / FPS} /></Sequence>
      <div style={{ position: 'absolute', right: -30, top: 120, fontFamily: F, fontWeight: 900, fontSize: 420, lineHeight: 0.8, letterSpacing: -24,
        color: 'transparent', WebkitTextStroke: `4px ${SOL}`, opacity: f >= 3 ? 0.92 : 0, transform: `scale(${num})`, transformOrigin: '100% 0%' }}>{d.num}</div>
      <div style={{ position: 'absolute', top: 236, left: M }}>
        <Etiqueta texto={`${String(i + 1).padStart(2, '0')} · ${d.dia}`} desde={4} color={SOL} />
      </div>
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 210 }}>
        <Linea desde={6} sale={salida}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, color: SOL, marginBottom: 6, textShadow: '0 2px 14px rgba(0,0,0,0.6)' }}>{d.que}</div></Linea>
        {d.lugar.split(' / ').map((l, j) => (
          <Linea key={j} desde={8 + j * 2} sale={salida}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 104, lineHeight: 0.96, letterSpacing: -4, color: '#fff' }}>{l}</div>
          </Linea>
        ))}
        <Linea desde={12} sale={salida}>
          <div style={{ fontFamily: F, fontWeight: 700, fontSize: 38, color: '#fff', opacity: 0.88, marginTop: 10 }}>{d.barrio}{d.nota ? `  ·  ${d.nota}` : ''}</div>
        </Linea>
      </div>
      <div style={{ position: 'absolute', left: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>{pl.credito}</div>
    </AbsoluteFill>
  );
};

/* ---------- 4. Mapa con cámara que viaja ---------- */
type MapaG = { bbox: [number, number, number, number]; vias: { k: string; p: [number, number][] }[]; verdes: [number, number][][]; costa: [number, number][][] };
const Mapa: React.FC<{ c: CorteG; m: MapaG; dur: number; t0: number }> = ({ c, m, dur, t0 }) => {
  const f = useCurrentFrame();
  const L = 980;
  const [s, w, n, e] = m.bbox;
  const xy = ([la, lo]: [number, number]): [number, number] => [((lo - w) / (e - w)) * L, ((n - la) / (n - s)) * L];
  const d = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${xy(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const pts = c.dias.map((x) => xy(x.punto));
  // la cámara salta de pin en pin, un golpe cada uno, y en el cuarto golpe abre al recorrido entero
  const b0 = fr(piso(t0) + BEAT - t0);
  const llaves = [0, b0, b0 + fr(BEAT), b0 + fr(2 * BEAT)];
  const focos: [number, number, number][] = [[...pts[0], 1.8], [...pts[1], 1.8], [...pts[2], 1.8], [L / 2, L / 2, 1]];
  let k = 0; llaves.forEach((x, j) => { if (f >= x) k = j; });
  const prev = focos[Math.max(0, k - 1)], cur = focos[k];
  const p = k === 0 ? 1 : interpolate(f, [llaves[k], llaves[k] + 8], [0, 1], { ...clamp, easing: EXPO });
  const fx = prev[0] + (cur[0] - prev[0]) * p, fy = prev[1] + (cur[1] - prev[1]) * p, sc = prev[2] + (cur[2] - prev[2]) * p;
  const deriva = interpolate(f, [llaves[3] + 8, dur], [1, 0.96], clamp);
  const S = sc * deriva;
  const tx = L / 2 - fx * S, ty = L / 2 - fy * S;
  const dib = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EXPO });
  const tramo = (j: number) => interpolate(f, [llaves[j + 1] - 2, llaves[j + 1] + 7], [0, 1], { ...clamp, easing: EXPO });
  const gr = fr(c.a.gratis - t0);
  return (
    <AbsoluteFill style={{ background: '#121212', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 50, top: 470, width: L, height: L }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: L, height: L, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${S})` }}>
          <svg width={L} height={L} style={{ overflow: 'visible' }}>
            {m.verdes.map((q, i) => <path key={'v' + i} d={d(q) + 'Z'} fill="#fff" fillOpacity={0.05 * dib} />)}
            {m.costa.map((q, i) => <path key={'c' + i} d={d(q)} fill="none" stroke="#fff" strokeOpacity={0.35 * dib} strokeWidth={2 / S} />)}
            {m.vias.map((v, i) => <path key={'r' + i} d={d(v.p)} fill="none" stroke="#fff" strokeOpacity={(v.k === 'primary' ? 0.14 : 0.3) * dib} strokeWidth={(v.k === 'primary' ? 1.6 : 2.6) / S} strokeLinecap="round" />)}
            {[0, 1].map((j) => (
              <line key={j} x1={pts[j][0]} y1={pts[j][1]} x2={pts[j][0] + (pts[j + 1][0] - pts[j][0]) * tramo(j)} y2={pts[j][1] + (pts[j + 1][1] - pts[j][1]) * tramo(j)}
                stroke={SOL} strokeWidth={5 / S} strokeLinecap="round" />
            ))}
            {pts.map(([x, y], i) => {
              const q = interpolate(f, [llaves[i], llaves[i] + 8], [0, 1], { ...clamp, easing: EXPO });
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${1 / S})`} opacity={q}>
                  <circle r={34 * q + 10 * pulso(t0 + f / FPS)} fill="none" stroke={SOL} strokeWidth={3} opacity={0.55} />
                  <circle r={14} fill={NAR} />
                </g>
              );
            })}
          </svg>
          {pts.map(([x, y], i) => {
            const der = x > L * 0.6;
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `scale(${1 / S}) translate(${der ? 'calc(-100% - 28px)' : '28px'}, -50%)`, transformOrigin: '0 0' }}>
                <Linea desde={llaves[i] + 2} dur={8}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 34, color: '#fff', whiteSpace: 'nowrap', textAlign: der ? 'right' : 'left' }}>
                  <span style={{ color: SOL }}>{c.dias[i].corto} {c.dias[i].num}</span>  {c.dias[i].barrio}</div></Linea>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 200, left: M, right: M }}>
        <Etiqueta texto="TU RECORRIDO" desde={2} color={SOL} />
        <div style={{ marginTop: 20 }}>
          <Linea desde={Math.min(gr - 3, llaves[3])}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, color: '#fff' }}>Las tres,</div></Linea>
          <Linea desde={gr}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, color: SOL }}>gratis.</div></Linea>
        </div>
      </div>
      <div style={{ position: 'absolute', right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.45 }}>© OpenStreetMap</div>
    </AbsoluteFill>
  );
};

/* ---------- 5. Guardalo (con Albus) ---------- */
const Guarda: React.FC<{ c: CorteG; dur: number; t0: number }> = ({ c, dur, t0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = fr(piso(t0) + BEAT - t0);
  const al = spring({ frame: f - b, fps, config: { damping: 13, stiffness: 160 } });
  const ic = interpolate(f, [b + fr(BEAT), b + fr(BEAT) + 6], [0, 1], { ...clamp, easing: EXPO });
  const golpe = 1 + 0.03 * pulso(t0 + f / FPS);
  return (
    <AbsoluteFill style={{ background: NAR }}>
      <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
        <Linea desde={0} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(168, Math.round(1150 / c.guarda[0].length)), lineHeight: 0.9, letterSpacing: -6, color: TIN }}>{c.guarda[0]}</div></Linea>
        {c.guarda[1].split(' / ').map((l, j) => (
          <Linea key={j} desde={3 + j * 2} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 84, lineHeight: 1.02, letterSpacing: -2, color: '#fff' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 40, top: 1020, width: 400, height: 400, transform: `scale(${Math.max(0, al)})`, transformOrigin: '50% 90%' }}>
        <Img src={staticFile(c.icono === 'guardar' ? 'albus-senala.png' : 'albus-guino.png')} style={{ width: 400, height: 400 }} />
      </div>
      <div style={{ position: 'absolute', left: 520, top: 1070, opacity: ic, transform: `translateY(${(1 - ic) * 40}px) scale(${golpe})` }}>
        {c.icono === 'guardar' ? (
          <svg width={200} height={250} viewBox="0 0 24 30"><path d="M3 2h18v26l-9-7-9 7z" fill={TIN} fillOpacity={ic} stroke={TIN} strokeWidth={2.2} strokeLinejoin="round" /></svg>
        ) : (
          <svg width={240} height={220} viewBox="0 0 28 26"><path d="M3 3h22v15H12l-6 5v-5H3z" fill={TIN} fillOpacity={ic} stroke={TIN} strokeWidth={2} strokeLinejoin="round" /></svg>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 6. Cierre a la web: la dirección se escribe letra por letra ---------- */
export const Web: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const m = fr(c.web.marca - c.web.desde + 0.1);
  const barra = interpolate(f, [m, m + 10], [0, 1], { ...clamp, easing: EXPO });
  const url = (c.web as { url?: string }).url ?? 'chehagamos.com'; // Famoso por barrio cierra en chehagamos.com/juegos (dueño, 29/12/2026)
  const letras = url.split('');
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <div style={{ position: 'absolute', top: 640, left: M, right: M }}>
        {c.web.lineas.map((l, i) => (
          <Linea key={i} desde={2 + i * 3}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 64, lineHeight: 1.05, letterSpacing: -1.5, color: i ? SOL : '#fff' }}>{l}</div></Linea>
        ))}
        <div style={{ height: 4, background: NAR, width: `${barra * 100}%`, margin: '34px 0 26px' }} />
        <div style={{ display: 'flex' }}>
          {letras.map((l, i) => (
            <Linea key={i} desde={m + i} dur={10}><span style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(98, Math.round(1540 / url.length)), letterSpacing: url.length > 14 ? -2 : -4, color: i >= 10 ? NAR : '#fff', whiteSpace: 'pre' }}>{l}</span></Linea>
          ))}
        </div>
      </div>
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(f, [dur - 8, dur], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

/* ---------- Subtítulos ---------- */
export const Subs: React.FC<{ c: CorteG; naranja: [number, number] }> = ({ c, naranja }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (c.sinSubs?.some(([a, b]) => t >= a && t < b)) return null;
  const grupos: CorteG['palabras'][] = [];
  let g: CorteG['palabras'] = [];
  c.palabras.forEach((p, i) => {
    const prev = c.palabras[i - 1];
    if (g.length && (g.length >= 3 || (prev && p.t - (prev.t + prev.d) > 0.28))) { grupos.push(g); g = []; }
    g.push(p);
  });
  if (g.length) grupos.push(g);
  const k = grupos.findIndex((gr, i) => t >= gr[0].t - 0.05 && t < (grupos[i + 1]?.[0].t ?? gr[gr.length - 1].t + 0.9) - 0.05);
  if (k < 0) return null;
  const a = grupos[k];
  const e = interpolate(f, [fr(a[0].t) - 1, fr(a[0].t) + 4], [16, 0], { ...clamp, easing: EXPO });
  const enNaranja = t >= naranja[0] && t < naranja[1];
  return (
    <div style={{ position: 'absolute', left: M, right: 140, bottom: c.zonaAbajo + 60, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', transform: `translateY(${e}px)`, fontFamily: F, fontWeight: 800, fontSize: 44, lineHeight: 1.1, color: '#fff',
        textShadow: '0 2px 0 rgba(0,0,0,0.55), 0 6px 22px rgba(0,0,0,0.6)' }}>
        {a.map((p, i) => {
          const on = t >= p.t - 0.03 && t < p.t + p.d + 0.12;
          return <span key={i} style={{ color: on ? (enNaranja ? TIN : SOL) : '#fff', display: 'inline-block', transform: `scale(${on ? 1.06 : 1})`, marginRight: i < a.length - 1 ? '0.26em' : 0 }}>{p.w}</span>;
        })}
      </div>
    </div>
  );
};

/* ---------- Montaje ---------- */
export const Ritmo: React.FC<{ c: CorteG; mapa: MapaG }> = ({ c, mapa }) => {
  const A = c.a;
  // cortes en la grilla: la imagen entra en el golpe anterior a la palabra (corte J)
  const J = (t: number) => piso(t - 0.04);
  const tTicket = Math.max(BEAT * 2, J(c.gancho.tSello - 2 * BEAT));
  const dias = A.dias.map(J);
  const tMapa = J(A.tres), tGuarda = J(A.guarda), tWeb = J(c.web.desde - 0.1);
  const bordes = [...dias, tMapa];
  const escenas: [number, number, React.ReactNode][] = [
    [0, tTicket, <Apertura c={c} dur={fr(tTicket)} />],
    [tTicket, dias[0], <Ticket c={c} t0={tTicket} dur={fr(dias[0]) - fr(tTicket)} />],
    ...c.dias.map((d, i): [number, number, React.ReactNode] => [bordes[i], bordes[i + 1], <Plan c={c} d={d} i={i} desde={bordes[i]} dur={fr(bordes[i + 1]) - fr(bordes[i])} />]),
    [tMapa, tGuarda, <Mapa c={c} m={mapa} t0={tMapa} dur={fr(tGuarda) - fr(tMapa)} />],
    [tGuarda, tWeb, <Guarda c={c} t0={tGuarda} dur={fr(tWeb) - fr(tGuarda)} />],
    [tWeb, A.fin, <Web c={c} dur={fr(A.fin) - fr(tWeb)} />],
  ];
  const hablando = (t: number) => c.palabras.some((p) => t >= p.t - 0.12 && t <= p.t + p.d + 0.12);
  const cortinas = [tMapa, tGuarda, tWeb];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map(([d, h, el], i) => <Sequence key={i} from={fr(d)} durationInFrames={Math.max(1, fr(h) - fr(d))}>{el}</Sequence>)}
      <Sequence from={0} durationInFrames={fr(dias[0])}><Gancho c={c} hasta={fr(dias[0])} /></Sequence>
      {cortinas.map((t, i) => <Sequence key={'c' + i} from={fr(t) - 6} durationInFrames={12}><Cortina color={i === 1 ? TIN : NAR} /></Sequence>)}
      <Subs c={c} naranja={[tGuarda, tWeb]} />
      {/* sonido */}
      <Audio src={staticFile(c.voz)} />
      <Sequence from={fr(c.web.desde)}><Audio src={staticFile(c.web.voz)} /></Sequence>
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)}
        volume={(f) => { const t = f / FPS; const base = 1; /* cortina fija (dueño 13/12) */ const ini = Math.min(1, t / 0.12); return (t > A.fin - 1 ? base * Math.max(0, (A.fin - t) / 1) : base) * ini; }} />
      <Sequence from={0}><Audio src={staticFile('golpe.wav')} volume={0.45} /></Sequence>
      {[0, 1, 2, 3, 4].map((i) => <Sequence key={'t' + i} from={fr(tTicket) + i * 3}><Audio src={staticFile('tic.wav')} volume={0.35} /></Sequence>)}
      <Sequence from={Math.max(0, fr(c.gancho.tSello - 1.1))}><Audio src={staticFile('subida.wav')} volume={0.32} /></Sequence>
      <Sequence from={fr(c.gancho.tSello)}><Audio src={staticFile('sello.wav')} volume={0.85} /></Sequence>
      {dias.map((d, i) => <Sequence key={'w' + i} from={fr(d) - 3}><Audio src={staticFile('whoosh.wav')} volume={0.4} /></Sequence>)}
      {dias.map((d, i) => <Sequence key={'g' + i} from={fr(d)}><Audio src={staticFile('golpe.wav')} volume={0.22} /></Sequence>)}
      <Sequence from={Math.max(0, fr(tMapa - 1.1))}><Audio src={staticFile('subida.wav')} volume={0.28} /></Sequence>
      {cortinas.map((t, i) => <Sequence key={'x' + i} from={fr(t) - 7}><Audio src={staticFile('barrido.wav')} volume={0.3} /></Sequence>)}
      <Sequence from={fr(A.gratis)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
