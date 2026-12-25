/** Dibujos propios de La Boca (capítulo 2 de «Buenos Aires, barrio por barrio»). Los usan la apertura, el documental y los verticales. */
import React, { memo } from 'react';
import { Easing, interpolate, interpolateColors, random } from 'remotion';
import { albus2 } from './albusCanchero';

export const NAR = '#ff4a1c', TIN = '#121212', SOL = '#ffc21a', CREMA = '#f6ead2', AZUL = '#1f5fa8', ROJO = '#d8372a', VERDE = '#2f9a62', CEL = '#3fa7d6';
export const G = 800;
export const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
export const suave = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
export const sale = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });

/* ---------- conventillo de chapa ---------- */
export type H = { x: number; w: number; h: number; c: string[]; n: number; p: number; pil?: number; balcon?: boolean; esc?: boolean; dos?: boolean };
const GRIS = ['#8c8a86', '#7d7b78', '#96938d', '#84827e'];
/** `pinta` va de 0 (chapa gris) a 1 (todos los colores): los paños se pintan de a uno. */
export const Chapa: React.FC<{ k: H; pinta?: number; luz?: number; base?: number }> = memo(({ k, pinta = 1, luz = 0, base = G }) => {
  const pil = k.pil ?? 0, y1 = base - pil, y0 = y1 - k.h, alto = k.h / k.p, cols = Math.max(1, Math.round(k.w / 190)), cw = k.w / cols, tot = k.p * cols;
  const id = `ch${Math.round(k.x)}`;
  const vw = Math.min(74, (k.w / k.n) * 0.4), puerta = Math.floor(k.n / 2);
  return (
    <g>
      {pil > 0 && <g>{Array.from({ length: Math.floor(k.w / 80) + 1 }, (_, i) => <path key={i} d={`M${k.x + 14 + i * ((k.w - 28) / Math.floor(k.w / 80))},${y1 - 6} V${base + 70}`} stroke="#4a2f1d" strokeWidth={17} />)}<path d={`M${k.x},${y1 + 26} H${k.x + k.w}`} stroke="#5d3b24" strokeWidth={11} /></g>}
      {/* paños de color */}
      {Array.from({ length: tot }, (_, i) => { const q = Math.floor(i / cols), j = i % cols, ord = Math.floor(random(id + 'o' + i) * tot * 0.5) + i * 0.5; const e = Math.max(0, Math.min(1, pinta * (tot + 1.4) - ord));
        const c = k.c[(i * 2 + q) % k.c.length], g = GRIS[(i + q) % 4], X = k.x + j * cw, Y = y0 + q * alto;
        return <g key={i}><rect x={X} y={Y} width={cw + 1} height={alto + 1} fill={g} />{e > 0 && <rect x={X} y={Y} width={(cw + 1)} height={(alto + 1) * e} fill={c} />}</g>; })}
      {/* ondas de la chapa */}
      <path d={Array.from({ length: Math.floor(k.w / 15) }, (_, i) => `M${k.x + 8 + i * 15},${y0} V${y1}`).join(' ')} stroke="#000" strokeOpacity={0.13} strokeWidth={5} /><path d={Array.from({ length: Math.floor(k.w / 15) }, (_, i) => `M${k.x + 13 + i * 15},${y0} V${y1}`).join(' ')} stroke="#fff" strokeOpacity={0.13} strokeWidth={3} />
      {Array.from({ length: k.p }, (_, q) => <rect key={q} x={k.x - 6} y={y0 + q * alto - 7} width={k.w + 12} height={14} fill={pinta > 0.4 ? '#fff6dc' : '#b9b5ab'} stroke="#000" strokeOpacity={0.25} strokeWidth={3} />)}
      {/* techo */}
      {k.dos ? <path d={`M${k.x - 24},${y0} L${k.x + k.w / 2},${y0 - 92} L${k.x + k.w + 24},${y0} Z`} fill="#6d5a54" stroke="#3b302c" strokeWidth={8} strokeLinejoin="round" /> : <path d={`M${k.x - 20},${y0 + 2} L${k.x + 6},${y0 - 46} H${k.x + k.w - 6} L${k.x + k.w + 20},${y0 + 2} Z`} fill="#6d5a54" stroke="#3b302c" strokeWidth={8} strokeLinejoin="round" />}
      {/* ventanas y puertas */}
      {Array.from({ length: k.p * k.n }, (_, i) => { const q = Math.floor(i / k.n), j = i % k.n, esP = q === k.p - 1 && j === puerta && !pil, h = esP ? alto * 0.72 : alto * 0.46, X = k.x + (k.w / k.n) * (j + 0.5) - vw / 2, Y = esP ? y1 - h : y0 + q * alto + alto * 0.24;
        const m = pinta > 0.35 + 0.5 * random(id + 'm' + i) ? k.c[(i + 1) % k.c.length === (i * 2 + q) % k.c.length ? (i + 2) % k.c.length : (i + 1) % k.c.length] : '#5f5d59', on = luz > 0.02 && !esP && random(id + 'l' + i) > 0.4;
        return <g key={i}><rect x={X - 9} y={Y - 9} width={vw + 18} height={h + (esP ? 9 : 18)} fill="#fff6dc" opacity={0.9} /><rect x={X} y={Y} width={vw} height={h} fill={esP ? m : '#1f2740'} />{on && <rect x={X} y={Y} width={vw} height={h} fill="#ffd272" opacity={luz} />}
          {esP ? <g><path d={`M${X + vw / 2},${Y} V${Y + h}`} stroke="#000" strokeOpacity={0.4} strokeWidth={4} /><circle cx={X + vw / 2 + 9} cy={Y + h * 0.55} r={5} fill={SOL} /></g> : <g><path d={`M${X + vw / 2},${Y} V${Y + h} M${X},${Y + h * 0.45} H${X + vw}`} stroke="#fff6dc" strokeWidth={5} />{[X - 9 - vw * 0.42, X + vw + 9].map((s) => <g key={s}><rect x={s} y={Y - 4} width={vw * 0.42} height={h + 8} fill={m} stroke="#000" strokeOpacity={0.25} strokeWidth={3} />{Array.from({ length: Math.floor(h / 15) }, (_, z) => <path key={z} d={`M${s + 5},${Y + 8 + z * 15} h${vw * 0.42 - 10}`} stroke="#000" strokeOpacity={0.25} strokeWidth={3} />)}</g>)}</g>}
        </g>; })}
      {/* balcón */}
      {k.balcon && k.p > 1 && (() => { const by = y0 + alto * (k.p - 1), c = pinta > 0.5 ? k.c[k.c.length - 1] : '#6b6965'; return <g><rect x={k.x + 10} y={by - 6} width={k.w - 20} height={16} fill="#4a2f1d" /><path d={`M${k.x + 14},${by - 72} H${k.x + k.w - 14} ${Array.from({ length: Math.floor((k.w - 28) / 20) + 1 }, (_, i) => `M${k.x + 14 + i * 20},${by - 72} V${by}`).join(' ')}`} stroke={c} strokeWidth={7} fill="none" /></g>; })()}
      {/* escalera de afuera */}
      {k.esc && k.p > 1 && (() => { const by = y0 + alto * (k.p - 1), X = k.x + k.w; return <g stroke={pinta > 0.6 ? k.c[0] : '#6b6965'} fill="none" strokeWidth={10}><path d={`M${X},${by} L${X + 150},${y1} M${X},${by - 70} L${X + 150},${y1 - 70} M${X + 150},${y1} v-74`} /><path d={Array.from({ length: 8 }, (_, i) => `M${X + 14 + i * 18},${by + (i + 0.7) * ((y1 - by) / 8)} h26`).join(' ')} strokeWidth={8} /></g>; })()}
      <rect x={k.x + k.w * 0.75} y={y0} width={k.w * 0.25} height={k.h} fill="#000" opacity={0.1} />
    </g>
  );
});
const P1 = ['#ffc21a', '#1f7fc4', '#d8372a'], P2 = ['#2f9a62', '#ff7a2f', '#f3d34a'], P3 = ['#e24a5c', '#f6c33b', '#2b9fb0'], P4 = ['#2a6fb5', '#ef5b34', '#7cc26b'], P5 = ['#f08a2c', '#7b4fa0', '#f7d154'], P6 = ['#35a88a', '#e8433a', '#ffd64d'];
export const PALETAS = [P1, P2, P3, P4, P5, P6];
/** Fila de conventillos a partir de x. */
export const fila = (x: number, q: number, seed: string, o: Partial<H> = {}): H[] => { const r: H[] = []; let X = x; for (let i = 0; i < q; i++) { const w = 300 + Math.round(random(seed + i) * 220), p = random(seed + 'p' + i) > 0.35 ? 2 : 3; r.push({ x: X, w, h: p * (185 + random(seed + 'h' + i) * 40), c: PALETAS[(i * 5 + 1) % 6], n: w > 400 ? 4 : 3, p, balcon: i % 3 === 1, dos: i % 4 === 2, ...o }); X += w + 6; } return r; };

