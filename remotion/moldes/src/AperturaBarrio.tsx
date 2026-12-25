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

/* ---------- la apertura ---------- */
export const AperturaBarrio: React.FC<{ t: number; T: TiemposApertura; nombre: string; capitulo: number; lugar: string; fecha: string }> = ({ t, T, nombre, capitulo, lugar, fecha }) => {
  const f = t * 30;
  // camino de la cámara [segundo, x, y]; después se suaviza promediando medio segundo
  const K: [number, number, number][] = [
    [-1, -140, 0], [T.tango - 0.5, 560, 0], [T.tango + 0.9, 2200, 0], [T.casonas - 0.45, 2420, 0], [T.casonas + 0.75, 3880, 0], [T.partida + 0.2, 3990, 0], [T.plaza - 0.6, 4120, 0], [T.plaza + 0.5, 5880, 0],
    [T.secretoCasa - 0.2, 6080, 0], [T.secretoCasa + 0.75, 7560, 0], [T.secretoCasa + 1.1, 7560, 30], [T.secreto - 0.7, 7560, 1010], [T.titulo - 0.35, 7560, 1040], [T.titulo + 0.5, 7580, -430], [T.historia, 7620, -470], [T.fin + 1, 7760, -480],
  ];
  const cr = (q: number, j: 1 | 2) => interpolate(q, K.map((k) => k[0]), K.map((k) => k[j]), cl);
  const cam = (j: 1 | 2) => { let s = 0, w = 0; for (let i = -9; i <= 9; i++) { const g = Math.cos((i / 10) * 1.57); s += g * cr(t + i * 0.045, j); w += g; } return s / w; };
  const x = cam(1), y = cam(2);
  const vb = (kx: number, ky = 1) => `${x * kx} ${y * ky} 1920 1080`;
  // la luz del día acompaña el relato
  const M = [0, T.tango, T.casonas - 0.4, T.casonas + 1, T.partida, T.partida + 1.2, T.plaza + 0.3, T.secretoCasa - 0.2, T.secretoCasa + 0.9, T.titulo - 0.2, T.titulo + 0.5, T.historia, T.historia + 0.45, T.historia + 0.9, T.historia + 1.35, T.fin];
  const col = (a: string[]) => interpolateColors(t, M, a);
  const arriba = col(['#0b1030', '#141338', '#231a4a', '#f08a4b', '#e98d56', '#56617a', '#4d9fd0', '#5aa5cf', '#4a2a5e', '#4a2a5e', '#ff7a3c', '#ff7a3c', '#101538', '#5fb0dc', '#141a44', '#ff7a3c']);
  const abajo = col(['#3d2a5c', '#6a3560', '#8a4460', '#ffd98c', '#ffcf86', '#a9a6a8', '#fdeec6', '#fdeec6', '#e06a4a', '#e06a4a', '#ffd577', '#ffd577', '#5a3a70', '#fff0c8', '#6a4078', '#ffd577']);
  const tinte = col(['#5560a6', '#6a66a6', '#7a6aa0', '#ffe9c9', '#ffe2bd', '#8d93ab', '#fffaf0', '#fffaf0', '#a583a6', '#a583a6', '#e9a184', '#e9a184', '#4f5a9c', '#fff4e0', '#5a5f9e', '#e9a184']);
  const rgb = (tinte.match(/[\d.]+/g) ?? []).slice(0, 3).map((q) => +q / 255);
  const lejos = col(['#1c1a44', '#33244f', '#47294f', '#c98660', '#c08262', '#6e7488', '#a9c3c4', '#a9c3c4', '#6a3552', '#6a3552', '#c4502f', '#c4502f', '#22204c', '#8fb8bc', '#2c2552', '#c4502f']);
  const noche = interpolate(t, [T.casonas - 0.2, T.casonas + 0.8, T.secretoCasa - 0.3, T.secretoCasa + 0.8, T.titulo + 0.4, T.historia, T.historia + 0.45, T.historia + 0.9, T.historia + 1.35, T.fin], [1, 0, 0, 0.8, 0.8, 0.8, 1, 0, 1, 0.8], cl);
  const via = lin(t, T.partida + 0.15, T.plaza + 0.35);
  const carX = 4560 + 800 * Math.pow(via, 1.6);
  const dT = T.titulo - 0.05, tSube = interpolate(t, [dT, dT + 1.0], [0, 1], { ...cl, easing: Easing.out(Easing.exp) }), tVa = suave(t, T.historia - 0.2, T.historia + 0.2);
  const barra = 132 * (1 - sale(t, T.fin - 0.35, 0.4));
  const ojos = t > T.secreto - 0.25 ? (Math.abs(t - (T.secreto + 0.55)) < 0.07 ? 0.08 : Math.min(1, reb(t, T.secreto - 0.25))) : 0;
  const anos = Math.round(interpolate(t, [T.historia - 0.05, T.final - 0.15], [1806, 2026], { ...cl, easing: Easing.inOut(Easing.quad) }));
  const pl = sale(t, T.plaza + 0.35), plF = 1 - lin(t, T.secretoCasa - 0.55, T.secretoCasa - 0.15);
  const Capa: React.FC<{ k?: number; ky?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ k = 1, ky = 1, children, style }) => <svg viewBox={vb(k, ky)} width={1920} height={1080} style={{ position: 'absolute', inset: 0, ...style }}>{children}</svg>;
  const enCuadro = (a: number, b: number) => b > x - 260 && a < x + 2180;
  const lit = (k: C, v: V) => {
    if (k === CASONA) { const o = random(`o${v.piso}${v.i}`); return v.puerta ? 0 : t < T.partida + 0.1 + o * 1.5 ? 1 : 0; }
    if (k.x >= 6000 && k.x < 7800) return 0;
    return !v.puerta && random(`${k.x}${v.piso}${v.i}`) > 0.42 ? noche : 0;
  };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${arriba} 10%, ${abajo} 78%)`, overflow: 'hidden' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
        <filter id="tinte" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`} /></filter>
        <linearGradient id="sombraCasa"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffdf8a" stopOpacity={0.85} /><stop offset="0.3" stopColor="#ffb84a" stopOpacity={0.32} /><stop offset="1" stopColor="#ff9a30" stopOpacity={0} /></radialGradient>
        <radialGradient id="solg"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient>
      </defs></svg>
      {/* cielo */}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={y > 60 ? 0 : noche * (t > T.titulo - 0.3 && t < T.historia + 0.2 ? 0 : 1)}>{Array.from({ length: 110 }, (_, i) => <circle key={i} cx={random('ex' + i) * 1920} cy={130 + random('ey' + i) * 480} r={1 + random('er' + i) * 2.2} fill="#fff" opacity={0.35 + 0.6 * Math.abs(Math.sin(f / 22 + i))} />)}
          {t < T.casonas + 1 && <g transform={`translate(${1490 - x * 0.05} 290)`}><circle r={150} fill="url(#halo)" opacity={0.5} /><circle r={62} fill="#fff1cf" /><circle cx={-18} cy={-12} r={11} fill="#e6d2a2" /><circle cx={20} cy={16} r={15} fill="#e6d2a2" /></g>}</g>
        {t > T.casonas && t < T.partida + 1.3 && <g opacity={sale(t, T.casonas, 1) * (1 - lin(t, T.partida + 0.2, T.partida + 1.2))} transform="translate(1500 330)"><circle r={330} fill="url(#solg)" /><circle r={78} fill="#fff0bd" /></g>}
        {t > T.plaza - 0.3 && t < T.secretoCasa + 0.6 && <g transform="translate(1560 270)" opacity={sale(t, T.plaza - 0.3)}><circle r={300} fill="url(#solg)" /><circle r={66} fill="#fff6d6" /></g>}
        {t > T.titulo - 0.1 && <g transform={`translate(960 ${1150 - 610 * sale(t, T.titulo - 0.05, 1.3)})`}><circle r={620} fill="url(#solg)" opacity={0.55} /><circle r={330} fill="#ffe08a" opacity={t < T.historia + 0.2 || t > T.historia + 1.35 ? 1 : 0.25} /></g>}
        {Array.from({ length: 6 }, (_, i) => <g key={i} opacity={0.24} transform={`translate(${((i * 420 + f * (0.7 + i * 0.12) - x * 0.1) % 2500 + 2500) % 2500 - 300} ${190 + (i * 83) % 220 - y * 0.25})`} fill="#fff"><ellipse rx={150} ry={20} /><ellipse cx={-40} cy={-16} rx={70} ry={22} /><ellipse cx={44} cy={-12} rx={56} ry={17} /></g>)}
      </svg>
      {/* horizonte lejano */}
      <Capa k={0.22} ky={0.62}><g fill={lejos}><Horizonte /></g></Capa>
      <Capa k={0.5} ky={0.8}><g fill={lejos} style={{ filter: 'brightness(0.86)' }}><Iglesia x={3900 + 1260} /></g></Capa>
      {/* título: sale de atrás de los techos */}
      {t > dT && t < T.historia + 0.25 && <div style={{ position: 'absolute', left: 0, right: 0, top: 300 + 640 * (1 - tSube) - 420 * tVa, textAlign: 'center', opacity: 1 - tVa }}>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 38, letterSpacing: 15, color: TIN, opacity: sale(t, dT + 0.6) }}>CAPÍTULO {capitulo}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(268, 2350 / nombre.length), lineHeight: 1.08, letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap', textShadow: `0 9px 0 ${NAR}, 0 24px 46px rgba(80,20,0,0.45)` }}>{nombre}</div>
      </div>}
      {t > T.historia - 0.05 && t < T.cinco && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 340, letterSpacing: -10, lineHeight: 1, color: '#fff', textShadow: '0 14px 50px rgba(0,0,0,0.35)', fontVariantNumeric: 'tabular-nums', opacity: sale(t, T.historia - 0.05, 0.25) * (1 - lin(t, T.cinco - 0.3, T.cinco - 0.05)) }}>{anos}</div>}
      {/* el barrio, con la luz de la hora (el filtro multiplica solo donde hay dibujo) */}
      {y > 5 && <Capa><Subsuelo /></Capa>}
      <Capa style={{ filter: 'url(#tinte)' }}>
        {TODAS.concat(PLAZA).filter((k) => enCuadro(k.x, k.x + k.w)).map((k) => <Casa key={k.x} k={k} />)}
        <Adoquines alto={y > 5 ? 148 : 300} />
      </Capa>
      {/* luces */}
      <Capa>
        {TODAS.concat(PLAZA).filter((k) => enCuadro(k.x, k.x + k.w)).map((k) => vanos(k).map((v) => { const o = lit(k, v); return o > 0.02 ? <g key={`${k.x}${v.piso}${v.i}`} opacity={o}><ellipse cx={v.x + v.w / 2} cy={v.y + v.h / 2} rx={v.w * 1.5} ry={v.h} fill="url(#halo)" opacity={0.55} /><rect x={v.x + 3} y={v.y + 2} width={v.w - 6} height={v.h - 3} fill="#ffcf6b" /><path d={`M${v.x + v.w / 2},${v.y} v${v.h} M${v.x},${v.y + v.h * 0.36} h${v.w}`} stroke="#7a4a1c" strokeWidth={4} />
          {k === CASONA && v.piso === 0 && v.i % 2 === 1 && <g transform={`translate(${v.x + v.w / 2 + 6 * Math.sin(f / 16 + v.i)} ${v.y + v.h - 4}) scale(0.62)`} fill="#4a2413"><circle cy={-150} r={24} /><path d="M-34,0 V-90 Q0,-140 34,-90 V0 Z" />{v.i % 4 === 1 ? <path d="M-20,-168 h40 v-44 h-40 Z M-34,-172 h68 v8 h-68 Z" /> : <circle cx={16} cy={-172} r={13} />}</g>}</g> : null; }))}
      </Capa>
      <Capa style={{ filter: 'url(#tinte)' }}>
        {([[2420, 1.05, '#2c6242'], [2760, 0.8, '#3a7a4e'], [3560, 1.1, '#2c6242'], [5930, 0.9, '#4d8a4c'], [7780, 0.95, '#3d7a4a']] as const).filter(([q]) => enCuadro(q - 250, q + 250)).map(([q, e, v]) => <Arbol key={q} x={q} s={e} v={v} seed={'ar' + q} />)}
        {FAROLES.filter((q) => enCuadro(q, q)).map((q) => <Farol key={q} x={q} />)}
      </Capa>
      <Capa>
        {FAROLES.filter((q) => enCuadro(q, q)).map((q) => <g key={q} opacity={noche}><circle cx={q} cy={G - 340} r={210} fill="url(#halo)" /><ellipse cx={q} cy={G + 78} rx={230} ry={44} fill="url(#halo)" opacity={0.75} /><path d={`M${q - 20},${G - 367} h40 l-6,54 h-28 Z`} fill="#fff0bd" /></g>)}
        {/* guirnaldas de la plaza */}
        {t < T.casonas + 1.2 && enCuadro(2300, 3700) && <g><path d="M2140,440 Q2560,590 3010,440 Q3330,580 3650,440" stroke={TIN} strokeWidth={4} fill="none" />{Array.from({ length: 19 }, (_, i) => { const q = i / 18, izq = q < 0.56, u = izq ? q / 0.56 : (q - 0.56) / 0.44, [a, b, h] = izq ? [2140, 3010, 150] : [3010, 3650, 140]; const px = a + (b - a) * u, py = 440 + 2 * u * (1 - u) * h; return <g key={i}><circle cx={px} cy={py + 14} r={38} fill="url(#halo)" opacity={0.7 * noche} /><circle cx={px} cy={py + 14} r={9} fill={[SOL, NAR, '#fff'][i % 3]} /></g>; })}</g>}
      </Capa>
      {/* personajes */}
      <Capa>
        {t < T.casonas + 1.2 && t > T.tango - 0.7 && <g>
          {[[2500, 0.92, '#26304f', 0], [2585, 0.86, '#5a2b3a', 1], [2670, 0.9, '#2c4a44', 0], [3560, 0.92, '#3a2c52', 1], [3640, 0.88, '#26304f', 0], [3730, 0.9, '#5a3a24', 1]].map(([q, s, c, d], i) => <Persona key={i} x={q as number} y={G + 22} s={s as number} c={c as string} falda={!!d} f={f} id={i} />)}
          <ellipse cx={3130} cy={G + 60} rx={330} ry={52} fill="url(#halo)" opacity={0.8} /><Pareja x={3110} f={f} />
        </g>}
        {t > T.casonas - 0.4 && t < T.plaza + 0.6 && <Carruaje x={carX} f={f} anda={via > 0 && via < 1 ? 1 : 0} />}
        {t > T.partida && t < T.plaza + 0.6 && Array.from({ length: 16 }, (_, i) => { const u = ((t - T.partida) * (0.42 + random('hv' + i) * 0.3) + random('h0' + i)) % 1; return <path key={i} transform={`translate(${4000 + u * 2100} ${330 + random('hy' + i) * 480 + 40 * Math.sin(u * 14 + i)}) rotate(${u * 900 + i * 40})`} d="M-15,0 Q0,-12 15,0 Q0,12 -15,0 Z" fill={['#a5552b', '#c98a3a', '#7a4a2a'][i % 3]} opacity={sale(t, T.partida + 0.2, 0.5)} />; })}
        {t > T.plaza - 1 && t < T.secretoCasa + 0.7 && (() => {
          const fest = suave(t, T.plaza + 1.5, T.plaza + 1.95);
          return <g>
            <g transform={`translate(6830 ${G + 24})`}><rect x={-130} y={-104} width={260} height={24} fill="#6b4022" /><path d="M-116,-80 V0 M116,-80 V0 M-116,-40 H116" stroke="#4a2a14" strokeWidth={13} /></g>
            <Persona x={6830} y={G - 80} s={0.98} c="#23335c" sombrero="copa" brazo={0.45 + 0.4 * fest} f={f} id={3} />
            <g transform={`translate(6796 ${G - 226}) rotate(-6)`}><rect x={-32} y={-40} width={62} height={80} rx={4} fill={CREMA} stroke={TIN} strokeWidth={4} /><path d="M-20,-22 h38 M-20,-6 h38 M-20,10 h26" stroke={TIN} strokeWidth={4} /></g>
            {[['#7a2f22', 0], ['#2c4a44', 1], ['#5a3a24', 0], ['#26304f', 0], ['#8a5a2b', 1], ['#3a2c52', 0], ['#7a2f22', 1], ['#23455a', 0], ['#5a3a24', 0], ['#2c4a44', 1], ['#26304f', 0], ['#7a2f22', 0]].map(([c, d], i) => { const q = 6180 + i * 112 + (i > 4 ? 60 : 0); return <Persona key={i} x={q} y={G + 58 + (i % 3) * 20} s={0.92 + (i % 3) * 0.08} c={c as string} falda={!!d} sombrero={i % 4 === 0 && fest > 0.4 ? 'no' : i % 3 ? 'ala' : 'copa'} brazo={fest * (0.7 + 0.3 * Math.sin(f / 5 + i))} f={f * 1.5} id={i} />; })}
            {[0, 4, 8].map((i) => { const q = 6180 + i * 112 + (i > 4 ? 60 : 0), u = Math.max(0, t - T.plaza - 1.75 - i * 0.03), h = 520 * u - 330 * u * u; return u > 0 && h > -60 ? <g key={i} transform={`translate(${q + 40 * u} ${G - 250 - h}) rotate(${u * 300})`} fill={TIN}><path d="M-20,0 V-20 Q0,-36 20,-20 V0 Z" /><rect x={-38} y={-3} width={76} height={8} rx={4} /></g> : null; })}
          </g>;
        })()}
        {/* bajo tierra: dos ojos en la oscuridad (Albus, apenas un guiño) */}
        {y > 300 && <g transform="translate(8520 1745)"><ellipse rx={300} ry={190} fill="url(#halo)" opacity={0.22 * ojos} />{[-34, 34].map((q) => <g key={q} transform={`translate(${q} 0) scale(1 ${ojos})`}><ellipse rx={21} ry={25} fill="#c9e265" /><ellipse cx={3 * Math.sin(f / 14)} rx={6} ry={20} fill="#0b0908" /></g>)}{ojos > 0.5 && <path d="M-62,-40 L-50,-92 L-20,-58 M62,-40 L50,-92 L20,-58" stroke="#5a4632" strokeWidth={5} fill="none" opacity={0.8} strokeLinejoin="round" />}</g>}
      </Capa>
      {/* primer plano: pasa más rápido que la calle */}
      <Capa k={1.45}>{[120, 1500, 2600, 5050, 7300].map((q, i) => <g key={q} opacity={0.96}>{i % 2 ? <Farol x={q + 700} y={1130} s={2.35} c="#0c0b14" /> : <g fill="#0c0b14"><path d={`M${q + 660},1100 q14,-420 -40,-1000 h90 q-24,560 30,1000 Z`} />{Array.from({ length: 13 }, (_, j) => <circle key={j} cx={q + 660 + (random('fx' + q + j) - 0.5) * 460} cy={40 + random('fy' + q + j) * 130} r={95 + random('fr' + q + j) * 60} />)}</g>}</g>)}</Capa>
      {t > T.secretoCasa + 1 && t < T.titulo + 0.2 && <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.75) 100%)', opacity: interpolate(y, [200, 900], [0, 1], cl) }} />}
      {/* cinco planes */}
      {t > T.cinco - 0.3 && <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{ICONOS.map((ic, i) => { const e = reb(t, T.cinco - 0.25 + i * 0.13, 10); return <g key={i} transform={`translate(${400 + i * 280} ${430 + 14 * Math.sin(f / 13 + i)}) scale(${e})`}><circle r={112} fill={TIN} opacity={0.18} cy={12} /><circle r={108} fill={CREMA} stroke={TIN} strokeWidth={9} /><g transform="scale(1.35)">{ic}</g><circle cx={78} cy={-78} r={35} fill={NAR} stroke={TIN} strokeWidth={6} /><text x={78} y={-63} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#fff">{i + 1}</text></g>; })}</svg>}
      {/* cartelito del hecho histórico */}
      {pl > 0 && plF > 0 && <div style={{ position: 'absolute', left: 110, top: 200, paddingLeft: 26, borderLeft: `9px solid ${NAR}`, fontFamily: F, color: TIN, opacity: pl * plF, transform: `translateX(${-30 * (1 - pl)}px)` }}><div style={{ fontWeight: 900, fontSize: 66, lineHeight: 1.08, letterSpacing: -2 }}>{lugar}</div><div style={{ fontWeight: 700, fontSize: 40 }}>{fecha}</div></div>}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(18,18,18,0) 62%, rgba(18,18,18,0.35) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: barra, background: TIN }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: barra, background: TIN }} />
      {/* serie, en la franja de arriba */}
      {t > dT + 0.8 && t < T.fin - 0.3 && <div style={{ position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: 9, color: SOL, opacity: sale(t, dT + 0.8) }}>BUENOS AIRES, BARRIO POR BARRIO</div>}
    </AbsoluteFill>
  );
};
