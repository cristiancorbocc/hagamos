/**
 * Formato 15, n.º 4 — YouTube horizontal «La Boca», capítulo 2 de «Buenos Aires, barrio por barrio» (dueño 25/12/2026: «Dale, arrancá con La Boca»).
 * Reglas de Doc2/Doc3 (aprobados): un pico cada 5–8 s, cortes al pulso, remate y cierre corto.
 * Hilo conductor: ¿quién pintó La Boca? El medio pañuelo del principio se resuelve al final.
 * Datos y fuentes: remotion/moldes/piezas/youtube-04-la-boca.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { AlbusAccion } from './AlbusAnim';
import { Cortina } from './Cortina';
import { AperturaBoca } from './AperturaBoca';
import { Chapa, fila, Agua, Vapor, Bote, Transbordador, Nene, Pintor, Panuelo, Lata, Bandera, G, PALETAS, ROJO, AZUL, VERDE, CREMA } from './Boca';
import { Arbol, Farol } from './Dibujos';
import { albus2 } from './albusCanchero';
import BARRIOS from './barrios.json';
import wIntro from '../public/doc/w-intro.json';
import wDonde from '../public/doc/w-donde.json';
import h1 from '../public/doc/w-h1.json';
import h2 from '../public/doc/w-h2.json';
import h3 from '../public/doc/w-h3.json';
import h4 from '../public/doc/w-h4.json';
import h5 from '../public/doc/w-h5.json';
import p1 from '../public/doc/w-p1.json';
import p2 from '../public/doc/w-p2.json';
import p3 from '../public/doc/w-p3.json';
import p4 from '../public/doc/w-p4.json';
import p5 from '../public/doc/w-p5.json';
import wRemate from '../public/doc/w-remate.json';
import wCierre from '../public/doc/w-cierre.json';
import CRED from '../public/doc/creditos.json';

const NAR = '#ff4a1c', TIN = '#121212', SOL = '#ffc21a', F = 'Archivo';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
for (const w of [700, 800, 900]) loadFont({ family: F, url: staticFile(`archivo-${w}.woff2`), weight: String(w) });

type P = { t: number; d: number; w: string };
const FPS = 30;
const PAPEL = '#f6f5f2';
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const ent = (t: number, t0: number, d = 0.3) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EXPO });
const res = (t: number, t0: number, damping = 10) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping, stiffness: 260 } }));
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '');

/* ---------- línea de tiempo ---------- */
const BLOQUES: { k: string; v: P[]; antes: number }[] = [
  { k: 'intro', v: wIntro, antes: 0.25 }, { k: 'donde', v: wDonde, antes: 0.6 }, { k: 'h1', v: h1, antes: 1.45 }, { k: 'h2', v: h2, antes: 0.7 }, { k: 'h3', v: h3, antes: 1.45 }, { k: 'h4', v: h4, antes: 1.45 }, { k: 'h5', v: h5, antes: 1.45 },
  { k: 'p1', v: p1, antes: 1.2 }, { k: 'p2', v: p2, antes: 0.5 }, { k: 'p3', v: p3, antes: 0.5 }, { k: 'p4', v: p4, antes: 0.5 }, { k: 'p5', v: p5, antes: 0.5 }, { k: 'remate', v: wRemate, antes: 0.6 }, { k: 'cierre', v: wCierre, antes: 1.2 },
];
const bloque = (k: string) => BLOQUES.find((b) => b.k === k)!.v;
const palabra = (v: P[], w: string, n = 1) => {
  const p = v.filter((x) => (w.length <= 3 ? norm(x.w) === norm(w) : norm(x.w).startsWith(norm(w))))[n - 1];
  if (!p) throw new Error(`falta "${w}" #${n}`);
  return p.t;
};
const INICIO: Record<string, number> = {};
{
  let fin = 0;
  for (const b of BLOQUES) { INICIO[b.k] = fin + b.antes; const u = b.v[b.v.length - 1]; fin = INICIO[b.k] + u.t + u.d; }
}
export const DOC4_FIN = INICIO.cierre + wCierre[wCierre.length - 1].t + 3.2;
const en = (k: string, w: string, n = 1) => INICIO[k] + palabra(bloque(k), w, n);
const finBloque = (k: string) => { const v = bloque(k); const u = v[v.length - 1]; return INICIO[k] + u.t + u.d; };

