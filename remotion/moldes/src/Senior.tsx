/**
 * Edición "senior": menos efectos y más oficio.
 * - Cortes secos sobre el tiempo de la música; nada de destellos, temblores ni separación de color.
 * - Texto que entra por máscara (línea que sube desde atrás de un borde), con una sola curva para todo.
 * - Grilla fija: márgenes de 72 px, tres tamaños de letra, etiquetas en versalitas con raya.
 * - Elemento que viaja entre escenas (el número del día sale del ticket y queda como marca de la escena).
 * - Un solo color de imagen para todas las fotos (más contraste y algo de calidez, nunca sacarle color).
 * - Sonido que acompaña lo que se ve: impresora, papel, cortes; un golpe solo en los dos momentos clave.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { espaciar } from './ritmoFotos';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp, FOTOS, type Encuadre } from './Comercial2';
import type { CorteG, Dia } from './Gratis';

const M = 72; // margen
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
const GRADO = 'contrast(1.08) saturate(1.12) brightness(1.02)';

/* ---------- Piezas básicas ---------- */
/** Línea que entra por máscara y, si se indica, sale por arriba. */
const Linea: React.FC<{ children: React.ReactNode; desde?: number; sale?: number; dur?: number; style?: React.CSSProperties }> = ({ children, desde = 0, sale, dur = 16, style }) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [desde, desde + dur], [110, 0], { ...clamp, easing: EXPO });
  const s = sale === undefined ? 0 : interpolate(f, [sale, sale + 10], [0, -110], { ...clamp, easing: IN });
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.08em', ...style }}>
      <div style={{ transform: `translateY(${e + s}%)` }}>{children}</div>
    </div>
  );
};
/** Etiqueta chica con raya que se dibuja. */
const Etiqueta: React.FC<{ texto: string; desde?: number; color?: string }> = ({ texto, desde = 0, color = '#fff' }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [desde, desde + 14], [0, 1], { ...clamp, easing: EXPO });
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 64 * r, height: 4, background: color }} />
      <Linea desde={desde + 2} dur={14}><span style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: '0.24em', color, textShadow: '0 2px 14px rgba(0,0,0,0.75)' }}>{texto}</span></Linea>
    </div>
  );
};
/** Foto con cámara continua y entrada con rampa de velocidad. */
const Foto: React.FC<{ src: string; a: Encuadre; b: Encuadre; dur: number; sombra?: number }> = ({ src, a, b, dur, sombra = 0.55 }) => {
  const f = useCurrentFrame();
  const [iw, ih] = FOTOS[src];
  const W = 1080, H = 1920;
  // rampa: los primeros 10 cuadros recorren el 35 % del movimiento, el resto va lento
  const p = f < 10 ? interpolate(f, [0, 10], [0, 0.35], { easing: Easing.out(Easing.quad) }) : interpolate(f, [10, Math.max(11, dur)], [0.35, 1], clamp);
  const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
  const w = Math.min((ih * W) / (iw * H), a.w + (b.w - a.w) * p);
  const s = W / (w * iw);
  const left = Math.min(0, Math.max(W - iw * s, W / 2 - x * iw * s));
  const top = Math.min(0, Math.max(H - ih * s, H / 2 - y * ih * s));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: TIN }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', left, top, width: iw * s, height: ih * s, filter: GRADO }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,10,0.62) 0%, rgba(10,10,10,0) 26%, rgba(10,10,10,0) 46%, rgba(10,10,10,${sombra}) 78%, rgba(10,10,10,0.75) 100%)` }} />
    </AbsoluteFill>
  );
};
/** Cortina de marca: un panel naranja que barre la pantalla (entra y sale en 14 cuadros). */
const Cortina: React.FC<{ color?: string }> = ({ color = NAR }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 7], [100, 0], { ...clamp, easing: IN });
  const b = interpolate(f, [7, 14], [0, -100], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ background: color, transform: `translateX(${f < 7 ? a : b}%)` }} />;
};

