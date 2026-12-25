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

const activo = <X extends { t: number; fin: number }>(l: X[], t: number) => l.find((x) => t >= x.t && t < x.fin);
const credito = (src: string) => {
  const c = (CRED as Record<string, { autor?: string; licencia?: string; pexels?: number }>)[src];
  if (!c) return '';
  return c.pexels ? 'Foto: Pexels' : `Foto: ${(c.autor ?? '').replace(/ from .*$/, '')} · ${c.licencia} · Wikimedia Commons`;
};

/** Dígitos que ruedan (cuentakilómetros). */
const Rodillo: React.FC<{ valor: number; digitos: number; size: number; color: string }> = ({ valor, digitos, size, color }) => {
  const H = size * 1.0;
  const s = String(Math.floor(valor)).padStart(digitos, '0').split('');
  const frac = valor - Math.floor(valor);
  return (
    <div style={{ display: 'flex', height: H, overflow: 'hidden' }}>
      {s.map((d, i) => {
        // el último dígito rueda continuo; los demás saltan cuando el de la derecha pasa por 9
        const ult = i === s.length - 1;
        const y = ult ? (Number(d) + frac) * H : Number(d) * H;
        return (
          <div key={i} style={{ width: size * 0.62, height: H, overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'absolute', top: -y, left: 0, width: '100%' }}>
              {Array.from({ length: 11 }, (_, k) => <div key={k} style={{ height: H, lineHeight: `${H}px`, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: size, color, fontVariantNumeric: 'tabular-nums' }}>{k % 10}</div>)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Tomas: React.FC<{ t: number }> = ({ t }) => {
  const i = TOMAS.findLastIndex((x) => x.t <= t);
  const vis = TOMAS.slice(Math.max(0, i - 1), i + 1);
  // golpe en cada pulso: la foto respira con la música
  const b = pulso(t), q = t - b;
  const late = q >= 0 && q < 0.25 ? 1 - q / 0.25 : 0;
  return (
    <AbsoluteFill style={{ background: TIN, overflow: 'hidden' }}>
      {vis.map((x, n) => {
        const j = TOMAS.indexOf(x);
        const sig = TOMAS[j + 1]?.t ?? DOC4_FIN;
        const p = interpolate(t, [x.t, sig], [0, 1], clamp);
        const lat = j === 0 ? 0 : interpolate(t, [x.t, x.t + 0.23], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }); // látigo de entrada
        const dir = j % 2 ? 1 : -1;
        const z = (x.zoom ?? 1) * (1.06 + 0.07 * p + 0.1 * lat) * (1 + 0.012 * late);
        const dx = dir * 1400 * lat * lat + dir * -30 * p;
        const blur = x.borrosa ? 22 : 26 * lat;
        const vivo = n === vis.length - 1;
        return <Img key={j} src={staticFile(`doc/${x.src}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: x.foco ?? '50% 50%',
          transform: `translateX(${dx}px) scale(${z})`, transformOrigin: x.foco ?? '50% 50%', opacity: vivo ? 1 : 1,
          filter: `blur(${blur}px) saturate(1.15) contrast(1.06)${x.borrosa ? ' brightness(0.5)' : ''}` }} />;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(18,18,18,0.5) 0%, rgba(18,18,18,0) 20%, rgba(18,18,18,0) 62%, rgba(18,18,18,0.7) 100%)' }} />
    </AbsoluteFill>
  );
};

const Credito: React.FC<{ t: number }> = ({ t }) => {
  const x = TOMAS[TOMAS.findLastIndex((y) => y.t <= t)];
  if (!x || x.borrosa || t < INICIO.donde || t > INICIO.cierre - 0.2 || t - x.t < 0.25) return null;
  return <div style={{ position: 'absolute', top: 30, right: 40, fontFamily: F, fontWeight: 600, fontSize: 18, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>{credito(x.src)}</div>;
};
const fmt = (v: number) => (v >= 10000 ? v.toLocaleString('es-AR') : v >= 1000 && v < 1700 ? v.toLocaleString('es-AR') : String(v));
const Numero: React.FC<{ t: number }> = ({ t }) => {
  const i = NUMS.findLastIndex((x) => x.t <= t);
  if (i < 0) return null;
  const x = NUMS[i];
  const otra = Math.min(NUMS[i + 1]?.t ?? 1e9, TOMAS.find((y) => y.t > x.t + 0.3)?.t ?? 1e9);
  const fin = Math.min(x.t + (x.dur ?? 2.2), otra - 0.02);
  if (t > fin + 0.25) return null;
  const a = interpolate(t, [x.t, x.t + 0.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const s = interpolate(t, [fin, fin + 0.22], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cuenta = interpolate(t, [x.t, x.t + 0.7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = x.ano ? Math.round(x.valor - 60 * (1 - cuenta)) : Math.round(x.valor * cuenta);
  const izq = x.lado === 'izq';
  const W = 820;
  const off = (1 - a + s) * (izq ? -W - 80 : W + 80);
  return (
    <div style={{ position: 'absolute', top: 0, bottom: 0, [izq ? 'left' : 'right']: 0, width: W, background: x.bg, transform: `translateX(${off}px) skewX(${izq ? -4 : 4}deg)`, transformOrigin: 'bottom',
      display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 90px', boxShadow: '0 0 80px rgba(0,0,0,0.35)' } as React.CSSProperties}>
      <div style={{ transform: `skewX(${izq ? 4 : -4}deg)` }}>
        <div style={{ alignSelf: 'flex-start', display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 40, color: TIN, background: SOL, padding: '4px 16px 6px', borderRadius: 8, letterSpacing: 1, marginBottom: 8 }}>{x.arriba}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: x.suf ? 220 : String(x.valor).length > 3 ? 250 : 290, whiteSpace: 'nowrap', lineHeight: 0.92, color: x.fg, letterSpacing: -12, fontVariantNumeric: 'tabular-nums',
          transform: `scale(${1.2 - 0.2 * ent(t, x.t, 0.35)})`, transformOrigin: 'left center' }}>{x.pre}{fmt(v)}<span style={{ fontSize: 96, letterSpacing: -2, color: NAR }}>{x.suf}</span></div>
        {x.abajo && <div style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: x.fg, marginTop: 6 }}>{x.abajo}<span style={{ color: NAR }}>.</span></div>}
      </div>
    </div>
  );
};

const Lista: React.FC<{ t: number }> = ({ t }) => {
  const grupo = LISTAS.filter((l) => t >= LISTAS.find((m) => m.fin === l.fin)!.t && t < l.fin + 0.2 && t >= l.t);
  if (!grupo.length) return null;
  const fin = grupo[0].fin;
  const s = interpolate(t, [fin - 0.05, fin + 0.15], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 110, top: 300, display: 'flex', flexDirection: 'column', gap: 18, opacity: 1 - s }}>
      {grupo.map((l, i) => {
        const p = spring({ frame: (t - l.t) * FPS, fps: FPS, config: { damping: 11, stiffness: 240 } });
        return <div key={l.txt} style={{ alignSelf: 'flex-start', transform: `translateX(${(1 - p) * -260}px) rotate(${i % 2 ? 1.5 : -1.5}deg)`, opacity: Math.min(1, p * 2) }}>
          <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 76, color: i % 2 ? TIN : '#fff', background: i % 2 ? PAPEL : TIN, borderLeft: `12px solid ${NAR}`, padding: '6px 28px 12px', borderRadius: 14, boxShadow: '0 14px 40px rgba(0,0,0,0.35)' }}>{l.txt}</span>
        </div>;
      })}
    </div>
  );
};

const Sello: React.FC<{ t: number }> = ({ t }) => {
  const m = activo(SELLOS, t);
  if (!m) return null;
  const p = spring({ frame: (t - m.t) * FPS, fps: FPS, config: { damping: 8, stiffness: 320, mass: 0.5 } });
  const s = interpolate(t, [m.fin - 0.15, m.fin], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: s }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: m.txt.length > 24 ? 92 : 120, color: m.fg, background: m.bg, padding: '16px 44px 24px', borderRadius: 22, border: `8px solid ${m.fg === TIN ? TIN : NAR}`,
        transform: `rotate(-4deg) scale(${interpolate(p, [0, 1], [2.6, 1])})`, letterSpacing: -2, maxWidth: 1600, textAlign: 'center', lineHeight: 1, boxShadow: '0 30px 90px rgba(0,0,0,0.45)' }}>{m.txt}</div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.cierre - 0.15;
  if (t < t0) return null;
  const a = interpolate(t, [t0, t0 + 0.3], [0, 1], { ...clamp, easing: EXPO });
  const tUrl = en('cierre', 'chehagamos');
  const url = 'chehagamos.com';
  const n = Math.round(interpolate(t, [tUrl - 0.1, tUrl + 0.7], [0, url.length], clamp));
  return (
    <AbsoluteFill style={{ background: PAPEL, clipPath: `circle(${a * 150}% at 50% 50%)` }}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingBottom: 200 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: TIN, letterSpacing: -2, opacity: ent(t, t0 + 0.1) }}>Más planes en San Telmo</div>
        <div style={{ marginTop: 18, minWidth: 1100, height: 170, borderRadius: 85, background: '#fff', border: `6px solid ${TIN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 60px rgba(0,0,0,0.15)' }}>
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: 104, color: TIN, letterSpacing: -3 }}>{url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
            <span style={{ color: NAR, opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span></span>
        </div>
      </AbsoluteFill>
      <AlbusAccion accion="senala" W={1920} H={1080} S={380} desde={Math.round((t0 + 0.2) * FPS)} />
    </AbsoluteFill>
  );
};

/** Subtítulos abajo, siempre prendidos: frases cortas, la palabra que suena en amarillo. */
const FRASES: P[][] = (() => {
  const out: P[][] = [];
  for (const b of BLOQUES) {
    // corta en la puntuación; si la frase es larga, en partes parejas que nunca terminan en una palabra que queda colgada
    const cuelga = /^(de|del|la|las|el|los|en|un|una|unas|con|y|o|a|al|que|por|para|si|es|son|ni|su|sus|lo|le|te|mas|muy|buenos|san|alto|casa|jose|maria|mas|mil|dos|que|cerca|rio|plaza|calle|carlos|benito|quinquela|[0-9]+)$/;
    let f: P[] = [];
    const corta = (g: P[]) => {
      let r = g;
      while (r.length > 6) {
        let n = Math.ceil(r.length / Math.ceil(r.length / 6));
        const m = n;
        while (n > 2 && cuelga.test(norm(r[n - 1].w))) n--;
        if (n <= 2) { n = m; while (n < r.length - 1 && cuelga.test(norm(r[n - 1].w))) n++; }
        out.push(r.slice(0, n)); r = r.slice(n);
      }
      if (r.length) out.push(r);
    };
    for (const p0 of b.v) {
      f.push({ ...p0, t: p0.t + INICIO[b.k] });
      if (/[.?!]$/.test(p0.w) || (/[,:]$/.test(p0.w) && f.length >= 2)) { corta(f); f = []; }
    }
    if (f.length) { corta(f); f = []; }
  }
  return out;
})();

const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  if (t >= INICIO.cierre - 0.15) return null;
  const i = FRASES.findLastIndex((f) => f[0].t - 0.05 <= t);
  if (i < 0) return null;
  const f = FRASES[i], u = f[f.length - 1];
  if (t > Math.min(u.t + u.d + 0.5, FRASES[i + 1]?.[0].t ?? 1e9)) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', maxWidth: 1400, background: 'rgba(18,18,18,0.82)', borderRadius: 12, padding: '8px 24px 12px', fontFamily: F, fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: '#fff' }}>
        {f.map((p, j) => <span key={j} style={{ color: t >= p.t - 0.03 && t < p.t + p.d + 0.08 ? SOL : '#fff' }}>{p.w}{j < f.length - 1 ? ' ' : ''}</span>)}
      </span>
    </div>
  );
};

/* ---------- Albus: un detalle que reacciona a la escena (dueño 25/12: «con personalidad… pero tiene que ser un detalle») ---------- */
const Albus: React.FC<{ x: number; y: number; S: number; f: number; p?: Record<string, unknown>; rot?: number; espejo?: boolean }> = ({ x, y, S, f, p, rot = 0, espejo }) => (
  <div style={{ position: 'absolute', left: x - S / 2, top: y - S * 0.96, width: S, height: S, transform: `rotate(${rot}deg) scaleX(${espejo ? -1 : 1})`, transformOrigin: '50% 96%' }}>
    <svg viewBox="0 0 400 400" width={S} height={S} style={{ overflow: 'visible', display: 'block' }} dangerouslySetInnerHTML={{ __html: albus2({ viento: 0.55 + 0.4 * Math.sin(f / 4), cola: 14 * Math.sin(f / 6), brazos: 'cruzados', ...p }).replace(/<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/, '') }} />
  </div>
);
/** Mira la cúpula del Mercado: se asoma desde abajo, levanta la cabeza y señala. */
const AlbusMira: React.FC<{ t: number }> = ({ t }) => {
  const a = en('p2', 'mira') + 0.1, fin = en('p2', 'hierro') - 0.05;
  if (t < a || t > fin) return null;
  const e = res(t, a, 11) - ent(t, fin - 0.25, 0.25), f = t * FPS;
  return <Albus x={1640} y={1120 + 420 * (1 - e)} S={430} f={f} espejo p={{ cara: t < a + 0.7 ? 'ceja' : 'canchero', brazos: 'senala', brazoAng: -55 + 5 * Math.sin(f / 5), cabeza: -16 + 2 * Math.sin(f / 7), mirar: [7, -7], squash: 0.05 * Math.sin(f / 6) }} />;
};

/* ---------- dónde queda ---------- */
const Ubicacion: React.FC<{ t: number }> = ({ t }) => {
  const a = INICIO.donde - 0.35, z = en('donde', 'sur') - 0.25, pm = en('donde', 'plaza') - 0.1, ch = alPulso(en('donde', 'chico') - 0.1), df = en('donde', 'defensa') - 0.1, fin = en('donde', 'y', 3) - 0.1;
  if (t < a || t > fin) return null;
  const p = interpolate(t, [z, z + 1.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lerp = (q: number, r: number) => q + (r - q) * p;
  const w = 1920 * Math.pow(300 / 1920, p) * 1.0, h = (w * 9) / 16, cx = lerp(180, 688), cy = lerp(505, 528);
  const vb = [cx - w / 2, cy - h / 2, w, h];
  const X = (x: number) => ((x - vb[0]) / w) * 1920, Y = (y: number) => ((y - vb[1]) / h) * 1080;
  const Et: React.FC<{ x: number; y: number; k: string; t0: number; fg?: string; bg?: string; s?: number }> = ({ x, y, k, t0, fg = '#fff', bg = TIN, s = 40 }) => <div style={{ position: 'absolute', left: X(x), top: Y(y), transform: `translate(-50%,-50%) scale(${res(t, t0)})`, fontFamily: F, fontWeight: 900, fontSize: s, color: fg, background: bg, padding: '4px 16px 8px', borderRadius: 10, whiteSpace: 'nowrap' }}>{k}</div>;
  const lineas = [[732, 497], [733, 523], [737, 561]];
  const largo = 66, dib = ent(t, df, 1.2), lat = 1 + 0.02 * Math.max(0, 1 - Math.abs(t - pulso(t)) / 0.12);
  return (
    <AbsoluteFill style={{ background: '#a9d3e8', clipPath: `circle(${ent(t, a, 0.35) * 125 * (1 - interpolate(t, [fin - 0.2, fin], [0, 1], clamp))}% at 50% 50%)`, overflow: 'hidden' }}>
      <svg viewBox={vb.join(' ')} width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {Object.entries(BARRIOS as Record<string, string>).map(([k, d]) => k === 'San Telmo' ? null : <path key={k} d={d} fill={k === 'Monserrat' || k === 'La Boca' ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />)}
        <path d={(BARRIOS as Record<string, string>)['San Telmo']} fill={NAR} stroke={TIN} strokeWidth={7} vectorEffect="non-scaling-stroke" style={{ transformOrigin: '738px 534px', transform: `scale(${lat})` }} />
        <ellipse cx={744} cy={560} rx={4.6} ry={6.5} fill="#2c6b3f" opacity={res(t, en('donde', 'lezama') - 0.1)} />
        <polyline points={lineas.map((q) => q.join(',')).join(' ')} fill="none" stroke={SOL} strokeWidth={16} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={`${largo * 6.4}`} strokeDashoffset={largo * 6.4 * (1 - dib)} opacity={t >= df ? 1 : 0} />
        {t >= pm && <circle cx={730} cy={455.6} r={2.6 * res(t, pm)} fill={SOL} stroke={TIN} strokeWidth={6} vectorEffect="non-scaling-stroke" />}
      </svg>
      {p < 0.2 && <Et x={738} y={470} k="SAN TELMO" t0={en('donde', 'san') - 0.1} fg={TIN} bg={SOL} s={50} />}
      {p > 0.9 && <>
        <Et x={690} y={482} k="MONSERRAT" t0={en('donde', 'monserrat') - 0.1} />
        <Et x={800} y={562} k="LA BOCA" t0={en('donde', 'boca') - 0.1} />
        <Et x={766} y={455.6} k="PLAZA DE MAYO" t0={pm + 0.1} fg={TIN} bg={SOL} />
        <Et x={771} y={522} k="CALLE DEFENSA" t0={df + 0.3} fg={TIN} bg={SOL} />
        <Et x={694} y={566} k="PARQUE LEZAMA" t0={en('donde', 'lezama')} bg="#2c6b3f" />
      </>}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 800, background: 'linear-gradient(90deg, rgba(18,18,18,0.82) 70%, rgba(18,18,18,0))' }} />
      <div style={{ position: 'absolute', left: 100, top: 270, width: 640, fontFamily: F, fontWeight: 900, color: '#fff' }}>
        {t < ch ? <><span style={{ fontSize: 44, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>{t < pm ? '¿DÓNDE QUEDA?' : 'A MENOS DE 1 KM'}</span><div style={{ marginTop: 24, fontSize: 104, lineHeight: 0.96, letterSpacing: -4 }}>{t < z ? <>BUENOS<br />AIRES</> : t < pm ? <>AL SUR<br />DEL<br />CENTRO</> : <>DE LA<br />PLAZA DE<br />MAYO</>}</div></>
          : t < df ? <><span style={{ fontSize: 44, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>EL BARRIO MÁS CHICO</span><div style={{ marginTop: 20, fontSize: 280, lineHeight: 0.92, letterSpacing: -14, transform: `scale(${1.25 - 0.25 * ent(t, ch, 0.35)})`, transformOrigin: 'left center' }}>1,2</div><div style={{ fontSize: 76 }}>km cuadrados</div></>
          : <><span style={{ fontSize: 44, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>DE PUNTA A PUNTA</span><div style={{ marginTop: 24, fontSize: 104, lineHeight: 0.96, letterSpacing: -4 }}>LA CALLE<br />DEFENSA</div></>}
      </div>
      <div style={{ position: 'absolute', right: 24, top: 20, fontFamily: F, fontWeight: 700, fontSize: 18, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
    </AbsoluteFill>
  );
};

/** El río llegaba hasta donde hoy pasa Paseo Colón: el agua se retira y aparece la avenida. */
const Rio: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('donde', 'porque') - 0.1), hoy = en('donde', 'hoy') - 0.1, fin = INICIO.h1 - 1.2;
  const s = interpolate(t, [hoy, hoy + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const xb = 1330 + 60 * Math.sin(t * 0.8) + s * 900, yb = 640 + Math.sin(t * 2.4) * 12;
  const ola = (y: number, v: number) => `M${780 + s * 1100},${y} ${Array.from({ length: 16 }, (_, i) => `q40,${-18 * Math.cos(t * v + i)} 80,0`).join(' ')} V1080 H${780 + s * 1100} Z`;
  return (
    <Escena t={t} a={a} fin={fin} bg="#f7d9a6">
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={1730} cy={360} r={110} fill={SOL} />
        <path d="M0,650 H1920 V1080 H0 Z" fill="#8a5a2b" />
        <g opacity={s}><rect x={860} y={650} width={1060} height={62} fill="#444" /><path d="M880,681 H1920" stroke={SOL} strokeWidth={8} strokeDasharray="60 40" />
          {[0, 1, 2].map((i) => { const cx = 900 + ((i * 380 + t * 420) % 1150); return <g key={i} transform={`translate(${cx} 640)`}><path d="M-70,0 V-30 L-42,-34 L-22,-62 H34 L54,-34 L72,-30 V0 Z" fill={[NAR, PAPEL, SOL][i]} stroke={TIN} strokeWidth={8} /><circle cx={-38} r={16} fill={TIN} /><circle cx={42} r={16} fill={TIN} /></g>; })}</g>
        <g transform={`translate(${xb} ${yb}) rotate(${Math.sin(t * 1.9) * 3})`}>
          <path d="M-210,0 H220 L160,96 H-150 Z" fill="#5b3a1c" stroke={TIN} strokeWidth={10} /><path d="M-90,0 V-300 M70,0 V-340" stroke={TIN} strokeWidth={14} />
          <path d="M-84,-290 Q20,-200 -84,-60 Z M76,-326 Q210,-210 76,-60 Z" fill={PAPEL} stroke={TIN} strokeWidth={9} /><path d="M70,-340 l64,16 l-64,18 Z" fill={NAR} />
        </g>
        <path d={ola(690, 3)} fill="#4a9bd1" /><path d={ola(760, 2.2)} fill="#2f7fb5" />
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${110 + i * 215} 650)`}><rect width={180} height={210 - i * 30} y={-210 + i * 30} fill={i % 2 ? '#fff' : PAPEL} stroke={TIN} strokeWidth={9} /><path d={`M-14,${-210 + i * 30} H194`} stroke={NAR} strokeWidth={18} /><rect x={30} y={-150 + i * 20} width={36} height={56} fill={TIN} /><rect x={110} y={-86} width={44} height={86} fill="#2c6b3f" stroke={TIN} strokeWidth={6} /></g>)}
      </svg>
      <Titulo color={TIN} top={105} size={110}>{t < hoy ? 'EL RÍO LLEGABA HASTA ACÁ' : 'HOY ES PASEO COLÓN'}</Titulo>
      <div style={{ position: 'absolute', left: 120, top: 700, fontFamily: F, fontWeight: 900, fontSize: 44, color: '#fff' }}>SAN TELMO</div>
    </Escena>
  );
};

/** 1985: bajo los escombros aparece el túnel del arroyo, y Albus baja a mirar con una linterna. */
const Tunel: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h5', 'saca') - 0.1), tu = en('h5', 'tuneles') - 0.25, ag = en('h5', 'arroyo') - 0.1, fin = en('h5', 'y', 3) - 0.1;
  const f = t * FPS, saca = interpolate(t, [a + 0.2, tu], [0, 1], clamp), abre = ent(t, tu, 0.6);
  const cae = interpolate(t, [tu + 0.25, tu + 0.7], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }), golpe = t > tu + 0.7 ? Math.max(0, 0.22 * Math.exp(-(t - tu - 0.7) * 7) * Math.cos((t - tu - 0.7) * 22)) : 0;
  const cam = interpolate(t, [tu + 1.1, tu + 2.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }), camina = cam > 0 && cam < 1;
  const xA = 700 + 420 * cam, yA = 905 - 520 * (1 - cae) - (camina ? Math.abs(Math.sin(f * 0.5)) * 18 : 0);
  return (
    <Escena t={t} a={a} fin={fin} bg="#f7d9a6">
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <g transform="translate(560 400)"><rect y={-290} width={800} height={290} fill={PAPEL} stroke={TIN} strokeWidth={12} /><path d="M-24,-290 H824" stroke={NAR} strokeWidth={26} />{[60, 230, 520, 690].map((x) => <rect key={x} x={x} y={-215} width={76} height={150} fill={TIN} />)}<rect x={365} y={-200} width={100} height={200} fill="#2c6b3f" stroke={TIN} strokeWidth={9} /></g>
        <path d="M0,400 H1920 V1080 H0 Z" fill="#7a4d22" />
        <g opacity={abre}><path d="M330,930 V700 C330,540 1590,540 1590,700 V930 Z" fill="#241710" stroke="#c1603a" strokeWidth={44} strokeDasharray="70 8" /></g>
        <path d="M600,650 V400 H800 V650 Z" fill="#241710" opacity={abre} />
        {t > ag && <path d={`M352,${905 - 34 * ent(t, ag, 0.8)} ${Array.from({ length: 15 }, (_, i) => `q41,${-14 * Math.cos(t * 5 + i)} 81,0`).join(' ')} V930 H352 Z`} fill="#4a9bd1" />}
        {t < tu + 0.2 && Array.from({ length: 34 }, (_, i) => { const q = Math.max(0, saca * 1.25 - (i % 9) / 30), k = q > 0.35 ? (q - 0.35) * 1.6 : 0; return <rect key={i} x={620 + ((i * 83) % 660) + k * (i % 2 ? 1100 : -1100)} y={430 + ((i * 47) % 150) - k * 900 + k * k * 700} width={70 + (i % 3) * 18} height={44} rx={8} fill={['#c1603a', '#a99c86', '#5b3a1c'][i % 3]} stroke={TIN} strokeWidth={7} transform={`rotate(${i * 31 + k * 200} ${650 + ((i * 83) % 660)} ${450 + ((i * 47) % 150)})`} />; })}
      </svg>
      {t > tu + 0.2 && <>
        <div style={{ position: 'absolute', left: xA + 78, top: yA - 330, width: Math.min(620, 1562 - xA - 78), height: 400, background: 'linear-gradient(90deg, rgba(255,222,120,0.75), rgba(255,222,120,0))', clipPath: 'polygon(0 44%, 100% 0, 100% 100%, 0 56%)', opacity: cae >= 1 ? 1 : 0, transform: `rotate(${4 * Math.sin(f / 9)}deg)`, transformOrigin: '0 50%' }} />
        <Albus x={xA} y={yA} S={300} f={f} rot={cae < 1 ? -14 : camina ? 5 : 0} p={{ cara: cae < 1 ? 'gana' : cam >= 1 && t < tu + 3.2 ? 'ceja' : t > ag + 1.2 && t < ag + 1.45 ? 'guino' : 'canchero', brazos: cae < 1 ? 'dosPunos' : 'senala', brazoAng: 4 * Math.sin(f / 9), squash: golpe, viento: cae < 1 ? 1 : 0.4, cabeza: camina ? 3 * Math.sin(f / 3) : -6, mirar: [9, 1] }} />
      </>}
      <div style={{ position: 'absolute', left: 60, top: 440, width: 1800, textAlign: 'left', fontFamily: F, fontWeight: 900, fontSize: 74, letterSpacing: -3, color: '#fff' }}>{t < tu ? 'ESCOMBROS…' : t < ag - 0.7 ? '¡TÚNELES!' : <span style={{ color: SOL }}>¡EL ARROYO!</span>}</div>
    </Escena>
  );
};

/** La misma casa, dos vidas: una familia rica y unas treinta familias. */
const DosVidas: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h5', 'familia') - 0.35), b = alPulso(en('h5', 'termino') - 0.05), n = en('h5', '30') - 0.15, fin = en('h5', 'hoy') - 0.1;
  const c = Math.min(30, Math.max(0, Math.floor(interpolate(t, [n, n + 0.8], [0, 30], clamp))));
  const Fam = ({ x, y, k, col }: { x: number; y: number; k: number; col: string }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{[[-50, 116, TIN], [0, 104, col], [44, 66, TIN]].map(([q, h, cc]) => <g key={q} transform={`translate(${q} 0)`}><circle cy={-(h as number)} r={16} fill={cc as string} /><path d={`M-20,0 V${-(h as number) + 40} Q0,${-(h as number) + 10} 20,${-(h as number) + 40} V0 Z`} fill={cc as string} /></g>)}</g>;
  return (
    <Escena t={t} a={a} fin={fin} bg={PAPEL}>
      <div style={{ position: 'absolute', left: 110, top: 120, fontFamily: F, fontWeight: 900, color: TIN }}><span style={{ fontSize: 60, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>HACIA 1830</span><div style={{ fontSize: 118, letterSpacing: -5, lineHeight: 1.1, marginTop: 16 }}>1 FAMILIA</div></div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><Fam x={450} y={800} k={2.5 * res(t, a + 0.2)} col={NAR} /></svg>
      <div style={{ position: 'absolute', left: 960 + 1000 * (1 - ent(t, b, 0.35)), top: 0, bottom: 0, width: 960, background: TIN }}>
        <div style={{ position: 'absolute', left: 80, top: 120, fontFamily: F, fontWeight: 900, color: '#fff' }}><span style={{ fontSize: 60, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>CONVENTILLO</span><div style={{ fontSize: 118, letterSpacing: -5, lineHeight: 1.1, marginTop: 16, whiteSpace: 'nowrap' }}>{c ? <><span style={{ color: NAR }}>{c}</span> FAMILIAS</> : ''}</div></div>
        <svg viewBox="0 0 960 1080" style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: c }, (_, i) => <g key={i} transform={`translate(${115 + (i % 10) * 82} ${570 + Math.floor(i / 10) * 125})`}><rect x={-37} y={-94} width={74} height={104} rx={8} fill="#ffe39a" /><Fam x={2} y={2} k={0.55} col={[NAR, '#2c6b3f', '#2b5f8a'][i % 3]} /></g>)}</svg>
      </div>
    </Escena>
  );
};

/* ---------- sonido ---------- */
const Sfx: React.FC = () => {
  const s = (t: number, src: string, v: number, key: string) => <Sequence key={key} from={Math.max(0, Math.round(t * FPS))}><Audio src={staticFile(src)} volume={v} /></Sequence>;
  const escenas = [en('h1', 'ahi'), en('h2', 'dos'), en('h2', 'era'), en('h3', 'dejan'), en('h3', 'asi'), en('h4', 'convencio'), en('h4', 'ano', 2) - 0.2, en('p4', 'aparecio'), INICIO.donde - 0.2, en('donde', 'porque'), en('h5', 'saca'), en('h5', 'familia') - 0.2];
  return (
    <>
      {TOMAS.filter((x) => x.t > INICIO.donde - 0.5).map((x, i) => s(x.t - 0.08, 'barrido.wav', 0.2, 'w' + i))}
      {NUMS.map((x, i) => s(x.t, 'golpe.wav', 0.45, 'n' + i))}
      {LISTAS.map((x, i) => s(x.t, 'pop.wav', 0.5, 'l' + i))}
      {SELLOS.map((x, i) => s(x.t, 'sello.wav', 0.55, 's' + i))}
      {escenas.map((x, i) => s(x - 0.15, 'barrido.wav', 0.45, 'e' + i))}
      {VIAJES.map((v, i) => s(v.t + 1.05, 'golpe.wav', 0.7, 'v' + i))}
      {VIAJES.flatMap((v, i) => Array.from({ length: 9 }, (_, j) => s(v.t + 0.08 + j * 0.105, 'tic.wav', 0.32, `t${i}-${j}`)))}
      {CAP.map((c, i) => s(tNombre(c), 'golpe.wav', 0.6, 'k' + i))}
      {CAP.map((c, i) => s(INICIO[c.k] - 0.1, 'pop.wav', 0.5, 'kk' + i))}
      {[en('donde', 'san'), en('donde', 'monserrat'), en('donde', 'boca'), en('donde', 'plaza'), en('donde', 'lezama')].map((x, i) => s(x - 0.08, 'pop.wav', 0.45, 'ub' + i))}
      {s(en('donde', 'chico') - 0.1, 'golpe.wav', 0.6, 'ch')}
      {s(en('h5', 'tuneles') + 0.45, 'golpe.wav', 0.7, 'tun')}
      {s(en('h2', 'dividiendo') - 0.35, 'golpe.wav', 0.5, 'lote')}
      {s(en('p4', 'escondida') + 0.55, 'golpe.wav', 0.7, 'cuadro')}
      {Array.from({ length: 6 }, (_, i) => s(en('h3', 'conventillos') + 0.1 + i * 0.32, 'pop.wav', 0.35, 'cv' + i))}
      {OPCIONES.flatMap((o, i) => [s(alPulso(en('remate', o.q) - 0.2), 'pop.wav', 0.45, 'es' + i), s(alPulso(en('remate', o.w) - 0.05), 'golpe.wav', 0.5, 'en' + i)])}
      {s(en('remate', 'historia') - 0.15, 'golpe.wav', 0.75, 'fin')}
      {s(INICIO.cierre - 0.15, 'barrido.wav', 0.5, 'cz')}
      {s(INICIO.remate - 0.25, 'barrido.wav', 0.5, 'el')}
    </>
  );
};

/* ---------- la película ---------- */
export const DocSanTelmo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Tomas t={t} />
      <Apertura t={t} />
      <Numero t={t} />
      <Lista t={t} />
      <Credito t={t} />
      <Sello t={t} />
      <Ubicacion t={t} />
      <Rio t={t} />
      <Tunel t={t} />
      <DosVidas t={t} />
      <AlbusMira t={t} />
      <Carretas t={t} />
      <Medidas t={t} />
      <Lote t={t} />
      <Muertes t={t} />
      <Mudanza t={t} />
      <Conventillo t={t} />
      <Puestos t={t} />
      <Cuadro t={t} />
      <Ruta t={t} />
      <Hud t={t} />
      <Viaje t={t} />
      <Elegir t={t} />
      <Final t={t} />
      <Cierre t={t} />
      <Subtitulos t={t} />
      {BLOQUES.map((b) => <Sequence key={b.k} from={Math.round(INICIO[b.k] * FPS)}><Audio src={staticFile(`doc/w-${b.k}.mp3`)} /></Sequence>)}
      {['pix-road-584375.mp3', 'pix-road-584375.mp3', 'pix-afro-house-455843.mp3'].map((m, i) => {
        const a = TR[i] - ANTES[i], fin = i < 2 ? TR[i + 1] : DOC4_FIN;
        return <Sequence key={m + i} from={Math.round(a * FPS)} durationInFrames={Math.round((fin - a) * FPS)}><Cortina musica={m} desde={GOLPE[i] - ANTES[i]} fin={fin - a} /></Sequence>;
      })}
      <Sfx />
    </AbsoluteFill>
  );
};
export const DOC4_INFO = { INICIO, FIN: DOC4_FIN };

/** Miniatura 1280×720. */
export const SanTelmoMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: TIN }}>
    <Img src={staticFile('doc/x21.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.2) contrast(1.05)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,0.9) 0%, rgba(18,18,18,0.6) 52%, rgba(18,18,18,0) 88%)' }} />
    <div style={{ position: 'absolute', left: 52, top: 44, fontFamily: F, fontWeight: 900 }}>
      <div style={{ display: 'inline-block', fontSize: 64, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>SAN TELMO</div>
      <div style={{ marginTop: 18, fontSize: 176, lineHeight: 0.9, color: '#fff', letterSpacing: -8, textShadow: '0 6px 26px rgba(0,0,0,0.75)' }}>¿POR QUÉ<br />SE FUERON<br /><span style={{ color: SOL }}>LOS RICOS?</span></div>
    </div>
  </AbsoluteFill>
);
