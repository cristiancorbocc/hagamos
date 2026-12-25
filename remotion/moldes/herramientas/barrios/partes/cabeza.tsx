/**
 * Formato 15, n.º 3 — YouTube horizontal «San Telmo», capítulo 1 de «Buenos Aires, barrio por barrio» (dueño 25/12/2026: «Hacelo para hoy»).
 * Reglas de Doc2/Doc3 (aprobados): un pico cada 5–8 s, cortes al pulso, remate y cierre corto.
 * Hilo conductor: el año. La historia viaja de 1816 a 1970 y los cinco planes son «HOY».
 * Datos y fuentes: remotion/moldes/piezas/youtube-03-san-telmo.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { AlbusAccion } from './AlbusAnim';
import { Cortina } from './Cortina';
import { AperturaBarrio } from './AperturaBarrio';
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
  { k: 'intro', v: wIntro, antes: 0.25 }, { k: 'donde', v: wDonde, antes: 0.6 }, { k: 'h1', v: h1, antes: 1.45 }, { k: 'h2', v: h2, antes: 0.45 }, { k: 'h3', v: h3, antes: 1.45 }, { k: 'h4', v: h4, antes: 1.45 }, { k: 'h5', v: h5, antes: 1.45 },
  { k: 'p1', v: p1, antes: 1.2 }, { k: 'p2', v: p2, antes: 0.5 }, { k: 'p3', v: p3, antes: 0.5 }, { k: 'p4', v: p4, antes: 0.5 }, { k: 'p5', v: p5, antes: 0.5 }, { k: 'remate', v: wRemate, antes: 0.6 }, { k: 'cierre', v: wCierre, antes: 1.2 },
];
const bloque = (k: string) => BLOQUES.find((b) => b.k === k)!.v;
const palabra = (v: P[], w: string, n = 1) => {
  const p = v.filter((x) => norm(x.w).startsWith(norm(w)))[n - 1];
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
  { t: INICIO.h1 - 1.3, fin: INICIO.h1 + 0.35, de: 2026, a: 1816, txt: 'LA PLAZA', bg: TIN },
  { t: INICIO.h3 - 1.3, fin: INICIO.h3 + 1.15, de: 1816, a: 1871, txt: 'LA EPIDEMIA', bg: TIN },
  { t: INICIO.h4 - 1.3, fin: INICIO.h4 + 0.35, de: 1871, a: 1970, txt: 'LA IDEA', bg: TIN },
  { t: INICIO.h5 - 1.3, fin: INICIO.h5 + 0.35, de: 1970, a: 1985, txt: 'LA SORPRESA', bg: TIN },
  { t: INICIO.p1 - 1.1, fin: INICIO.p1 - 0.02, de: 1985, a: 2026, txt: '5 PLANES', bg: NAR },
];

/* ---------- planes ---------- */
const CAP = [
  { k: 'p1', n: 1, nombre: 'MAFALDA', sub: 'PASEO DE LA HISTORIETA', w: 'mafalda' },
  { k: 'p2', n: 2, nombre: 'EL MERCADO', sub: 'MERCADO DE SAN TELMO', w: 'mercado' },
  { k: 'p3', n: 3, nombre: 'EL FEDERAL', sub: 'BAR NOTABLE', w: 'federal' },
  { k: 'p4', n: 4, nombre: 'PARQUE LEZAMA', sub: 'Y EL MUSEO HISTÓRICO NACIONAL', w: 'parque' },
  { k: 'p5', n: 5, nombre: 'LA FERIA', sub: 'LOS DOMINGOS', w: 'feria' },
] as const;
const tNombre = (c: (typeof CAP)[number]) => en(c.k, c.w);

