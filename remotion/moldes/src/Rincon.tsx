/**
 * Formato 9, "El barrio que no te contaron": un rincón a 20 minutos que parece de otro lado.
 * - Gancho con pregunta que nombra el lugar («¿LA CASA VIACAVA ESTÁ EN MILÁN?»), sello «NO.» o «SÍ.» con golpe y barrido
 *   «ESTÁ EN ALMAGRO». El sello sale de lo que dice la voz (dueño, 27/12/2026: la voz decía «Sí» y la placa «NO»).
 * - Nombre y por qué (dato oficial), mapa real de OpenStreetMap con las calles que lo encierran encendiéndose con la voz,
 *   la protección de la Ciudad con su año y un dato de cercanía. Cierre con Albus paseando con paraguas.
 * Música propia de MusicGen (folk de paseo), cortes en cada golpe.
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

type LL = [number, number];
export type MapaI = { bbox: [number, number, number, number]; vias: { k: string; n: string; p: LL[] }[]; verdes: LL[][]; tren: LL[][]; paradas: LL[] };
export type Calle = { n: string; label: string[]; en: number; lado: 'n' | 's' | 'e' | 'o' };
export type CorteI = {
  red: string; zonaAbajo: number; musica: string; musicaDesde: number; beat: number;
  segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  gancho: { pregunta: string[]; /** 'NO' o 'SÍ': lo pone auto-pieza.mjs con la palabra que dice la voz. */ respuesta?: string; tNo: number; tLugar: number; lugar: string; planos: Plano[] };
  nombre: { t: number; tTitulo: number; titulo: [string, string]; tChip: number; chip: [string, string]; planos: Plano[] };
  mapa: { t: number; m: MapaI; calles: Calle[]; tLleno: number; rotulo: string };
  /** «anio» puede ser otro número (la altura de la calle): ahí «etiqueta» dice qué es, porque «DESDE 380» mentía (22/12/2026). */
  prot: { t: number; tAnio: number; anio: string; etiqueta?: string; tSello: number; sello: string[]; planos: Plano[] };
  cerca: { t: number; tChip: number; chip: string; tTitulo: number; titulo: [string, string]; planos: Plano[] };
  fin: { t: number; lineas: string[] }; web: { voz: string; desde: number; lineas: [string, string]; marca: number }; fin2: number;
  albus?: Accion;
};

const Credito: React.FC<{ c: CorteI; texto: string }> = ({ c, texto }) => (
  <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>{texto}</div>
);
const creditos = (planos: Plano[]) => 'Foto: ' + Array.from(new Set(planos.map((x) => x.credito))).join(' · ');
const Chip: React.FC<{ texto: string; en: number; fondo?: string; tinta?: string; tam?: number; rot?: number }> = ({ texto, en, fondo = 'rgba(18,18,18,0.85)', tinta = '#fff', tam = 58, rot = -2 }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [en - 2, en + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  return <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: tam, color: tinta, background: fondo, border: `4px solid ${SOL}`, padding: '8px 26px 12px', borderRadius: 14, transform: `scale(${a}) rotate(${rot}deg)`, transformOrigin: 'left center', opacity: a, whiteSpace: 'nowrap' }}>{texto}</span>;
};
const Titulo: React.FC<{ lineas: string[]; en: number; top: number; colores?: string[] }> = ({ lineas, en, top, colores = ['#fff', SOL] }) => {
  const f = useCurrentFrame();
  if (f < en - 2) return null;
  const tam = Math.min(170, Math.round(1250 / Math.max(...lineas.map((x) => x.length))));
  return <div style={{ position: 'absolute', top, left: M, right: M }}>
    {lineas.map((x, j) => <Linea key={j} desde={en + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 0.98, letterSpacing: -5, color: colores[j % colores.length], whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{x}</div></Linea>)}
  </div>;
};

/* ---------- Gancho ---------- */
const Gancho: React.FC<{ c: CorteI; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const g = c.gancho; const fn = fr(g.tNo), fl = fr(g.tLugar);
  const sello = interpolate(f, [fn - 1, fn + 5], [3, 1], { ...clamp, easing: EXPO });
  const barra = interpolate(f, [fl - 1, fl + 7], [0, 1], { ...clamp, easing: EXPO });
  // Con el nombre completo la pregunta lleva hasta 4 renglones: siempre termina arriba del sello (top 760).
  const tamP = Math.min(190, Math.round(1250 / Math.max(...g.pregunta.map((l) => l.length))), Math.round(440 / g.pregunta.length));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Sacudir en={0} fuerza={16}><Golpes planos={g.planos} dur={dur} paso={c.beat * FPS} oscuro={0.35} /></Sacudir>
      <div style={{ position: 'absolute', top: 260, width: '100%' }}>
        {g.pregunta.map((l, i) => <div key={i} style={{ marginTop: i ? 8 : 0 }}><RGB texto={l} tam={tamP} color={i >= g.pregunta.length / 2 ? SOL : '#fff'} desde={i * 4} rot={-2} /></div>)}
      </div>
      {f >= fn - 1 && f < fl + 4 && (
        <Sacudir en={fn} fuerza={34}>
          <div style={{ position: 'absolute', top: 760, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: interpolate(f, [fl, fl + 4], [1, 0], clamp) }}>
            <div style={{ transform: `scale(${sello}) rotate(-8deg)`, border: `16px solid ${NAR}`, borderRadius: 30, padding: '10px 60px 26px', background: 'rgba(18,18,18,0.6)' }}>
              <span style={{ fontFamily: F, fontWeight: 900, fontSize: 260, color: NAR, letterSpacing: -8 }}>{g.respuesta ?? 'NO'}.</span>
            </div>
          </div>
        </Sacudir>
      )}
      {f >= fl - 1 && (
        <Sacudir en={fl} fuerza={22}>
          <div style={{ position: 'absolute', top: 820, left: 0, height: 250, width: 1080 * barra, background: SOL, overflow: 'hidden', transform: 'rotate(-3deg)', transformOrigin: 'left center', boxShadow: '0 20px 50px rgba(0,0,0,0.45)' }}>
            <div style={{ position: 'absolute', left: M, top: 40, fontFamily: F, fontWeight: 900, fontSize: Math.min(150, Math.round(1500 / g.lugar.length)), color: TIN, letterSpacing: -5, whiteSpace: 'nowrap', lineHeight: 1 }}>{g.lugar}</div>
          </div>
        </Sacudir>
      )}
      <Credito c={c} texto={creditos(g.planos)} />
    </AbsoluteFill>
  );
};

