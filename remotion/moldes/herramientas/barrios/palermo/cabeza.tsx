/**
 * Formato 15, n.º 5 — YouTube horizontal «Palermo», capítulo 3 de «Buenos Aires, barrio por barrio».
 * Hilo conductor: el dormitorio de Rosas (se planta en 1838, vuelve en 1900) y la quinta de un solo hombre que terminó siendo de todos.
 * Datos y fuentes: remotion/moldes/piezas/youtube-05-palermo.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { AlbusAccion } from './AlbusAnim';
import { Cortina } from './Cortina';
import { AperturaPalermo } from './AperturaPalermo';
import { Agua, Vapor, G, ROJO, AZUL, VERDE, CREMA } from './Boca';
import { Persona, Casa } from './Dibujos';
import { Arboleda, BoteRemo, Cama, Caseron, Ecuestre, Escenario, Estatua, Explosion, Fondo, Gente, Obrero, Palmera, Pasto, Rosas, Sarmiento, Varado } from './Palermo';
import DOCE from './doce.json';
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
  { k: 'intro', v: wIntro, antes: 0.25 }, { k: 'donde', v: wDonde, antes: 0.6 }, { k: 'h1', v: h1, antes: 1.45 }, { k: 'h2', v: h2, antes: 1.45 }, { k: 'h3', v: h3, antes: 1.45 }, { k: 'h4', v: h4, antes: 0.7 }, { k: 'h5', v: h5, antes: 1.45 },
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
export const DOC5_FIN = INICIO.cierre + wCierre[wCierre.length - 1].t + 3.2;
const en = (k: string, w: string, n = 1) => INICIO[k] + palabra(bloque(k), w, n);
const finBloque = (k: string) => { const v = bloque(k); const u = v[v.length - 1]; return INICIO[k] + u.t + u.d; };

/* ---------- música: un tema para la historia y otro para los planes (los dos a 120) ---------- */
const TR = [0, INICIO.h3 - 0.25, INICIO.p1 + p1[0].t];
const GOLPE = [0.337, 0.337 + 66, 0.267 + 32];
const ANTES = [0, 1, 1.6];
const seg = (t: number) => (t < TR[1] ? 0 : t < TR[2] ? 1 : 2);
const pulso = (t: number) => { const g = TR[seg(t)], b = 0.5; return g + Math.round((t - g) / b) * b; };
const alPulso = (t: number) => { const b = pulso(t); return Math.abs(b - t) < 0.2 ? b : t; };

/* ---------- el año ---------- */
const VIAJES = [
  { t: INICIO.h1 - 1.3, fin: INICIO.h1 + 0.35, de: 2026, a: 1838, txt: 'LA QUINTA', bg: TIN },
  { t: INICIO.h2 - 1.3, fin: INICIO.h2 + 0.3, de: 1838, a: 1852, txt: 'LA DERROTA', bg: TIN },
  { t: INICIO.h3 - 1.3, fin: INICIO.h3 + 0.05, de: 1852, a: 1899, txt: 'LA NOCHE DE LA DINAMITA', bg: TIN },
  { t: INICIO.h5 - 1.3, fin: INICIO.h5 + 0.05, de: 1899, a: 1901, txt: 'LA OTRA ORILLA DEL BARRIO', bg: TIN },
  { t: INICIO.p1 - 1.1, fin: INICIO.p1 - 0.02, de: 1901, a: 2026, txt: '5 PLANES', bg: NAR },
];

/* ---------- planes ---------- */
const CAP = [
  { k: 'p1', n: 1, nombre: 'EL ROSEDAL', sub: 'EN LOS BOSQUES DE PALERMO', w: 'rosedal' },
  { k: 'p2', n: 2, nombre: 'JARDÍN JAPONÉS', sub: 'PUENTES, CARPAS Y TÉ', w: 'jardin' },
  { k: 'p3', n: 3, nombre: 'PLANETARIO', sub: 'GALILEO GALILEI', w: 'planetario' },
  { k: 'p4', n: 4, nombre: 'MALBA', sub: 'ARTE LATINOAMERICANO', w: 'malba' },
  { k: 'p5', n: 5, nombre: 'PALERMO SOHO', sub: 'PLAZA SERRANO Y ALREDEDORES', w: 'palermo' },
] as const;
const tNombre = (c: (typeof CAP)[number]) => en(c.k, c.w);