/* ---------- agua ---------- */
export const Agua: React.FC<{ x: number; w: number; y: number; h: number; f: number; c1?: string; c2?: string }> = ({ x, w, y, h, f, c1 = '#2f7fa8', c2 = '#256a90' }) => {
  const ola = (yy: number, v: number, a: number) => `M${x},${yy} ${Array.from({ length: Math.ceil(w / 80) }, (_, i) => `q40,${a * Math.cos(f / v + i * 1.1)} 80,0`).join(' ')} V${y + h} H${x} Z`;
  return <g><path d={ola(y, 11, 13)} fill={c1} /><path d={ola(y + h * 0.3, 15, -15)} fill={c2} />{Array.from({ length: Math.ceil(w / 170) }, (_, i) => <path key={i} d={`M${x + i * 170 + 30 * Math.sin(f / 26 + i)},${y + 34 + random('ag' + i) * (h - 50)} h${40 + random('ah' + i) * 70}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={6} strokeLinecap="round" />)}</g>;
};

/* ---------- barcos ---------- */
export const Vapor: React.FC<{ x: number; y: number; f: number; s?: number; casco?: string; franja?: string; bandera?: React.ReactNode; gente?: boolean }> = ({ x, y, f, s = 1, casco = '#23232b', franja = ROJO, bandera, gente }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 18) * 5}) scale(${s}) rotate(${Math.sin(f / 23) * 0.9})`}>
    {Array.from({ length: 9 }, (_, i) => { const u = ((f / 70 + i / 9) % 1); return <circle key={i} cx={20 - u * 330} cy={-455 - u * 170 + 14 * Math.sin(f / 12 + i)} r={26 + u * 66} fill="#5b5a60" opacity={0.6 * (1 - u)} />; })}
    <path d="M-300,-230 V-560 M250,-230 V-600" stroke="#4a2f1d" strokeWidth={15} /><path d="M-300,-550 L-520,-168 M-300,-550 L-40,-250 M250,-590 L520,-180 M250,-590 L60,-300" stroke={TIN} strokeWidth={4} opacity={0.6} />
    <rect x={-200} y={-290} width={400} height={120} fill={CREMA} stroke={TIN} strokeWidth={9} />{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-158 + i * 53} cy={-230} r={15} fill="#26314d" stroke={TIN} strokeWidth={5} />)}
    <rect x={-22} y={-445} width={88} height={160} fill={NAR} stroke={TIN} strokeWidth={9} /><rect x={-22} y={-445} width={88} height={36} fill={TIN} />
    {gente && Array.from({ length: 13 }, (_, i) => <g key={i} transform={`translate(${-455 + i * 74 + (i > 5 ? 20 : 0)} ${-184 + 4 * Math.sin(f / 9 + i * 2)})`}><circle cy={-52} r={16} fill={['#c98d66', '#e0ab84', '#b97b55'][i % 3]} /><path d="M-22,0 V-24 Q0,-46 22,-24 V0 Z" fill={['#5a3a24', '#26304f', '#7a2f22', '#2c4a44'][i % 4]} />{i % 3 === 0 ? <path d="M-18,-60 h36 v-14 h-36 Z M-27,-62 h54 v7 h-54 Z" fill={TIN} /> : i % 3 === 1 ? <path d="M-18,-50 Q-18,-74 0,-74 Q18,-74 18,-50 L22,-34 H-22 Z" fill="#8e2f3a" opacity={0.95} /> : null}{i % 4 === 2 && <path d="M18,-22 L36,-66" stroke="#26304f" strokeWidth={10} strokeLinecap="round" />}</g>)}
    <path d="M-560,-176 H600 L520,40 H-470 Z" fill={casco} stroke={TIN} strokeWidth={10} strokeLinejoin="round" /><path d="M-486,0 H534 L520,40 H-470 Z" fill={franja} /><path d="M-550,-146 H590" stroke="#fff" strokeOpacity={0.7} strokeWidth={8} />
    {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={-400 + i * 82} cy={-84} r={13} fill="#ffe2a0" stroke="#000" strokeWidth={5} />)}
    {bandera && <g transform="translate(250 -600)">{bandera}</g>}
  </g>
);
/** Bandera que flamea; `tipo`: sueca (azul y amarilla) o lisa. */
export const Bandera: React.FC<{ f: number; w?: number; h?: number }> = ({ f, w = 230, h = 144 }) => {
  const n = 12, sw = w / n; return <g>{Array.from({ length: n }, (_, i) => { const y = Math.sin(f / 5 - i * 0.55) * (i / n) * 18, cruz = i >= 3 && i <= 4; return <g key={i} transform={`translate(${i * sw} ${y})`}><rect width={sw + 1} height={h} fill={cruz ? '#fecb00' : '#1c5ba8'} /><rect y={h * 0.4} width={sw + 1} height={h * 0.2} fill="#fecb00" /></g>; })}</g>;
};
export const Bote: React.FC<{ x: number; y: number; f: number; c: string; s?: number; id?: number }> = ({ x, y, f, c, s = 1, id = 0 }) => (
  <g transform={`translate(${x} ${y + 5 * Math.sin(f / 13 + id)}) scale(${s}) rotate(${1.8 * Math.sin(f / 17 + id)})`}><path d="M10,-20 V-190" stroke="#4a2f1d" strokeWidth={9} /><path d="M18,-186 Q100,-120 22,-44 Z" fill={CREMA} stroke={TIN} strokeWidth={5} /><path d="M-120,-32 H130 L98,26 H-90 Z" fill={c} stroke={TIN} strokeWidth={8} strokeLinejoin="round" /><path d="M-116,-20 H124" stroke="#fff" strokeOpacity={0.7} strokeWidth={6} /></g>
);