/* ---------- Nombre y por qué ---------- */
const Nombre: React.FC<{ c: CorteI; dur: number }> = ({ c, dur }) => {
  const n = c.nombre;
  return (
    <AbsoluteFill>
      <Golpes planos={n.planos} dur={dur} paso={c.beat * FPS} oscuro={0.3} />
      <Titulo lineas={n.titulo} en={fr(n.tTitulo - n.t)} top={280} />
      <div style={{ position: 'absolute', top: 700, left: M, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
        <Chip texto={n.chip[0]} en={fr(n.tChip - n.t)} />
        <Chip texto={n.chip[1]} en={fr(n.tChip - n.t) + 3} fondo={SOL} tinta={TIN} rot={2} />
      </div>
      <Credito c={c} texto={creditos(n.planos)} />
    </AbsoluteFill>
  );
};

/* ---------- Mapa real con las calles que lo encierran ---------- */
const TOPM = 300;
const proyectar = (m: MapaI) => {
  const [la0, lo0, la1, lo1] = m.bbox;
  const k = Math.cos((((la0 + la1) / 2) * Math.PI) / 180);
  const s = 1080 / ((lo1 - lo0) * k);
  return (p: LL): [number, number] => [(p[1] - lo0) * k * s, TOPM + (la1 - p[0]) * s];
};
const ANCHOS: Record<string, number> = { primary: 13, secondary: 11, tertiary: 8, residential: 4.5, living_street: 4, unclassified: 4 };
const camino = (pts: [number, number][]) => pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
const Mapa: React.FC<{ c: CorteI; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const mp = c.mapa; const m = mp.m; const xy = proyectar(m);
  const esq = m.paradas.slice(0, 4).map(xy);
  const cx = esq.reduce((a, p) => a + p[0], 0) / 4, cy = esq.reduce((a, p) => a + p[1], 0) / 4;
  const z = interpolate(f, [0, 18, dur], [1, 1.9, 2.15], { ...clamp, easing: EXPO });
  const CY = 860;
  const T = (p: [number, number]): [number, number] => [(p[0] - cx) * z + 540, (p[1] - cy) * z + CY];
  const dibuja = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: EXPO });
  const lleno = interpolate(f, [fr(mp.tLleno - mp.t) - 2, fr(mp.tLleno - mp.t) + 8], [0, 1], clamp);
  const encendida = (n: string) => { const ca = mp.calles.find((x) => x.n === n); return ca ? interpolate(f, [fr(ca.en - mp.t) - 1, fr(ca.en - mp.t) + 4], [0, 1], clamp) : 0; };
  const lado = (l: Calle['lado']): [number, number] => {
    const [a, b] = { n: [0, 1], e: [1, 2], s: [2, 3], o: [3, 0] }[l] as [number, number];
    const p = T([(esq[a][0] + esq[b][0]) / 2, (esq[a][1] + esq[b][1]) / 2]);
    const d = 150;
    return l === 'n' ? [p[0], p[1] - 70] : l === 's' ? [p[0], p[1] + 80] : l === 'e' ? [Math.min(p[0] + 135, 930), p[1]] : [Math.max(p[0] - 135, 150), p[1]];
  };
  return (
    <AbsoluteFill style={{ background: '#16181d' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={dibuja}>
          {m.verdes.map((p, i) => <path key={'v' + i} d={camino(p.map((q) => T(xy(q))))} fill="#24402c" stroke="none" />)}
          {m.vias.map((v, i) => <path key={i} d={camino(v.p.map((q) => T(xy(q))))} fill="none" stroke="#3a3f4a" strokeWidth={(ANCHOS[v.k] ?? 4) * Math.min(z, 1.6)} strokeLinecap="round" strokeLinejoin="round" />)}
          {mp.calles.map((ca) => { const e = encendida(ca.n); return m.vias.filter((v) => v.n === ca.n).map((v, i) => (
            <path key={ca.n + i} d={camino(v.p.map((q) => T(xy(q))))} fill="none" stroke={NAR} strokeOpacity={e} strokeWidth={(ANCHOS[v.k] ?? 4) * 2.2 + 4} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${NAR})` }} />)); })}
          <path d={camino(esq.map(T)) + ' Z'} fill={SOL} fillOpacity={0.55 * lleno} stroke={SOL} strokeOpacity={lleno} strokeWidth={8} strokeLinejoin="round" />
        </g>
      </svg>
      {lleno > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: CY - 34, textAlign: 'center', transform: `scale(${0.6 + 0.4 * lleno}) rotate(-4deg)`, opacity: lleno }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 50, color: TIN, background: SOL, padding: '6px 22px 12px', borderRadius: 12, letterSpacing: -2, whiteSpace: 'nowrap' }}>{mp.rotulo}</span>
      </div>}
      {mp.calles.map((ca) => { const e = encendida(ca.n); const [x, y] = lado(ca.lado); return (
        <div key={'c' + ca.n} style={{ position: 'absolute', left: x - 200, top: y - 40, width: 400, display: 'flex', justifyContent: 'center', opacity: e, transform: `scale(${0.5 + 0.5 * e})` }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 40, lineHeight: 1.02, color: '#fff', background: 'rgba(18,18,18,0.92)', border: `4px solid ${NAR}`, padding: '6px 14px 10px', borderRadius: 12, textAlign: 'center', whiteSpace: 'nowrap' }}>
            {ca.label.map((l, j) => <div key={j}>{l}</div>)}
          </div>
        </div>); })}
      <div style={{ position: 'absolute', top: 170, left: M, right: M }}>
        <Linea desde={0}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: '#fff', letterSpacing: -3, lineHeight: 1 }}>DÓNDE ESTÁ</div></Linea>
      </div>
      <Credito c={c} texto="© colaboradores de OpenStreetMap (ODbL)" />
    </AbsoluteFill>
  );
};

/* ---------- Protección ---------- */
const Prot: React.FC<{ c: CorteI; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const p = c.prot; const fa = fr(p.tAnio - p.t), fs = fr(p.tSello - p.t);
  const s = interpolate(f, [fs - 1, fs + 5], [2.6, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill>
      <Golpes planos={p.planos} dur={dur} paso={c.beat * FPS} oscuro={0.4} />
      {f >= fa - 1 && <div style={{ position: 'absolute', top: 230, left: M }}>
        <Linea desde={fa}><div style={{ fontFamily: F, fontWeight: 900, fontSize: 70, lineHeight: 1, color: '#fff', letterSpacing: -2, whiteSpace: 'nowrap' }}>{p.etiqueta ?? 'DESDE'}</div></Linea>
      </div>}
      {f >= fa - 1 && <Sacudir en={fa} fuerza={14}><div style={{ position: 'absolute', top: 310, left: M, fontFamily: F, fontWeight: 900, fontSize: 300, lineHeight: 0.9, color: SOL, letterSpacing: -12, transform: `scale(${interpolate(f, [fa, fa + 6], [1.3, 1], { ...clamp, easing: EXPO })})`, transformOrigin: 'left center' }}>{p.anio}</div></Sacudir>}
      {f >= fs - 1 && <Sacudir en={fs} fuerza={26}>
        <div style={{ position: 'absolute', top: 760, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${s}) rotate(-6deg)`, border: `12px solid ${NAR}`, borderRadius: 24, padding: '20px 40px 26px', background: 'rgba(18,18,18,0.72)', textAlign: 'center' }}>
            {p.sello.map((l, j) => <div key={j} style={{ fontFamily: F, fontWeight: 900, fontSize: 84, lineHeight: 1.02, color: j === p.sello.length - 1 ? NAR : '#fff', letterSpacing: -2, whiteSpace: 'nowrap' }}>{l}</div>)}
          </div>
        </div>
      </Sacudir>}
      <Credito c={c} texto={creditos(p.planos)} />
    </AbsoluteFill>
  );
};

/* ---------- Cercanía ---------- */
const Cerca: React.FC<{ c: CorteI; dur: number }> = ({ c, dur }) => {
  const k = c.cerca;
  return (
    <AbsoluteFill>
      <Golpes planos={k.planos} dur={dur} paso={c.beat * FPS} oscuro={0.3} />
      <div style={{ position: 'absolute', top: 240, left: M }}><Chip texto={k.chip} en={fr(k.tChip - k.t)} fondo={SOL} tinta={TIN} /></div>
      <Titulo lineas={k.titulo} en={fr(k.tTitulo - k.t)} top={380} />
      <Credito c={c} texto={creditos(k.planos)} />
    </AbsoluteFill>
  );
};

/* ---------- Cierre con Albus y el paraguas ---------- */
const Guarda: React.FC<{ c: CorteI; dur: number }> = ({ c, dur }) => (
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 70%, #1f2a33 0%, #0f1115 70%)' }}>
    <div style={{ position: 'absolute', top: 230, left: M, right: M }}>
      {c.fin.lineas.map((l, i) => (
        <Linea key={i} desde={i * 3} sale={dur - 8}><div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(150, Math.round(1150 / l.length)), lineHeight: 0.98, letterSpacing: -5, color: i ? SOL : '#fff', whiteSpace: 'nowrap' }}>{l}</div></Linea>
      ))}
    </div>
    {/* Albus termina arriba del subtítulo de cada red */}
    <div style={{ position: 'absolute', left: 0, top: 620 }}><AlbusAccion accion={c.albus ?? 'paraguas'} W={1080} H={Math.min(900, 1150 - c.zonaAbajo)} S={Math.min(460, Math.round((1150 - c.zonaAbajo) * 0.62))} desde={2} /></div>
  </AbsoluteFill>
);

const Entra: React.FC<{ children: React.ReactNode; desde?: 'der' | 'izq' }> = ({ children, desde = 'der' }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [desde === 'der' ? 1080 : -1080, 0], { ...clamp, easing: EXPO });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}<AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [0.35, 0], clamp), mixBlendMode: 'overlay' }} /></AbsoluteFill>;
};

