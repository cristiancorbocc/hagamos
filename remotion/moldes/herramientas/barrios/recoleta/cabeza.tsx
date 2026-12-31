/**
 * Formato 15, n.º 6 — YouTube horizontal «Recoleta», capítulo 4 de «Buenos Aires, barrio por barrio».
 * Hilo conductor: la huerta de los frailes (se planta en 1732, en 1822 es cementerio) y un barrio que nació para estar lejos de todos.
 * Datos y fuentes: remotion/moldes/piezas/youtube-06-recoleta.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { AlbusAccion } from './AlbusAnim';
import { Cortina } from './Cortina';
import { AperturaRecoleta } from './AperturaRecoleta';
import { Agua, G, ROJO, AZUL, VERDE, CREMA } from './Boca';
import { Persona, Casa, CALLE, Farol } from './Dibujos';
import { Arboleda, Gente, Pasto } from './Palermo';
import { Barco, Boveda, Convento, Escenario, Flor, Fondo, Fraile, Huerta, ICONOS_RECOLETA, Palacio, Petalo, Pilar, Portico, Repollo } from './Recoleta';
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
  { k: 'intro', v: wIntro, antes: 0.25 }, { k: 'donde', v: wDonde, antes: 0.6 }, { k: 'h1', v: h1, antes: 1.45 }, { k: 'h2', v: h2, antes: 1.45 }, { k: 'h3', v: h3, antes: 0.7 }, { k: 'h4', v: h4, antes: 0.7 }, { k: 'h5', v: h5, antes: 0.6 },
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
export const DOC6_FIN = INICIO.cierre + wCierre[wCierre.length - 1].t + 3.2;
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
  { t: INICIO.h1 - 1.3, fin: INICIO.h1 + 0.35, de: 2026, a: 1732, txt: 'LOS FRAILES', bg: TIN },
  { t: INICIO.h2 - 1.3, fin: INICIO.h2 + 0.3, de: 1732, a: 1822, txt: 'EL CEMENTERIO', bg: TIN },
  { t: en('h3', 'en') - 0.95, fin: en('h3', 'la', 2) - 0.1, de: 1822, a: 1871, txt: 'EL AÑO QUE CAMBIÓ TODO', bg: TIN },
  { t: en('h4', 'en') - 0.95, fin: en('h4', 'eva') - 0.1, de: 1871, a: 1952, txt: 'EVITA', bg: TIN },
  { t: INICIO.p1 - 1.1, fin: INICIO.p1 - 0.02, de: 1976, a: 2026, txt: '5 PLANES', bg: NAR },
];

/* ---------- planes ---------- */
const CAP = [
  { k: 'p1', n: 1, nombre: 'EL CEMENTERIO', sub: 'LA CIUDAD EN MINIATURA', w: 'cementerio' },
  { k: 'p2', n: 2, nombre: 'BELLAS ARTES', sub: 'MUSEO NACIONAL', w: 'museo' },
  { k: 'p3', n: 3, nombre: 'FLORALIS', sub: 'LA FLOR DE ACERO', w: 'floralis' },
  { k: 'p4', n: 4, nombre: 'EL ATENEO', sub: 'GRAND SPLENDID', w: 'el' },
  { k: 'p5', n: 5, nombre: 'LA BIELA', sub: 'BAR NOTABLE', w: 'la' },
] as const;
const tNombre = (c: (typeof CAP)[number]) => en(c.k, c.w);