/* ---------- tomas (foto, palabra que la dispara, encuadre) ---------- */
type Toma = { t: number; src: string; foco?: string; zoom?: number; borrosa?: boolean };
const T = (k: string, w: string, src: string, o: Partial<Toma> = {}, n = 1): Toma => ({ t: alPulso(en(k, w, n) - 0.04), src, ...o });
const TOMAS: Toma[] = [
  { t: 0, src: 'ph11' },
  T('h2', 'el', 'js5', { foco: '50% 55%' }),
  T('h2', 'rosas', 'js18', { foco: '80% 30%', zoom: 1.2 }),
  T('h2', 'pierde', 'js5', { foco: '60% 60%', zoom: 1.35 }),
  T('h2', 'no', 'sm4', { foco: '50% 32%' }),
  T('h2', 'inaugura', 'ph3', { foco: '50% 40%' }),
  T('h2', '35', 'ph4', { foco: '50% 55%' }),
  T('h2', 'personas', 'ph2', { foco: '50% 50%' }),
  T('h2', 'sigue', 'pg9', { foco: '45% 45%' }),
  T('h3', 'para', 'ph13', { borrosa: true }),
  T('h4', 'lo', 'sm10', { foco: '50% 50%' }),
  T('h4', 'rodin', 'ro1', { foco: '50% 22%' }),
  T('h4', 'escultor', 'ro1', { foco: '50% 40%', zoom: 1.3 }),
  T('h4', 'y', 'ph13', { borrosa: true }, 3),
  T('h5', 'chico', 'bo24', { foco: '50% 32%' }),
  T('h5', 'es', 'bo33', { foco: '55% 40%' }, 2),
  T('h5', 'hoy', 'bo30', { foco: '50% 88%' }),
  T('h5', 'lleva', 'bo26', { foco: '50% 45%' }),
  T('h5', 'termina', 'bo31', { foco: '50% 50%' }),
  T('h5', 'plaza', 'pc3', { foco: '50% 55%' }),
  T('h5', 'julio', 'pc7', { foco: '50% 50%' }),
  T('p1', 'rosedal', 'pr10', { foco: '50% 45%' }),
  T('p1', '1914', 'ph7', { foco: '50% 45%', zoom: 1.12 }),
  T('p1', 'miles', 'pr8', { foco: '40% 75%' }),
  T('p1', 'puente', 'pl4', { foco: '15% 45%', zoom: 1.35 }),
  T('p1', 'lago', 'pl7', { foco: '60% 60%' }),
  T('p1', 'entrar', 'pr6', { foco: '50% 55%' }),
  T('p2', 'jardin', 'pj5', { foco: '40% 60%' }),
  T('p2', 'colectividad', 'jb5', { foco: '55% 45%' }),
  T('p2', 'visita', 'jb4', { foco: '50% 55%' }),
  T('p2', 'puentes', 'pj3', { foco: '30% 55%', zoom: 1.15 }),
  T('p2', 'casa', 'pj7', { foco: '55% 35%' }),
  T('p3', 'planetario', 'pp13', { foco: '50% 45%' }),
  T('p3', 'parece', 'pp11', { foco: '65% 45%', zoom: 1.12 }),
  T('p3', 'adentro', 'pp8', { foco: '50% 50%' }),
  T('p3', 'casi', 'pp12', { foco: '50% 55%' }),
  T('p3', 'meteoritos', 'pp17', { foco: '50% 45%' }),
  T('p4', 'malba', 'pm11', { foco: '50% 50%' }),
  T('p4', 'museo', 'pm7', { foco: '50% 45%' }),
  T('p4', 'coleccion', 'pm6', { foco: '50% 45%' }),
  T('p4', 'cine', 'pm2', { foco: '40% 50%' }),
  T('p5', 'palermo', 'ps11', { foco: '45% 50%' }),
  T('p5', 'plaza', 'pc5', { foco: '50% 55%' }),
  T('p5', 'fines', 'pc1', { foco: '40% 55%' }),
  T('p5', 'alrededor', 'ps13', { foco: '50% 55%' }),
  T('p5', 'murales', 'ps10', { foco: '50% 50%' }),
  T('p5', 'bares', 'pc3', { foco: '65% 55%', zoom: 1.2 }),
  { t: finBloque('p5') + 0.35, src: 'pl6', borrosa: true },
].sort((a, b) => a.t - b.t);

