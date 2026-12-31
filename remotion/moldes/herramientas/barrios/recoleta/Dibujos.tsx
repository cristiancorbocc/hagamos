/**
 * Apertura ilustrada de «Buenos Aires, barrio por barrio» (dueño, 25/12/2026: «una visual mejor para el inicio. No quiero que uses fotos»).
 * Un solo plano secuencia dibujado: calle de noche → tango en la plaza → la casona y su partida → 1816 → bajo tierra → título
 * detrás de los techos → los años → cinco planes. Los tiempos salen de la voz (`tiempos`), así sirve para cada capítulo.
 */
import React, { memo } from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, spring } from 'remotion';

const F = 'Archivo', NAR = '#ff4a1c', TIN = '#121212', SOL = '#ffc21a', CREMA = '#f6ead2';
const G = 800; // línea del piso
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const suave = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const reb = (t: number, a: number, damping = 11) => (t < a ? 0 : spring({ frame: (t - a) * 30, fps: 30, config: { damping, stiffness: 190 } }));

export type TiemposApertura = { tango: number; casonas: number; partida: number; plaza: number; secretoCasa: number; secreto: number; titulo: number; historia: number; final: number; cinco: number; fin: number };

/* ---------- casas ---------- */
export type C = { x: number; w: number; h: number; c: string; n: number; p: number; techo?: 'baranda' | 'teja' | 'fronton'; pos?: string; puerta?: number };
type V = { x: number; y: number; w: number; h: number; puerta: boolean; piso: number; i: number };
export const vanos = (k: C): V[] => {
  const cw = k.w / k.n, alto = (k.h - 70) / k.p, r: V[] = [], d = k.puerta ?? Math.floor(k.n / 2);
  for (let q = 0; q < k.p; q++) for (let i = 0; i < k.n; i++) {
    const baja = q === k.p - 1, puerta = baja && i === d, w = Math.min(cw * 0.46, 86) * (puerta ? 1.2 : 1), h = puerta ? alto * 0.86 : alto * 0.62;
    r.push({ x: k.x + cw * (i + 0.5) - w / 2, y: G - k.h + 60 + alto * q + (puerta ? alto * 0.14 + 10 : alto * 0.2), w, h, puerta, piso: q, i });
  }
  return r;
};
export const Casa: React.FC<{ k: C }> = memo(({ k }) => {
  const y0 = G - k.h, alto = (k.h - 70) / k.p, pos = k.pos ?? '#2f6b52';
  return (
    <g>
      <rect x={k.x} y={y0} width={k.w} height={k.h} fill={k.c} />
      <rect x={k.x} y={G - 46} width={k.w} height={46} fill="#000" opacity={0.22} />
      {Array.from({ length: Math.floor(k.h / 46) }, (_, i) => random(`l${k.x}${i}`) > 0.55 ? <rect key={i} x={k.x + random(`lx${k.x}${i}`) * (k.w - 90)} y={y0 + 40 + i * 44} width={44} height={9} rx={3} fill="#000" opacity={0.07} /> : null)}
      {k.techo === 'teja'
        ? <g><path d={`M${k.x - 26},${y0 + 14} L${k.x + 18},${y0 - 58} H${k.x + k.w - 18} L${k.x + k.w + 26},${y0 + 14} Z`} fill="#b4502f" />{Array.from({ length: Math.floor(k.w / 26) }, (_, i) => <path key={i} d={`M${k.x + 20 + i * 26},${y0 - 56} L${k.x - 14 + i * (26 + 40 / (k.w / 26))},${y0 + 12}`} stroke="#7e3219" strokeWidth={4} opacity={0.7} />)}</g>
        : <g>
            {k.techo === 'fronton' && <path d={`M${k.x + k.w * 0.3},${y0 - 44} L${k.x + k.w / 2},${y0 - 128} L${k.x + k.w * 0.7},${y0 - 44} Z`} fill={k.c} stroke="#000" strokeOpacity={0.2} strokeWidth={7} />}
            <rect x={k.x + 4} y={y0 - 46} width={k.w - 8} height={9} fill="#fff" opacity={0.75} />
            {Array.from({ length: Math.floor((k.w - 20) / 21) }, (_, i) => <path key={i} d={`M${k.x + 14 + i * 21},${y0 - 38} q7,14 1,20 q-5,8 0,18`} stroke="#fff" strokeOpacity={0.7} strokeWidth={7} fill="none" />)}
            <rect x={k.x - 14} y={y0 - 4} width={k.w + 28} height={18} fill="#fff" opacity={0.85} />
            <rect x={k.x - 6} y={y0 + 14} width={k.w + 12} height={10} fill="#000" opacity={0.22} />
            {Array.from({ length: Math.floor(k.w / 34) }, (_, i) => <rect key={i} x={k.x + 8 + i * 34} y={y0 + 24} width={12} height={14} fill="#fff" opacity={0.5} />)}
          </g>}
      {Array.from({ length: k.p - 1 }, (_, q) => <g key={q}><rect x={k.x - 5} y={y0 + 60 + alto * (q + 1) - 8} width={k.w + 10} height={11} fill="#fff" opacity={0.6} /><rect x={k.x} y={y0 + 60 + alto * (q + 1) + 3} width={k.w} height={6} fill="#000" opacity={0.18} /></g>)}
      {vanos(k).map((v) => {
        const arco = v.puerta || v.piso === 0;
        return (
          <g key={`${v.piso}-${v.i}`}>
            <path d={arco ? `M${v.x - 10},${v.y + v.h} V${v.y} Q${v.x + v.w / 2},${v.y - 46} ${v.x + v.w + 10},${v.y} V${v.y + v.h} Z` : `M${v.x - 10},${v.y + v.h} V${v.y - 12} H${v.x + v.w + 10} V${v.y + v.h} Z`} fill="#fff" opacity={0.72} />
            <path d={arco ? `M${v.x},${v.y + v.h} V${v.y + 4} Q${v.x + v.w / 2},${v.y - 34} ${v.x + v.w},${v.y + 4} V${v.y + v.h} Z` : `M${v.x},${v.y + v.h} V${v.y} H${v.x + v.w} V${v.y + v.h} Z`} fill={v.puerta ? '#5a2d1a' : '#20283d'} />
            {v.puerta
              ? <g><path d={`M${v.x + v.w / 2},${v.y - 12} V${v.y + v.h}`} stroke="#000" strokeOpacity={0.45} strokeWidth={5} />{[0, 1].map((j) => <rect key={j} x={v.x + 9 + j * (v.w / 2)} y={v.y + 26} width={v.w / 2 - 18} height={v.h * 0.36} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={5} />)}<circle cx={v.x + v.w / 2 + 10} cy={v.y + v.h * 0.55} r={5} fill={SOL} /></g>
              : <g><path d={`M${v.x + v.w / 2},${v.y - 10} V${v.y + v.h} M${v.x},${v.y + v.h * 0.36} H${v.x + v.w}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={4} />
                  <rect x={v.x - 30} y={v.y - 2} width={24} height={v.h} fill={pos} /><rect x={v.x + v.w + 6} y={v.y - 2} width={24} height={v.h} fill={pos} />
                  {Array.from({ length: Math.floor(v.h / 13) }, (_, j) => <path key={j} d={`M${v.x - 27},${v.y + 6 + j * 13} h18 M${v.x + v.w + 9},${v.y + 6 + j * 13} h18`} stroke="#000" strokeOpacity={0.3} strokeWidth={3} />)}
                  <rect x={v.x - 38} y={v.y + v.h} width={v.w + 76} height={10} fill="#fff" opacity={0.85} />
                  <path d={`M${v.x - 36},${v.y + v.h - 46} H${v.x + v.w + 36} ${Array.from({ length: Math.floor((v.w + 72) / 12) + 1 }, (_, j) => `M${v.x - 36 + j * 12},${v.y + v.h - 46} V${v.y + v.h}`).join(' ')}`} stroke={TIN} strokeWidth={3.5} fill="none" />
                </g>}
          </g>
        );
      })}
      <rect x={k.x + k.w * 0.72} y={y0 + 14} width={k.w * 0.28} height={k.h - 14} fill="url(#sombraCasa)" />
    </g>
  );
});

export const CALLE: C[] = [
  { x: -260, w: 430, h: 470, c: '#d9a066', n: 3, p: 2, puerta: 0 },
  { x: 170, w: 380, h: 330, c: '#e8d9bd', n: 3, p: 1, techo: 'teja', pos: '#234c78' },
  { x: 550, w: 520, h: 560, c: '#c96f4a', n: 4, p: 3, techo: 'fronton', puerta: 1 },
  { x: 1070, w: 420, h: 420, c: '#7fa3a0', n: 3, p: 2, pos: '#7a2f22' },
  { x: 1490, w: 470, h: 520, c: '#e2b04a', n: 4, p: 2, puerta: 2, pos: '#2b4f45' },
  { x: 1960, w: 330, h: 380, c: '#b98a9c', n: 2, p: 2, puerta: 0 },
];
export const PLAZA: C[] = [
  { x: 2480, w: 420, h: 400, c: '#c98f6a', n: 4, p: 2 }, { x: 2900, w: 380, h: 340, c: '#d8c6a4', n: 3, p: 2, pos: '#234c78' }, { x: 3280, w: 460, h: 420, c: '#a96a55', n: 4, p: 2, puerta: 1 },
];
const CASONA: C = { x: 4060, w: 1500, h: 530, c: '#e9d3a4', n: 8, p: 2, techo: 'fronton', puerta: 4, pos: '#8d6a3a' };
const LADO: C[] = [{ x: 3800, w: 260, h: 400, c: '#9d7b6c', n: 2, p: 2, puerta: 0 }, { x: 5560, w: 300, h: 430, c: '#7f8f8c', n: 2, p: 2, puerta: 1 }];
export const COLONIA: C[] = [
  { x: 6000, w: 430, h: 250, c: '#f4ecdb', n: 4, p: 1, techo: 'teja', puerta: 1, pos: '#2f6b52' }, { x: 6480, w: 360, h: 230, c: '#eadcc0', n: 3, p: 1, techo: 'teja', puerta: 0 },
  { x: 6890, w: 480, h: 270, c: '#f4ecdb', n: 4, p: 1, techo: 'teja', puerta: 2, pos: '#7a2f22' }, { x: 7420, w: 330, h: 240, c: '#e6d3b0', n: 3, p: 1, techo: 'teja' },
];
const FINAL: C[] = [
  { x: 7830, w: 400, h: 430, c: '#c96f4a', n: 3, p: 2, puerta: 0 }, { x: 8230, w: 560, h: 520, c: '#e2c48e', n: 5, p: 2, techo: 'fronton', puerta: 2 }, { x: 8790, w: 420, h: 400, c: '#7fa3a0', n: 3, p: 2, pos: '#7a2f22' }, { x: 9210, w: 460, h: 470, c: '#d9a066', n: 4, p: 2 }, { x: 9670, w: 420, h: 380, c: '#b98a9c', n: 3, p: 2 },
];
const TODAS = [...CALLE, ...LADO, CASONA, ...COLONIA, ...FINAL];

/* ---------- piso, faroles, árboles ---------- */
export const Adoquines: React.FC<{ alto: number }> = memo(({ alto }) => {
  const filas = [[828, 15], [845, 18], [865, 22], [889, 27], [918, 32]];
  return (
    <g>
      <rect x={-600} y={G} width={11000} height={alto} fill="#3b3a44" />
      <rect x={-600} y={G} width={11000} height={22} fill="#a59f95" /><rect x={-600} y={G + 20} width={11000} height={7} fill="#1c1c24" />
      {filas.map(([y, h], q) => { const an = h * 2.5; return Array.from({ length: Math.ceil(10900 / an) }, (_, i) => <rect key={`${q}-${i}`} x={-560 + i * an + (q % 2 ? an / 2 : 0)} y={y} width={an - 4} height={h - 3} rx={h * 0.3} fill={['#5d5b69', '#6b6876', '#535160', '#77727c'][Math.floor(random(`a${q}${i}`) * 4)]} />); })}
    </g>
  );
});
export const Farol: React.FC<{ x: number; y?: number; s?: number; c?: string }> = ({ x, y = G + 22, s = 1, c = '#15151d' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}><rect x={-6} y={-330} width={12} height={330} /><path d="M-20,0 L-11,-60 H11 L20,0 Z" /><rect x={-12} y={-250} width={24} height={9} /><path d="M-26,-392 H26 L17,-332 H-17 Z" fill="#ffd977" stroke={c} strokeWidth={6} /><path d="M-34,-392 H34 L14,-420 H-14 Z" /><circle cy={-428} r={7} /></g>
);
const FAROLES = [-60, 470, 1010, 1560, 2140, 3010, 3650, 3960, 5700, 8120, 9150];
export const Arbol: React.FC<{ x: number; s?: number; v: string; seed: string }> = memo(({ x, s = 1, v, seed }) => (
  <g transform={`translate(${x} ${G + 4}) scale(${s})`}>
    <path d="M-20,0 Q-8,-120 -26,-230 M0,-120 Q30,-190 74,-250 M-14,-150 Q-60,-210 -92,-250" stroke="#4b3123" strokeWidth={30} strokeLinecap="round" fill="none" />
    {Array.from({ length: 20 }, (_, i) => { const a = random(seed + i) * 6.28, r = 40 + random(seed + 'r' + i) * 120; return <circle key={i} cx={Math.cos(a) * r * 1.25} cy={-330 + Math.sin(a) * r * 0.72} r={56 + random(seed + 's' + i) * 34} fill={v} opacity={1} />; })}
    {Array.from({ length: 12 }, (_, i) => { const a = random(seed + 'z' + i) * 6.28, r = random(seed + 'q' + i) * 110; return <circle key={i} cx={-20 + Math.cos(a) * r * 1.2} cy={-365 + Math.sin(a) * r * 0.6} r={26 + random(seed + 'w' + i) * 22} fill="#fff" opacity={0.09} />; })}
  </g>
));

/* ---------- gente ---------- */
export const Persona: React.FC<{ x: number; y?: number; s?: number; c: string; piel?: string; sombrero?: 'copa' | 'ala' | 'no'; falda?: boolean; brazo?: number; f: number; id: number }> = ({ x, y = G + 30, s = 1, c, piel = '#c98d66', sombrero = 'ala', falda, brazo = 0, f, id }) => {
  const b = Math.sin(f / 7 + id * 1.7) * 3 * (0.4 + brazo);
  return (
    <g transform={`translate(${x} ${y + b}) scale(${s})`}>
      {falda ? <path d="M-20,-150 L20,-150 L46,0 H-46 Z" fill={c} /> : <path d="M-24,-150 H24 L20,0 H4 L0,-80 L-4,0 H-20 Z" fill={c} />}
      <path d="M-30,-204 Q0,-226 30,-204 L26,-120 H-26 Z" fill={c} /><rect x={-26} y={-150} width={52} height={7} fill="#000" opacity={0.25} />
      <path d={`M25,-200 L${40 + 10 * brazo},${-160 - 70 * brazo} L${42 + 6 * brazo},${-118 - 170 * brazo}`} stroke={c} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-25,-200 L-38,-160 L-34,-118" stroke={c} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={42 + 6 * brazo} cy={-116 - 172 * brazo} r={8} fill={piel} />
      <circle cy={-240} r={24} fill={piel} />
      {falda && <path d="M-25,-238 Q-28,-272 0,-272 Q28,-272 25,-238 Q14,-256 0,-256 Q-14,-256 -25,-238 Z" fill="#2a1a14" />}
      {!falda && sombrero === 'no' && <path d="M-25,-240 Q-30,-270 2,-271 Q30,-268 25,-242 Q12,-256 -8,-254 Q-20,-252 -25,-240 Z" fill={['#2a1a14', '#5a3a24', '#1d1c22', '#7a5230'][id % 4]} />}
      {!falda && sombrero === 'copa' && <g fill={TIN}><rect x={-20} y={-306} width={40} height={46} /><rect x={-34} y={-264} width={68} height={8} rx={4} /></g>}
      {!falda && sombrero === 'ala' && <g fill={TIN}><path d="M-20,-256 V-276 Q0,-292 20,-276 V-256 Z" /><rect x={-38} y={-260} width={76} height={8} rx={4} /></g>}
    </g>
  );
};
export const Pareja: React.FC<{ x: number; f: number; s?: number }> = ({ x, f, s = 1.3 }) => {
  const a = Math.sin(f / 17), k = Math.max(0, Math.sin(f / 17 + 0.7)), dx = 46 * Math.sin(f / 34);
  const piel = '#d79a72', traje = '#1b1b26';
  return (
    <g transform={`translate(${x + dx} ${G + 62}) scale(${s}) rotate(${a * 3.2})`}>
      <ellipse cx={20} cy={2} rx={130} ry={13} fill="#000" opacity={0.35} transform={`rotate(${-a * 3.2})`} />
      {/* brazos tomados, detrás */}
      <path d="M-14,-316 L52,-300 L118,-336" stroke={traje} strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M58,-306 L94,-306 L122,-338" stroke={piel} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={122} cy={-340} r={10} fill={piel} />
      {/* ella */}
      <path d={`M66,-120 L${104 + 14 * k},${-78 - 16 * k} L${140 + 26 * k},${-42 - 78 * k}`} stroke={piel} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${132 + 26 * k},${-50 - 76 * k} l26,10 l-4,12 l-28,-8 Z`} fill={NAR} />
      <path d="M44,-110 L38,-14" stroke={piel} strokeWidth={17} strokeLinecap="round" /><path d="M46,-16 L20,-2 L44,-2 L50,-10 Z" fill={NAR} />
      <path d={`M26,-226 Q50,-236 72,-222 Q104,-160 ${118 + 20 * k + 6 * a},${-76 - 12 * k} Q84,${-92 + 8 * a} 62,-84 Q38,-96 14,-78 Q18,-160 26,-226 Z`} fill="#d8261c" />
      <path d={`M60,-222 Q84,-160 ${96 + 14 * k},${-84 - 8 * k}`} stroke="#8e120d" strokeWidth={6} fill="none" opacity={0.6} />
      <path d="M32,-318 Q60,-326 70,-304 L72,-220 Q48,-232 26,-222 Z" fill="#d8261c" />
      <path d="M44,-322 L40,-340" stroke={piel} strokeWidth={14} /><circle cx={30} cy={-354} r={21} fill={piel} />
      <path d="M12,-364 Q20,-384 40,-378 Q56,-370 51,-342 Q42,-346 40,-360 Q26,-362 12,-364 Z" fill="#23130e" /><circle cx={55} cy={-354} r={12} fill="#23130e" /><circle cx={50} cy={-370} r={7} fill={SOL} />
      {/* él */}
      <path d={`M-42,-206 L${-52 - 6 * k},-108 L${-58 - 12 * k},-12`} stroke={traje} strokeWidth={29} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M-14,-206 L${10 + 10 * k},-110 L${2 + 8 * k},-12`} stroke="#262634" strokeWidth={29} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${-72 - 12 * k},-14 h34 q10,4 10,14 h-44 Z M${-10 + 8 * k},-14 h30 q12,4 12,14 h-42 Z`} fill="#000" />
      <path d="M-62,-322 Q-30,-342 2,-322 L10,-196 Q-26,-184 -64,-196 Z" fill={traje} /><path d="M-10,-326 L4,-262 L6,-322 Z" fill="#fff" />
      <path d="M-26,-306 L22,-262 L64,-268" stroke="#2c2c3c" strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={68} cy={-268} r={10} fill={piel} />
      <path d="M-18,-326 L-16,-344" stroke={piel} strokeWidth={15} /><circle cx={-13} cy={-360} r={22} fill={piel} />
      <path d="M-34,-374 Q-34,-404 -10,-404 Q14,-402 12,-376 Z" fill={TIN} /><path d="M-46,-368 Q-10,-388 28,-376 L26,-368 Q-10,-376 -44,-360 Z" fill={TIN} /><path d="M-34,-380 Q-10,-388 12,-382" stroke={NAR} strokeWidth={6} fill="none" />
    </g>
  );
};
export const Carruaje: React.FC<{ x: number; f: number; anda: number }> = ({ x, f, anda }) => {
  const g = (x / 58) * 57.3, tr = anda > 0 ? Math.sin(f * 0.75) : 0, b = anda > 0 ? Math.abs(Math.sin(f * 0.75)) * 5 : 0;
  const pata = (px: number, fase: number) => { const s = anda > 0 ? Math.sin(f * 0.75 + fase) * 24 : 0; return <path d={`M${px},-108 L${px + s * 0.5},-56 L${px + s},-2`} stroke="#2a1b16" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />; };
  const Rueda = ({ cx, r }: { cx: number; r: number }) => <g transform={`translate(${cx} ${-r})`}><circle r={r - 5} fill="none" stroke={TIN} strokeWidth={10} /><g transform={`rotate(${g})`}>{[0, 45, 90, 135].map((q) => <path key={q} d={`M0,${-r + 6} V${r - 6}`} stroke={SOL} strokeWidth={6} transform={`rotate(${q})`} />)}</g><circle r={10} fill={NAR} /></g>;
  return (
    <g transform={`translate(${x} ${G + 74})`}>
      <ellipse cx={160} cy={2} rx={370} ry={13} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${-b})`}>
        <path d="M150,-96 H330" stroke="#5a2d1a" strokeWidth={10} />
        <path d="M-150,-196 Q-150,-292 -60,-292 H70 Q132,-292 132,-196 Q120,-88 40,-84 H-70 Q-140,-88 -150,-196 Z" fill="#7a1f17" stroke={TIN} strokeWidth={8} />
        <path d="M-62,-262 H52 V-184 H-62 Z" fill="#ffe2a0" stroke={TIN} strokeWidth={7} /><path d="M-5,-262 V-90" stroke={TIN} strokeWidth={5} />
        <circle cx={-32} cy={-214} r={18} fill="#7a4a34" /><path d="M-52,-226 h40 v-22 h-40 Z" fill={TIN} /><circle cx={26} cy={-212} r={16} fill="#7a4a34" /><path d="M8,-212 q18,-34 36,0 Z" fill="#2a1a14" />
        {[[-120, -322, 80], [-34, -328, 96]].map(([q, y, w], i) => <g key={i}><rect x={q} y={y} width={w} height={34} rx={5} fill="#a5713f" stroke={TIN} strokeWidth={6} /><path d={`M${q + w * 0.3},${y} v34 M${q + w * 0.7},${y} v34`} stroke={TIN} strokeWidth={4} /></g>)}
        <path d="M132,-196 L176,-186 L172,-128 L118,-120 Z" fill="#4e140f" stroke={TIN} strokeWidth={7} />
        <g transform="translate(150 -186)"><path d="M-18,0 Q-22,-66 2,-70 Q28,-66 22,0 Z" fill="#1b1b26" /><path d="M4,-52 L52,-32" stroke="#1b1b26" strokeWidth={15} strokeLinecap="round" /><circle cx={4} cy={-88} r={17} fill="#c98d66" /><rect x={-13} y={-134} width={34} height={34} fill={TIN} /><rect x={-24} y={-104} width={56} height={7} fill={TIN} /></g>
        <path d="M206,-218 Q290,-190 424,-214" stroke={TIN} strokeWidth={4} fill="none" />
      </g>
      <Rueda cx={-92} r={62} /><Rueda cx={82} r={48} />
      <g transform={`translate(330 ${-b + tr * 2})`}>
        {pata(-46, 0)}{pata(66, 2)}
        <path d="M-78,-150 Q-84,-196 -30,-196 H52 Q80,-196 92,-232 L122,-286 Q132,-300 146,-294 L188,-252 Q194,-236 176,-234 L148,-238 Q138,-190 112,-150 Q96,-106 60,-104 H-44 Q-74,-106 -78,-150 Z" fill="#3a251d" />
        {pata(-64, 3.1)}{pata(50, 5.1)}
        <path d="M126,-292 l2,-24 l14,20 Z" fill="#3a251d" /><path d={`M120,-290 Q84,-250 78,-200 Q104,-226 130,-272 Z`} fill={TIN} /><path d={`M-76,-176 Q-118,-160 ${-112 + tr * 10},-86`} stroke={TIN} strokeWidth={17} strokeLinecap="round" fill="none" /><circle cx={156} cy={-268} r={4.5} fill="#fff" />
      </g>
    </g>
  );
};

/* ---------- bajo tierra ---------- */
const Subsuelo: React.FC = memo(() => (
  <g>
    <rect x={7200} y={948} width={3200} height={1500} fill="#4a2c1a" /><path d={`M7200,1090 ${Array.from({ length: 16 }, (_, i) => `q100,${i % 2 ? 44 : -36} 200,0`).join(' ')} V2500 H7200 Z`} fill="#38200f" /><path d={`M7200,1330 ${Array.from({ length: 16 }, (_, i) => `q100,${i % 2 ? -40 : 38} 200,0`).join(' ')} V2500 H7200 Z`} fill="#26150a" />
    {Array.from({ length: 110 }, (_, i) => <ellipse key={i} cx={7260 + random('px' + i) * 3000} cy={980 + random('py' + i) * 440} rx={10 + random('pr' + i) * 26} ry={7 + random('ps' + i) * 14} fill={['#7b5738', '#5e4028', '#94734f'][i % 3]} opacity={0.75} />)}
    {[[8160, 1050, 0.9, -18], [8900, 1160, 0.75, 24]].map(([x, y, s, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-34,-60 H34 L26,-40 Q70,0 40,56 Q0,76 -40,56 Q-70,0 -26,-40 Z" fill="#c1744a" stroke="#6b351b" strokeWidth={7} /><path d="M-46,-6 q22,18 46,0 t46,0" stroke="#f0d6ac" strokeWidth={7} fill="none" /></g>)}
    <path d="M8330,948 q-20,60 10,110 q30,40 4,110 M8690,948 q24,50 -6,100 q-24,40 0,90" stroke="#6d4a2c" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M7980,1920 V1660 Q7980,1420 8510,1420 Q9040,1420 9040,1660 V1920 Z" fill="#0b0908" />
    <path d="M7980,1920 V1660 Q7980,1420 8510,1420 Q9040,1420 9040,1660 V1920" fill="none" stroke="#a24f2f" strokeWidth={52} strokeDasharray="62 7" /><path d="M7980,1920 V1660 Q7980,1420 8510,1420 Q9040,1420 9040,1660 V1920" fill="none" stroke="#6b2f1a" strokeWidth={52} strokeDasharray="2 67" />
    <path d="M8150,1920 V1700 Q8150,1530 8510,1530 Q8870,1530 8870,1700 V1920" fill="none" stroke="#5a2b1a" strokeWidth={30} strokeDasharray="44 6" />
    <path d="M8290,1920 V1740 Q8290,1620 8510,1620 Q8730,1620 8730,1740 V1920" fill="none" stroke="#33180e" strokeWidth={20} strokeDasharray="30 5" />
    <rect x={7200} y={1905} width={3200} height={600} fill="#1a0e07" />
  </g>
));

/* ---------- horizonte ---------- */
const Horizonte: React.FC = memo(() => (
  <g>
    {Array.from({ length: 62 }, (_, i) => { const w = 60 + random('hw' + i) * 80, h = 130 + random('hh' + i) * 150, x = -300 + i * 88; return <g key={i}><rect x={x} y={G - h} width={w} height={h + 200} />{i % 5 === 2 && <path d={`M${x + 6},${G - h} Q${x + w / 2},${G - h - 80} ${x + w - 6},${G - h} Z M${x + w / 2 - 3},${G - h - 78} h6 v40 h-6 Z`} />}{i % 7 === 3 && <rect x={x + w * 0.3} y={G - h - 34} width={24} height={34} />}</g>; })}
  </g>
));
export const Iglesia: React.FC<{ x: number }> = memo(({ x }) => (
  <g transform={`translate(${x} ${G})`}>
    {[-190, 110].map((q) => <g key={q}><rect x={q} y={-560} width={80} height={560} /><rect x={q - 10} y={-566} width={100} height={14} /><rect x={q + 10} y={-650} width={60} height={90} /><path d={`M${q + 6},${-650} Q${q + 40},${-740} ${q + 74},${-650} Z`} /><rect x={q + 37} y={-770} width={6} height={60} /><rect x={q + 25} y={-754} width={30} height={6} /></g>)}
    <rect x={-120} y={-420} width={240} height={420} /><path d="M-130,-420 L0,-510 L130,-420 Z" /><path d="M150,-440 Q260,-620 370,-440 Z" /><rect x={160} y={-446} width={200} height={446} /><rect x={256} y={-590} width={8} height={60} />
  </g>
));

/* ---------- íconos de los cinco planes ---------- */
export const ICONOS: React.ReactNode[] = [
  <g key="h"><path d="M-34,-30 H34 Q42,-30 42,-22 V12 Q42,20 34,20 H4 L-14,40 V20 H-34 Q-42,20 -42,12 V-22 Q-42,-30 -34,-30 Z" fill="#fff" stroke={TIN} strokeWidth={6} /><path d="M-22,-12 H22 M-22,4 H8" stroke={NAR} strokeWidth={7} strokeLinecap="round" /></g>,
  <g key="m"><path d="M-44,-8 L0,-42 L44,-8 Z" fill={NAR} stroke={TIN} strokeWidth={6} strokeLinejoin="round" /><rect x={-34} y={-8} width={68} height={42} fill="#fff" stroke={TIN} strokeWidth={6} /><path d="M-14,34 V8 Q0,-6 14,8 V34" fill="#20283d" /></g>,
  <g key="s"><path d="M-18,38 V-8 Q-18,-22 -8,-26 H8 Q18,-22 18,-8 V38 Z" fill="#69c1cc" stroke={TIN} strokeWidth={6} /><path d="M-9,-26 V-40 H16 L34,-24" fill="none" stroke={TIN} strokeWidth={9} strokeLinejoin="round" /></g>,
  <g key="p"><path d="M0,40 V-4" stroke="#5a3520" strokeWidth={11} /><circle cx={-16} cy={-10} r={21} fill="#2f7d4a" /><circle cx={16} cy={-10} r={21} fill="#2f7d4a" /><circle cy={-28} r={22} fill="#3a955a" /></g>,
  <g key="f"><path d="M-42,-26 H42 L36,-4 H-36 Z" fill="#fff" stroke={TIN} strokeWidth={6} /><path d="M-24,-26 h16 l-2,22 h-16 Z M10,-26 h16 l2,22 h-16 Z" fill={NAR} /><path d="M-32,-4 V38 M32,-4 V38 M-38,16 H38" stroke={TIN} strokeWidth={7} /><circle cx={-12} cy={8} r={8} fill={SOL} /><rect x={4} y={0} width={16} height={14} fill="#8d5a3a" /></g>,
];