/* ---------- tomas (foto, palabra que la dispara, encuadre) ---------- */
type Toma = { t: number; src: string; foco?: string; zoom?: number; borrosa?: boolean };
const T = (k: string, w: string, src: string, o: Partial<Toma> = {}, n = 1): Toma => ({ t: alPulso(en(k, w, n) - 0.04), src, ...o });
const TOMAS: Toma[] = [
  { t: 0, src: 'cc13', borrosa: true },
  T('h1', 'tambien', 'pi2', { borrosa: true }),
  T('h4', 'y', 'hd6', { borrosa: true }),
  { t: INICIO.h5 - 0.3, src: 'bn15', borrosa: true },
  { t: INICIO.p3 - 0.1, src: 'mb1', borrosa: true },
  T('p5', 'se', 'bi5', { borrosa: true }),
  T('p5', 'mesa', 'bi12', { borrosa: true }),
  T('h1', '1732', 'pi18', { foco: '50% 50%' }),
  T('h1', 'sigue', 'pi2', { foco: '50% 55%' }),
  T('h3', 'palacios', 'pa4', { foco: '50% 50%' }),
  T('h3', 'estilo', 'av2', { foco: '40% 45%' }),
  T('h3', 'diez', 'av2', { borrosa: true }),
  T('h3', 'adentro', 'cv14', { foco: '50% 55%' }),
  T('h3', 'esquinas', 'cv3', { foco: '50% 50%' }),
  T('h3', 'templos', 'cv15', { foco: '50% 45%' }),
  T('h3', 'lo', 'ae1', { foco: '50% 50%' }, 2),
  T('h4', 'pero', 'hm14', { foco: '50% 55%' }),
  T('h4', 'eva', 'hu2', { foco: '42% 42%', zoom: 1.5 }),
  T('h4', 'residencia', 'hu3', { foco: '55% 55%' }),
  T('h4', 'tres', 'hd6', { foco: '50% 60%' }),
  T('h4', 'llega', 'hm17', { foco: '50% 75%' }),
  T('h4', 'aca', 'hm10', { foco: '50% 30%' }),
  T('h5', 'residencia', 'hu8', { foco: '50% 45%' }),
  T('h5', 'demolieron', 'hu11', { foco: '50% 60%' }),
  T('h5', 'hoy', 'bn15', { foco: '50% 45%' }),
  T('h5', 'nacional', 'bn3', { foco: '60% 40%', zoom: 1.12 }),
  T('h5', 'convento', 'cc13', { foco: '50% 40%' }),
  T('h5', '1980', 'cc9', { foco: '45% 50%' }),
  T('h5', 'casa', 'hb4', { foco: '50% 50%' }),
  T('h5', 'agua', 'hb1', { foco: '50% 50%' }),
  T('h5', '1933', 'mb4', { foco: '50% 55%' }),
  T('p1', 'cementerio', 'me16', { foco: '50% 45%' }),
  T('p1', 'busca', 'hm7', { foco: '50% 50%' }),
  T('p1', 'pedi', 'ae2', { foco: '50% 50%' }),
  T('p1', 'calles', 'cv9', { foco: '45% 55%' }),
  T('p2', 'museo', 'mb2', { foco: '50% 45%' }),
  T('p2', 'van', 'mb2', { borrosa: true }),
  T('p2', 'tiene', 'mb1', { foco: '50% 50%' }),
  T('p4', 'el', 'at1', { foco: '50% 45%' }),
  T('p4', 'libreria', 'ai8', { foco: '50% 60%' }),
  T('p4', 'palcos', 'ai3', { foco: '50% 50%' }),
  T('p4', 'telon', 'ai11', { foco: '50% 45%' }),
  T('p4', 'cupula', 'ai7', { foco: '50% 50%' }),
  T('p4', 'escenario', 'ai6', { foco: '50% 45%', zoom: 1.25 }),
  T('p5', 'la', 'bi10', { foco: '50% 70%' }),
  T('p5', 'bar', 'bi5', { foco: '45% 70%' }),
  T('p5', 'adentro', 'bi12', { foco: '50% 45%' }),
  { t: finBloque('p5') + 0.35, src: 'bi13', borrosa: true },
].sort((a, b) => a.t - b.t);