/* ---------- Puente Transbordador Nicolás Avellaneda ---------- */
export const Transbordador: React.FC<{ x: number; y: number; s?: number; c?: string; cabina?: number; arma?: number }> = memo(({ x, y, s = 1, c = '#2b2a33', cabina = 0.5, arma = 1 }) => {
  const W = 760, HT = 440, torre = Math.min(1, arma * 2), viga = Math.max(0, arma * 2 - 1), cx = -W / 2 + 70 + (W - 140) * cabina;
  const T = (q: number) => <g key={q}><path d={`M${q - 34},0 V${-HT * torre} M${q + 34},0 V${-HT * torre}`} strokeWidth={13} />{Array.from({ length: Math.floor(8 * torre) }, (_, i) => <path key={i} d={`M${q - 34},${-i * 55} L${q + 34},${-(i + 1) * 55} M${q + 34},${-i * 55} L${q - 34},${-(i + 1) * 55} M${q - 34},${-(i + 1) * 55} H${q + 34}`} strokeWidth={6} />)}</g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} fill="none">
      {T(-W / 2)}{T(W / 2)}
      {viga > 0 && <g><path d={`M${-W / 2 - 60},${-HT} H${-W / 2 - 60 + (W + 120) * viga} M${-W / 2 - 60},${-HT - 56} H${-W / 2 - 60 + (W + 120) * viga}`} strokeWidth={12} />{Array.from({ length: Math.floor(((W + 120) / 40) * viga) }, (_, i) => <path key={i} d={`M${-W / 2 - 60 + i * 40},${i % 2 ? -HT - 56 : -HT} L${-W / 2 - 20 + i * 40},${i % 2 ? -HT : -HT - 56}`} strokeWidth={6} />)}</g>}
      {viga >= 1 && <g><path d={`M${cx - 46},${-HT} L${cx - 60},-96 M${cx + 46},${-HT} L${cx + 60},-96 M${cx - 46},${-HT} L${cx + 60},-96 M${cx + 46},${-HT} L${cx - 60},-96`} strokeWidth={4} /><rect x={cx - 74} y={-96} width={148} height={62} fill={NAR} stroke={TIN} strokeWidth={7} /><path d={`M${cx - 44},-84 h24 v24 h-24 Z M${cx - 6},-84 h24 v24 h-24 Z M${cx + 32},-84 h24 v24 h-24 Z`} fill="#ffe2a0" stroke="none" /></g>}
    </g>
  );
});