/* ---------- tomas (foto, palabra que la dispara, encuadre) ---------- */
type Toma = { t: number; src: string; foco?: string; zoom?: number; borrosa?: boolean };
const T = (k: string, w: string, src: string, o: Partial<Toma> = {}, n = 1): Toma => ({ t: alPulso(en(k, w, n) - 0.04), src, ...o });
const TOMAS: Toma[] = [
  { t: 0, src: 'x21' },
  // dónde queda
  T('donde', 'nombre', 'igl', { foco: '50% 25%' }),
  T('donde', 'patrono', 'igl', { foco: '50% 45%', zoom: 1.25 }),
  // 1816
  T('h1', 'plaza', 'pl3', { foco: '50% 60%' }),
  T('h1', 'colonia', 'vista', { foco: '50% 90%' }),
  T('h1', 'carretas', 'vista', { foco: '8% 95%', zoom: 1.3 }),
  T('h1', 'septiembre', 'pl1'),
  T('h1', 'anunciaron', 'pl7', { foco: '30% 70%', zoom: 1.2 }),
  T('h1', 'independencia', 'cong', { foco: '50% 70%' }),
  T('h1', 'tucuman', 'cind'),
  // Casa Mínima
  { t: alPulso(INICIO.h2 - 0.3), src: 'st13', foco: '30% 70%', zoom: 1.2 },
  T('h2', 'pasaje', 'pa8'),
  T('h2', 'minima', 'wt2', { foco: '50% 72%' }),
  T('h2', 'leyenda', 'pa4', { foco: '50% 60%' }),
  T('h2', 'esclavo', 'pa7', { foco: '50% 60%' }),
  T('h2', 'pero', 'pa1', { foco: '50% 40%' }),
  T('h2', 'catastro', 'plano', { foco: '55% 50%', zoom: 1.15 }),
  // 1871
  T('h3', 'epidemia', 'fa', { foco: '50% 30%' }),
  T('h3', 'personas', 'fa', { foco: '50% 88%', zoom: 1.1 }),
  T('h3', 'nadie', 'mq2'),
  T('h3', 'familias', 'st4', { foco: '50% 35%' }),
  T('h3', 'casonas', 'x20', { zoom: 1.2, foco: '60% 40%' }),
  T('h3', 'alquilan', 'st8', { foco: '55% 60%' }),
  T('h3', 'inmigrantes', 'x5'),
  T('h3', 'conventillos', 'x5', { borrosa: true }),
  // 1970
  T('h4', 'mismo', 'pa7', { foco: '30% 40%', zoom: 1.25 }),
  T('h4', 'idea', 'x18', { zoom: 1.3, foco: '20% 60%' }),
  T('h4', 'cosas', 'mk4', { foco: '50% 45%' }),
  T('h4', 'casa', 'x14'),
  T('h4', 'mas', 'pl9', { borrosa: true }),
  // 1985
  T('h5', 'sorpresa', 'zan', { foco: '50% 30%' }),
  T('h5', 'casa', 'zan', { foco: '50% 62%', zoom: 1.1 }),
  T('h5', 'restaurante', 'x5'),
  T('h5', 'casa', 'zan', { foco: '50% 40%', borrosa: true }, 2),
  T('h5', 'zanjon', 'zan', { foco: '50% 45%' }),
  T('h5', 'ahora', 'x21', { zoom: 1.15 }),
  T('h4', 'nacio', 'ct1'),
  // planes
  T('p1', 'mafalda', 'maf', { foco: '50% 90%' }),
  T('p1', 'defensa', 'maf', { foco: '50% 35%' }),
  T('p1', 'paseo', 'luz', { foco: '40% 60%' }),
  T('p1', 'gratis', 'maf', { foco: '50% 90%', zoom: 1.06 }),
  T('p2', 'mercado', 'mk11', { foco: '60% 40%' }),
  T('p2', '1897', 'mk5'),
  T('p2', 'inmigrantes', 'sm2'),
  T('p2', 'mira', 'mk14'),
  T('p2', 'hierro', 'mk7'),
  T('p3', 'federal', 'fe1', { foco: '50% 35%' }),
  T('p3', 'antes', 'fe3', { foco: '50% 65%' }),
  T('p3', 'conserva', 'fe2', { foco: '50% 45%' }),
  T('p3', 'publicidades', 'fe2', { foco: '50% 12%', zoom: 1.5 }),
  T('p4', 'parque', 'le5', { foco: '50% 60%' }),
  T('p4', 'historico', 'mhn1', { foco: '50% 45%' }),
  T('p4', 'guarda', 'mhn3', { foco: '50% 60%' }),
  T('p4', 'belgrano', 'belg', { foco: '50% 22%' }),
  T('p4', 'aparecio', 'le11', { borrosa: true }),
  T('p5', 'feria', 'ct1', { foco: '50% 60%', zoom: 1.12 }),
  T('p5', 'antiguedades', 'mk4', { foco: '30% 35%', zoom: 1.2 }),
  T('p5', 'musica', 'x16'),
  T('p5', 'tango', 'x12', { foco: '50% 40%', zoom: 1.1 }),
  T('p5', 'plaza', 'pl11', { zoom: 1.1 }),
  { t: finBloque('p5') + 0.35, src: 'x21', borrosa: true },
].sort((a, b) => a.t - b.t);