/* ---------- picos ---------- */
type Num = { t: number; valor: number; pre?: string; suf?: string; arriba: string; abajo?: string; bg: string; fg: string; lado: 'izq' | 'der'; ano?: boolean; dur?: number };
const N = (k: string, w: string, o: Omit<Num, 't'>, n = 1): Num => ({ t: alPulso(en(k, w, n) - 0.05), ...o });
const NUMS: Num[] = [
  N('h2', '1875', { valor: 1875, arriba: 'SE INAUGURA', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.7 }),
  N('h2', '35', { valor: 35000, arriba: 'FUERON', abajo: 'PERSONAS', bg: TIN, fg: '#fff', lado: 'der', dur: 1.9 }),
  N('p1', '1914', { valor: 1914, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.6 }),
  N('p2', '1967', { valor: 1967, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.5 }),
];
const L = (k: string, ws: [string, string, number?][], finEn: number) => ws.map(([w, txt, n]) => ({ t: alPulso(en(k, w, n ?? 1) - 0.03), txt, fin: finEn }));
const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...L('h2', [['domingo', 'DOMINGO FAUSTINO'], ['sarmiento', 'SARMIENTO']], en('h2', 'tiene') - 0.1),
  ...L('h5', [['jorge', 'JORGE LUIS'], ['borges', 'BORGES']], en('h5', 'hoy') - 0.1),
  ...L('p4', [['frida', 'FRIDA KAHLO'], ['xul', 'XUL SOLAR'], ['antonio', 'ANTONIO BERNI']], en('p4', 'cine') - 0.35),
];
const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('h2', 'batalla')), txt: 'BATALLA DE CASEROS', fin: en('h2', 'y') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h2', 'sigue')), txt: 'SIGUE AHÍ', fin: finBloque('h2') + 0.15, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'rodin')), txt: 'AUGUSTE RODIN', fin: en('h4', 'pero') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'anos')), txt: 'CON SU HERMANA, 1908', fin: en('h5', 'escribe') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'julio')), txt: 'PLAZA JULIO CORTÁZAR', fin: en('h5', 'y', 2) - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p1', 'gratis')) - 0.2, txt: 'ENTRADA GRATIS', fin: finBloque('p1') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p2', 'principe')), txt: 'LA VISITA DE AKIHITO', fin: en('p2', 'tiene') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p2', 'te')) - 0.2, txt: 'CASA DE TÉ', fin: finBloque('p2') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p3', 'nueve')), txt: 'CASI 9.000 ESTRELLAS', fin: en('p3', 'y') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p3', 'verdad')) - 0.2, txt: 'METEORITOS DE VERDAD', fin: finBloque('p3') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p4', 'cine')), txt: 'CINE PROPIO', fin: finBloque('p4') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p5', 'cortazar')), txt: 'O PLAZA CORTÁZAR', fin: en('p5', 'los') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p5', 'feria')), txt: 'FERIA DE ARTISTAS', fin: en('p5', 'y') - 0.1, bg: SOL, fg: TIN },
];