/* ---------- el pañuelo ---------- */
/** Medio pañuelo de seda cortado en diagonal, con una flor bordada. `otra` muestra la mitad que falta (punteada). */
export const Panuelo: React.FC<{ f: number; s?: number; otra?: number; flor?: number; sep?: number }> = ({ f, s = 1, otra = 0, flor = 1, sep = 0 }) => {
  const o = 7 * Math.sin(f / 13);
  return (
    <g transform={`scale(${s})`}>
      {otra > 0 && <g opacity={otra} transform={`translate(${sep} ${-sep})`}><path d="M-150,-150 H150 V150 Z" fill="rgba(255,255,255,0.06)" stroke="#fff" strokeWidth={8} strokeDasharray="22 16" /><text x={62} y={-22} fontFamily="Archivo" fontWeight={900} fontSize={120} fill="#fff" textAnchor="middle">?</text></g>}
      <path d={`M-150,-150 Q${-158 + o},0 -150,150 Q0,${160 + o} 150,150 L118,126 L96,92 L62,70 L40,34 L6,12 L-16,-24 L-50,-46 L-72,-82 L-108,-104 Z`} fill="#fbf3e4" stroke="#cdbb9a" strokeWidth={7} strokeLinejoin="round" />
      <path d={`M-128,-96 Q${-134 + o * 0.7},20 -128,128 Q-10,${136 + o * 0.6} 96,130`} fill="none" stroke={ROJO} strokeWidth={5} strokeDasharray="12 9" />
      <g transform={`translate(-66 64) scale(${flor}) rotate(${o})`}><path d="M0,14 Q8,44 -8,58" stroke={VERDE} strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M2,36 q22,-12 26,4 q-14,12 -26,-4 Z" fill={VERDE} />{[0, 72, 144, 216, 288].map((g) => <ellipse key={g} cx={0} cy={-21} rx={12} ry={17} fill={ROJO} transform={`rotate(${g})`} />)}<circle r={11} fill={SOL} /></g>
    </g>
  );
};