/* ---------- picos ---------- */
type Num = { t: number; valor: number; pre?: string; suf?: string; arriba: string; abajo?: string; bg: string; fg: string; lado: 'izq' | 'der'; ano?: boolean; dur?: number };
const N = (k: string, w: string, o: Omit<Num, 't'>, n = 1): Num => ({ t: alPulso(en(k, w, n) - 0.05), ...o });
const NUMS: Num[] = [
  N('p2', '1897', { valor: 1897, arriba: 'ABRIÓ EN', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.7 }),
  N('p4', '1812', { valor: 1812, arriba: 'CON BELGRANO', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.5 }),
];
const L = (k: string, ws: [string, string, number?][], finEn: number) => ws.map(([w, txt, n]) => ({ t: alPulso(en(k, w, n ?? 1) - 0.03), txt, fin: finEn }));
const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...L('p3', [['sifones', 'SIFONES'], ['botellas', 'BOTELLAS'], ['publicidades', 'PUBLICIDADES']], finBloque('p3') + 0.2),
];
const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('donde', 'san', 2)), txt: 'SAN PEDRO GONZÁLEZ TELMO', fin: en('donde', 'patrono') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('donde', 'patrono')), txt: 'PATRONO DE LOS NAVEGANTES', fin: en('donde', 'porque') - 0.15, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'casa')), txt: 'UNA CASA ABANDONADA', fin: en('h5', 'para') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'restaurante')), txt: 'QUERÍA UN RESTAURANTE', fin: en('h5', 'saca') - 0.15, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'zanjon')), txt: 'EL ZANJÓN DE GRANADOS', fin: en('h5', 'ahora') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h1', 'esta')), txt: 'ACÁ LO ANUNCIARON', fin: en('h1', 'independencia') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('h1', 'declarado')), txt: 'TUCUMÁN, 9 DE JULIO DE 1816', fin: finBloque('h1') + 0.2, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h2', 'leyenda')), txt: 'LA LEYENDA', fin: en('h2', 'esclavo') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h2', 'catastro')), txt: 'LO QUE DICE EL CATASTRO', fin: en('h2', 'era') - 0.2, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h3', 'mosquito')), txt: 'LA TRANSMITÍA UN MOSQUITO', fin: en('h3', 'familias') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'nacio')), txt: 'ASÍ NACIÓ LA FERIA', fin: finBloque('h4') + 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p1', 'defensa')), txt: 'DEFENSA Y CHILE', fin: en('p1', 'ahi') - 0.05, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p1', 'gratis')), txt: 'GRATIS · IDEAL CON CHICOS', fin: finBloque('p1') + 0.25, bg: SOL, fg: TIN },
  { t: alPulso(en('p2', 'mira')), txt: '↑ MIRÁ PARA ARRIBA', fin: en('p2', 'hierro') + 0.2, bg: SOL, fg: TIN },
  { t: alPulso(en('p2', 'original')) - 0.1, txt: 'HIERRO ORIGINAL', fin: finBloque('p2') + 0.3, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p3', 'almacen')), txt: 'ANTES, UN ALMACÉN', fin: en('p3', 'conserva') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p5', 'tango')), txt: 'TANGO EN PLAZA DORREGO', fin: en('p5', 'donde') + 0.3, bg: TIN, fg: '#fff' },
];