/* ---------- 1. Ticket ---------- */
const Ticket: React.FC<{ c: CorteG }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = c.gancho;
  const fin = Math.round(c.a.dias[0] * fps);
  const filas = [
    { t: 'Che, hagamos.', k: 'h' },
    ...c.dias.map((d) => ({ t: `${d.corto} ${d.num}`, l: d.lugar.split(' / ').join(' '), k: d.corto })),
    { t: 'TOTAL', k: 't' },
  ];
  const t0 = 0.2, t1 = Math.max(0.9, g.tSello - 0.3);
  const cada = (t1 - t0) / (filas.length - 1);
  const ya = (i: number) => f >= Math.round((t0 + i * cada) * fps);
  // cámara: arranca pegada al cabezal y se aleja (rampa), después deriva muy lento
  const z = interpolate(f, [0, 18, fin], [1.9, 1.08, 1.0], { ...clamp, easing: EXPO });
  const sello = Math.round(g.tSello * fps);
  const st = interpolate(f, [sello, sello + 5], [1.25, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(f, [fin - 9, fin], [0, 1], { ...clamp, easing: IN });
  return (
    <AbsoluteFill style={{ background: '#151413' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 58%, rgba(255,194,26,0.10), rgba(0,0,0,0) 70%)' }} />
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        {g.lineas.map((l, i) => (
          <Linea key={i} desde={Math.round(g.tiempos[i] * fps) - 2} sale={fin - 10}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(112, Math.round(1420 / Math.max(...g.lineas.map((x) => x.length)))), whiteSpace: "nowrap", lineHeight: 0.98, letterSpacing: -4, color: i === g.lineas.length - 1 ? SOL : '#fff' }}>{l}</div>
          </Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 140, width: 800, top: 600, transformOrigin: '50% 0%', transform: `scale(${z}) translateY(${sale * 1500}px)` }}>
        <div style={{ height: 22, margin: '0 -26px', borderRadius: 11, background: '#050505' }} />
        <div style={{ background: PAP, padding: '40px 52px 30px', boxShadow: '0 40px 90px rgba(0,0,0,0.55)',
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.018) 0 2px, rgba(0,0,0,0) 2px 5px)' }}>
          {filas.map((r, i) => ya(i) && (
            r.k === 'h' ? (
              <div key={r.k} style={{ textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, letterSpacing: -1, marginBottom: 18 }}>
                Che, hagamos<span style={{ color: NAR }}>.</span>
                <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: '0.3em', opacity: 0.55, marginTop: 4 }}>{c.gancho.fecha}</div>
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
          <div style={{ position: 'absolute', right: -40, bottom: -70, transform: `rotate(-8deg) scale(${st})`, transformOrigin: '50% 50%' }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 60, letterSpacing: 2, color: NAR, border: `7px solid ${NAR}`, borderRadius: 16, padding: '6px 26px 12px',
              background: 'rgba(246,245,242,0.92)', mixBlendMode: 'multiply', whiteSpace: 'nowrap' }}>{g.sello}</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 2. Un plan ---------- */
const Plan: React.FC<{ c: CorteG; d: Dia; desde: number; dur: number; i: number }> = ({ c, d, desde, dur, i }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cortes = [0, ...d.claves.map((w) => {
    const p = c.palabras.find((x) => x.w === w && x.t >= desde);
    return p ? Math.round((p.t - desde - 0.04) * fps) : dur;
  })];
  cortes.splice(0, cortes.length, ...espaciar(cortes));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const pl = d.planos[k];
  const largo = (cortes[k + 1] ?? dur) - cortes[k];
  const salida = dur - 8;
  return (
    <AbsoluteFill>
      <Sequence from={cortes[k]} key={k}><Foto src={pl.src} a={pl.a} b={pl.b} dur={largo} /></Sequence>
      {/* número del día: grande, sangrado por el borde derecho */}
      <div style={{ position: 'absolute', right: -30, top: 120, fontFamily: F, fontWeight: 900, fontSize: 420, lineHeight: 0.8, letterSpacing: -24,
        color: 'transparent', WebkitTextStroke: `4px ${SOL}`, opacity: interpolate(f, [4, 18], [0, 0.9], clamp),
        transform: `translateY(${interpolate(f, [4, 22], [60, 0], { ...clamp, easing: EXPO })}px)` }}>{d.num}</div>
      <div style={{ position: 'absolute', top: 236, left: M }}>
        <Etiqueta texto={`${String(i + 1).padStart(2, '0')} · ${d.dia}`} desde={6} color={SOL} />
      </div>
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 210 }}>
        <Linea desde={10} sale={salida}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, color: SOL, marginBottom: 6 }}>{d.que}</div></Linea>
        {d.lugar.split(' / ').map((l, j) => (
          <Linea key={j} desde={13 + j * 3} sale={salida}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: 104, lineHeight: 0.96, letterSpacing: -4, color: '#fff' }}>{l}</div>
          </Linea>
        ))}
        <Linea desde={19} sale={salida}>
          <div style={{ fontFamily: F, fontWeight: 700, fontSize: 38, color: '#fff', opacity: 0.85, marginTop: 10 }}>{d.barrio}{d.nota ? `  ·  ${d.nota}` : ''}</div>
        </Linea>
      </div>
      <div style={{ position: 'absolute', left: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>{pl.credito}</div>
    </AbsoluteFill>
  );
};

