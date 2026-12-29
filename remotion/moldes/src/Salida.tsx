/**
 * Formato 7, "Armá tu salida": una noche entera armada en un barrio, tres paradas a pie (previa, cena, cierre).
 * - Gancho con palabras que caen al ritmo de la voz ("¿VIERNES / Y NADIE / ARMA / NADA?") y barrido amarillo "TE ARMÉ LA SALIDA".
 * - Mapa real del barrio (calles de OpenStreetMap) que se dibuja solo, con las 3 paradas y el recorrido a pie real
 *   (routing.openstreetmap.de, perfil a pie); entre parada y parada, el puntito camina el tramo con los minutos.
 * - Cada parada: momento (PREVIA / CENA / CIERRE), verbo gigante con la voz y datos que aparecen cuando se dicen.
 * - Cierre con Albus bailando swing. Música propia de MusicGen (electro swing), cortes en cada golpe.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { Linea, Subs, Web } from './Ritmo';
import { Barra, type Plano } from './Cielo';
import { Golpes, Sacudir, RGB } from './CieloV2';
import { AlbusAccion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const fr = (s: number) => Math.round(s * FPS);
const AZUL = '#6FA8DC';

type LL = [number, number];
export type MapaA = { bbox: [number, number, number, number]; vias: { k: string; n: string; p: LL[] }[]; verdes: LL[][]; tren: LL[][]; paradas: LL[]; tramos: { m: number; s: number; p: LL[] }[] };
export type Parada = {
  momento: string; nombre: string[]; tNombre: number; verbo: string; tVerbo: number; chips: { t: string; en: number }[];
  planos: Plano[]; /** false si todas las fotos son del lugar */ ilustrativa?: boolean; etiqueta: string; t: number; tFoto: number; fin: number;
};
export type CorteA = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; beat: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  gancho: { palabras: { texto: string; en: number }[]; tArme: number; arme: [string, string]; tTres: number; tPie: number; tBarrio: number; barrio: string; km: string };
  planes: Parada[]; fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number;
};

/* ---------- Mapa real ---------- */
const TOP = 300, ANCHO = 1080;
const proyectar = (m: MapaA) => {
  const [la0, lo0, la1, lo1] = m.bbox;
  const k = Math.cos((((la0 + la1) / 2) * Math.PI) / 180);
  const s = ANCHO / ((lo1 - lo0) * k);
  return { alto: (la1 - la0) * s, xy: ([la, lo]: LL): [number, number] => [(lo - lo0) * k * s, TOP + (la1 - la) * s] };
};
const camino = (pts: [number, number][]) => pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
const ANCHOS: Record<string, number> = { primary: 13, secondary: 11, tertiary: 8, residential: 4.5, living_street: 4, unclassified: 4 };

/** Punto a una fracción q del recorrido (por distancia) */
const puntoEn = (pts: [number, number][], q: number): [number, number] => {
  const d: number[] = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const obj = q * d[d.length - 1];
  for (let i = 1; i < pts.length; i++) if (d[i] >= obj) { const r = (obj - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]; }
  return pts[pts.length - 1];
};

const Pin: React.FC<{ x: number; y: number; n: number; s: number; activo?: boolean }> = ({ x, y, n, s, activo }) => (
  <div style={{ position: 'absolute', left: x - 34, top: y - 84, width: 68, height: 84, transform: `scale(${s})`, transformOrigin: '50% 100%' }}>
    <svg width={68} height={84} viewBox="0 0 68 84" style={{ overflow: 'visible' }}>
      <path d="M34 82 C34 82 4 50 4 32 A30 30 0 0 1 64 32 C64 50 34 82 34 82 Z" fill={activo === false ? '#555' : NAR} stroke="#fff" strokeWidth={5} />
      <text x={34} y={43} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={32} fill="#fff">{n}</text>
    </svg>
  </div>
);