/* ---------- apertura ---------- */
const Apertura: React.FC<{ t: number }> = ({ t }) => (t > INICIO.donde + 0.25 ? null : (
  <AperturaBarrio t={t} nombre="SAN TELMO" capitulo={1} lugar="Plaza Dorrego" fecha="Septiembre de 1816" T={{ tango: en('intro', 'donde'), casonas: en('intro', 'estas'), partida: en('intro', 'hasta'), plaza: en('intro', 'esta', 2),
    secretoCasa: en('intro', 'debajo'), secreto: en('intro', 'secreto'), titulo: en('intro', 'esto'), historia: en('intro', 'historia'), final: en('intro', 'final'), cinco: en('intro', 'cinco'), fin: INICIO.donde }} />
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
  if (t < INICIO.h1 + 0.35 || (t > en('h5', 'ahora') && t < INICIO.p1) || t > INICIO.remate - 0.3 || VIAJES.some((v) => t >= v.t && t < v.fin)) return null;
  const plan = CAP.findLast((c) => t >= INICIO[c.k]);
  if (plan && t < tNombre(plan)) return null;
  const txt = plan ? `PLAN ${plan.n}/5` : t < INICIO.h2 - 0.2 ? '1816' : t < INICIO.h3 - 1.3 ? 'CASA MÍNIMA' : t < INICIO.h4 - 1.3 ? '1871' : t < INICIO.h5 - 1.3 ? '1970' : '1985';
  return (
    <div style={{ position: 'absolute', top: 26, left: 36, display: 'flex', alignItems: 'center', gap: 14, background: TIN, borderRadius: 12, padding: '7px 18px 9px', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: 22, color: SOL }}>SAN TELMO</span>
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

/** 1816: las carretas paran en el Alto, cruzan el arroyo y llegan al centro. */
const Carretas: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h1', 'ahi') - 0.1), cruza = en('h1', 'cruzar') - 0.1, llega = en('h1', 'centro'), fin = en('h1', 'septiembre') - 0.05;
  const x = t < cruza ? interpolate(t, [a, en('h1', 'antes') - 0.1], [-300, 470], { ...clamp, easing: Easing.out(Easing.cubic) }) : interpolate(t, [cruza, llega + 0.2], [470, 1180], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const enRio = interpolate(x, [690, 830, 960, 1100], [0, 1, 1, 0], clamp), rot = x * 1.1, mueve = t < cruza ? t < en('h1', 'antes') : t < llega + 0.2;
  const Rueda = ({ cx, r }: { cx: number; r: number }) => <g transform={`translate(${cx} 0) rotate(${rot})`}><circle r={r} fill="none" stroke={TIN} strokeWidth={13} />{[0, 45, 90, 135].map((g) => <path key={g} d={`M${-r},0 L${r},0`} stroke={TIN} strokeWidth={8} transform={`rotate(${g})`} />)}<circle r={14} fill={TIN} /></g>;
  return (
    <Escena t={t} a={a} fin={fin} bg={SOL}>
      <Titulo color={TIN}>{t < cruza ? 'ACÁ PARABAN LAS CARRETAS' : t < llega ? 'CRUZABAN EL ARROYO' : t < en('h1', 'acordate') - 0.1 ? 'Y LLEGABAN AL CENTRO' : 'ACORDATE DE ESE ARROYO'}</Titulo>
      <Albus x={x - 30} y={690 + enRio * 62 + (mueve ? Math.sin(t * 22) * 4 : 0) - 196 - 34 * Math.sin(enRio * Math.PI)} S={250} f={t * FPS} rot={mueve ? 3 * Math.sin(t * 9) : 0} p={{ cara: enRio > 0.2 ? 'gana' : t > en('h1', 'acordate') ? (t > en('h1', 'acordate') + 0.7 ? 'guino' : 'ceja') : 'canchero', brazos: enRio > 0.2 ? 'dosPunos' : t > en('h1', 'acordate') - 0.1 ? 'senala' : 'cruzados', brazoAng: 150, viento: mueve ? 1 : 0.4, mirar: t > en('h1', 'acordate') ? [-8, 5] : [9, 2], squash: mueve ? 0.04 * Math.sin(t * 22) : 0 }} />
      {t > en('h1', 'acordate') - 0.1 && <div style={{ position: 'absolute', zIndex: 5, left: 740, top: 745, width: 360, height: 145, border: `14px solid ${NAR}`, borderRadius: '50%', transform: `scale(${1.6 - 0.6 * ent(t, en('h1', 'acordate') - 0.1)})` }} />}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <path d="M0,760 H740 C780,760 790,835 830,835 H1010 C1050,835 1060,760 1100,760 H1920 V1080 H0 Z" fill="#8a5a2b" />
        <path d={`M770,800 ${Array.from({ length: 8 }, (_, i) => `Q${785 + i * 40},${790 + Math.sin(t * 6 + i) * 9} ${805 + i * 36},800`).join(' ')} L1070,800 C1055,830 1040,860 1010,860 H830 C800,860 785,830 770,800 Z`} fill="#3f8fc4" />
        {[0, 1].map((i) => <g key={i} transform={`translate(${1724 + i * 122} 760)`}><rect x={-52} y={-150 - i * 34} width={104} height={150 + i * 34} fill={PAPEL} stroke={TIN} strokeWidth={8} /><path d={`M-64,${-150 - i * 34} H64`} stroke={TIN} strokeWidth={14} /><rect x={-18} y={-58} width={36} height={58} fill={TIN} /></g>)}
        <g transform={`translate(${x} ${690 + enRio * 62 + (mueve ? Math.sin(t * 22) * 4 : 0)})`}>
          <path d="M-190,-70 C-190,-250 130,-250 130,-70 Z" fill={PAPEL} stroke={TIN} strokeWidth={10} />
          <path d="M-100,-196 V-70 M-30,-206 V-70 M45,-196 V-70" stroke={TIN} strokeWidth={5} opacity={0.35} />
          <rect x={-205} y={-74} width={350} height={34} fill={NAR} stroke={TIN} strokeWidth={9} />
          <path d="M145,-56 H300" stroke={TIN} strokeWidth={12} />
          <g transform="translate(330 -30)"><path d="M-70,-48 C-70,-88 60,-88 72,-52 L104,-74 L126,-50 L100,-22 L72,-18 V6 H-70 Z" fill="#5b3a1c" stroke={TIN} strokeWidth={8} /><path d="M104,-74 C98,-98 116,-104 126,-100" stroke={TIN} strokeWidth={7} fill="none" />{[-55, -30, 35, 60].map((q, i) => <path key={q} d={`M${q},2 l${mueve ? Math.sin(t * 13 + i * 2) * 13 : 0},68`} stroke={TIN} strokeWidth={13} strokeLinecap="round" />)}<circle cx={102} cy={-54} r={5} fill="#fff" /></g>
          <Rueda cx={-90} r={72} /><Rueda cx={60} r={72} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 250, top: 800, fontFamily: F, fontWeight: 900, fontSize: 46, color: '#fff' }}>EL ALTO</div>
      <div style={{ position: 'absolute', left: 1600, top: 800, fontFamily: F, fontWeight: 900, fontSize: 46, color: '#fff' }}>EL CENTRO</div>
    </Escena>
  );
};

/** Casa Mínima: el frente contra un auto y una persona, y el fondo. */
const Medidas: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h2', 'dos') - 0.08), f = alPulso(en('h2', 'trece') - 0.1), fin = en('h2', 'dice') - 0.05;
  const M = 190, casa = 2.5 * M, y0 = 850; // 190 px por metro
  const e = res(t, a + 0.1), reg = ent(t, a + 0.35, 0.5), pr = ent(t, f, 0.7);
  return (
    <Escena t={t} a={a} fin={fin} bg={NAR}>
      {t < f - 0.02 ? <>
        <Albus x={260 + casa - 40 + 165 * res(t, a + 0.75, 13)} y={y0} S={400} f={t * FPS} rot={14 * res(t, a + 0.75, 13)} p={{ cara: t < a + 1.35 ? 'ceja' : 'canchero', mirar: t < a + 1.35 ? [-8, -5] : [9, 2], cabeza: t < a + 1.35 ? -12 : 4, brazos: 'cruzados' }} />
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <path d={`M0,${y0} H1920`} stroke={TIN} strokeWidth={12} />
          <g transform={`translate(260 ${y0}) scale(1 ${e})`}>
            <rect x={0} y={-690} width={casa} height={690} fill={PAPEL} stroke={TIN} strokeWidth={12} />
            <rect x={casa / 2 - 85} y={-330} width={170} height={330} fill="#2c6b3f" stroke={TIN} strokeWidth={10} /><path d={`M${casa / 2},-330 V0`} stroke={TIN} strokeWidth={6} />
            <rect x={casa / 2 - 70} y={-610} width={140} height={180} fill="#5b3a1c" stroke={TIN} strokeWidth={10} />
            <path d={`M${casa / 2 - 130},-425 H${casa / 2 + 130} M${casa / 2 - 130},-500 H${casa / 2 + 130} ${[-130, -87, -43, 0, 43, 87, 130].map((q) => `M${casa / 2 + q},-500 V-425`).join(' ')}`} stroke={TIN} strokeWidth={8} fill="none" />
          </g>
          <g transform={`translate(260 ${y0 - 740})`}><path d={`M0,0 H${casa * reg} M0,-22 V22 ${reg > 0.98 ? `M${casa},-22 V22` : ''}`} stroke={TIN} strokeWidth={12} /></g>
        </svg>
        <div style={{ position: 'absolute', left: 1060, top: 250, fontFamily: F, fontWeight: 900, color: '#fff' }}><div style={{ fontSize: 270, lineHeight: 0.9, letterSpacing: -14 }}>2,50<span style={{ fontSize: 130 }}> m</span></div><div style={{ marginTop: 24, fontSize: 84, color: TIN }}><span style={{ background: SOL, padding: '4px 22px 10px', borderRadius: 12 }}>DE FRENTE</span></div></div>
      </> : <>
        <Titulo top={150} size={240}>{Math.round(13 * pr)} m <span style={{ fontSize: 84, letterSpacing: -2, color: TIN, background: SOL, padding: '4px 22px 10px', borderRadius: 12, verticalAlign: 'middle' }}>DE FONDO</span></Titulo>
        <div style={{ position: 'absolute', left: 120, top: 500, height: 2.5 * 128, width: Math.max(10, 13 * 128 * pr), background: PAPEL, border: `12px solid ${TIN}`, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
          {Array.from({ length: 13 }, (_, i) => <div key={i} style={{ flex: '0 0 128px', height: '100%', borderRight: `4px dashed rgba(18,18,18,0.3)`, fontFamily: F, fontWeight: 900, fontSize: 44, color: TIN, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 12 }}>{i + 1}</div>)}
        </div>
        <div style={{ position: 'absolute', left: 140, top: 430, fontFamily: F, fontWeight: 800, fontSize: 40, color: TIN }}>VISTA DESDE ARRIBA</div>
      </>}
    </Escena>
  );
};

/** El lote grande que se fue dividiendo: la casa es una lonja. */
const Lote: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h2', 'era') - 0.1), d = en('h2', 'dividiendo') - 0.35, fin = INICIO.h3 - 1.25;
  const sep = res(t, d, 12), cortes = [0, 520, 860, 990, 1400, 1680], X = 120;
  return (
    <Escena t={t} a={a} fin={fin} bg={TIN}>
      <Titulo>{t < d ? 'ERA PARTE DE ALGO MÁS GRANDE' : 'Y SE FUE DIVIDIENDO'}</Titulo>
      {cortes.slice(0, -1).map((c, i) => { const w = cortes[i + 1] - c, min = i === 2; return (
        <div key={c} style={{ position: 'absolute', left: X + c + sep * (i - 2) * 16, top: 330 + (min ? -28 * sep : 0), width: w + 1, height: 500, background: min && t >= d ? NAR : PAPEL, borderTop: `14px solid ${SOL}`, borderBottom: `14px solid ${SOL}`, borderLeft: i === 0 || t >= d ? `14px solid ${SOL}` : 0, borderRight: i === 4 || t >= d ? `14px solid ${SOL}` : 0, boxSizing: 'border-box' }} />); })}
      {t < d ? <div style={{ position: 'absolute', left: X, width: 1680, top: 520, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 90, color: TIN }}>UNA SOLA PROPIEDAD</div>
        : <div style={{ position: 'absolute', left: X + 925 - 400, width: 800, top: 846, textAlign: 'center', opacity: sep }}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 54, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>LA CASA MÍNIMA</span></div>}
    </Escena>
  );
};

/** Unas 14.000 muertes: el número crece solo, sobrio. */
const Muertes: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h3', 'unas') - 0.1), fin = en('h3', 'personas') + 0.75;
  const v = Math.round(interpolate(t, [a, a + 0.9], [0, 14], { ...clamp, easing: Easing.out(Easing.cubic) })) * 1000;
  return (
    <Escena t={t} a={a} fin={fin} bg={TIN}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 90 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: '#fff' }}>UNAS</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 400, lineHeight: 0.95, letterSpacing: -18, color: '#fff' }}>{v.toLocaleString('es-AR')}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: '#fff' }}>MUERTES EN BUENOS AIRES</div>
      </AbsoluteFill>
    </Escena>
  );
};