/* ---------- 3. Mapa ---------- */
type MapaG = { bbox: [number, number, number, number]; vias: { k: string; p: [number, number][] }[]; verdes: [number, number][][]; costa: [number, number][][] };
const Mapa: React.FC<{ c: CorteG; m: MapaG; dur: number }> = ({ c, m, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = 980;
  const [s, w, n, e] = m.bbox;
  const xy = ([la, lo]: [number, number]): [number, number] => [((lo - w) / (e - w)) * L, ((n - la) / (n - s)) * L];
  const d = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${xy(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const dib = interpolate(f, [0, 20], [0, 1], { ...clamp, easing: EXPO });
  const zoom = interpolate(f, [0, dur], [1.06, 1.0], { ...clamp, easing: Easing.out(Easing.quad) });
  const pts = c.dias.map((x) => xy(x.punto));
  const orden = [...pts.keys()];
  const ruta = orden.map((i, j) => `${j ? 'L' : 'M'}${pts[i].join(' ')}`).join(' ');
  const rk = interpolate(f, [8, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const gr = Math.round((c.a.gratis - c.a.tres) * fps);
  return (
    <AbsoluteFill style={{ background: '#121212' }}>
      <div style={{ position: 'absolute', left: 50, top: 430, width: L, height: L, transform: `scale(${zoom})` }}>
        <svg width={L} height={L}>
          {m.verdes.map((p, i) => <path key={'v' + i} d={d(p) + 'Z'} fill="#fff" fillOpacity={0.05 * dib} />)}
          {m.costa.map((p, i) => <path key={'c' + i} d={d(p)} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - dib} />)}
          {m.vias.map((v, i) => <path key={'r' + i} d={d(v.p)} fill="none" stroke="#fff" strokeOpacity={v.k === 'primary' ? 0.14 : 0.3} strokeWidth={v.k === 'primary' ? 1.6 : 2.6}
            strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - dib} />)}
          <path d={ruta} fill="none" stroke={SOL} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rk} />
          {pts.map(([x, y], i) => {
            const p = interpolate(f, [8 + i * 7, 18 + i * 7], [0, 1], { ...clamp, easing: EXPO });
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={p}>
                <circle r={34 * p} fill="none" stroke={SOL} strokeWidth={3} opacity={0.5} />
                <circle r={14} fill={NAR} />
              </g>
            );
          })}
        </svg>
        {pts.map(([x, y], i) => (
          <div key={i} style={{ position: 'absolute', left: x + (x > L * 0.6 ? -26 : 26), top: y - 28, transform: x > L * 0.6 ? 'translateX(-100%)' : undefined, textAlign: x > L * 0.6 ? 'right' : 'left' }}>
            <Linea desde={12 + i * 7}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, color: '#fff', whiteSpace: 'nowrap' }}>
              <span style={{ color: SOL }}>{c.dias[i].corto} {c.dias[i].num}</span>  {c.dias[i].barrio}</div></Linea>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 200, left: M, right: M }}>
        <Etiqueta texto="TU RECORRIDO" desde={2} color={SOL} />
        <div style={{ marginTop: 20 }}>
          <Linea desde={gr - 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, color: '#fff' }}>Las tres,</div></Linea>
          <Linea desde={gr + 1}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, color: SOL }}>gratis.</div></Linea>
        </div>
      </div>
      <div style={{ position: 'absolute', right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.45 }}>© OpenStreetMap</div>
    </AbsoluteFill>
  );
};