/* ---------- música: un tema para la historia y otro para los planes (los dos a 120) ---------- */
const TR = [0, INICIO.h4 - 0.25, INICIO.p1 + p1[0].t];
const GOLPE = [0.337, 0.337 + 66, 0.267 + 32];
const ANTES = [0, 1, 1.6];
const seg = (t: number) => (t < TR[1] ? 0 : t < TR[2] ? 1 : 2);
const pulso = (t: number) => { const g = TR[seg(t)], b = 0.5; return g + Math.round((t - g) / b) * b; };
const alPulso = (t: number) => { const b = pulso(t); return Math.abs(b - t) < 0.2 ? b : t; };

/* ---------- el año ---------- */
const VIAJES = [
  { t: INICIO.h1 - 1.3, fin: INICIO.h1 + 0.35, de: 2026, a: 1850, txt: 'EL PUERTO', bg: TIN },
  { t: INICIO.h3 - 1.3, fin: INICIO.h3 + 0.35, de: 1850, a: 1905, txt: 'EL CLUB', bg: TIN },
  { t: INICIO.h4 - 1.3, fin: INICIO.h4 + 0.35, de: 1905, a: 1890, txt: 'EL CHICO DEL PAÑUELO', bg: TIN },
  { t: INICIO.h5 - 1.3, fin: INICIO.h5 + 0.1, de: 1890, a: 1959, txt: 'LA CALLE', bg: TIN },
  { t: INICIO.p1 - 1.1, fin: INICIO.p1 - 0.02, de: 1959, a: 2026, txt: '5 PLANES', bg: NAR },
];

/* ---------- planes ---------- */
const CAP = [
  { k: 'p1', n: 1, nombre: 'CAMINITO', sub: 'LA CALLE MUSEO', w: 'caminito' },
  { k: 'p2', n: 2, nombre: 'MUSEO QUINQUELA', sub: 'SU CASA Y SU TALLER', w: 'museo' },
  { k: 'p3', n: 3, nombre: 'LA BOMBONERA', sub: 'Y EL MUSEO DE LA PASIÓN BOQUENSE', w: 'bombonera' },
  { k: 'p4', n: 4, nombre: 'BANCHERO', sub: 'FUGAZZETA', w: 'banchero' },
  { k: 'p5', n: 5, nombre: 'LA USINA', sub: 'USINA DEL ARTE', w: 'usina' },
] as const;
const tNombre = (c: (typeof CAP)[number]) => en(c.k, c.w);