/* ---------- picos ---------- */
type Num = { t: number; valor: number; pre?: string; suf?: string; arriba: string; abajo?: string; bg: string; fg: string; lado: 'izq' | 'der'; ano?: boolean; dur?: number };
const N = (k: string, w: string, o: Omit<Num, 't'>, n = 1): Num => ({ t: alPulso(en(k, w, n) - 0.05), ...o });
const NUMS: Num[] = [
  N('h5', '1980', { valor: 1980, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'der', ano: true, dur: 1.5 }),
  N('h5', '1933', { valor: 1933, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.5 }),
];
const L = (k: string, ws: [string, string, number?][], finEn: number) => ws.map(([w, txt, n]) => ({ t: alPulso(en(k, w, n ?? 1) - 0.03), txt, fin: finEn }));
const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...L('h5', [['cuartel', 'CUARTEL'], ['hospital', 'HOSPITAL'], ['asilo', 'ASILO']], en('h5', 'desde') - 0.1),
];
const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('h1', 'sigue')), txt: 'SIGUE EN PIE', fin: en('h1', 'tambien') - 0.4, bg: SOL, fg: TIN },
  { t: alPulso(en('h3', 'frances')), txt: 'ESTILO FRANCÉS', fin: en('h3', 'diez') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h3', 'ciudad')), txt: 'UNA CIUDAD EN MINIATURA', fin: finBloque('h3') + 0.45, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'visitada')), txt: 'LA MÁS VISITADA', fin: en('h4', 'en') - 1.0, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'residencia')), txt: 'RESIDENCIA PRESIDENCIAL', fin: en('h4', 'tres') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h4', 'golpe')), txt: 'GOLPE DE ESTADO', fin: en('h4', 'y', 1) - 0.2, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'demolieron')), txt: 'LA DEMOLIERON', fin: en('h5', 'hoy') - 0.1, bg: NAR, fg: TIN },
  { t: alPulso(en('h5', 'biblioteca')), txt: 'BIBLIOTECA NACIONAL', fin: en('h5', 'convento') - 0.2, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'cultural')) - 0.1, txt: 'CENTRO CULTURAL RECOLETA', fin: en('h5', 'casa') - 0.3, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'bombas')), txt: 'LA CASA DE BOMBAS', fin: en('h5', 'agua') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'bellas')), txt: 'MUSEO DE BELLAS ARTES', fin: en('h5', 'ahora') - 0.2, bg: SOL, fg: TIN },
  { t: alPulso(en('p1', 'duarte')), txt: 'BÓVEDA DUARTE', fin: en('p1', 'pedi') - 0.3, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p1', 'plano')), txt: 'PEDÍ UN PLANO', fin: en('p1', 'calles') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p2', 'mayor')), txt: 'LA MAYOR DE ARTE ARGENTINO', fin: finBloque('p2') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p4', 'cupula')), txt: 'LA CÚPULA PINTADA', fin: en('p4', 'escenario') - 0.2, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p4', 'cafe')) - 0.2, txt: 'CAFÉ EN EL ESCENARIO', fin: finBloque('p4') + 0.4, bg: SOL, fg: TIN },
];