/** Mudanza: las casas ricas cruzan la ciudad de sur a norte. */
const Mudanza: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h3', 'dejan') - 0.1), m = en('h3', 'mudan') - 0.15, fin = en('h3', 'casonas') - 0.15;
  return (
    <Escena t={t} a={a} fin={fin} bg={PAPEL}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${980 + i * 70},0 V1080`} stroke="rgba(18,18,18,0.10)" strokeWidth={8} />)}
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M940,${i * 70} H1920`} stroke="rgba(18,18,18,0.10)" strokeWidth={8} />)}
        <rect x={1180} y={640} width={420} height={260} rx={24} fill={NAR} /><rect x={1180} y={70} width={420} height={260} rx={24} fill={SOL} />
        <path d={`M1390,625 V${625 - 270 * ent(t, m, 0.6)}`} stroke={TIN} strokeWidth={26} strokeDasharray="44 24" />
        {[0, 1, 2, 3].map((i) => { const p = interpolate(t, [m + i * 0.17, m + 0.75 + i * 0.17], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }); return (
          <g key={i} transform={`translate(${1245 + i * 97} ${800 - 560 * p}) rotate(${p > 0 && p < 1 ? Math.sin(t * 28 + i) * 7 : 0})`}><rect x={-36} y={-42} width={72} height={66} fill="#fff" stroke={TIN} strokeWidth={8} /><path d="M-48,-42 L0,-90 L48,-42 Z" fill={TIN} /><rect x={-11} y={-12} width={22} height={36} fill={TIN} /></g>); })}
      </svg>
      <div style={{ position: 'absolute', left: 1180, width: 420, top: 838, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 46, color: '#fff' }}>SAN TELMO</div>
      <div style={{ position: 'absolute', left: 1180, width: 420, top: 84, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 46, color: TIN }}>EL NORTE</div>
      <div style={{ position: 'absolute', left: 110, top: 330, width: 900, fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 0.95, letterSpacing: -6, color: TIN }}>LOS RICOS<br /><span style={{ color: NAR }}>SE MUDAN</span></div>
    </Escena>
  );
};