/* ---------- tomas (foto, palabra que la dispara, encuadre) ---------- */
type Toma = { t: number; src: string; foco?: string; zoom?: number; borrosa?: boolean };
const T = (k: string, w: string, src: string, o: Partial<Toma> = {}, n = 1): Toma => ({ t: alPulso(en(k, w, n) - 0.04), src, ...o });
const TOMAS: Toma[] = [
  { t: 0, src: 'cm4' },
  T('donde', 'por', 'bh1', { foco: '40% 55%' }),
  T('donde', 'entraban', 'hb18', { foco: '50% 50%' }),
  T('donde', 'con', 'hb4', { foco: '50% 60%' }),
  // el puerto
  T('h1', 'mediados', 'hb9'),
  T('h1', 'crece', 'hb18', { foco: '30% 50%', zoom: 1.25 }),
  T('h1', 'llegan', 'hb1', { foco: '60% 60%' }),
  // los bomberos
  T('h2', '1884', 'hb6', { foco: '60% 40%', zoom: 1.2 }),
  T('h2', 'incendio', 'hb11', { foco: '30% 40%', zoom: 1.35 }),
  T('h2', 'reunion', 'bo16', { foco: '50% 55%' }),
  T('h2', 'primeros', 'bo7', { foco: '50% 50%' }),
  // el club
  T('h3', 'hay', 'hb4', { foco: '40% 50%', zoom: 1.15 }),
  T('h3', 'pero', 'hb9', { foco: '60% 40%', zoom: 1.2 }),
  // Quinquela
  T('h4', 'despues', 'hb1', { foco: '40% 60%', zoom: 1.2 }),
  T('h4', 'pinta', 'qm9', { foco: '60% 45%' }),
  T('h4', 'barcos', 'hb9', { foco: '30% 40%', zoom: 1.3 }),
  T('h4', 'humo', 'hb18', { foco: '20% 40%', zoom: 1.6 }),
  T('h4', 'hombres', 'hb1', { foco: '80% 65%', zoom: 1.5 }),
  T('h4', 'es', 'qm16', { foco: '50% 25%' }),
  T('h4', 'expone', 'qm7', { foco: '80% 12%', zoom: 1.12 }),
  T('h4', 'gana', 'qm8', { foco: '80% 12%', borrosa: true }),
  // la calle
  { t: alPulso(INICIO.h5 - 0.3), src: 'cm4', foco: '50% 50%' },
  T('h5', 'cerca', 'hc4', { foco: '50% 45%' }),
  T('h5', 'via', 'hc4', { foco: '70% 60%', zoom: 1.35 }),
  T('h5', 'llena', 'hc2', { foco: '40% 55%' }),
  T('h5', 'quinquela', 'hc5', { foco: '50% 45%' }),
  T('h5', '1959', 'hc1', { foco: '50% 50%' }),
  T('h5', 'calle', 'cam', { foco: '50% 45%' }),
  T('h5', 'lleva', 'qm3', { foco: '50% 40%' }),
  T('h5', 'juan', 'qm5', { foco: '50% 60%', zoom: 1.2 }),
  T('h5', 'caminito', 'cam', { foco: '30% 45%', zoom: 1.2 }),
  // planes
  T('p1', 'caminito', 'cm2', { foco: '40% 45%' }),
  T('p1', '150', 'cm4', { foco: '50% 40%' }),
  T('p1', 'esculturas', 'cm5', { foco: '60% 40%' }),
  T('p1', 'gratis', 'cm1', { foco: '40% 50%' }),
  T('p1', 'curva', 'hc4', { foco: '60% 55%', zoom: 1.1 }),
  T('p2', 'museo', 'mqf', { foco: '50% 45%' }),
  T('p2', 'vivio', 'qm8', { foco: '80% 12%' }),
  T('p2', 'mirando', 'st7', { foco: '50% 40%' }),
  T('p3', 'bombonera', 'bom', { foco: '50% 45%' }),
  T('p3', 'museo', 'mus1'),
  T('p3', 'debajo', 'bom2'),
  T('p3', 'camisetas', 'mus2'),
  T('p3', 'elegi', 'bom3'),
  T('p4', 'banchero', 'ban', { foco: '50% 45%' }),
  T('p4', '1932', 'ban', { foco: '50% 30%', zoom: 1.3 }),
  T('p4', 'fugazzeta', 'fug', {}, 2),
  T('p4', 'nacio', 'fug2'),
  T('p4', 'quinquela', 'qm11', { foco: '50% 30%' }),
  T('p5', 'usina', 'us17', { foco: '50% 40%' }),
  T('p5', '1916', 'he7', { foco: '50% 45%' }),
  T('p5', 'hoy', 'usi2'),
  T('p5', 'muestras', 'usi3'),
  T('p5', 'propuestas', 'us17', { foco: '50% 40%', zoom: 1.15 }),
  { t: finBloque('p5') + 0.35, src: 'cm4', borrosa: true },
  T('remate', 'cuando', 'qm18', { foco: '50% 50%' }),
].sort((a, b) => a.t - b.t);