/* ---------- Montaje ---------- */
export const RinconNo: React.FC<{ c: CorteI }> = ({ c }) => {
  const ts = [0, c.nombre.t, c.mapa.t, c.prot.t, c.cerca.t, c.fin.t, c.web.desde - 0.1, c.fin2];
  const d = (i: number) => fr(ts[i + 1]) - fr(ts[i]) + 10;
  const escenas: React.ReactNode[] = [
    <Gancho c={c} dur={d(0)} />,
    <Entra><Nombre c={c} dur={d(1)} /></Entra>,
    <Entra desde="izq"><Mapa c={c} dur={d(2)} /></Entra>,
    <Entra><Prot c={c} dur={d(3)} /></Entra>,
    <Entra desde="izq"><Cerca c={c} dur={d(4)} /></Entra>,
    <Entra><Guarda c={c} dur={d(5) - 10} /></Entra>,
    <Web c={c as any} dur={fr(c.fin2) - fr(c.web.desde - 0.1)} />,
  ];
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const fn = fr(c.gancho.tNo);
  const golpes = [0, fn, fr(c.gancho.tLugar), fr(c.nombre.tTitulo), fr(c.nombre.tChip), ...c.mapa.calles.map((x) => fr(x.en)), fr(c.mapa.tLleno), fr(c.prot.tAnio), fr(c.prot.tSello), fr(c.cerca.tChip), fr(c.cerca.tTitulo)];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(ts[i])} durationInFrames={Math.max(1, fr(ts[i + 1]) - fr(ts[i])) + (i < escenas.length - 1 ? 10 : 0)}>{el}</Sequence>)}
      <Subs c={c as any} naranja={[c.gancho.tNo - 0.1, c.gancho.tNo + c.beat * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        const base = 1; /* cortina fija (dueño 13/12) */
        const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
        return base * fin;
      }} />
      {golpes.map((x, i) => <Sequence key={'g' + i} from={x}><Audio src={staticFile('golpe.wav')} volume={x === fn ? 1 : 0.4} /></Sequence>)}
      {ts.slice(1, 6).map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