/* ---------- 4. Guardalo (con Albus) ---------- */
const Guarda: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const al = spring({ frame: f - 8, fps, config: { damping: 16, stiffness: 120 } });
  const ic = interpolate(f, [12, 24], [0, 1], { ...clamp, easing: EXPO });
  const llena = interpolate(f, [24, 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: NAR }}>
      <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
        <Linea desde={0} sale={dur - 10}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(168, Math.round(1150 / c.guarda[0].length)), lineHeight: 0.9, letterSpacing: -6, color: TIN }}>{c.guarda[0]}</div></Linea>
        {c.guarda[1].split(' / ').map((l, j) => (
          <Linea key={j} desde={4 + j * 3} sale={dur - 10}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 84, lineHeight: 1.02, letterSpacing: -2, color: '#fff' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 40, top: 1020 + (1 - al) * 460, width: 400, height: 400 }}>
        <Img src={staticFile(c.icono === 'guardar' ? 'albus-senala.png' : 'albus-guino.png')} style={{ width: 400, height: 400 }} />
      </div>
      <div style={{ position: 'absolute', left: 520, top: 1070, opacity: ic, transform: `translateY(${(1 - ic) * 40}px)` }}>
        {c.icono === 'guardar' ? (
          <svg width={200} height={250} viewBox="0 0 24 30"><path d="M3 2h18v26l-9-7-9 7z" fill={TIN} fillOpacity={llena} stroke={TIN} strokeWidth={2.2} strokeLinejoin="round" /></svg>
        ) : (
          <svg width={240} height={220} viewBox="0 0 28 26"><path d="M3 3h22v15H12l-6 5v-5H3z" fill={TIN} fillOpacity={llena} stroke={TIN} strokeWidth={2} strokeLinejoin="round" /></svg>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 5. Cierre a la web ---------- */
const Web: React.FC<{ c: CorteG; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = Math.round((c.web.marca - c.web.desde + 0.15) * fps);
  const barra = interpolate(f, [m, m + 12], [0, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <div style={{ position: 'absolute', top: 640, left: M, right: M }}>
        {c.web.lineas.map((l, i) => (
          <Linea key={i} desde={2 + i * 4}><div style={{ fontFamily: F, fontWeight: 800, fontSize: 64, lineHeight: 1.05, letterSpacing: -1.5, color: i ? SOL : '#fff' }}>{l}</div></Linea>
        ))}
        <div style={{ height: 4, background: NAR, width: `${barra * 100}%`, margin: '34px 0 26px' }} />
        <Linea desde={m}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 98, letterSpacing: -4, color: '#fff' }}>chehagamos<span style={{ color: NAR }}>.com</span></div></Linea>
      </div>
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(f, [dur - 8, dur], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

/* ---------- Subtítulos limpios ---------- */
const Subs: React.FC<{ c: CorteG }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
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
  const e = interpolate(f, [Math.round(a[0].t * fps) - 1, Math.round(a[0].t * fps) + 5], [16, 0], { ...clamp, easing: EXPO });
  return (
    <div style={{ position: 'absolute', left: M, right: 140, bottom: c.zonaAbajo + 60, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', transform: `translateY(${e}px)`, fontFamily: F, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: '#fff',
        textShadow: '0 2px 0 rgba(0,0,0,0.55), 0 6px 22px rgba(0,0,0,0.6)' }}>
        {a.map((p, i) => <span key={i} style={{ color: t >= p.t - 0.03 && t < p.t + p.d + 0.12 ? (t >= c.a.guarda && t < c.web.desde - 0.15 ? TIN : SOL) : '#fff' }}>{p.w}{i < a.length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
};

/* ---------- Montaje ---------- */
export const Senior: React.FC<{ c: CorteG; mapa: MapaG }> = ({ c, mapa }) => {
  const { fps } = useVideoConfig();
  const fr = (s: number) => Math.round(s * fps);
  const A = c.a;
  const wd = c.web.desde - 0.15;
  const n = c.dias.length;
  const bordes = [...A.dias, A.tres];
  const escenas: [number, number, React.ReactNode][] = [
    [0, A.dias[0], <Ticket c={c} />],
    ...c.dias.map((d, i): [number, number, React.ReactNode] => [bordes[i], bordes[i + 1], <Plan c={c} d={d} i={i} desde={bordes[i]} dur={fr(bordes[i + 1] - bordes[i])} />]),
    [A.tres, A.guarda, <Mapa c={c} m={mapa} dur={fr(A.guarda - A.tres)} />],
    [A.guarda, wd, <Guarda c={c} dur={fr(wd - A.guarda)} />],
    [wd, A.fin, <Web c={c} dur={fr(A.fin - wd)} />],
  ];
  const hablando = (t: number) => c.palabras.some((p) => t >= p.t - 0.12 && t <= p.t + p.d + 0.12);
  const lineas = n + 2;
  const t1 = Math.max(0.9, c.gancho.tSello - 0.3);
  const cortinas = [A.tres, A.guarda, wd];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map(([d, h, el], i) => <Sequence key={i} from={fr(d)} durationInFrames={Math.max(1, fr(h) - fr(d))}>{el}</Sequence>)}
      {cortinas.map((t, i) => <Sequence key={'c' + i} from={fr(t) - 7} durationInFrames={14}><Cortina color={i === 1 ? TIN : NAR} /></Sequence>)}
      <Subs c={c} />
      {/* sonido */}
      <Audio src={staticFile(c.voz)} />
      <Sequence from={fr(c.web.desde)}><Audio src={staticFile(c.web.voz)} /></Sequence>
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)}
        volume={(f) => { const t = f / fps; const base = 1; /* cortina fija (dueño 13/12) */ const ini = Math.min(1, t / 0.4); return (t > A.fin - 1 ? base * Math.max(0, (A.fin - t) / 1) : base) * ini; }} />
      {Array.from({ length: lineas }, (_, i) => <Sequence key={'t' + i} from={fr(0.2 + (i * (t1 - 0.2)) / (lineas - 1))}><Audio src={staticFile('tic.wav')} volume={0.32} /></Sequence>)}
      <Sequence from={fr(c.gancho.tSello)}><Audio src={staticFile('sello.wav')} volume={0.8} /></Sequence>
      {A.dias.map((d, i) => <Sequence key={'b' + i} from={fr(d) - 3}><Audio src={staticFile('barrido.wav')} volume={0.28} /></Sequence>)}
      {cortinas.map((t, i) => <Sequence key={'w' + i} from={fr(t) - 8}><Audio src={staticFile('whoosh.wav')} volume={0.35} /></Sequence>)}
      <Sequence from={fr(A.gratis)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