/** Conventillo: la casona se parte en piezas y en cada una entra una familia. */
const Conventillo: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h3', 'asi') - 0.1), f = en('h3', 'conventillos') - 0.1, fin = INICIO.h4 - 1.25;
  const paso = 0.24;
  const Persona = ({ x, h, c }: { x: number; h: number; c: string }) => <g transform={`translate(${x} 0)`}><circle cy={-h} r={15} fill={c} /><path d={`M-19,0 V${-h + 38} Q0,${-h + 10} 19,${-h + 38} V0 Z`} fill={c} /></g>;
  return (
    <Escena t={t} a={a} fin={fin} bg={SOL}>
      <div style={{ position: 'absolute', left: 90, top: 250, width: 640, fontFamily: F, fontWeight: 900, letterSpacing: -4, color: TIN }}>
        <div style={{ fontSize: 60, letterSpacing: 0 }}>{t < f ? 'UNA CASONA…' : 'CONVENTILLO'}</div>
        <div style={{ fontSize: 124, lineHeight: 0.95, marginTop: 14 }}>{t < en('h3', 'familias', 2) - 0.1 ? <>PARTIDA<br />EN PIEZAS</> : <>1 PIEZA,<br /><span style={{ color: NAR }}>1 FAMILIA</span></>}</div>
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <path d="M760,190 H1850 L1810,120 H800 Z" fill={TIN} />
        <rect x={790} y={190} width={1030} height={690} fill={PAPEL} stroke={TIN} strokeWidth={14} />
        {Array.from({ length: 12 }, (_, i) => { const cx = 790 + (i % 4) * 257.5, cy = 190 + Math.floor(i / 4) * 230, t0 = f + 0.15 + ((i * 5) % 12) * paso * 0.7, p = res(t, t0, 11), col = [NAR, '#2c6b3f', '#2b5f8a', '#8a5a2b'][i % 4]; return (
          <g key={i} opacity={t >= f ? 1 : 0}><rect x={cx} y={cy} width={257.5} height={230} fill={p > 0 ? '#ffe39a' : '#d9d5cb'} stroke={TIN} strokeWidth={10} />
            <g transform={`translate(${cx + 128} ${cy + 222}) scale(${p})`}><Persona x={-66} h={118} c={TIN} /><Persona x={-18} h={104} c={col} /><Persona x={26} h={70} c={TIN} /><Persona x={68} h={56} c={col} /></g></g>); })}
        {t < f && [0, 1, 2, 3].map((i) => <g key={i}><rect x={860 + i * 240} y={270} width={120} height={200} fill={TIN} /><rect x={860 + i * 240} y={i === 1 ? 600 : 620} width={120} height={i === 1 ? 280 : 180} fill={TIN} /></g>)}
      </svg>
    </Escena>
  );
};