/** Mapa del barrio. `dibuja` 0→1 dibuja las calles; `ruta` 0→1 dibuja el recorrido completo; `cam` acerca la cámara. */
const MapaBarrio: React.FC<{ m: MapaA; dibuja: number; pins: number[]; ruta: number; tramo?: { i: number; q: number }; cam?: { x: number; y: number; z: number }; etiquetas?: string[]; ets?: number }> = ({ m, dibuja, pins, ruta, tramo, cam, etiquetas, ets = 0 }) => {
  const { xy } = proyectar(m);
  const tramos = m.tramos.map((t) => t.p.map(xy));
  const todo = tramos.flat();
  const paradas = m.paradas.map(xy);
  const z = cam?.z ?? 1;
  // Carteles de las paradas: si dos quedan a la misma altura, el de abajo baja (nunca uno encima del otro).
  const altura: number[] = [];
  let piso = -Infinity;
  for (const i of [0, 1, 2].sort((a, b) => paradas[a][1] - paradas[b][1])) { altura[i] = Math.max(paradas[i][1] - 70, piso); piso = altura[i] + 74; }
  const tf = cam ? `translate(${540 - cam.x * z}px, ${960 - cam.y * z}px) scale(${z})` : undefined;
  const orden = [...m.vias].sort((a, b) => (ANCHOS[a.k] ?? 4) - (ANCHOS[b.k] ?? 4));
  return (
    <AbsoluteFill style={{ background: '#0f1115', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: tf, transformOrigin: '0 0' }}>
        <svg width={1080} height={1920} style={{ position: 'absolute', overflow: 'visible' }}>
          {m.verdes.map((p, i) => <path key={'v' + i} d={camino(p.map(xy)) + 'Z'} fill="#1f3a2a" opacity={dibuja} />)}
          {m.tren.map((p, i) => <path key={'t' + i} d={camino(p.map(xy))} fill="none" stroke="#3a3f4a" strokeWidth={5 / z} strokeDasharray={`${14 / z} ${10 / z}`} opacity={dibuja} />)}
          {orden.map((v, i) => {
            const w = (ANCHOS[v.k] ?? 4) / Math.sqrt(z);
            const prog = Math.max(0, Math.min(1, dibuja * 1.6 - (i / orden.length) * 0.6));
            return <path key={i} d={camino(v.p.map(xy))} fill="none" stroke={w > 7 ? '#4a4f5c' : '#2c3039'} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog} />;
          })}
          {/* Recorrido completo (tenue) y tramo activo (amarillo) */}
          {ruta > 0 && <path d={camino(todo)} fill="none" stroke={SOL} strokeWidth={14 / Math.sqrt(z)} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ruta} opacity={tramo ? 0.35 : 1} />}
          {tramo && <path d={camino(tramos[tramo.i])} fill="none" stroke={SOL} strokeWidth={16 / Math.sqrt(z)} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tramo.q} />}
        </svg>
        {paradas.map(([x, y], i) => {
          const s = interpolate(pins[i] ?? 0, [0, 1], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.4)) });
          return s > 0 ? <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${x}px, ${y}px) scale(${1 / z}) translate(${-x}px, ${-y}px)`, transformOrigin: '0 0' }}>
            <Pin x={x} y={y} n={i + 1} s={s} activo={tramo ? i <= tramo.i + (tramo.q >= 1 ? 1 : 0) : undefined} />
          </div> : null;
        })}
        {tramo && (() => { const [x, y] = puntoEn(tramos[tramo.i], tramo.q); return <div style={{ position: 'absolute', left: x - 20 / z, top: y - 20 / z, width: 40 / z, height: 40 / z, borderRadius: '50%', background: '#fff', border: `${7 / z}px solid ${NAR}`, boxShadow: `0 0 ${30 / z}px ${SOL}` }} />; })()}
        {etiquetas && paradas.map(([x], i) => {
          const a = interpolate(ets, [i * 0.25, i * 0.25 + 0.3], [0, 1], { ...clamp, easing: EXPO });
          const der = x < 560;
          return <div key={'e' + i} style={{ position: 'absolute', top: altura[i], left: der ? x + 44 : undefined, right: der ? undefined : 1080 - x + 44, opacity: a, transform: `translateX(${(1 - a) * (der ? -30 : 30)}px)`,
            fontFamily: F, fontWeight: 900, fontSize: 40, color: '#fff', background: 'rgba(15,17,21,0.85)', padding: '6px 16px 10px', borderRadius: 10, whiteSpace: 'nowrap' }}>{etiquetas[i]}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Gancho ---------- */
const Gancho: React.FC<{ c: CorteA; m: MapaA; dur: number }> = ({ c, m, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const g = c.gancho;
  const fa = fr(g.tArme), ft = fr(g.tTres);
  const todos = c.planes.flatMap((p) => p.planos);
  const barrido = interpolate(f, [fa - 3, fa + 4], [0, 1], { ...clamp, easing: EXPO });
  const sale = interpolate(f, [ft - 6, ft], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const enMapa = f >= ft - 6;
  const fp = fr(g.tPie), fb = fr(g.tBarrio);
  const recorrido = interpolate(f, [ft + 4, ft + 4 + B * 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: TIN }}>
      {/* 1. Pregunta: cada palabra cae con su voz sobre el montaje a medio golpe */}
      {f < fa + 2 && (
        <>
          <Sacudir en={0} fuerza={22}><Golpes planos={todos} dur={dur} paso={B / 2} oscuro={0.55} /></Sacudir>
          <div style={{ position: 'absolute', top: 430, width: '100%' }}>
            {g.palabras.map((p, i) => f >= fr(p.en) - 1 && (
              <Sacudir key={i} en={fr(p.en)} fuerza={14}>
                <div style={{ position: 'absolute', top: i * 200, width: '100%' }}>
                  <RGB texto={p.texto} tam={Math.min(210, Math.round(1300 / p.texto.length))} color={i % 2 ? SOL : '#fff'} desde={fr(p.en)} rot={i % 2 ? 3 : -3} />
                </div>
              </Sacudir>
            ))}
          </div>
        </>
      )}
      {/* 2. TE ARMÉ / LA SALIDA: barrido circular amarillo */}
      {f >= fa - 3 && !enMapa && (
        <AbsoluteFill style={{ clipPath: `circle(${barrido * 150}% at 50% 50%)` }}>
          <AbsoluteFill style={{ background: SOL }} />
          <Sacudir en={fa} fuerza={30}>
            <div style={{ position: 'absolute', top: 700, width: '100%' }}>
              <RGB texto={g.arme[0]} tam={190} color={TIN} desde={fa} rot={-4} />
            </div>
            <div style={{ position: 'absolute', top: 900, width: '100%' }}>
              <RGB texto={g.arme[1]} tam={Math.min(190, Math.round(1300 / g.arme[1].length))} color={NAR} desde={fa + 4} rot={3} />
            </div>
          </Sacudir>
        </AbsoluteFill>
      )}
      {/* 3. El mapa real: calles que se dibujan, 3 pines al golpe y el recorrido */}
      {enMapa && (
        <AbsoluteFill style={{ opacity: sale }}>
          <MapaBarrio m={m} dibuja={interpolate(f, [ft - 6, ft + B * 2], [0, 1], clamp)} pins={[0, 1, 2].map((i) => interpolate(f, [ft + i * B, ft + i * B + 8], [0, 1], clamp))} ruta={recorrido}
            etiquetas={c.planes.map((p) => p.etiqueta)} ets={interpolate(f, [ft + B * 3, ft + B * 6], [0, 1], clamp)} />
          <div style={{ position: 'absolute', top: 170, left: M, right: M }}>
            <Linea desde={ft}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 112, lineHeight: 1, letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap' }}>3 PARADAS</div></Linea>
            <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
              {[{ t: g.km, en: fp, c: SOL, tc: TIN }, { t: g.barrio, en: fb, c: AZUL, tc: TIN }].map((x) => {
                const a = interpolate(f, [x.en, x.en + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
                return <span key={x.t} style={{ fontFamily: F, fontWeight: 900, fontSize: 42, color: x.tc, background: x.c, padding: '8px 22px 12px', borderRadius: 14, transform: `scale(${a})`, opacity: a, whiteSpace: 'nowrap' }}>{x.t}</span>;
              })}
            </div>
          </div>
          <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>
            Mapa: © colaboradores de OpenStreetMap (ODbL). Recorrido a pie: routing.openstreetmap.de
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Camino entre paradas: la cámara sigue al puntito ---------- */
const Camino: React.FC<{ c: CorteA; m: MapaA; i: number; dur: number }> = ({ c, m, i, dur }) => {
  const f = useCurrentFrame();
  const { xy } = proyectar(m);
  const pts = m.tramos[i].p.map(xy);
  const q = interpolate(f, [4, dur - 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const [px, py] = puntoEn(pts, q);
  const z = interpolate(f, [0, 10], [1.25, 1.9], { ...clamp, easing: EXPO });
  const min = Math.round(m.tramos[i].s / 60);
  const a = interpolate(f, [2, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <AbsoluteFill>
      <MapaBarrio m={m} dibuja={1} pins={[1, 1, 1]} ruta={1} tramo={{ i, q }} cam={{ x: px, y: py, z }} />
      <div style={{ position: 'absolute', top: 230, left: M, display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px 20px', borderRadius: 999, background: SOL, transform: `scale(${a}) rotate(-2deg)`, transformOrigin: 'left center' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: TIN, letterSpacing: -2 }}>{min} MIN A PIE</span>
      </div>
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>
        Mapa: © colaboradores de OpenStreetMap (ODbL)
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Una parada ---------- */
const ParadaV: React.FC<{ c: CorteA; p: Parada; dur: number; i: number }> = ({ c, p, dur, i }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const fv = fr(p.tVerbo - p.tFoto), fn = fr(p.tNombre - p.tFoto);
  const verboSale = interpolate(f, [fv + B * 2, fv + B * 2 + 5], [1, 0], clamp);
  const tamN = Math.min(124, Math.round(1250 / Math.max(...p.nombre.map((l) => l.length))));
  // Los datos y el verbo suben lo que haga falta para no pisar los subtítulos de esa red (YouTube los lleva más arriba).
  const topChips = Math.min(1150, 1920 - c.zonaAbajo - 60 - 70 - p.chips.length * 96), sube = 1150 - topChips;
  const lv = p.verbo.split('|');
  // El verbo entra entre el nombre (termina en 648) y los datos, sin tocar ninguno.
  const topV = Math.max(690, (lv.length > 1 ? 760 : 880) - sube);
  const tamV = Math.min(250, Math.round(1300 / Math.max(...lv.map((l) => l.length))), Math.floor((topChips - topV) / (lv.length * 0.95)));
  const mo = interpolate(f, [0, 7], [1.8, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill>
      <Sacudir en={Math.max(0, fv)} fuerza={24}><Golpes planos={p.planos} dur={dur} oscuro={0.35} /></Sacudir>
      <div style={{ position: 'absolute', top: 200, left: M, right: M, display: 'flex', alignItems: 'baseline', gap: 22, transform: `scale(${mo})`, transformOrigin: 'left top' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 0.85, color: 'transparent', WebkitTextStroke: `5px ${SOL}` }}>{i + 1}</span>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: TIN, background: SOL, padding: '4px 18px 10px', borderRadius: 10, letterSpacing: -1 }}>{p.momento}</span>
      </div>
      {/* Nombre: aparece cuando la voz lo dice */}
      {f >= fn - 2 && (
        <div style={{ position: 'absolute', top: 400, left: M, right: M }}>
          {p.nombre.map((l, j) => (
            <Linea key={j} desde={fn + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamN, lineHeight: 1, letterSpacing: -4, color: j ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{l}</div></Linea>
          ))}
        </div>
      )}
      {/* Verbo gigante con la voz */}
      {f >= fv && verboSale > 0 && (
        <div style={{ position: 'absolute', top: topV, width: '100%', opacity: verboSale, transform: `translateY(${(1 - verboSale) * -80}px)` }}>
          {lv.map((l, j) => <div key={j} style={{ marginTop: j ? 10 : 0 }}><RGB texto={l} tam={tamV} color={j % 2 ? '#fff' : i % 2 ? NAR : SOL} desde={fv + j * 3} rot={i % 2 ? 3 : -3} /></div>)}
        </div>
      )}
      {/* Datos: cada uno cuando se dice */}
      <div style={{ position: 'absolute', top: topChips, left: M, right: M, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
        {p.chips.map((ch, j) => {
          const d = fr(ch.en - p.tFoto);
          const a = interpolate(f, [d - 2, d + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
          return <span key={ch.t} style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: j ? TIN : '#fff', background: j ? SOL : NAR, padding: '8px 24px 12px', borderRadius: 14, transform: `scale(${a}) rotate(${j ? 2 : -2}deg)`, transformOrigin: 'left center', opacity: a, whiteSpace: 'nowrap' }}>{ch.t}</span>;
        })}
      </div>
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
        {p.ilustrativa === false ? 'Foto: ' : 'Foto ilustrativa: '}{Array.from(new Set(p.planos.map((x) => x.credito))).join(' · ')}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Cierre con Albus bailando ---------- */
const Guarda: React.FC<{ c: CorteA; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const B = c.beat * FPS;
  const luz = 0.55 + 0.25 * Math.abs(Math.sin((f / B) * Math.PI));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 78%, rgba(255,194,26,${luz * 0.45}) 0%, rgba(255,74,28,0.12) 35%, #0f1115 70%)` }}>
      <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
        {c.fin.lineas.map((l, i) => (
          <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(130, Math.round(1250 / l.length)), lineHeight: 0.98, letterSpacing: -5, color: i % 2 ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 560 - Math.max(0, 1336 - (1920 - c.zonaAbajo - 120)) }}><AlbusAccion accion="baila" W={1080} H={820} S={460} desde={2} /></div>
    </AbsoluteFill>
  );
};