/* ---------- apertura ---------- */
const Apertura: React.FC<{ t: number }> = ({ t }) => (t > INICIO.donde + 0.25 ? null : (
  <AperturaPalermo t={t} nombre="PALERMO" capitulo={3} T={{ rema: en('intro', 'donde', 2), noche: en('intro', 'noche'), quinta: en('intro', 'todo'), hombre: en('intro', 'solo'), caseron: en('intro', 'tenia'), barco: en('intro', 'barco'), hasta: en('intro', 'hasta'), dinamita: en('intro', 'dinamita'),
    titulo: en('intro', 'esto', 2), historia: en('intro', 'historia'), final: en('intro', 'final'), cinco: en('intro', 'cinco'), fin: INICIO.donde }} />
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
  const txt = plan ? `PLAN ${plan.n}/5` : t < INICIO.h2 - 1.3 ? '1838' : t < en('h2', 'y', 2) - 0.1 ? '1852' : t < INICIO.h3 - 1.3 ? '1875' : t < en('h4', 'en') - 0.1 ? '1899' : t < en('h4', 'pero') - 0.1 ? '1900' : t < en('h4', 'y', 3) - 0.1 ? '1985' : t < INICIO.h5 - 1.3 ? '1999' : 'BORGES';
  return (
    <div style={{ position: 'absolute', top: 26, left: 36, display: 'flex', alignItems: 'center', gap: 14, background: TIN, borderRadius: 12, padding: '7px 18px 9px', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: 22, color: SOL }}>PALERMO</span>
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
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: c.nombre.length > 13 ? 160 : c.nombre.length > 11 ? 178 : 250, lineHeight: 0.95, color: '#fff', letterSpacing: -10, wordSpacing: 14, whiteSpace: 'nowrap', textShadow: '0 12px 50px rgba(0,0,0,0.55)', transform: `scale(${1.3 - 0.3 * ent(t, nm, 0.35)})`, transformOrigin: 'left center' }}>{c.nombre}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Remate: qué plan es para vos y la respuesta a la pregunta del principio. */
const OPCIONES = [
  { cond: '¿EN PAREJA?', q: 'pareja', w: 'rosedal', nombre: 'EL ROSEDAL', src: 'pl7' },
  { cond: '¿CON CHICOS?', q: 'chicos', w: 'planetario', nombre: 'PLANETARIO', src: 'pp13' },
  { cond: '¿LLUEVE?', q: 'llueve', w: 'malba', nombre: 'MALBA', src: 'pm7' },
  { cond: '¿CON AMIGOS?', q: 'amigos', w: 'palermo', nombre: 'PALERMO SOHO', src: 'pc3' },
];
const Elegir: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.remate - 0.25, fin = en('remate', 'una') - 0.15;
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
/** Remate: la noche que quisieron borrarla → lo que quedó → la quinta de uno, el jardín de todos. */
const Final: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('remate', 'una') - 0.1), q = alPulso(en('remate', 'y') - 0.1), u = alPulso(en('remate', 'fue') - 0.1), h = alPulso(en('remate', 'hoy') - 0.1), f = t * FPS;
  if (t < a || t > INICIO.cierre + 0.2) return null;
  const txt = (top: number, s: number, c: React.ReactNode, t0: number) => <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: s, lineHeight: 0.98, letterSpacing: -s * 0.045, wordSpacing: s * 0.08, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,0.55)', transform: `scale(${1.25 - 0.25 * ent(t, t0, 0.35)})` }}>{c}</div>;
  return (
    <AbsoluteFill style={{ background: t < q ? 'linear-gradient(180deg,#0d1030,#6a3a4a)' : t < u ? 'linear-gradient(180deg,#4aa8dc,#fff0c4)' : t < h ? '#23182c' : 'linear-gradient(180deg,#ff8a3c,#ffdc7c 70%)', clipPath: `circle(${ent(t, a, 0.35) * 150}% at 50% 50%)`, overflow: 'hidden' }}>
      {t < q && <><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><g transform="translate(960 60)"><Arboleda seed="no" n={12} s={0.6} y={-20} /><Pasto c="#33472f" c2="#2a3c28" /><g opacity={1 - ent(t, en('remate', 'nada') - 0.35, 0.8)}><Caseron luz={0.9} /></g></g><rect width={1920} height={1080} fill="#0d1030" opacity={0.25} /></svg>{txt(120, 118, <>QUISIERON QUE<br />NO QUEDARA <span style={{ color: SOL }}>NADA</span></>, a)}</>}
      {t >= q && t < u && <><Escenario ancho l="final" f={f} t={t} a={q} k={q} b={u} z={1.04} cy={680} />{txt(90, 150, t < en('remate', 'arboles') - 0.1 ? 'Y QUEDÓ LO MEJOR' : t < en('remate', 'lago') - 0.1 ? 'LOS ÁRBOLES' : t < en('remate', 'puerta') - 0.1 ? 'EL LAGO' : 'LA PUERTA ABIERTA', t < en('remate', 'arboles') - 0.1 ? q : t < en('remate', 'lago') - 0.1 ? en('remate', 'arboles') - 0.1 : t < en('remate', 'puerta') - 0.1 ? en('remate', 'lago') - 0.1 : en('remate', 'puerta') - 0.1)}</>}
      {t >= u && t < h && <><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><g transform="translate(1330 130)"><g opacity={0.3}><Caseron s={0.85} /></g><Rosas x={0} y={G + 60} s={1.45} f={f} /></g></svg><div style={{ position: 'absolute', left: 120, top: 330, fontFamily: F, fontWeight: 900, fontSize: 120, lineHeight: 0.98, letterSpacing: -5, color: '#fff' }}>LA QUINTA<br />DE UN SOLO<br /><span style={{ color: SOL }}>HOMBRE</span></div></>}
      {t >= h && <><Escenario ancho l="final" f={f} t={t} a={h} k={h} b={h + 5} z={1 + 0.02 * (t - h)} cy={690} />{txt(70, 190, <span style={{ textShadow: `0 8px 0 ${NAR}, 0 20px 50px rgba(0,0,0,0.35)` }}>EL JARDÍN<br />DE TODOS</span>, h)}</>}
    </AbsoluteFill>
  );
};