/* ---------- picos ---------- */
type Num = { t: number; valor: number; pre?: string; suf?: string; arriba: string; abajo?: string; bg: string; fg: string; lado: 'izq' | 'der'; ano?: boolean; dur?: number };
const N = (k: string, w: string, o: Omit<Num, 't'>, n = 1): Num => ({ t: alPulso(en(k, w, n) - 0.05), ...o });
const NUMS: Num[] = [
  N('h2', '1884', { valor: 1884, arriba: 'UN INCENDIO', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.8 }),
  N('h5', '1959', { valor: 1959, arriba: 'SE INAUGURA', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.7 }),
  N('p1', '150', { valor: 150, arriba: 'SON', suf: ' m', bg: TIN, fg: '#fff', lado: 'der', dur: 1.7 }),
  N('p4', '1932', { valor: 1932, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.7 }),
  N('p5', '1916', { valor: 1916, arriba: 'USINA ELÉCTRICA', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.9 }),
  N('remate', '1977', { valor: 1977, arriba: 'LA DESPEDIDA', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.9 }),
];
const L = (k: string, ws: [string, string, number?][], finEn: number) => ws.map(([w, txt, n]) => ({ t: alPulso(en(k, w, n ?? 1) - 0.03), txt, fin: finEn }));
const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...L('h4', [['madrid', 'MADRID'], ['paris', 'PARÍS'], ['nueva', 'NUEVA YORK']], en('h4', 'y', 4) - 0.05),
  ...L('p5', [['conciertos', 'CONCIERTOS'], ['muestras', 'MUESTRAS'], ['actividades', 'PARA CHICOS']], en('p5', 'propuestas') - 0.1),
];
const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('h2', 'primeros')), txt: 'LOS PRIMEROS DEL PAÍS', fin: finBloque('h2') + 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h3', 'mito')) - 0.1, txt: '¿MITO?', fin: en('h3', 'pero') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'benito')), txt: 'BENITO QUINQUELA MARTÍN', fin: en('h4', 'expone') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'pintura')), txt: '¿TE ACORDÁS?', fin: en('h5', 'cerca') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'via')), txt: 'UNA VÍA ABANDONADA', fin: en('h5', 'llena') - 0.05, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'recuperan')), txt: 'LOS VECINOS LA RECUPERAN', fin: en('h5', '1959') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'calle')), txt: 'CALLE MUSEO', fin: en('h5', 'lleva') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'filiberto')), txt: 'JUAN DE DIOS FILIBERTO', fin: en('h5', 'caminito') - 0.05, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'caminito')), txt: '«CAMINITO»', fin: en('h5', 'ese') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p1', 'gratis')), txt: 'GRATIS', fin: en('p1', 'y', 2) - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p3', 'debajo')), txt: 'DEBAJO DE UNA TRIBUNA', fin: en('p3', 'con') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p3', 'dia')), txt: 'ELEGÍ UN DÍA SIN PARTIDO', fin: finBloque('p3') + 0.3, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p4', 'nacio')), txt: 'LA FUGAZZETA NACIÓ ACÁ', fin: en('p4', 'quinquela') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p5', 'gratuitas')) - 0.3, txt: 'CON PROPUESTAS GRATIS', fin: finBloque('p5') + 0.3, bg: SOL, fg: TIN },
];

/* ---------- apertura ---------- */
const Apertura: React.FC<{ t: number }> = ({ t }) => (t > INICIO.donde + 0.25 ? null : (
  <AperturaBoca t={t} nombre="LA BOCA" capitulo={2} T={{ tango: en('intro', 'donde', 2), futbol: en('intro', 'futbol'), llegan: en('intro', 'aca'), casas: en('intro', 'levantaron'), rio: en('intro', 'rio'), chico: en('intro', 'un', 2), panuelo: en('intro', 'panuelo'),
    cambia: en('intro', 'cambiando'), titulo: en('intro', 'esto'), historia: en('intro', 'historia'), final: en('intro', 'final'), cinco: en('intro', 'cinco'), fin: INICIO.donde }} />
));