/** La feria: 30 vecinos y, un año después, más de 200 puestos. */
const Puestos: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h4', 'convencio') - 0.1), corte = en('h4', 'vender') - 0.1, b = en('h4', 'ano', 2) - 0.25, m = en('h4', 'mas', 2) - 0.1, fin = en('h4', 'asi') - 0.05;
  const uno = t < corte;
  if (!uno && t < b) return null;
  const n = uno ? Math.min(30, Math.floor(interpolate(t, [a + 0.15, a + 1.1], [0, 30], clamp))) : t < m ? 30 : Math.min(210, Math.floor(interpolate(t, [m, m + 1.0], [30, 210], clamp)));
  const C = 21;
  return (
    <Escena t={t} a={uno ? a : b} fin={uno ? corte : fin} bg={uno ? PAPEL : TIN}>
      <div style={{ position: 'absolute', left: 100, top: 90, display: 'flex', alignItems: 'baseline', gap: 30, fontFamily: F, fontWeight: 900 }}>
        <span style={{ fontSize: 250, lineHeight: 0.9, letterSpacing: -12, color: NAR }}>{!uno && t >= m ? `+${Math.min(200, n)}` : n}</span>
        <span style={{ fontSize: 92, letterSpacing: -3, color: uno ? TIN : '#fff' }}>{uno ? 'VECINOS' : t < m ? 'UN AÑO DESPUÉS…' : 'PUESTOS'}</span>
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: n }, (_, i) => { const x = 130 + (i % C) * 83, y = 395 + Math.floor(i / C) * 53, c = [NAR, SOL, '#3f8fc4', '#2c6b3f'][(i * 7) % 4]; const k = uno ? 1.0 : 0.8;
          return uno ? <g key={i} transform={`translate(${190 + (i % 10) * 170} ${510 + Math.floor(i / 10) * 165})`}><circle cy={-88} r={24} fill={c} stroke={TIN} strokeWidth={7} /><path d="M-36,20 V-28 Q0,-76 36,-28 V20 Z" fill={c} stroke={TIN} strokeWidth={7} /></g>
            : <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-40,-14 L-30,-34 H30 L40,-14 Z" fill={c} /><rect x={-34} y={-14} width={68} height={28} fill="#fff" /></g>; })}
      </svg>
    </Escena>
  );
};

