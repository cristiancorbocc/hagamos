/**
 * Albus animado para las placas finales: una acción tierna distinta por video (dueño, 13/12).
 * El dibujo es el mismo SVG paramétrico de la presentación aprobada; acá solo se animan sus parámetros
 * (ojos, mirada, cola, cabeza, orejas, pata, aplastado) cuadro por cuadro.
 */
import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { albus } from './albusDibujo';

export type Accion = 'senala' | 'salta' | 'pelotita' | 'mariposa' | 'lupa' | 'charco';
const SOMBRA = /<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SOL = '#FFC21A', NAR = '#FF4A1C', TIN = '#121212';

const Gato: React.FC<{ p: Record<string, unknown>; S: number }> = ({ p, S }) => (
  <svg viewBox="0 0 400 400" width={S} height={S} style={{ overflow: 'visible', display: 'block' }}
    dangerouslySetInnerHTML={{ __html: albus(p).replace(SOMBRA, '') }} />
);
const Sombra: React.FC<{ x: number; y: number; w: number; alto: number }> = ({ x, y, w, alto }) => {
  const k = Math.max(0.45, 1 - alto / 260);
  return <div style={{ position: 'absolute', left: x - (w * k) / 2, top: y - 10, width: w * k, height: 20, borderRadius: '50%', background: TIN, opacity: 0.16 * k }} />;
};
const Pelota: React.FC<{ x: number; y: number; r: number; giro: number }> = ({ x, y, r, giro }) => (
  <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - r, top: y - r * 2, overflow: 'visible' }}>
    <g transform={`rotate(${giro})`}>
      <circle r={46} fill={SOL} stroke={TIN} strokeWidth={7} />
      <path d="M-46 0 Q0 -26 46 0" fill="none" stroke={NAR} strokeWidth={9} />
      <path d="M-40 22 Q0 0 40 22" fill="none" stroke={NAR} strokeWidth={7} opacity={0.7} />
    </g>
  </svg>
);
const Mariposa: React.FC<{ x: number; y: number; f: number; quieta?: boolean }> = ({ x, y, f, quieta }) => {
  const a = quieta ? 0.55 + 0.25 * Math.sin(f * 0.25) : 0.25 + 0.75 * Math.abs(Math.sin(f * 0.85));
  return (
    <svg width={90} height={80} viewBox="-45 -40 90 80" style={{ position: 'absolute', left: x - 45, top: y - 40, overflow: 'visible' }}>
      <g transform={`scale(${a} 1)`}>
        <path d="M0 0 C-14 -36 -44 -34 -40 -10 C-38 4 -16 6 0 0 Z" fill={SOL} stroke={TIN} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0 0 C-12 10 -34 22 -24 32 C-14 38 -4 18 0 0 Z" fill={NAR} stroke={TIN} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0 0 C14 -36 44 -34 40 -10 C38 4 16 6 0 0 Z" fill={SOL} stroke={TIN} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0 0 C12 10 34 22 24 32 C14 38 4 18 0 0 Z" fill={NAR} stroke={TIN} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <path d="M0 -14 L0 18" stroke={TIN} strokeWidth={6} strokeLinecap="round" />
      <path d="M0 -14 Q-6 -26 -12 -30 M0 -14 Q6 -26 12 -30" fill="none" stroke={TIN} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
};

/**
 * Escenario de ancho W y alto H; el piso está abajo. Albus mide S px.
 * `desde`: cuadro en que entra (aparece con un rebote).
 */
export const AlbusAccion: React.FC<{ accion: Accion; W: number; H: number; S?: number; desde?: number }> = ({ accion, W, H, S = 330, desde = 0 }) => {
  const g = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = g - desde;
  if (f < 0) return null;
  const k = S / 400; // px del escenario por unidad del dibujo
  const entra = spring({ frame: f, fps, config: { damping: 12, stiffness: 170 } });
  const piso = H - 14;
  let x = W * 0.3, alto = 0;
  const p: Record<string, unknown> = { ojos: 'feliz', boca: 'sonrisa', cola: 14 * Math.sin(f / 5) };
  const extra: React.ReactNode[] = [];

  if (accion === 'senala') {
    Object.assign(p, { pata: 'senala', cola: 20 + 8 * Math.sin(f / 6) });
  } else if (accion === 'salta') {
    // saltitos de alegría cada 24 cuadros: se agacha, se estira en el aire, aterriza aplastado
    const ciclo = 24, q = (f % ciclo) / ciclo, n = Math.floor(f / ciclo);
    const aire = q > 0.18 && q < 0.82 ? Math.sin(((q - 0.18) / 0.64) * Math.PI) : 0;
    alto = aire * 120;
    const sq = q <= 0.18 ? 0.13 * Math.sin((q / 0.18) * Math.PI) : q >= 0.82 ? 0.15 * Math.sin(((q - 0.82) / 0.18) * Math.PI) : -0.07 * aire;
    x = W * 0.3 + Math.sin(n * 1.7) * 30;
    Object.assign(p, { squash: sq, oreja: aire * 14, boca: aire > 0.3 ? 'abierta' : 'sonrisa', abre: aire, cola: -20 + 40 * aire, ojos: aire > 0.5 ? 'feliz' : 'abierto', mirar: [0, -3] });
  } else if (accion === 'pelotita') {
    // la pelotita entra rodando, Albus la mira, se agacha moviendo la cola, salta y la toca con la pata
    const bx0 = W + 60, bxStop = W * 0.78;
    const llega = interpolate(f, [0, 26], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
    let bx = bx0 + (bxStop - bx0) * llega;
    let by = piso, bg = -llega * 400;
    const salto = interpolate(f, [44, 60], [0, 1], cl);
    const golpe = f >= 58;
    const vuela = interpolate(f, [58, 90], [0, 1], { ...cl, easing: Easing.out(Easing.quad) });
    if (golpe) {
      bx = bxStop + vuela * (W * 0.16);
      by = piso - Math.abs(Math.sin(vuela * Math.PI * 2.2)) * 90 * (1 - vuela);
      bg = -400 + vuela * 720;
    }
    alto = Math.sin(salto * Math.PI) * 80;
    x = W * 0.3 + salto * (W * 0.14);
    const agacha = interpolate(f, [26, 34, 44, 46], [0, 0.16, 0.16, 0], cl);
    const aterriza = f >= 60 ? 0.13 * Math.max(0, 1 - (f - 60) / 6) : 0;
    const dx = (bx - (x + 0.6 * S)) / W;
    Object.assign(p, {
      ojos: f > 66 ? 'feliz' : 'grande', mirar: [Math.max(-6, Math.min(8, dx * 30)), 3],
      squash: agacha + aterriza - (salto > 0 && salto < 1 ? 0.05 : 0),
      cola: f > 26 && f < 46 ? 25 * Math.sin(f * 1.3) : 14 * Math.sin(f / 5),
      oreja: f > 26 && f < 46 ? -8 : 0, cabeza: f < 44 ? 6 : 0,
      pata: f >= 52 && f < 74 ? 'senala' : null, pataAng: interpolate(f, [52, 58, 74], [-40, 18, 0], cl),
      boca: f > 66 ? 'abierta' : 'sonrisa', abre: f > 66 ? 0.6 : 0,
    });
    extra.push(<Sombra key="ps" x={bx} y={piso + 4} w={60} alto={piso - by} />, <Pelota key="pe" x={bx} y={by} r={34} giro={bg} />);
  } else if (accion === 'mariposa') {
    // una mariposa le revolotea alrededor; la sigue con los ojos, estira la pata y al final se le posa en la oreja
    const cx = W * 0.3 + S / 2;
    const cabezaY = piso - 0.6 * S;
    const posa = interpolate(f, [70, 84], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
    const vuelaYa = f > 118;
    const fx = cx + 190 * Math.cos(f / 13) + 40 * Math.sin(f / 5);
    const fy = cabezaY - 120 + 60 * Math.sin(f / 9);
    const ox = W * 0.3 + 286 * k, oy = piso - 330 * k; // punta de la oreja derecha
    let mx = fx + (ox - fx) * posa, my = fy + (oy - fy) * posa;
    if (vuelaYa) { const s2 = (f - 118) / 30; mx = ox + s2 * 300; my = oy - s2 * 260 + 30 * Math.sin(f / 4); }
    const dx = (mx - cx) / 200, dy = (my - cabezaY) / 200;
    Object.assign(p, {
      ojos: posa > 0.9 && !vuelaYa ? 'feliz' : 'grande', mirar: [Math.max(-7, Math.min(7, dx * 7)), Math.max(-7, Math.min(5, dy * 7))],
      cabeza: posa > 0.9 && !vuelaYa ? 8 : Math.max(-10, Math.min(10, dx * 8)), oreja: posa > 0.9 && !vuelaYa ? 6 * Math.sin(f / 3) : 0,
      pata: f > 36 && f < 66 ? 'saluda' : null, pataAng: -10 + 18 * Math.sin(f / 4),
      boca: posa > 0.9 && !vuelaYa ? 'abierta' : 'sonrisa', abre: 0.4, cola: 18 * Math.sin(f / 7),
    });
    extra.push(<Mariposa key="ma" x={mx} y={my} f={f} quieta={posa > 0.95 && !vuelaYa} />);
  } else if (accion === 'charco') {
    // salta a un charco: se prepara, cae con salpicón, y sigue chapoteando feliz
    const px = W * 0.3 + S * 0.5;
    const salto = interpolate(f, [10, 30], [0, 1], cl);
    x = W * 0.3 - S * 0.5 + salto * S * 0.5;
    alto = Math.sin(salto * Math.PI) * 150;
    const cae = f >= 30;
    const ch = cae ? (f - 30) % 22 : 0; // chapoteos
    const rebote = cae ? Math.max(0, Math.sin((ch / 22) * Math.PI)) * 30 : 0;
    alto += rebote;
    const agacha = f < 10 ? interpolate(f, [2, 10], [0, 0.14], cl) : f >= 30 && ch < 4 ? 0.16 * (1 - ch / 4) : 0;
    Object.assign(p, { squash: agacha - (salto > 0.2 && salto < 0.9 ? 0.06 : 0), ojos: cae ? 'feliz' : salto > 0 ? 'grande' : 'abierto', boca: cae ? 'abierta' : 'sonrisa', abre: cae ? 0.7 : 0,
      oreja: salto > 0 && !cae ? 12 : cae ? 6 * Math.sin(f / 2) : 0, cola: cae ? 30 * Math.sin(f / 2.2) : 10 * Math.sin(f / 6), pata: cae && ch < 12 ? 'saluda' : null, pataAng: 20 * Math.sin(f / 3) });
    extra.unshift(<svg key="ch" style={{ position: 'absolute', left: px - S * 0.75, top: piso - 40, overflow: 'visible' }} width={S * 1.5} height={80}>
      <ellipse cx={S * 0.75} cy={40} rx={S * 0.72} ry={30} fill="#6FA8DC" opacity={0.85} />
      <ellipse cx={S * 0.75} cy={36} rx={S * 0.55} ry={18} fill="#9CC8F0" opacity={0.7} />
      {[0, 1].map((k2) => { const r0 = cae ? ((f - 30 + k2 * 11) % 22) / 22 : 0; return <ellipse key={k2} cx={S * 0.75} cy={40} rx={S * 0.3 + r0 * S * 0.5} ry={10 + r0 * 18} fill="none" stroke="#fff" strokeWidth={3} opacity={cae ? 0.8 * (1 - r0) : 0} />; })}
    </svg>);
    if (cae) {
      for (let k2 = 0; k2 < 8; k2++) {
        const q = ch / 16; if (q > 1) continue;
        const ang = Math.PI * (0.12 + 0.76 * (k2 / 7)); const v = S * (0.45 + 0.25 * ((k2 * 37) % 5) / 5);
        const dx = Math.cos(ang) * v * q, dy = -Math.sin(ang) * v * q * 1.4 + 0.9 * S * q * q;
        extra.push(<div key={'g' + k2} style={{ position: 'absolute', left: px + dx - 9, top: piso - 20 + dy, width: 18, height: 24, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#9CC8F0', border: '3px solid #fff', opacity: 1 - q }} />);
      }
    }
  } else if (accion === 'lupa') {
    // detective: busca con la lupa de un lado al otro, se acerca, la encuentra (¡!) y salta contento
    const busca = f < 58;
    const barre = busca ? Math.sin(f / 7) : 0;
    const encuentra = interpolate(f, [58, 64], [0, 1], cl);
    const hop = f >= 64 && f < 84 ? Math.sin(((f - 64) / 20) * Math.PI) : 0;
    alto = hop * 70;
    const cx = W * 0.3 + S / 2, cabezaY = piso - 0.62 * S - alto;
    const lx = cx + 0.5 * S + barre * 0.07 * S, ly = cabezaY - 0.04 * S + barre * 0.04 * S - encuentra * 0.04 * S;
    Object.assign(p, {
      ojos: f >= 64 ? 'feliz' : busca ? 'medio' : 'grande', mirar: [busca ? 7 * barre : 6, 2], cabeza: busca ? 9 * barre : 4, ceja: busca ? 0.6 : 0,
      pata: 'senala', pataAng: busca ? -20 + 14 * barre : 10, oreja: f >= 58 ? 10 : 0, squash: f >= 84 && f < 90 ? 0.1 : -0.06 * hop,
      boca: f >= 58 ? 'abierta' : 'sonrisa', abre: f >= 58 ? 0.7 : 0, cola: f >= 58 ? 25 * Math.sin(f / 2.5) : 10 * Math.sin(f / 8),
    });
    const r = 0.13 * S;
    extra.push(
      <svg key="lu" style={{ position: 'absolute', left: lx - r * 2, top: ly - r * 2, overflow: 'visible', transform: `rotate(${barre * 10}deg)` }} width={r * 4} height={r * 4}>
        <line x1={r * 2 - r * 0.7} y1={r * 2 + r * 0.7} x2={r * 2 - r * 2.5} y2={r * 2 + r * 2.7} stroke={TIN} strokeWidth={r * 0.46} strokeLinecap="round" /><line x1={r * 2 - r * 0.75} y1={r * 2 + r * 0.75} x2={r * 2 - r * 2.45} y2={r * 2 + r * 2.65} stroke="#B07A45" strokeWidth={r * 0.24} strokeLinecap="round" /><circle cx={r * 2} cy={r * 2} r={r * 1.08} fill="none" stroke="#fff" strokeWidth={r * 0.14} />
        <circle cx={r * 2} cy={r * 2} r={r} fill="rgba(255,255,255,0.35)" stroke={TIN} strokeWidth={r * 0.2} />
        <path d={`M ${r * 1.5} ${r * 1.6} A ${r * 0.6} ${r * 0.6} 0 0 1 ${r * 2.2} ${r * 1.35}`} stroke="#fff" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" />
      </svg>,
    );
    if (f >= 58) {
      const e = interpolate(f, [58, 64], [0.2, 1], { ...cl, easing: Easing.out(Easing.back(3)) });
      extra.push(<div key="ex" style={{ position: 'absolute', left: cx - 40, top: cabezaY - 0.62 * S, width: 80, textAlign: 'center', transform: `scale(${e}) rotate(${8 * Math.sin(f / 3)}deg)`, fontFamily: 'Archivo', fontWeight: 900, fontSize: S * 0.3, color: SOL, WebkitTextStroke: `${S * 0.012}px ${TIN}` }}>!</div>);
    }
  }

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <Sombra x={x + S / 2} y={piso} w={S * 0.62} alto={alto} />
      <div style={{ position: 'absolute', left: x, top: piso - S - alto, transform: `scale(${entra})`, transformOrigin: '50% 100%' }}>
        <Gato p={p} S={S} />
      </div>
      {extra}
    </div>
  );
};