/** Viaje en el tiempo: los dígitos ruedan hasta el año del capítulo. */
const Viaje: React.FC<{ t: number }> = ({ t }) => {
  const v = VIAJES.find((x) => t >= x.t && t < x.fin);
  if (!v) return null;
  const p = interpolate(t, [v.t + 0.1, v.t + 1.05], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ano = v.de + (v.a - v.de) * p, llego = p >= 1;
  const sale = interpolate(t, [v.fin - 0.25, v.fin], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const g = res(t, v.t + 1.05, 9);
  const hoy = v.a === 2026;
  return (
    <AbsoluteFill style={{ background: llego ? (hoy ? NAR : SOL) : TIN, clipPath: `circle(${ent(t, v.t, 0.25) * 150 * (1 - sale)}% at 50% 50%)`, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {!llego && Array.from({ length: 26 }, (_, i) => { const k = ((i * 0.137 + (t - v.t) * 1.6 * (v.a < v.de ? -1 : 1)) % 1 + 1) % 1; return <div key={i} style={{ position: 'absolute', left: k * 2100 - 90, top: (i * 173) % 1080, width: 260, height: 6, borderRadius: 3, background: i % 3 ? 'rgba(255,255,255,0.22)' : SOL }} />; })}
      <div style={{ transform: `scale(${llego ? 1.25 - 0.25 * g : 1})` }}>
        {llego && hoy ? <div style={{ fontFamily: F, fontWeight: 900, fontSize: 460, lineHeight: 1, color: '#fff', letterSpacing: -20 }}>HOY</div> : <Rodillo valor={llego ? v.a : ano} digitos={4} size={430} color={llego ? TIN : '#fff'} />}
      </div>
      <div style={{ marginTop: 26, fontFamily: F, fontWeight: 900, fontSize: 80, letterSpacing: 2, color: llego && !hoy ? TIN : '#fff', opacity: llego ? 1 : 0 }}>{v.txt}</div>
    </AbsoluteFill>
  );
};

/** Dónde estamos: el año en la historia, el número de plan después. */
const Hud: React.FC<{ t: number }> = ({ t }) => {
  if (t < INICIO.h1 + 0.35 || (t > en('h5', 'ahora') - 0.1 && t < INICIO.p1) || t > INICIO.remate - 0.3 || VIAJES.some((v) => t >= v.t && t < v.fin)) return null;
  const plan = CAP.findLast((c) => t >= INICIO[c.k]);
  if (plan && t < tNombre(plan)) return null;
  const txt = plan ? `PLAN ${plan.n}/5` : t < INICIO.h2 - 0.2 ? 'SIGLO XIX' : t < INICIO.h3 - 1.3 ? '1884' : t < INICIO.h4 - 1.3 ? '1905' : t < INICIO.h5 - 1.3 ? 'QUINQUELA' : '1959';
  return (
    <div style={{ position: 'absolute', top: 26, left: 36, display: 'flex', alignItems: 'center', gap: 14, background: TIN, borderRadius: 12, padding: '7px 18px 9px', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: 22, color: SOL }}>LA BOCA</span>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: 36, lineHeight: 1, color: '#fff' }}>{txt}</span>
    </div>
  );
};

/** Animaciones dibujadas: fondo propio que tapa la foto y se va con un círculo. */
const Escena: React.FC<{ t: number; a: number; fin: number; bg: string; children: React.ReactNode }> = ({ t, a, fin, bg, children }) => {
  if (t < a || t > fin) return null;
  const e = ent(t, a, 0.35), s = interpolate(t, [fin - 0.22, fin], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ background: bg, clipPath: `circle(${e * (1 - s) * 125}% at 50% 50%)`, overflow: 'hidden' }}>{children}</AbsoluteFill>;
};
const Titulo: React.FC<{ children: React.ReactNode; color?: string; top?: number; size?: number }> = ({ children, color = '#fff', top = 110, size = 104 }) => (
  <div style={{ position: 'absolute', left: 120, right: 120, top, fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -4, color }}>{children}</div>
);

/*ESCENAS*/
/** Apertura de cada plan: el número llena la pantalla y entra el nombre de golpe. */
const Ruta: React.FC<{ t: number }> = ({ t }) => {
  const c = CAP.find((x) => t >= INICIO[x.k] - 0.1 && t < tNombre(x) + 1.35);
  if (!c) return null;
  const a = INICIO[c.k] - 0.1, nm = tNombre(c);
  const sale = interpolate(t, [nm + 1.0, nm + 1.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: 1 - sale, transform: `translateX(${-sale * 300}px)` }}>
      {t < nm ? <AbsoluteFill style={{ background: SOL, alignItems: 'center', justifyContent: 'center', paddingBottom: 90 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 60, color: TIN, letterSpacing: 6 }}>PLAN</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 640, lineHeight: 0.85, color: TIN, transform: `scale(${1.6 - 0.6 * ent(t, a, 0.35)})` }}>{c.n}</div>
      </AbsoluteFill> : (
        <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 120, paddingBottom: 60, background: 'linear-gradient(90deg, rgba(18,18,18,0.7), rgba(18,18,18,0) 85%)' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 1920, background: SOL, transform: `translateX(${interpolate(t, [nm, nm + 0.22], [0, 1920], { ...clamp, easing: Easing.in(Easing.cubic) })}px)` }} />
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 46, color: SOL, letterSpacing: 3, textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>PLAN {c.n} · {c.sub}</div>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: c.nombre.length > 13 ? 160 : c.nombre.length > 11 ? 178 : 250, lineHeight: 0.95, color: '#fff', letterSpacing: -10, whiteSpace: 'nowrap', textShadow: '0 12px 50px rgba(0,0,0,0.55)', transform: `scale(${1.3 - 0.3 * ent(t, nm, 0.35)})`, transformOrigin: 'left center' }}>{c.nombre}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Remate: qué plan es para vos y la respuesta a la pregunta del principio. */
const OPCIONES = [
  { cond: '¿CON CHICOS?', q: 'chicos', w: 'usina', nombre: 'LA USINA', src: 'us17' },
  { cond: '¿CON HAMBRE?', q: 'hambre', w: 'banchero', nombre: 'BANCHERO', src: 'fug' },
  { cond: '¿EN PAREJA?', q: 'pareja', w: 'museo', nombre: 'MUSEO + CAMINITO', src: 'cm5' },
  { cond: '¿FUTBOLERO?', q: 'futbolero', w: 'bombonera', nombre: 'LA BOMBONERA', src: 'bom' },
];
const Elegir: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.remate - 0.25, fin = en('remate', 'cuando') - 0.15;
  if (t < t0 || t > fin + 0.4) return null;
  return (
    <AbsoluteFill style={{ background: TIN, clipPath: `inset(${ent(t, fin, 0.35) * 100}% 0 ${(1 - ent(t, t0)) * 100}% 0)` }}>
      <div style={{ position: 'absolute', left: 110, top: 60, fontFamily: F, fontWeight: 900, fontSize: 92, color: '#fff', letterSpacing: -3 }}>¿Cuál es para vos<span style={{ color: NAR }}>?</span></div>
      {OPCIONES.map((o, i) => {
        const ts = alPulso(en('remate', o.q) - 0.2), tn = alPulso(en('remate', o.w) - 0.05);
        if (t < ts) return null;
        const e = ent(t, ts, 0.28), n = res(t, tn);
        return (
          <div key={o.w} style={{ position: 'absolute', left: 110, right: 110, top: 200 + i * 178, height: 160, borderRadius: 18, overflow: 'hidden', transform: `translateX(${(1 - e) * -1900}px)`, background: '#1f1f1f' }}>
            {t >= tn && <Img src={staticFile(`doc/${o.src}.jpg`)} style={{ position: 'absolute', left: 560, top: 0, height: '100%', width: 1140, objectFit: 'cover', opacity: Math.min(1, n), filter: 'saturate(1.15) brightness(0.8)', transform: `scale(${1.2 - 0.2 * n})` }} />}
            <div style={{ position: 'absolute', left: 560, top: 0, bottom: 0, width: 700, background: 'linear-gradient(90deg, #1f1f1f, rgba(31,31,31,0))' }} />
            <div style={{ position: 'absolute', left: 34, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: F, fontWeight: 900, fontSize: 60, color: SOL }}>{o.cond}</div>
            {t >= tn && <div style={{ position: 'absolute', left: 600, top: 0, bottom: 0, display: 'flex', alignItems: 'center', transform: `scale(${1.4 - 0.4 * n})`, transformOrigin: 'left center', fontFamily: F, fontWeight: 900, fontSize: 88, color: '#fff', letterSpacing: -3, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>{o.nombre}</div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
/** Remate: medio pañuelo → un barrio a todo color. */
const FIN_FILA = fila(-60, 6, 'fin', { p: 2, h: 420 });
const Final: React.FC<{ t: number }> = ({ t }) => {
  const c = alPulso(en('remate', 'ataud') - 0.1), a = alPulso(en('remate', 'llego') - 0.15), b = alPulso(en('remate', 'dejo') - 0.1), f = t * FPS;
  if (t < c || t > INICIO.cierre + 0.2) return null;
  const COL = [ROJO, '#ff7a2f', SOL, VERDE, '#3fa7d6', AZUL, '#7b4fa0'], p = ent(t, b, 0.7);
  return (
    <AbsoluteFill style={{ background: t < b ? '#17151b' : `linear-gradient(180deg, #3fa4de, #fff0c4)`, clipPath: `circle(${ent(t, c, 0.35) * 150}% at 50% 50%)`, overflow: 'hidden' }}>
      {t < a && <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>{COL.map((k, i) => { const w = interpolate(t, [c + 0.25 + i * 0.13, c + 0.75 + i * 0.13], [0, 1300], { ...clamp, easing: Easing.out(Easing.cubic) }); return <path key={k} d={`M310,${270 + i * 62} q${w / 4},${-26} ${w / 2},0 t${w / 2},0`} stroke={k} strokeWidth={58} fill="none" strokeLinecap="round" opacity={w > 5 ? 1 : 0} />; })}
        <text x={960} y={840} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={76} fill="#fff" opacity={ent(t, en('remate', 'el', 2) - 0.1)}>LO HABÍA PINTADO ÉL</text></svg>}
      {t >= a && t < b + 0.1 && <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><g transform={`translate(640 470) rotate(${-4 + 3 * Math.sin(f / 16)}) scale(${ent(t, a, 0.4)})`}><Panuelo f={f} s={1.7} /></g><text x={985} y={440} fontFamily={F} fontWeight={900} fontSize={86} fill="#fff">LLEGÓ CON</text><text x={985} y={560} fontFamily={F} fontWeight={900} fontSize={86} fill={SOL}>MEDIO PAÑUELO.</text></svg>}
      {t >= b && <><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><g transform={`translate(0 ${150 + 260 * (1 - p)})`}>{FIN_FILA.map((k, i) => <Chapa key={k.x} k={k} pinta={ent(t, b + 0.15 + i * 0.12, 0.7)} />)}<rect x={0} y={G} width={1920} height={400} fill="#4a4652" /></g><g transform={`translate(1500 ${G + 168}) scale(1)`}><Nene x={0} y={0} s={1.05} f={f} brazo={1} panuelo /></g></svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 170, lineHeight: 0.95, letterSpacing: -8, color: '#fff', textShadow: `0 8px 0 ${NAR}, 0 20px 50px rgba(0,0,0,0.35)`, transform: `scale(${1.4 - 0.4 * ent(t, b, 0.35)})` }}>UN BARRIO<br />A TODO COLOR</div></>}
    </AbsoluteFill>
  );
};