/* ---------- apertura ---------- */
const Apertura: React.FC<{ t: number }> = ({ t }) => (t > INICIO.donde + 0.25 ? null : (
  <AperturaRecoleta t={t} nombre="RECOLETA" capitulo={4} T={{ flor: en('intro', 'flor'), frailes: en('intro', 'pero'), huerta: en('intro', 'frailes'), cementerio: en('intro', 'cementerio'), vecinos: en('intro', 'vecinos'), hasta: en('intro', 'hoy'),
    titulo: en('intro', 'esto'), historia: en('intro', 'historia'), final: en('intro', 'final'), cinco: en('intro', 'cinco'), fin: INICIO.donde }} />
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
  if (t < INICIO.h1 + 0.35 || (t > INICIO.h5 - 0.2 && t < INICIO.p1) || t > INICIO.remate - 0.3 || VIAJES.some((v) => t >= v.t && t < v.fin)) return null;
  const plan = CAP.findLast((c) => t >= INICIO[c.k]);
  if (plan && t < tNombre(plan)) return null;
  const txt = plan ? `PLAN ${plan.n}/5` : t < INICIO.h2 - 1.3 ? '1732' : t < en('h3', 'en') - 0.95 ? '1822' : t < en('h3', 'diez') - 0.1 ? '1871' : t < INICIO.h4 - 0.1 ? '1881' : t < en('h4', 'en') - 0.95 ? 'HOY' : t < en('h4', 'tres') - 0.1 ? '1952' : t < en('h4', 'lo') - 0.1 ? '1955' : t < en('h4', 'en', 6) - 0.1 ? '1957' : t < en('h4', 'y', 3) - 0.1 ? '1971' : '1976';
  return (
    <div style={{ position: 'absolute', top: 26, left: 36, display: 'flex', alignItems: 'center', gap: 14, background: TIN, borderRadius: 12, padding: '7px 18px 9px', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: 22, color: SOL }}>RECOLETA</span>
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
  { cond: '¿LLUEVE?', q: 'llueve', w: 'bellas', nombre: 'BELLAS ARTES', src: 'mb2' },
  { cond: '¿CON CHICOS?', q: 'chicos', w: 'floralis', nombre: 'FLORALIS', src: '' },
  { cond: '¿EN PAREJA?', q: 'pareja', w: 'ateneo', nombre: 'EL ATENEO', src: 'ai11' },
  { cond: '¿CON AMIGOS?', q: 'amigos', w: 'biela', nombre: 'LA BIELA', src: 'bi11' },
];
const Elegir: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.remate - 0.25, fin = en('remate', 'unos') - 0.35;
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
            {t >= tn && (o.src ? <Img src={staticFile(`doc/${o.src}.jpg`)} style={{ position: 'absolute', left: 560, top: 0, height: '100%', width: 1140, objectFit: 'cover', opacity: Math.min(1, n), filter: 'saturate(1.15) brightness(0.8)', transform: `scale(${1.2 - 0.2 * n})` }} />
              : <svg viewBox="-570 380 1140 160" style={{ position: 'absolute', left: 560, top: 0, width: 1140, height: 160, background: '#4aa8dc', opacity: Math.min(1, n) * 0.92 }}><g transform="translate(330 0)"><Arboleda seed="fl1" n={12} s={0.5} y={-250} /><Flor y={560} s={0.42} f={t * FPS} /></g></svg>)}
            <div style={{ position: 'absolute', left: 560, top: 0, bottom: 0, width: 700, background: 'linear-gradient(90deg, #1f1f1f, rgba(31,31,31,0))' }} />
            <div style={{ position: 'absolute', left: 34, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: F, fontWeight: 900, fontSize: 60, color: SOL }}>{o.cond}</div>
            {t >= tn && <div style={{ position: 'absolute', left: 600, top: 0, bottom: 0, display: 'flex', alignItems: 'center', transform: `scale(${1.4 - 0.4 * n})`, transformOrigin: 'left center', fontFamily: F, fontWeight: 900, fontSize: 88, color: '#fff', letterSpacing: -3, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>{o.nombre}</div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
/** Remate, como San Telmo y La Boca: la imagen del principio, dada vuelta. Buscaban silencio y plantaron una huerta → floreció un barrio entero.
 * Un solo plano: la huerta crece, los años corren como en la apertura y detrás se levantan los palacios y se abre la flor. Después, la pieza que sigue. */
const Final: React.FC<{ t: number }> = ({ t }) => {
  const a = en('remate', 'unos') - 0.35, s0 = en('remate', 'silencio') - 0.1, h = en('remate', 'plantaron') - 0.1, c = en('remate', 'casi') - 0.1, b = en('remate', 'florecio') - 0.12, k = en('remate', 'en', 2) - 0.45, ch = en('remate', 'chacarita') - 0.1, f = t * FPS;
  if (t < a || t > INICIO.cierre + 0.2) return null;
  const Y: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: SOL }}>{children}</span>;
  const txt = (top: number, s: number, x: React.ReactNode, t0: number, sh = '0 5px 0 rgba(18,18,18,0.35), 0 8px 40px rgba(0,0,0,0.6)') => <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: s, lineHeight: 0.98, letterSpacing: -s * 0.045, wordSpacing: s * 0.08, color: '#fff', textShadow: sh, transform: `scale(${1.25 - 0.25 * ent(t, t0, 0.35)})` }}>{x}</div>;
  const u = interpolate(t, [c, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }), noche = t > c && t < b ? 0.5 - 0.5 * Math.cos(u * Math.PI * 4) : 0, flo = ent(t, b, 0.5), fl = res(t, b + 0.15, 13);
  const crece = 0.12 + 0.88 * ent(t, h, 0.9), va = interpolate(t, [c, c + 1.1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ clipPath: `circle(${ent(t, a, 0.35) * 150}% at 50% 50%)`, overflow: 'hidden', background: 'linear-gradient(180deg,#5fb0dc,#fff0c8 78%)' }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,#141a44,#6a4078 78%)', opacity: noche }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,#ff8a3c,#ffdc7c 72%)', opacity: flo }} />
      {t < k + 0.4 && <SVG cy={900} dy={95} z={0.96 + 0.006 * (t - a)}>
        <defs><radialGradient id="solf"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient></defs>
        {t >= b && <g transform={`translate(0 ${560 - 170 * flo})`} opacity={flo}><circle r={620} fill="url(#solf)" /><circle r={250} fill="#ffe59a" /></g>}
        {t < b + 0.6 && <g opacity={1 - ent(t, b, 0.5)}><path d="M-1165,790 Q-900,700 -600,716 T300,712 T1165,760 V900 H-1165 Z" fill="#8aa860" /><Arboleda seed="fr" n={6} s={0.5} y={-40} hueco={640} /><Convento x={150} n={6} /></g>}
        {t >= b && [-960, -560, 560, 960].map((q, i) => { const e = ent(t, b + 0.12 + i * 0.12, 0.9); return <g key={q} transform={`translate(0 ${560 * (1 - e)})`}><Palacio x={q} w={400} h={[400, 330, 340, 410][i]} n={4} p={3} id={i} cupula={i % 3 === 0} c={['#e9dcc2', '#f3e9d4', '#e6dac0'][i % 3]} /></g>; })}
        <Pilar x={-180} s={0.86} />
        <rect x={-1300} y={G - 2} width={2600} height={90} fill="#7f9f56" />
        {t >= b && <Flor x={230} y={G + 62} s={0.62 * fl} f={f} />}
        <Huerta crece={crece} />
        {t < c + 1.2 && <g opacity={1 - va}><Fraile x={-560} y={G + 128} f={f} id={1} modo="cava" s={0.92} /><Fraile x={40} y={G + 120} f={f} id={0} modo={t < h ? 'reza' : 'cava'} s={0.92} /><Fraile x={420} y={G + 150} f={f} id={2} modo={t < h ? 'reza' : 'riega'} s={0.96} /></g>}
        {t >= b && <g transform={`translate(0 ${260 * (1 - ent(t, b + 0.35, 0.7))})`}><Gente seed="fl" n={4} x0={-960} x1={-330} y={G + 175} f={f} hoy brazo={0.8} s={1.15} /><Gente seed="fm" n={3} x0={620} x1={980} y={G + 175} f={f} hoy brazo={0.8} s={1.15} /></g>}
      </SVG>}
      {t >= s0 && t < h && txt(64, 120, <>BUSCABAN <Y>SILENCIO</Y></>, s0)}
      {t >= h && t < c && txt(64, 120, <>PLANTARON <Y>UNA HUERTA</Y></>, h)}
      {t >= c && t < b && <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 250, letterSpacing: -8, lineHeight: 1, color: '#fff', textShadow: '0 12px 44px rgba(0,0,0,0.45)', fontVariantNumeric: 'tabular-nums' }}>{Math.round(1732 + u * (2026 - 1732))}</div>}
      {t >= b && t < k + 0.4 && txt(26, 126, <>FLORECIÓ<br />UN BARRIO ENTERO</>, b, `0 7px 0 ${NAR}, 0 20px 50px rgba(0,0,0,0.35)`)}
      {t >= k && <AbsoluteFill style={{ background: 'linear-gradient(180deg,#171a2c,#4a3450)', clipPath: `inset(${(1 - ent(t, k, 0.35)) * 100}% 0 0 0)` }}><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 211) % 1920} cy={(i * 97) % 700} r={2.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
        {['SAN TELMO', 'LA BOCA', 'PALERMO', 'RECOLETA', t > ch ? 'CHACARITA' : '¿?'].map((n, i) => { const nu = i === 4, z = nu ? (t > ch ? res(t, ch) : 0.94 + 0.04 * Math.sin(f / 6)) : 1, X = 224 + i * 368; return <g key={i} transform={`translate(${X} 560) scale(${z}) rotate(${nu ? 3 : 0})`}><path d="M-176,-130 H-40 a40,40 0 1 1 80,0 H176 V-40 a40,40 0 1 1 0,80 V130 H-176 V40 a40,40 0 1 0 0,-80 Z" fill={nu ? SOL : ['#a5281e', AZUL, VERDE, NAR][i]} stroke={TIN} strokeWidth={9} strokeLinejoin="round" /><text y={-26} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={nu ? TIN : '#fff'} opacity={0.85}>CAPÍTULO {i + 1}</text><text y={34} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={n.length > 8 ? 40 : n.length > 7 ? 44 : 50} fill={nu ? TIN : '#fff'}>{n}</text></g>; })}</svg>{txt(130, 100, <>LA PIEZA <Y>QUE SIGUE</Y></>, k)}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