/** La bandera escondida detrás de un cuadro: el marco se descuelga y aparece. */
const Cuadro: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('p4', 'aparecio') - 0.1), cae = alPulso(en('p4', 'escondida') - 0.05), fin = INICIO.p5 - 0.08;
  const c = Math.max(0, t - cae), y = Math.min(1500, c * c * 1500), rot = c > 0 ? c * 55 : Math.sin(t * 5) * 1.2;
  return (
    <Escena t={t} a={a} fin={fin} bg="#6b1f16">
      <div style={{ position: 'absolute', left: 860, top: 200, width: 960, height: 560, background: '#d8d8d8', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', transform: `scale(${1 + 0.05 * ent(t, cae, 1.5)})` }}>
        <Img src={staticFile('doc/mac.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ position: 'absolute', left: 820, top: 165, width: 1040, height: 630, boxSizing: 'border-box', border: '46px solid #d9a02b', outline: `10px solid ${TIN}`, background: '#33261b', transform: `translateY(${y}px) rotate(${rot}deg)`, transformOrigin: '15% 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: 330, color: '#d9a02b' }}>?</div>
      <div style={{ position: 'absolute', left: 90, top: 270, width: 700, fontFamily: F, fontWeight: 900, color: '#fff' }}>
        <span style={{ fontSize: 50, color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10, whiteSpace: 'nowrap' }}>{t < en('p4', 'bolivia') - 0.1 ? 'MUCHOS AÑOS DESPUÉS' : 'EN BOLIVIA'}</span>
        <div style={{ fontSize: 108, lineHeight: 0.95, letterSpacing: -5, marginTop: 26, whiteSpace: 'nowrap' }}>{t < cae ? <>APARECIÓ…</> : <>DETRÁS<br />DE UN<br />CUADRO</>}</div>
      </div>
      {t > cae + 0.6 && <div style={{ position: 'absolute', top: 30, right: 40, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.85 }}>{credito('mac')}</div>}
    </Escena>
  );
};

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
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: c.nombre.length > 11 ? 178 : 250, lineHeight: 0.95, color: '#fff', letterSpacing: -10, whiteSpace: 'nowrap', textShadow: '0 12px 50px rgba(0,0,0,0.55)', transform: `scale(${1.3 - 0.3 * ent(t, nm, 0.35)})`, transformOrigin: 'left center' }}>{c.nombre}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Remate: qué plan es para vos y la respuesta a la pregunta del principio. */
const OPCIONES = [
  { cond: '¿CON CHICOS?', q: 'chicos', w: 'mafalda', nombre: 'MAFALDA Y EL PARQUE', src: 'le5' },
  { cond: '¿CON HAMBRE?', q: 'hambre', w: 'mercado', nombre: 'EL MERCADO', src: 'sm2' },
  { cond: '¿EN PAREJA?', q: 'pareja', w: 'federal', nombre: 'EL FEDERAL', src: 'fe1' },
  { cond: '¿ES DOMINGO?', q: 'domingo', w: 'feria', nombre: 'LA FERIA', src: 'x12' },
];
const Elegir: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.remate - 0.25, fin = en('remate', 'las') - 0.1;
  if (t < t0 || t > fin + 0.4) return null;
  return (
    <AbsoluteFill style={{ background: TIN, clipPath: `inset(0 0 ${(1 - ent(t, t0)) * 100}% 0)` }}>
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
const Final: React.FC<{ t: number }> = ({ t }) => {
  const a = en('remate', 'las') - 0.15, b = alPulso(en('remate', 'historia') - 0.15);
  if (t < a || t > INICIO.cierre + 0.2) return null;
  return (
    <AbsoluteFill style={{ background: t < b ? TIN : NAR, clipPath: `circle(${ent(t, a, 0.35) * 150}% at 50% 50%)`, justifyContent: 'center', alignItems: 'center', textAlign: 'center', paddingBottom: 90 }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 88, color: t < b ? '#fff' : 'rgba(18,18,18,0.75)', letterSpacing: -3 }}>LAS FAMILIAS RICAS SE FUERON.</div>
      <div style={{ height: 480, marginTop: 20 }}>{t >= b && <div style={{ fontFamily: F, fontWeight: 900, fontSize: 250, lineHeight: 0.92, letterSpacing: -10, color: '#fff', transform: `scale(${1.5 - 0.5 * ent(t, b, 0.35)})` }}>LA HISTORIA<br />SE QUEDÓ.</div>}</div>
    </AbsoluteFill>
  );
};
