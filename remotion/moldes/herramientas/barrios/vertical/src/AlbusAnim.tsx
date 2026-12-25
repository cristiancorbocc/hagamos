/**
 * Albus animado para las placas finales: una acción distinta por video, que sale del tema (dueño, 13/12).
 * Desde el 15/12/2026 es Albus 2.0 (dueño: «Me gustaría que lo animarás con esa actitud. Reemplazalo»): canchero,
 * pañuelo naranja al viento, no habla. Las acciones siguen escribiendo los parámetros de siempre (ojos, boca, pata…)
 * y `aDos` los traduce al dibujo nuevo: sonrisa → media sonrisa canchera, boca abierta → festejo, ojos grandes → ceja.
 * `gana` (festejo tipo Duolingo) y `llega` (entrada canchera) son las de actitud de marca.
 */
import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { albus2 } from './albusCanchero';

export type Accion = 'gana' | 'llega' | 'senala' | 'salta' | 'pelotita' | 'mariposa' | 'lupa' | 'charco' | 'baila' | 'moneda' | 'paraguas' | 'despertador' | 'estrella' | 'tren' | 'celular' | 'valija' | 'flor';
const SOMBRA = /<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SOL = '#FFC21A', NAR = '#FF4A1C', TIN = '#121212';

/** Traduce los parámetros de las acciones al Albus 2.0. */
function aDos(p: Record<string, unknown>, f: number): Record<string, unknown> {
  if (p.dos) return { viento: 0.55 + 0.4 * Math.sin(f / 4), ...p };
  const ojos = p.ojos as string | undefined, boca = p.boca as string | undefined;
  const cara = boca === 'abierta' ? 'gana' : ojos === 'grande' ? 'ceja' : ojos === 'cerrado' ? 'duerme' : 'canchero';
  const pata = p.pata as string | null | undefined;
  const brazos = pata === 'senala' ? 'senala' : pata === 'saluda' ? 'puno' : cara === 'gana' ? 'dosPunos' : 'cruzados';
  return { cara, brazos, brazoAng: pata === 'senala' ? (p.pataAng as number) ?? 0 : 0, squash: p.squash, cola: p.cola,
    cabeza: p.cabeza ?? -4, mirar: p.mirar, viento: 0.55 + 0.4 * Math.sin(f / 4) };
}
const Gato: React.FC<{ p: Record<string, unknown>; S: number; f: number }> = ({ p, S, f }) => (
  <svg viewBox="0 0 400 400" width={S} height={S} style={{ overflow: 'visible', display: 'block' }}
    dangerouslySetInnerHTML={{ __html: albus2(aDos(p, f)).replace(SOMBRA, '') }} />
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

  if (accion === 'gana') {
    // festejo tipo Duolingo: se agacha, salta con los dos puños arriba, cae aplastado y se cruza de brazos canchero
    const C = 60, q = f % C;
    const carga = interpolate(q, [0, 8, 12], [0, 0.16, 0], cl);
    const aire = q >= 12 && q < 34 ? Math.sin(((q - 12) / 22) * Math.PI) : 0;
    const cae = q >= 34 && q < 42 ? 0.14 * Math.sin(((q - 34) / 8) * Math.PI) : 0;
    alto = aire * 150;
    const arriba = q >= 10 && q < 44;
    Object.assign(p, { dos: true, cara: arriba ? 'gana' : 'canchero', brazos: arriba ? 'dosPunos' : 'cruzados', squash: carga + cae - 0.06 * aire,
      inclina: aire * 6 * Math.sin(f / 3), cola: 20 * Math.sin(f / 3), cabeza: arriba ? 4 * Math.sin(f / 2) : -4, viento: 0.6 + 0.4 * aire });
    if (arriba) for (let k2 = 0; k2 < 6; k2++) {
      const a = (k2 / 6) * Math.PI * 2 + 0.3, r0 = interpolate(q, [12, 30], [0.3, 1], cl), o = interpolate(q, [12, 18, 34, 44], [0, 1, 1, 0], cl);
      extra.push(<div key={'r' + k2} style={{ position: 'absolute', left: x + S / 2 + Math.cos(a) * S * 0.62 * r0 - 8, top: piso - S * 0.62 - alto + Math.sin(a) * S * 0.55 * r0 - 22,
        width: 16, height: 44, borderRadius: 8, background: k2 % 2 ? SOL : NAR, border: `3px solid ${TIN}`, opacity: o, transform: `rotate(${(a * 180) / Math.PI + 90}deg)` }} />);
    }
  } else if (accion === 'llega') {
    // entrada canchera: entra caminando con el pañuelo al viento, frena, se cruza de brazos, levanta la ceja y guiña
    const camina = interpolate(f, [0, 24], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
    x = -S + camina * (W * 0.3 + S);
    const paso = f < 24 ? Math.abs(Math.sin(f * 0.6)) : 0;
    alto = paso * 14;
    const frena = f >= 24 && f < 30 ? 0.08 * Math.sin(((f - 24) / 6) * Math.PI) : 0;
    const fase = (f - 30) % 60;
    const cara = f < 30 ? 'canchero' : fase < 22 ? 'ceja' : fase < 30 ? 'guino' : 'canchero';
    Object.assign(p, { dos: true, cara, brazos: f < 30 ? 'senala' : 'cruzados', brazoAng: f < 30 ? -30 + 20 * Math.sin(f / 2) : 0,
      squash: frena, inclina: f < 24 ? -6 : 0, cola: 16 * Math.sin(f / 4), cabeza: f < 30 ? -2 : -8, mirar: [6, 2], viento: f < 24 ? 1 : 0.5 + 0.3 * Math.sin(f / 5) });
  } else if (accion === 'senala') {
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
  } else if (accion === 'baila') {
    // baila swing al compás (124 bpm): se balancea de lado a lado, rebota en cada golpe, alterna la pata y suelta notas
    const B = 30 * 60 / 124, q = (f % B) / B, n = Math.floor(f / B);
    const lado = Math.sin((f / B) * Math.PI); // un vaivén por cada dos golpes
    const rebote = Math.sin(q * Math.PI);
    alto = rebote * 26;
    x = W * 0.3 + lado * 46;
    Object.assign(p, {
      squash: q < 0.15 ? 0.12 * (1 - q / 0.15) : -0.04 * rebote, cabeza: lado * 12, oreja: rebote * 10,
      ojos: 'feliz', boca: n % 4 === 3 ? 'abierta' : 'sonrisa', abre: 0.6, cola: 30 * Math.sin(f / 3),
      pata: n % 2 ? 'saluda' : 'senala', pataAng: (n % 2 ? 1 : -1) * 25 * rebote, mirar: [lado * 5, -2],
    });
    for (let k2 = 0; k2 < 4; k2++) {
      const t0 = k2 * B * 2, q2 = ((f - t0) % (B * 8)) / (B * 8);
      if (f < t0) continue;
      const nx = W * 0.3 + S * (0.7 + 0.25 * Math.sin(k2 * 2.1)) + Math.sin(q2 * 9 + k2) * 26, ny = piso - S * (0.9 + q2 * 0.9);
      extra.push(<div key={'n' + k2} style={{ position: 'absolute', left: nx, top: ny, fontFamily: 'Archivo', fontWeight: 900, fontSize: S * 0.17, color: k2 % 2 ? NAR : SOL,
        WebkitTextStroke: `${S * 0.008}px ${TIN}`, opacity: q2 < 0.1 ? q2 * 10 : 1 - Math.max(0, (q2 - 0.7) / 0.3), transform: `rotate(${15 * Math.sin(f / 6 + k2)}deg)` }}>{k2 % 2 ? '♫' : '♪'}</div>);
    }
  } else if (accion === 'moneda') {
    // tira una moneda A/B al aire una y otra vez, la sigue con la mirada y la ataja; nunca decide (eso lo hacés vos)
    const C = 34, q = (f % C) / C, n = Math.floor(f / C);
    const vuelo = Math.sin(q * Math.PI);
    const cx = W * 0.3 + S * 0.78, base = piso - S * 0.5;
    const my = base - vuelo * S * 0.95;
    const giro = q * Math.PI * 5 + n;
    const cara = Math.cos(giro) >= 0 ? 'A' : 'B';
    const sy = Math.max(0.08, Math.abs(Math.cos(giro)));
    const r = S * 0.11;
    Object.assign(p, { mirar: [5, -2 - vuelo * 5], cabeza: -vuelo * 8, ojos: vuelo > 0.6 ? 'grande' : 'feliz', boca: vuelo > 0.6 ? 'abierta' : 'sonrisa', abre: 0.5,
      pata: 'senala', pataAng: q < 0.15 || q > 0.85 ? 30 : -10, cola: 18 * Math.sin(f / 4), squash: q < 0.08 ? 0.08 : 0, oreja: vuelo * 8 });
    extra.push(<div key="mo" style={{ position: 'absolute', left: cx - r, top: my - r, width: r * 2, height: r * 2, borderRadius: '50%', background: cara === 'A' ? SOL : NAR,
      border: `${r * 0.16}px solid ${TIN}`, transform: `scaleY(${sy})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Archivo', fontWeight: 900, fontSize: r * 1.2, color: TIN, boxShadow: '0 6px 0 rgba(0,0,0,0.25)' }}>{sy > 0.35 ? cara : ''}</div>);
  } else if (accion === 'paraguas') {
    // paseo inglés: camina en el lugar con el paraguas abierto, lo gira de a ratos y saluda con la cabeza
    const paso = Math.sin(f / 6);
    const gira = (f % 90) < 20 ? ((f % 90) / 20) * Math.PI * 2 : 0;
    x = W * 0.3 + 18 * Math.sin(f / 24);
    alto = Math.abs(paso) * S * 0.04;
    Object.assign(p, { mirar: [3, -3], cabeza: 6 * Math.sin(f / 12), ojos: 'feliz', boca: 'sonrisa', pata: 'senala', pataAng: -62, cola: 10 * Math.sin(f / 6), oreja: 3 * paso });
    const ux = x + S * 0.6, uy = piso - S * 1.0 - alto, R = S * 0.5;
    const gajos = Array.from({ length: 6 }, (_, i) => { const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
      return <path key={i} d={`M0 0 L${(R * Math.cos(a0)).toFixed(1)} ${(R * 0.62 * Math.sin(a0)).toFixed(1)} Q${(R * 1.05 * Math.cos((a0 + a1) / 2)).toFixed(1)} ${(R * 0.75 * Math.sin((a0 + a1) / 2)).toFixed(1)} ${(R * Math.cos(a1)).toFixed(1)} ${(R * 0.62 * Math.sin(a1)).toFixed(1)} Z`}
        fill={(i + Math.floor(gira * 3 / Math.PI)) % 2 ? NAR : SOL} stroke={TIN} strokeWidth={5} />; });
    extra.push(<svg key="pa" width={R * 2.4} height={R * 2.6} style={{ position: 'absolute', left: ux - R * 1.2, top: uy - R * 0.9, overflow: 'visible', transform: `rotate(${-8 + 6 * Math.sin(f / 10)}deg)`, transformOrigin: '50% 35%' }}>
      <g transform={`translate(${R * 1.2} ${R * 0.9})`}>{gajos}
        <line x1={0} y1={0} x2={0} y2={R * 1.45} stroke={TIN} strokeWidth={7} strokeLinecap="round" />
        <path d={`M0 ${R * 1.45} q0 ${R * 0.22} ${-R * 0.2} ${R * 0.22} q${-R * 0.16} 0 ${-R * 0.16} ${-R * 0.14}`} fill="none" stroke={TIN} strokeWidth={7} strokeLinecap="round" />
        <circle cx={0} cy={-R * 0.66} r={6} fill={TIN} /></g></svg>);
  } else if (accion === 'despertador') {
    // el despertador suena y tiembla, Albus se sobresalta y lo apaga de un manotazo; vuelve a sonar (llegá temprano)
    const C = 60, q = f % C;
    const suena = q < 36;
    const golpe = q >= 36 && q < 42;
    const cx = W * 0.3 + S * 0.95, cy = piso - S * 0.2;
    const tiembla = suena ? 6 * Math.sin(f * 2.2) : 0;
    Object.assign(p, { mirar: [6, 1], cabeza: suena ? 4 * Math.sin(f * 1.3) : -4, ojos: suena ? 'grande' : 'feliz', boca: suena ? 'abierta' : 'sonrisa', abre: 0.6,
      pata: 'senala', pataAng: golpe ? 55 : suena ? -20 : 20, cola: suena ? 22 * Math.sin(f / 2) : 10 * Math.sin(f / 6), oreja: suena ? 10 : 0, squash: golpe ? 0.06 : 0 });
    const R = S * 0.2;
    extra.push(<svg key="de" width={R * 3.2} height={R * 3.2} style={{ position: 'absolute', left: cx - R * 1.6 + tiembla, top: cy - R * 1.9, overflow: 'visible', transform: `rotate(${suena ? 8 * Math.sin(f * 1.9) : 0}deg)` }}>
      <g transform={`translate(${R * 1.6} ${R * 1.6})`}>
        <circle cx={-R * 0.62} cy={-R * 0.92} r={R * 0.34} fill={NAR} stroke={TIN} strokeWidth={6} />
        <circle cx={R * 0.62} cy={-R * 0.92} r={R * 0.34} fill={NAR} stroke={TIN} strokeWidth={6} />
        <line x1={-R * 0.7} y1={R * 0.8} x2={-R * 0.95} y2={R * 1.2} stroke={TIN} strokeWidth={8} strokeLinecap="round" />
        <line x1={R * 0.7} y1={R * 0.8} x2={R * 0.95} y2={R * 1.2} stroke={TIN} strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={0} r={R} fill={SOL} stroke={TIN} strokeWidth={7} />
        <circle cx={0} cy={0} r={R * 0.78} fill="#fff" stroke={TIN} strokeWidth={3} />
        <line x1={0} y1={0} x2={0} y2={-R * 0.6} stroke={TIN} strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={0} x2={R * 0.42} y2={0} stroke={TIN} strokeWidth={6} strokeLinecap="round" />
        {suena && [-1, 1].map((k) => <path key={k} d={`M${k * R * 1.25} ${-R * 0.5} q${k * R * 0.3} ${R * 0.5} 0 ${R}`} fill="none" stroke={NAR} strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f)} />)}
      </g></svg>);
  } else if (accion === 'estrella' || accion === 'flor') {
    // flor: la misma jugada con una flor de jacarandá que cae girando (17/12/2026)
    // cae una estrella Michelin, Albus la sigue con la mirada, la ataja con la pata y brilla; cae otra
    const C = 46, q = (f % C) / C, n = Math.floor(f / C);
    const cx = W * 0.3 + S * 0.86, ataja = 0.62;
    const cae = Math.min(1, q / ataja);
    const sy = piso - S * 2.1 + Math.pow(cae, 2) * S * 1.05;
    const tomada = q >= ataja;
    const brillo = tomada ? interpolate(q, [ataja, ataja + 0.12, 1], [0, 1, 0], cl) : 0;
    Object.assign(p, { mirar: [5, tomada ? -2 : -7 + cae * 5], cabeza: tomada ? 6 : -8 + cae * 8, ojos: tomada ? 'feliz' : 'grande', boca: tomada ? 'sonrisa' : 'abierta', abre: 0.5,
      pata: 'senala', pataAng: tomada ? -70 : -30 - cae * 30, cola: tomada ? 24 * Math.sin(f / 2.5) : 10 * Math.sin(f / 6), oreja: tomada ? 8 : 0, squash: q >= ataja && q < ataja + 0.08 ? 0.07 : 0 });
    const R = S * 0.13, giro = tomada ? 0 : q * 400 + n * 40;
    const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.45 : R; return (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }).join(' ');
    extra.push(<svg key="es" width={R * 4} height={R * 4} style={{ position: 'absolute', left: cx - R * 2, top: sy - R * 2, overflow: 'visible', transform: `rotate(${giro}deg) scale(${1 + brillo * 0.35})` }}>
      <g transform={`translate(${R * 2} ${R * 2})`}>
        {brillo > 0 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={Math.cos(a) * R * 1.2} y1={Math.sin(a) * R * 1.2} x2={Math.cos(a) * R * (1.2 + brillo)} y2={Math.sin(a) * R * (1.2 + brillo)} stroke={SOL} strokeWidth={7} strokeLinecap="round" opacity={brillo} />; })}
        {accion === 'flor'
          ? <>{[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, x = Math.cos(a) * R * 0.5, y = Math.sin(a) * R * 0.5; return <ellipse key={i} cx={x} cy={y} rx={R * 0.46} ry={R * 0.36} transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} fill="#8f6fd6" stroke={TIN} strokeWidth={6} />; })}<circle r={R * 0.22} fill="#f3e9ff" stroke={TIN} strokeWidth={5} /></>
          : <polygon points={pts} fill={NAR} stroke={TIN} strokeWidth={7} strokeLinejoin="round" />}
      </g></svg>);
  } else if (accion === 'tren') {
    // Albus maneja la locomotora de un tren: cabina con techo, chimenea con humo, vagón atrás, ruedas y vías que corren
    const bob = 3 * Math.sin(f * 0.9);
    x = W * 0.36; alto = S * 0.2 - bob;
    Object.assign(p, { mirar: [5, -1], cabeza: 5 * Math.sin(f / 7), ojos: 'feliz', boca: 'sonrisa', pata: 'senala', pataAng: -62 + 16 * Math.sin(f / 3.2), oreja: 4 * Math.sin(f / 4) });
    const cab0 = x - S * 0.02, cab1 = x + S * 1.02, pared = piso - S * 0.46 + bob, techo = piso - S * 1.36 + bob, base = piso - S * 0.08 + bob;
    const loc1 = cab1 + S * 0.95, cuerpo = piso - S * 0.62 + bob, chx = cab1 + S * 0.62;
    const vag0 = cab0 - S * 0.92;
    const corre = (f * 14) % 90;
    const rueda = (cx: number, r: number, k: number) => { const ang = (f * 22) % 360; return <g key={k} transform={`translate(${cx} ${base + 6})`}>
      <circle r={r} fill={TIN} /><circle r={r * 0.45} fill={SOL} />
      <line x1={0} y1={0} x2={Math.cos((ang * Math.PI) / 180) * r * 0.8} y2={Math.sin((ang * Math.PI) / 180) * r * 0.8} stroke={SOL} strokeWidth={6} strokeLinecap="round" /></g>; };
    extra.push(<svg key="tr" width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <line x1={0} y1={piso + 8} x2={W} y2={piso + 8} stroke={TIN} strokeWidth={8} />
      {Array.from({ length: 16 }, (_, n) => <rect key={n} x={n * 90 - corre} y={piso + 12} width={46} height={12} rx={4} fill={TIN} opacity={0.55} />)}
      <rect x={vag0} y={pared - S * 0.1} width={S * 0.84} height={base - pared + S * 0.1} rx={18} fill={SOL} stroke={TIN} strokeWidth={8} />
      <rect x={vag0 + S * 0.12} y={pared + S * 0.02} width={S * 0.6} height={S * 0.16} rx={8} fill={TIN} opacity={0.85} />
      <line x1={vag0 + S * 0.84} y1={base - S * 0.12} x2={cab0} y2={base - S * 0.12} stroke={TIN} strokeWidth={8} />
      <rect x={loc1 - S * 0.95} y={cuerpo} width={S * 0.95} height={base - cuerpo} rx={20} fill={NAR} stroke={TIN} strokeWidth={8} />
      <rect x={chx - S * 0.1} y={cuerpo - S * 0.3} width={S * 0.2} height={S * 0.32} rx={6} fill={TIN} />
      <rect x={chx - S * 0.15} y={cuerpo - S * 0.36} width={S * 0.3} height={S * 0.09} rx={6} fill={TIN} />
      <circle cx={loc1 - S * 0.02} cy={cuerpo + S * 0.16} r={S * 0.07} fill={SOL} stroke={TIN} strokeWidth={6} />
      <path d={`M${loc1} ${base - S * 0.05} L${loc1 + S * 0.16} ${base + 10} L${loc1} ${base + 10} Z`} fill={TIN} />
      <rect x={cab0} y={pared} width={cab1 - cab0} height={base - pared} rx={14} fill={NAR} stroke={TIN} strokeWidth={8} />
      <rect x={cab0 + 14} y={pared + 20} width={cab1 - cab0 - 28} height={14} rx={7} fill={SOL} />
      <rect x={cab0 - 4} y={techo + S * 0.06} width={14} height={pared - techo - S * 0.06} fill={TIN} />
      <rect x={cab1 - 10} y={techo + S * 0.06} width={14} height={pared - techo - S * 0.06} fill={TIN} />
      <rect x={cab0 - S * 0.08} y={techo} width={cab1 - cab0 + S * 0.16} height={S * 0.1} rx={12} fill={TIN} />
      {[0, 1, 2].map((n) => { const q = ((f + n * 14) % 42) / 42; return <circle key={'h' + n} cx={chx - q * S * 0.7} cy={cuerpo - S * 0.4 - q * S * 0.55} r={S * (0.07 + q * 0.12)} fill="#fff" opacity={0.8 * (1 - q)} />; })}
      {[rueda(vag0 + S * 0.2, S * 0.09, 1), rueda(vag0 + S * 0.64, S * 0.09, 2), rueda(cab0 + S * 0.3, S * 0.13, 3), rueda(cab1 + S * 0.15, S * 0.13, 4), rueda(loc1 - S * 0.22, S * 0.13, 5)]}
    </svg>);
  } else if (accion === 'celular') {
    // Albus sostiene un celular, lo toca con la pata y salen tres tarjetitas de planes (el producto)
    const C = 54, q = f % C;
    const toca = q >= 10 && q < 16;
    Object.assign(p, { mirar: [4, 4], cabeza: 6 + 3 * Math.sin(f / 9), ojos: q > 20 && q < 44 ? 'grande' : 'feliz', boca: q > 20 && q < 44 ? 'abierta' : 'sonrisa', abre: 0.5,
      pata: 'senala', pataAng: toca ? 20 : -10 + 6 * Math.sin(f / 4), cola: 16 * Math.sin(f / 4), oreja: q > 20 && q < 44 ? 8 : 0, squash: toca ? 0.04 : 0 });
    const cx = x + S * 0.9, cy = piso - S * 0.62;
    const pw = S * 0.34, ph = S * 0.6;
    extra.push(<svg key="ce" width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <g transform={`rotate(-8 ${cx} ${cy})`}>
        <rect x={cx - pw / 2} y={cy - ph / 2} width={pw} height={ph} rx={pw * 0.18} fill={TIN} />
        <rect x={cx - pw / 2 + 7} y={cy - ph / 2 + 7} width={pw - 14} height={ph - 14} rx={pw * 0.13} fill="#f6f3ee" />
        <path d={`M${cx - 14} ${cy - ph / 2 + 22} h28`} stroke={NAR} strokeWidth={8} strokeLinecap="round" />
        {toca && <circle cx={cx} cy={cy + 8} r={10 + (q - 10) * 5} fill="none" stroke={NAR} strokeWidth={5} opacity={1 - (q - 10) / 6} />}
      </g>
      {[0, 1, 2].map((k) => { const d = 18 + k * 6; if (q < d || q > 50) return null; const u = Math.min(1, (q - d) / 8); const o = q > 44 ? 1 - (q - 44) / 6 : 1;
        return <g key={k} opacity={o} transform={`translate(${cx + (k - 1) * S * 0.42 * u} ${cy - ph / 2 - 30 - u * S * 0.45 - k * 4}) scale(${0.3 + 0.7 * u})`}>
          <rect x={-46} y={-30} width={92} height={60} rx={12} fill={k === 1 ? SOL : '#fff'} stroke={TIN} strokeWidth={5} />
          <rect x={-32} y={-16} width={64} height={9} rx={4} fill={NAR} /><rect x={-32} y={2} width={44} height={8} rx={4} fill={TIN} opacity={0.5} /></g>; })}
    </svg>);
  } else if (accion === 'valija') {
    // Albus se va de escapada: camina con su valija de rueditas (con calcos) y saluda; arriba cruza un avioncito
    const paso = Math.sin(f * 0.55);
    x = W * 0.22; alto = Math.abs(paso) * 10;
    Object.assign(p, { mirar: [6, 0], cabeza: 4 * paso, ojos: 'feliz', boca: 'sonrisa', pata: 'senala', pataAng: -70 + 22 * Math.sin(f / 3), cola: 18 * Math.sin(f / 3.5), oreja: 3 * paso, squash: 0.03 * Math.abs(paso) });
    const vx = x + S * 1.08, vb = piso - 4, vh = S * 0.62, vw = S * 0.46;
    const giro = (f * 18) % 360;
    const ax = interpolate(f, [6, 70], [-140, W + 140], cl), ay = H * 0.16 + 18 * Math.sin(f / 6);
    extra.push(<svg key="va" width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <path d={`M${ax - 40} ${ay} L${Math.max(0, ax - 520)} ${ay + 24}`} stroke={TIN} strokeWidth={5} strokeDasharray="16 14" strokeLinecap="round" opacity={0.4} />
      <g transform={`translate(${ax} ${ay}) rotate(-6)`}>
        <path d="M-46 0 L40 -6 Q56 -2 40 6 L-46 4 Z" fill="#fff" stroke={TIN} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-4 -2 L-26 -34 L-12 -34 L16 -3 Z M-4 4 L-22 30 L-9 30 L14 5 Z" fill={NAR} stroke={TIN} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-44 0 L-54 -18 L-44 -18 L-34 -2 Z" fill={NAR} stroke={TIN} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <g transform={`rotate(${4 * paso} ${vx} ${vb})`}>
        <path d={`M${vx - vw * 0.18} ${vb - vh} V${vb - vh - S * 0.28} H${vx + vw * 0.18} V${vb - vh}`} fill="none" stroke={TIN} strokeWidth={9} strokeLinejoin="round" />
        <rect x={vx - vw / 2} y={vb - vh} width={vw} height={vh - S * 0.06} rx={18} fill={SOL} stroke={TIN} strokeWidth={8} />
        <line x1={vx - vw * 0.2} y1={vb - vh + 16} x2={vx - vw * 0.2} y2={vb - S * 0.1} stroke={TIN} strokeWidth={6} opacity={0.35} />
        <line x1={vx + vw * 0.2} y1={vb - vh + 16} x2={vx + vw * 0.2} y2={vb - S * 0.1} stroke={TIN} strokeWidth={6} opacity={0.35} />
        <circle cx={vx - vw * 0.05} cy={vb - vh * 0.62} r={S * 0.07} fill={NAR} stroke={TIN} strokeWidth={4} />
        <rect x={vx + vw * 0.02} y={vb - vh * 0.38} width={S * 0.13} height={S * 0.08} rx={6} fill="#fff" stroke={TIN} strokeWidth={4} transform={`rotate(-12 ${vx} ${vb - vh * 0.35})`} />
        {[vx - vw * 0.3, vx + vw * 0.3].map((cx, n) => <g key={n} transform={`translate(${cx} ${vb - S * 0.03}) rotate(${giro})`}><circle r={S * 0.05} fill={TIN} /><line x1={0} y1={0} x2={S * 0.035} y2={0} stroke={SOL} strokeWidth={4} /></g>)}
      </g>
    </svg>);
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
        <Gato p={p} S={S} f={f} />
      </div>
      {extra}
    </div>
  );
};