/* ---------- Quinquela ---------- */
/** El chico: gorra, tiradores y las manos con carbón. */
export const Nene: React.FC<{ x: number; y: number; s?: number; f: number; brazo?: number; panuelo?: boolean; hollin?: boolean; espejo?: boolean }> = ({ x, y, s = 1, f, brazo = 0, panuelo, hollin, espejo }) => {
  const b = 2.5 * Math.sin(f / 11), piel = '#dba27a', hx = 52 + 26 * brazo, hy = -128 - 96 * brazo;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (espejo ? -1 : 1)} ${s})`}>
      <ellipse cy={3} rx={64} ry={9} fill="#000" opacity={0.25} />
      <path d="M-26,-84 L-24,-8 M20,-84 L22,-8" stroke={piel} strokeWidth={19} /><path d="M-38,-8 h26 v12 h-34 q-2,-10 8,-12 Z M10,-8 h26 q12,2 10,12 h-36 Z" fill={TIN} />
      <g transform={`translate(0 ${b})`}>
        <path d="M-40,-112 H38 L34,-52 H4 L-1,-80 L-6,-52 H-36 Z" fill="#5a4632" /><path d="M-40,-200 Q0,-218 38,-200 L40,-106 H-42 Z" fill="#e9e1cf" /><path d="M-22,-208 V-108 M20,-208 V-108" stroke="#5a4632" strokeWidth={9} />
        <path d="M-36,-194 L-54,-146 L-44,-108" stroke="#e9e1cf" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={-43} cy={-102} r={10} fill={hollin ? '#3a3230' : piel} />
        <path d={`M34,-194 L${46 + 14 * brazo},${-158 - 24 * brazo} L${hx},${hy + 8}`} stroke="#e9e1cf" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={hx} cy={hy} r={11} fill={hollin ? '#3a3230' : piel} />
        <rect x={-9} y={-222} width={18} height={20} fill={piel} /><circle cy={-254} r={42} fill={piel} /><circle cx={-42} cy={-250} r={9} fill={piel} /><circle cx={42} cy={-250} r={9} fill={piel} />
        <path d="M-42,-262 Q-46,-306 0,-306 Q46,-306 42,-262 Q0,-280 -42,-262 Z" fill="#4a3a52" /><path d="M-10,-276 Q36,-282 62,-262 Q34,-262 -4,-262 Z" fill="#3a2d42" /><path d="M-40,-262 q4,14 0,22 M40,-262 q-4,14 0,22" stroke="#3a2417" strokeWidth={9} />
        <ellipse cx={-9} cy={-250} rx={5} ry={7} fill={TIN} /><ellipse cx={21} cy={-250} rx={5} ry={7} fill={TIN} /><path d="M-6,-231 Q7,-222 20,-231" stroke={TIN} strokeWidth={5} fill="none" strokeLinecap="round" />
        {hollin && <path d="M-26,-240 q8,8 16,3 M24,-236 q6,4 11,-1" stroke="#3a3230" strokeWidth={8} opacity={0.6} fill="none" strokeLinecap="round" />}
        {panuelo && <g transform={`translate(${hx + 4} ${hy + 18}) rotate(${10 + 5 * Math.sin(f / 9)})`}><Panuelo f={f} s={0.33} /></g>}
      </g>
    </g>
  );
};
/** Quinquela grande: pintor, con paleta y pincel. */
export const Pintor: React.FC<{ x: number; y: number; s?: number; f: number; brazo?: number }> = ({ x, y, s = 1, f, brazo = 0.6 }) => {
  const piel = '#d79a72', px = 92 + 8 * Math.sin(f / 7), py = -250 - 90 * brazo + 14 * Math.sin(f / 7);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy={3} rx={90} ry={11} fill="#000" opacity={0.25} />
      <path d="M-38,-190 H36 L32,-6 H6 L0,-120 L-6,-6 H-34 Z" fill="#2b3350" /><path d="M-46,-6 h42 v12 h-50 q0,-10 8,-12 Z M4,-6 h40 q10,2 8,12 h-48 Z" fill={TIN} />
      <path d="M-50,-322 Q0,-350 50,-322 L56,-170 Q0,-156 -56,-170 Z" fill="#3f6f9e" />{[[-24, -230, ROJO], [18, -204, SOL], [30, -262, VERDE], [-34, -192, '#fff']].map(([a, b, c]) => <circle key={String(a)} cx={a as number} cy={b as number} r={7} fill={c as string} />)}
      <path d="M-44,-312 L-82,-248 L-48,-214" stroke="#365f88" strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g transform="translate(-62 -204) rotate(-12)"><path d="M-62,0 Q-62,-36 0,-36 Q62,-36 62,0 Q62,30 16,26 Q4,22 -4,28 Q-62,34 -62,0 Z" fill="#b77b45" stroke={TIN} strokeWidth={6} />{[[-38, -8, ROJO], [-14, -20, SOL], [14, -20, AZUL], [38, -6, VERDE]].map(([a, b, c]) => <circle key={String(a)} cx={a as number} cy={b as number} r={10} fill={c as string} />)}</g>
      <path d={`M44,-312 L${78},${-262 - 30 * brazo} L${px},${py + 14}`} stroke="#3f6f9e" strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d={`M${px - 6},${py + 10} L${px + 46},${py - 46}`} stroke="#6b4022" strokeWidth={8} /><path d={`M${px + 38},${py - 38} l24,-10 l-8,-16 Z`} fill={ROJO} stroke={ROJO} strokeWidth={8} strokeLinejoin="round" /><circle cx={px} cy={py} r={14} fill={piel} />
      <rect x={-12} y={-352} width={24} height={26} fill={piel} /><path d="M-36,-400 Q-36,-442 0,-442 Q36,-442 36,-400 Q36,-350 0,-346 Q-36,-350 -36,-400 Z" fill={piel} /><path d="M-38,-396 Q-46,-452 0,-454 Q46,-452 38,-396 Q34,-426 8,-430 Q-26,-430 -38,-396 Z" fill="#3a2c26" /><circle cx={-10} cy={-396} r={5} fill={TIN} /><circle cx={18} cy={-396} r={5} fill={TIN} /><path d="M-24,-410 h18 M10,-410 h18" stroke="#3a2c26" strokeWidth={5} /><path d="M-4,-372 Q8,-364 20,-372" stroke={TIN} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** Inmigrante con valija. */
export const Viajero: React.FC<{ x: number; y: number; s?: number; f: number; id: number; anda?: boolean; mujer?: boolean; c?: string }> = ({ x, y, s = 1, f, id, anda, mujer, c = ['#5a3a24', '#26304f', '#2c4a44', '#6a2f2a', '#4a3a52'][id % 5] }) => {
  const p = anda ? Math.sin(f / 4.5 + id * 1.3) : 0, b = anda ? Math.abs(p) * 6 : 2 * Math.sin(f / 10 + id), piel = ['#d79a72', '#c98d66', '#e0ab84'][id % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy={3} rx={64} ry={9} fill="#000" opacity={0.25} />
      {mujer ? <path d={`M-22,-160 H22 L${46 + 6 * p},0 H${-46 + 6 * p} Z`} fill={c} transform={`translate(0 ${-b})`} /> : <path d={`M-12,-150 L${-14 - 22 * p},-4 M12,-150 L${14 + 22 * p},-4`} stroke="#2a2630" strokeWidth={24} strokeLinecap="round" />}
      <g transform={`translate(0 ${-b})`}>
        <path d="M-34,-250 Q0,-272 34,-250 L32,-140 H-32 Z" fill={c} />
        <path d={`M30,-240 L48,-184 L${50 + 5 * p},-138`} stroke={c} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <g transform={`translate(${52 + 5 * p} -128) rotate(${4 * p})`}><path d="M-14,2 V-10 H14 V2" stroke={TIN} strokeWidth={7} fill="none" /><rect x={-44} y={0} width={88} height={62} rx={7} fill={['#a5713f', '#8d5330', '#b98a4a'][id % 3]} stroke={TIN} strokeWidth={6} /><path d="M-24,0 V62 M24,0 V62" stroke={TIN} strokeWidth={5} opacity={0.6} /></g>
        <path d="M-30,-240 L-46,-190 L-36,-150" stroke={c} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cy={-290} r={29} fill={piel} />
        {mujer ? <path d="M-31,-284 Q-34,-326 0,-326 Q34,-326 31,-284 L38,-250 H-38 Z M-20,-286 Q-18,-308 4,-308 Q24,-306 22,-280 Q20,-262 2,-262 Q-18,-264 -20,-286 Z" fillRule="evenodd" fill={['#8e2f3a', '#d9a441', '#3f6f9e'][id % 3]} /> : <path d="M-29,-300 Q-28,-326 2,-326 Q32,-324 30,-302 L50,-296 Q30,-290 -30,-296 Z" fill="#2a2630" />}
        <circle cx={10} cy={-290} r={4} fill={TIN} />{!mujer && id % 2 === 0 && <path d="M2,-276 q12,-7 22,1" stroke="#3a2417" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};

/* ---------- la tribuna ---------- */
export const Tribuna: React.FC<{ x: number; f: number; w?: number; filas?: number }> = ({ x, f, w = 1500, filas = 7 }) => (
  <g>
    <path d={`M${x - 60},${G} L${x + 40},${G - 560} H${x + w - 40} L${x + w + 60},${G} Z`} fill="#17336b" />
    {Array.from({ length: filas }, (_, q) => { const y = G - 500 + q * 74, m = 24 + q * 14, x0 = x + 40 - q * 14, n = Math.floor((w - 60 + q * 28) / 62); return <g key={q}><rect x={x0} y={y + 34} width={w - 80 + q * 28} height={46} fill={q % 2 ? '#1f4690' : '#e8b31c'} />
      {Array.from({ length: n }, (_, i) => { const s = `t${q}-${i}`, sal = Math.max(0, Math.sin(f / 4 + (i + q) * 0.35)) * 24, az = random(s) > 0.5; return <g key={i} transform={`translate(${x0 + m / 2 + i * 62 + (q % 2) * 20} ${y + 40 - sal})`}><path d="M-22,0 V-30 Q0,-48 22,-30 V0 Z" fill={az ? '#1c4fa0' : '#ffc21a'} /><rect x={-22} y={-22} width={44} height={11} fill={az ? '#ffc21a' : '#1c4fa0'} />{random(s + 'b') > 0.35 && <path d={`M-18,-28 L${-30 - 6 * Math.sin(f / 4 + i)},-74 M18,-28 L${30 + 6 * Math.sin(f / 4 + i)},-74`} stroke={['#d79a72', '#c98d66', '#b97b55'][i % 3]} strokeWidth={10} strokeLinecap="round" />}<circle cy={-54} r={16} fill={['#d79a72', '#c98d66', '#b97b55'][i % 3]} /><path d="M-16,-56 Q-16,-74 0,-74 Q16,-74 16,-56 Q0,-64 -16,-56 Z" fill="#2a1a14" /><ellipse cy={-46} rx={5} ry={6} fill="#5a1a14" /></g>; })}</g>; })}
    {[[0.12, 0], [0.42, 1], [0.72, 2], [0.92, 3]].map(([u, i]) => { const X = x + w * u, Y = G - 520, a = Math.sin(f / 8 + i) * 16; return <g key={i} transform={`translate(${X} ${Y}) rotate(${a})`}><path d="M0,120 V-150" stroke="#e9e1cf" strokeWidth={9} />{Array.from({ length: 10 }, (_, j) => <g key={j} transform={`translate(${j * 21} ${Math.sin(f / 4 - j * 0.6 + i) * j * 1.8})`}><rect y={-150} width={22} height={36} fill="#1c4fa0" /><rect y={-114} width={22} height={34} fill="#ffc21a" /><rect y={-80} width={22} height={36} fill="#1c4fa0" /></g>)}</g>; })}
  </g>
);
export const Papelitos: React.FC<{ x: number; w: number; f: number; y?: number; h?: number; c?: string[]; n?: number }> = ({ x, w, f, y = 100, h = 760, c = ['#ffc21a', '#1c4fa0', '#fff'], n = 70 }) => <g>{Array.from({ length: n }, (_, i) => { const u = (f / (90 + random('pv' + i) * 60) + random('p0' + i)) % 1; return <rect key={i} x={-7} y={-11} width={14} height={22} fill={c[i % c.length]} transform={`translate(${x + random('px' + i) * w + 34 * Math.sin(f / 14 + i)} ${y + u * h}) rotate(${f * 5 + i * 40}) scale(${Math.cos(f / 5 + i)} 1)`} />; })}</g>;
/** Ropa tendida entre dos casas. */
export const Soga: React.FC<{ x1: number; x2: number; y: number; f: number }> = ({ x1, x2, y, f }) => { const n = Math.floor((x2 - x1) / 74); return <g><path d={`M${x1},${y} Q${(x1 + x2) / 2},${y + 60} ${x2},${y}`} stroke={TIN} strokeWidth={4} fill="none" />{Array.from({ length: n }, (_, i) => { const u = (i + 0.7) / (n + 0.4), X = x1 + (x2 - x1) * u, Y = y + 120 * u * (1 - u), r = 8 * Math.sin(f / 12 + i); return <g key={i} transform={`translate(${X} ${Y}) rotate(${r})`}>{i % 3 === 0 ? <path d="M-26,0 H26 L40,26 L26,36 V74 H-26 V36 L-40,26 Z" fill={['#fff', SOL, CEL][i % 3]} /> : i % 3 === 1 ? <path d="M-20,0 H20 L24,84 H6 L0,34 L-6,84 H-24 Z" fill={AZUL} /> : <rect x={-24} width={48} height={66} fill={[ROJO, '#fff'][i % 2]} />}</g>; })}</g>; };
/** Lata de pintura que cae y salpica. */
export const Lata: React.FC<{ x: number; y: number; c: string; s?: number; rot?: number }> = ({ x, y, c, s = 1, rot = 0 }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M-34,-78 Q0,-118 34,-78" stroke="#6b6965" strokeWidth={6} fill="none" /><rect x={-38} y={-80} width={76} height={82} rx={6} fill="#c9c6bd" stroke={TIN} strokeWidth={7} /><rect x={-38} y={-58} width={76} height={36} fill={c} /><ellipse cy={-80} rx={38} ry={11} fill={c} stroke={TIN} strokeWidth={6} /><path d="M-26,-78 v26 q0,8 7,8 t7,-8 v-18" fill={c} /></g>;
export const mezcla = (t: number, a: string, b: string) => interpolateColors(t, [0, 1], [a, b]);
/** Albus adentro de un dibujo SVG (pies en x, y). */
export const AlbusSvg: React.FC<{ x: number; y: number; S: number; f: number; p?: Record<string, unknown>; rot?: number; espejo?: boolean }> = ({ x, y, S, f, p, rot = 0, espejo }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(S / 400) * (espejo ? -1 : 1)} ${S / 400}) translate(-200 -384)`} dangerouslySetInnerHTML={{ __html: albus2({ viento: 0.55 + 0.4 * Math.sin(f / 4), cola: 14 * Math.sin(f / 6), brazos: 'cruzados', ...p }).replace(/<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/, '') }} />;