/* Corte con flash entre escenas */
const Entra: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [1080, 0], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}<AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.35, 0], clamp), mixBlendMode: 'overlay' }} /></AbsoluteFill>;
};

/* ---------- Montaje ---------- */
export const Salida: React.FC<{ c: CorteA; m: MapaA }> = ({ c, m }) => {
  const pl = c.planes;
  const escenas: [number, number, React.ReactNode][] = [];
  const pref = c.planes[0].t;
  escenas.push([0, pref, <Gancho c={c} m={m} dur={fr(pref) + 10} />]);
  pl.forEach((p, i) => {
    if (i > 0) escenas.push([p.t, p.tFoto, <Entra><Camino c={c} m={m} i={i - 1} dur={fr(p.tFoto) - fr(p.t)} /></Entra>]);
    escenas.push([p.tFoto, p.fin, <Entra><ParadaV c={c} p={p} i={i} dur={fr(p.fin) - fr(p.tFoto) + 10} /></Entra>]);
  });
  escenas.push([c.fin.t, c.web.desde - 0.1, <Entra><Guarda c={c} dur={fr(c.web.desde - 0.1) - fr(c.fin.t)} /></Entra>]);
  escenas.push([c.web.desde - 0.1, c.fin2, <Web c={c as any} dur={fr(c.fin2) - fr(c.web.desde - 0.1)} />]);
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const fa = fr(c.gancho.tArme);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map(([a, b, el], i) => <Sequence key={i} from={fr(a)} durationInFrames={Math.max(1, fr(b) - fr(a)) + (i < escenas.length - 1 ? 10 : 0)}>{el}</Sequence>)}
      <Barra c={c as any} />
      <Subs c={c as any} naranja={[c.gancho.tArme - 0.1, c.gancho.tArme + c.beat * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        const base = 1; /* cortina fija (dueño 13/12) */
        const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
        return base * fin;
      }} />
      {c.gancho.palabras.map((p, i) => <Sequence key={'p' + i} from={fr(p.en)}><Audio src={staticFile('golpe.wav')} volume={0.45 + i * 0.1} /></Sequence>)}
      <Sequence from={fa - 3}><Audio src={staticFile('barrido.wav')} volume={0.6} /></Sequence>
      <Sequence from={fa}><Audio src={staticFile('golpe.wav')} volume={0.9} /></Sequence>
      <Sequence from={fr(c.gancho.tTres) - 6}><Audio src={staticFile('whoosh.wav')} volume={0.5} /></Sequence>
      {[0, 1, 2].map((i) => <Sequence key={'pin' + i} from={fr(c.gancho.tTres) + Math.round(i * c.beat * FPS)}><Audio src={staticFile('golpe.wav')} volume={0.35} /></Sequence>)}
      {pl.map((p, i) => <Sequence key={'w' + i} from={fr(p.t)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>)}
      {pl.slice(1).map((p, i) => <Sequence key={'wf' + i} from={fr(p.tFoto)}><Audio src={staticFile('whoosh.wav')} volume={0.4} /></Sequence>)}
      {pl.map((p, i) => <Sequence key={'g' + i} from={fr(p.tVerbo)}><Audio src={staticFile('golpe.wav')} volume={0.8} /></Sequence>)}
      {pl.map((p, i) => <Sequence key={'s' + i} from={fr(p.tVerbo) + Math.round(c.beat * FPS * 2)}><Audio src={staticFile('subida.wav')} volume={0.3} /></Sequence>)}
      <Sequence from={fr(c.fin.t)}><Audio src={staticFile('whoosh.wav')} volume={0.4} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
