/**
 * Formato 15 v2 — YouTube horizontal «5 escapadas a menos de 2 horas» (dueño 14/12/2026: "más ritmo… picos…
 * números… más color… editor senior… cierre corto con call to action").
 * Reglas de esta edición:
 *  - Hilo conductor: el cuentakilómetros desde el Obelisco (km 0 → 32 → 87 → 103 → 120 → 172).
 *  - Todo corte cae en el pulso de la música (road 120 bpm y afro house 120,5 bpm, medidos); el drop del afro cae
 *    justo en «Kilómetro 172» (pico final).
 *  - Un pico cada 5–8 s: número que cuenta en un bloque de color, látigo de foto, lista que aparece al pulso, sello
 *    «LO MEJOR», gancho a pantalla completa al final de cada capítulo («¿Y si lo que buscás es comer?»).
 *  - Fotos reales de Commons con látigo (desenfoque de movimiento) y golpe de zoom; color de marca en los bloques.
 *  - Subtítulos abajo siempre prendidos; crédito arriba a la derecha; cierre de 5 s: «Más escapadas en chehagamos.com».
 * Datos: src/escapadas/escapadas.ts + fuentes abiertas (censo 2010 de Uribelarrea, superficie de islas de Tigre,
 * fundaciones), ver remotion/moldes/piezas/youtube-01-escapadas.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { Cortina } from './Cortina';
import wIntro from '../public/doc/w-intro.json';
import w1 from '../public/doc/w-c1.json';
import w2 from '../public/doc/w-c2.json';
import w3 from '../public/doc/w-c3.json';
import w4 from '../public/doc/w-c4.json';
import w5 from '../public/doc/w-c5.json';
import wElegir from '../public/doc/w-elegir.json';
import wCierre from '../public/doc/w-cierre.json';
import CRED from '../public/doc/creditos.json';

type P = { t: number; d: number; w: string };
const FPS = 30;
const PAPEL = '#f6f5f2';
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const ent = (t: number, t0: number, d = 0.3) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EXPO });
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '');

/* ---------- pulso de la música ---------- */
const ROAD_DESDE = 16.33; // compás 8 de «Road Adventure» (fase 0,33 s, 120 bpm): arranca con energía
const BEAT_A = 0.5, BEAT_B = 60 / 120.5;
const AFRO_DROP = 0.02 + 48 * 4 * BEAT_B; // compás 48 del afro house (segundo drop)

/* ---------- línea de tiempo ---------- */
const BLOQUES: { k: string; v: P[] }[] = [
  { k: 'intro', v: wIntro }, { k: 'c1', v: w1 }, { k: 'c2', v: w2 }, { k: 'c3', v: w3 }, { k: 'c4', v: w4 }, { k: 'c5', v: w5 }, { k: 'elegir', v: wElegir }, { k: 'cierre', v: wCierre },
];
const palabra = (v: P[], w: string, n = 1) => {
  const hits = v.filter((p) => norm(p.w).split(' ').some((x) => x.startsWith(norm(w))));
  const p = hits[n - 1];
  if (!p) throw new Error(`falta "${w}" #${n}`);
  return p.t;
};
const INICIO: Record<string, number> = {};
{
  let fin = 0;
  for (const b of BLOQUES) {
    if (b.k === 'intro') INICIO[b.k] = 0.3;
    else if (b.k === 'cierre') INICIO[b.k] = Math.ceil((fin + 1.5) / BEAT_A) * BEAT_A;
    else {
      const tn = b.v[1].t; // el número del kilómetro cae en un pulso
      INICIO[b.k] = Math.ceil((fin + 0.45 + tn) / BEAT_A) * BEAT_A - tn;
    }
    const u = b.v[b.v.length - 1];
    fin = INICIO[b.k] + u.t + u.d;
  }
}
export const DOC2_FIN = INICIO.cierre + wCierre[wCierre.length - 1].t + 3.2;
const en = (k: string, w: string, n = 1) => INICIO[k] + palabra(BLOQUES.find((b) => b.k === k)!.v, w, n);
const finBloque = (k: string) => { const v = BLOQUES.find((b) => b.k === k)!.v; const u = v[v.length - 1]; return INICIO[k] + u.t + u.d; };

// Cambio de tema: el afro entra en un compás del road, de modo que su drop caiga en «Kilómetro 172».
const T172 = en('c5', '172');
const SW = Math.floor((INICIO.c4 - 1.5) / 2) * 2;
const AFRO_DESDE = AFRO_DROP - (T172 - SW);
const pulso = (t: number) => {
  if (t < SW) return Math.round(t / BEAT_A) * BEAT_A;
  const fase = SW - AFRO_DESDE; // tiempo de video del pulso 0 del afro, corrido
  return fase + 0.02 + Math.round((t - fase - 0.02) / BEAT_B) * BEAT_B;
};
const largoPulso = (t: number) => (t < SW ? BEAT_A : BEAT_B);
const alPulso = (t: number) => { const b = pulso(t); return Math.abs(b - t) < 0.26 ? b : t; };

/* ---------- capítulos ---------- */
const CAP = [
  { k: 'c1', n: 1, km: 32, nombre: 'TIGRE', sub: 'Y EL DELTA', tiempo: '25 MIN EN AUTO', w: 'tigre' },
  { k: 'c2', n: 2, km: 87, nombre: 'URIBELARREA', sub: 'CAÑUELAS', tiempo: '1 H 10 MIN EN AUTO', w: 'uribelarrea' },
  { k: 'c3', n: 3, km: 103, nombre: 'LOBOS', sub: 'Y SU LAGUNA', tiempo: '1 H 20 MIN EN AUTO', w: 'lobos' },
  { k: 'c4', n: 4, km: 120, nombre: 'ARECO', sub: 'SAN ANTONIO DE', tiempo: '1 H 25 MIN EN AUTO', w: 'areco' },
  { k: 'c5', n: 5, km: 172, nombre: 'SAN PEDRO', sub: 'SOBRE EL PARANÁ', tiempo: '1 H 58 MIN EN AUTO', w: 'pedro' },
] as const;
const tKm = (c: (typeof CAP)[number]) => INICIO[c.k] + BLOQUES.find((b) => b.k === c.k)!.v[1].t;
const tNombre = (c: (typeof CAP)[number]) => en(c.k, c.w);

/* ---------- tomas (foto, palabra que la dispara, encuadre) ---------- */
type Toma = { t: number; src: string; foco?: string; zoom?: number; borrosa?: boolean };
const T = (k: string, w: string, src: string, o: Partial<Toma> = {}, n = 1): Toma => ({ t: alPulso(en(k, w, n) - 0.04), src, ...o });
const TOMAS: Toma[] = [
  { t: 0, src: 'ob-atardecer', foco: '45% 40%' },
  T('intro', 'salen', 'ob-corrientes', { foco: '50% 60%' }),
  T('intro', 'delta', 'ti-aerea'),
  T('intro', 'islas', 'ti-rio', { zoom: 1.15 }),
  T('intro', 'pueblo', 'ur-1'),
  T('intro', 'calles', 'ur-verano', { foco: '40% 50%' }),
  T('intro', 'laguna', 'lo-atardecer'),
  T('intro', 'pueblo', 'ar-rio', {}, 2),
  T('intro', 'puente', 'ar-puente'),
  T('intro', 'final', 'sp-parque', { borrosa: true }),
  T('intro', 'arrancamos', 'sp-costanera', { zoom: 1.2 }),
  // 01 Tigre
  T('c1', 'tigre', 'ti-aerea'),
  T('c1', 'mundo', 'ti-delta'),
  T('c1', '220', 'ti-aerea', { foco: '75% 45%', zoom: 1.35 }),
  T('c1', 'agua', 'ti-rio'),
  T('c1', 'catamaran', 'ti-fluvial', { foco: '65% 15%', zoom: 1.2 }),
  T('c1', 'colectiva', 'ti-lanchas'),
  T('c1', 'puerto', 'ti-frutos'),
  T('c1', '500', 'ti-frutos', { foco: '85% 65%', zoom: 1.3 }),
  T('c1', 'mejor', 'ti-museo', { foco: '15% 45%', zoom: 1.4 }, 2),
  T('c1', 'tren', 'ti-fluvial', { foco: '55% 0%', zoom: 1.35 }),
  T('c1', 'ojo', 'ti-sol'),
  T('c1', 'pero', 'ti-sol', { borrosa: true }),
  // 02 Uribelarrea
  T('c2', 'uribelarrea', 'ur-1'),
  T('c2', 'pueblo', 'ur-verano'),
  T('c2', '1282', 'ur-plaza'),
  T('c2', 'calles', 'ur-uribe'),
  T('c2', 'iglesia', 'ur-3'),
  T('c2', 'mejor', 'ur-1', { foco: '45% 55%', zoom: 1.35 }),
  T('c2', 'parrillas', 'ur-verano', { foco: '25% 60%', zoom: 1.3 }),
  T('c2', 'animas', 'ur-uribe', { foco: '75% 60%', zoom: 1.3 }),
  T('c2', 'domingo', 'ur-plaza', { foco: '50% 70%', zoom: 1.25 }),
  T('c2', 'preferis', 'ur-plaza', { borrosa: true }),
  // 03 Lobos
  T('c3', 'lobos', 'lo-atardecer'),
  T('c3', '800', 'lo-atardecer', { foco: '35% 55%', zoom: 1.35 }),
  T('c3', 'kayak', 'lo-paseo'),
  T('c3', 'pescar', 'lo-noche'),
  T('c3', 'mejor', 'lo-loguercio'),
  T('c3', 'datos', 'lo-cielo'),
  T('c3', 'peron', 'lo-noche', { borrosa: true }),
  T('c3', 'sigue', 'lo-paseo', { borrosa: true }),
  // 04 Areco
  T('c4', 'areco', 'ar-rio'),
  T('c4', 'fundado', 'ar-plaza'),
  T('c4', 'tradicion', 'ar-camino'),
  T('c4', 'puente', 'ar-puente'),
  T('c4', 'monumento', 'ar-puente', { foco: '45% 55%', zoom: 1.4 }),
  T('c4', 'plateros', 'ar-rivera'),
  T('c4', 'pulperias', 'ar-camino', { foco: '65% 45%', zoom: 1.35 }),
  T('c4', 'mejor', 'ar-plaza', { foco: '30% 60%', zoom: 1.3 }),
  T('c4', 'da', 'ar-rio', { foco: '70% 50%', zoom: 1.3 }),
  T('c4', 'ultima', 'ar-rio', { borrosa: true }),
  // 05 San Pedro
  T('c5', 'pedro', 'sp-atardecer'),
  T('c5', 'barrancas', 'sp-costanera'),
  T('c5', 'boulevard', 'sp-parque'),
  T('c5', 'vista', 'sp-costanera', { foco: '60% 30%', zoom: 1.35 }),
  T('c5', 'escalera', 'sp-parque', { borrosa: true }),
  T('c5', 'cerca', 'sp-obligado'),
  T('c5', 'cadenas', 'sp-pantano'),
  T('c5', 'volver', 'sp-01', { borrosa: true }),
  T('c5', 'mejor', 'sp-01', {}, 2),
  T('c5', 'dos', 'sp-atardecer', { zoom: 1.3 }),
].sort((a, b) => a.t - b.t);

/* ---------- picos: números, listas, sellos, ganchos ---------- */
type Num = { t: number; valor: number; pre?: string; suf?: string; arriba: string; abajo?: string; bg: string; fg: string; lado: 'izq' | 'der'; ano?: boolean; dur?: number };
const N = (k: string, w: string, o: Omit<Num, 't'>, n = 1): Num => ({ t: alPulso(en(k, w, n) - 0.05), ...o });
const NUMS: Num[] = [
  N('intro', '220', { valor: 220, suf: ' km²', arriba: 'UN DELTA CON', abajo: 'de islas', bg: TIN, fg: '#fff', lado: 'izq' }),
  N('intro', '1282', { valor: 1282, arriba: 'UN PUEBLO DE', abajo: 'habitantes', bg: PAPEL, fg: TIN, lado: 'der' }),
  N('intro', '800', { valor: 800, arriba: 'UNA LAGUNA DE', abajo: 'hectáreas', bg: TIN, fg: '#fff', lado: 'izq' }),
  N('intro', '1730', { valor: 1730, arriba: 'UN PUEBLO DE', bg: PAPEL, fg: TIN, lado: 'der', ano: true, dur: 1.3 }),
  N('intro', '1857', { valor: 1857, arriba: 'UN PUENTE DE', bg: TIN, fg: '#fff', lado: 'izq', ano: true }),
  N('c1', '220', { valor: 220, suf: ' km²', arriba: 'DE ISLAS', bg: PAPEL, fg: TIN, lado: 'izq' }),
  N('c1', '1938', { valor: 1938, arriba: 'PUERTO DE FRUTOS', abajo: 'abrió en', bg: TIN, fg: '#fff', lado: 'der', ano: true }),
  N('c1', '500', { valor: 500, pre: '+', arriba: 'HOY TIENE', abajo: 'puestos', bg: PAPEL, fg: TIN, lado: 'der' }),
  N('c2', '1890', { valor: 1890, arriba: 'FUNDADO EN', bg: TIN, fg: '#fff', lado: 'izq', ano: true }),
  N('c2', '1282', { valor: 1282, arriba: 'HABITANTES', abajo: 'censo 2010', bg: PAPEL, fg: TIN, lado: 'der' }),
  N('c2', 'tres', { valor: 3, suf: ' h', arriba: 'DE CABALGATA', abajo: 'por el campo', bg: TIN, fg: '#fff', lado: 'izq' }),
  N('c3', '800', { valor: 800, arriba: 'HECTÁREAS', abajo: 'de agua', bg: PAPEL, fg: TIN, lado: 'izq' }),
  N('c3', '14', { valor: 14, arriba: 'PESCA: LICENCIA GRATIS', abajo: 'para menores de 14', bg: TIN, fg: '#fff', lado: 'der' }),
  N('c3', '1895', { valor: 1895, arriba: 'ACÁ NACIÓ PERÓN', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 2.4 }),
  N('c4', '1730', { valor: 1730, arriba: 'FUNDADO EN', bg: TIN, fg: '#fff', lado: 'izq', ano: true }),
  N('c4', '1857', { valor: 1857, arriba: 'PUENTE VIEJO', bg: PAPEL, fg: TIN, lado: 'der', ano: true }),
  N('c4', '1939', { valor: 1939, arriba: 'FIESTA DE LA TRADICIÓN', abajo: 'se hace desde', bg: TIN, fg: '#fff', lado: 'izq', ano: true }),
  N('c5', '1845', { valor: 1845, arriba: 'VUELTA DE OBLIGADO', abajo: '3 cadenas cruzaron el Paraná', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 2.4 }),
];
/** Números a pantalla completa (picos grandes). */
const GRANDES = [
  { t: alPulso(en('intro', '114') - 0.05), fin: en('intro', 'final', 2) - 0.05, valor: 114, arriba: 'Y AL FINAL…', abajo: 'escalones de mosaicos', bg: PAPEL },
  { t: alPulso(en('c5', '114') - 0.05), fin: en('c5', 'cerca') - 0.05, valor: 114, arriba: 'ESCALERA DE LAS FLORES', abajo: 'escalones cubiertos de mosaicos', bg: TIN },
];
const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...['lancha', 'catamaran', 'colectiva'].map((w, i) => ({ t: alPulso(en('c1', w) - 0.03), txt: ['LANCHA', 'CATAMARÁN', 'LANCHA COLECTIVA'][i], fin: en('c1', 'puerto') - 0.1 })),
  ...['parrillas', 'pulperias', 'cervecerias'].map((w, i) => ({ t: alPulso(en('c2', w) - 0.03), txt: ['PARRILLAS', 'PULPERÍAS', 'CERVECERÍAS'][i], fin: en('c2', 'animas') - 0.1 })),
  ...['kayak', 'remo', 'kitesurf', 'stand'].map((w, i) => ({ t: alPulso(en('c3', w) - 0.03), txt: ['KAYAK', 'REMO', 'KITESURF', 'STAND UP PADDLE'][i], fin: en('c3', 'pescar') - 0.1 })),
  ...['barrancas', 'boulevard', 'vista'].map((w, i) => ({ t: alPulso(en('c5', w) - 0.03), txt: ['BARRANCAS', 'BOULEVARD PARANÁ', 'LA MEJOR VISTA DEL RÍO'][i], fin: en('c5', 'escalera') - 0.1 })),
  ...['plateros', 'talabarteros', 'pulperias'].map((w, i) => ({ t: alPulso(en('c4', w) - 0.03), txt: ['PLATEROS', 'TALABARTEROS', 'PULPERÍAS'][i], fin: en('c4', 'mejor') - 0.1 })),
];
const MEJOR: { t: number; txt: string; fin: number }[] = [
  { t: alPulso(en('c1', 'mejor', 2)), txt: 'LA MÁS FÁCIL: LLEGÁS EN TREN', fin: en('c1', 'ojo') - 0.05 },
  { t: alPulso(en('c2', 'mejor')), txt: 'ACÁ SE VIENE A COMER', fin: en('c2', 'parrillas') - 0.05 },
  { t: alPulso(en('c3', 'mejor')), txt: 'ATARDECERES EN VILLA LOGÜERCIO', fin: en('c3', 'datos') - 0.05 },
  { t: alPulso(en('c4', 'mejor')), txt: 'LA FIESTA DE LA TRADICIÓN, EN NOVIEMBRE', fin: en('c4', '1939') - 0.1 },
  { t: alPulso(en('c5', 'mejor', 2)), txt: 'PARA UN FINDE: 2 DÍAS ALCANZAN', fin: finBloque('c5') + 0.2 },
];
const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('intro', 'final', 2)), txt: 'AL FINAL: CUÁL ELEGIR SEGÚN TU PLAN', fin: en('intro', 'arrancamos') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c1', 'ojo')), txt: 'OJO: EL FINDE SE LLENA', fin: en('c1', 'pero') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c2', 'iglesia')), txt: 'IGLESIA DE 1890', fin: en('c2', 'mejor') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c4', 'capital')), txt: 'CAPITAL DE LA TRADICIÓN GAUCHA', fin: en('c4', 'puente') - 0.05, bg: TIN, fg: '#fff' },
  { t: alPulso(en('c4', 'rinde')), txt: 'RINDE MÁS CON UNA NOCHE', fin: en('c4', 'ultima') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c2', 'domingo')), txt: 'EL DOMINGO, RESERVÁ', fin: en('c2', 'preferis') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c3', 'paracaidismo') - 0.3), txt: 'CAPITAL NACIONAL DEL PARACAIDISMO', fin: en('c3', 'peron') - 0.55, bg: TIN, fg: '#fff' },
  { t: alPulso(en('c4', 'monumento')), txt: 'MONUMENTO NACIONAL', fin: en('c4', 'plateros') - 0.05, bg: TIN, fg: '#fff' },
  { t: alPulso(en('c5', 'ensaimada', 2) - 0.6), txt: 'CAPITAL NACIONAL DE LA ENSAIMADA', fin: en('c5', 'mejor', 2) - 0.05, bg: SOL, fg: TIN },
];
/** Ganchos a pantalla completa al final de cada capítulo (obligan a seguir mirando). */
const GANCHOS = [
  { t: alPulso(en('c1', 'pero')), fin: finBloque('c1') + 0.3, chico: 'LA QUE SIGUE', txt: '¿Y SI LO QUE BUSCÁS ES COMER?', bg: PAPEL, fg: TIN },
  { t: alPulso(en('c2', 'preferis')), fin: finBloque('c2') + 0.3, chico: 'LA QUE SIGUE', txt: '¿AGUA EN VEZ DE TIERRA?', bg: TIN, fg: '#fff' },
  { t: alPulso(en('c3', 'sigue') - 0.3), fin: finBloque('c3') + 0.3, chico: 'LA QUE SIGUE', txt: 'LA MÁS GAUCHA DE TODAS', bg: PAPEL, fg: TIN },
  { t: alPulso(en('c4', 'ultima')), fin: finBloque('c4') + 0.3, chico: 'LA ÚLTIMA', txt: 'LA QUE TE PROMETIMOS', bg: TIN, fg: '#fff' },
];

/* ---------- piezas ---------- */
const credito = (src: string) => {
  const c = (CRED as Record<string, { autor: string; licencia: string }>)[src];
  return c ? `Foto: ${c.autor.replace(/ from .*$/, '')} · ${c.licencia} · Wikimedia Commons` : '';
};
const activo = <X extends { t: number; fin: number }>(l: X[], t: number) => l.find((x) => t >= x.t && t < x.fin);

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
        const sig = TOMAS[j + 1]?.t ?? DOC2_FIN;
        const p = interpolate(t, [x.t, sig], [0, 1], clamp);
        const lat = j === 0 ? 0 : interpolate(t, [x.t, x.t + 0.23], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }); // látigo de entrada
        const dir = j % 2 ? 1 : -1;
        const z = (x.zoom ?? 1) * (1.06 + 0.07 * p + 0.1 * lat) * (1 + 0.012 * late);
        const dx = dir * 1400 * lat * lat + dir * -30 * p;
        const blur = x.borrosa ? 22 : 26 * lat;
        const vivo = n === vis.length - 1;
        return <Img key={j} src={staticFile(`doc/${x.src}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
          transform: `translateX(${dx}px) scale(${z})`, transformOrigin: x.foco ?? '50% 50%', opacity: vivo ? 1 : 1,
          filter: `blur(${blur}px) saturate(1.15) contrast(1.06)${x.borrosa ? ' brightness(0.5)' : ''}` }} />;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(18,18,18,0.5) 0%, rgba(18,18,18,0) 20%, rgba(18,18,18,0) 62%, rgba(18,18,18,0.7) 100%)' }} />
    </AbsoluteFill>
  );
};

const Credito: React.FC<{ t: number }> = ({ t }) => {
  const x = TOMAS[TOMAS.findLastIndex((y) => y.t <= t)];
  if (!x || x.borrosa || t > INICIO.cierre - 0.2 || t - x.t < 0.25) return null;
  return <div style={{ position: 'absolute', top: 30, right: 40, fontFamily: F, fontWeight: 600, fontSize: 18, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>{credito(x.src)}</div>;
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
const kmEn = (t: number) => {
  let km = 0;
  for (const c of CAP) {
    const a = tKm(c) - 1.3, b = tKm(c);
    const prev = km;
    if (t >= b) km = c.km; else if (t > a) km = prev + (c.km - prev) * Easing.inOut(Easing.cubic)((t - a) / (b - a));
  }
  return km;
};

/** Cuentakilómetros fijo arriba a la izquierda + los 5 puntos del recorrido. */
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.c1 - 0.2;
  if (t < t0 || t > INICIO.elegir - 0.3) return null;
  const a = ent(t, t0, 0.4);
  const cap = CAP.filter((c) => t >= tKm(c) - 1.3).length;
  return (
    <div style={{ position: 'absolute', top: 26, left: 36, opacity: a, display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ background: TIN, borderRadius: 12, padding: '6px 14px 6px 16px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 22, color: SOL }}>KM</span>
        <Rodillo valor={kmEn(t)} digitos={3} size={40} color="#fff" />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {CAP.map((c, i) => <div key={c.k} style={{ width: i + 1 === cap ? 30 : 12, height: 12, borderRadius: 6, background: i + 1 < cap ? '#fff' : i + 1 === cap ? NAR : 'rgba(255,255,255,0.35)' }} />)}
      </div>
    </div>
  );
};

/** Ruta: el cuentakilómetros gigante cuenta hasta el destino y el nombre entra de golpe. */
const Ruta: React.FC<{ t: number }> = ({ t }) => {
  const c = CAP.find((x) => t >= tKm(x) - 1.3 && t < tNombre(x) + 1.1);
  if (!c) return null;
  const a = tKm(c) - 1.3, k = tKm(c), nm = tNombre(c);
  const entra = ent(t, a, 0.2);
  const sale = interpolate(t, [nm + 0.75, nm + 1.1], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const golpe = t >= k ? spring({ frame: (t - k) * FPS, fps: FPS, config: { damping: 9, stiffness: 260 } }) : 0;
  const tiemblo = t >= k && t < k + 0.25 ? Math.sin((t - k) * 90) * 14 * (1 - (t - k) / 0.25) : 0;
  const nombre = t >= nm;
  const fondo = nombre ? 'transparent' : TIN;
  const vel = (t - a) * 2600;
  return (
    <AbsoluteFill style={{ opacity: 1 - sale, transform: `translateX(${-sale * 300}px)` }}>
      {!nombre && <AbsoluteFill style={{ background: fondo, opacity: entra }}>
        {/* la ruta: líneas que pasan a toda velocidad */}
        {Array.from({ length: 9 }, (_, i) => {
          const x = ((i * 260 - vel) % 2340 + 2340) % 2340 - 210;
          return <div key={i} style={{ position: 'absolute', top: 700, left: x, width: 150, height: 14, borderRadius: 7, background: SOL, opacity: 0.85 }} />;
        })}
        <div style={{ position: 'absolute', top: 760, left: 0, right: 0, height: 4, background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ position: 'absolute', top: 642, left: 0, right: 0, height: 4, background: 'rgba(255,255,255,0.15)' }} />
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 260 }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 54, color: SOL, letterSpacing: 4, marginBottom: 6 }}>KILÓMETRO</div>
          <div style={{ transform: `scale(${1 + 0.25 * (1 - golpe) * (t >= k ? 1 : 0)}) translate(${tiemblo}px, ${tiemblo * 0.6}px)` }}>
            <Rodillo valor={kmEn(t)} digitos={3} size={300} color="#fff" />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>}
      {nombre && (
        <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 120 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 1920, background: TIN, transform: `translateX(${interpolate(t, [nm, nm + 0.22], [0, 1920], { ...clamp, easing: Easing.in(Easing.cubic) })}px)` }} />
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 46, color: SOL, letterSpacing: 3, opacity: ent(t, nm + 0.05), textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>{String(c.n).padStart(2, '0')} · KM {c.km} · {c.sub}</div>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: c.nombre.length > 9 ? 200 : 260, lineHeight: 0.9, color: '#fff', letterSpacing: -10, textShadow: '0 12px 50px rgba(0,0,0,0.55)',
            transform: `scale(${1.35 - 0.35 * ent(t, nm, 0.35)})`, transformOrigin: 'left center' }}>{c.nombre}</div>
          <div style={{ marginTop: 20, opacity: ent(t, nm + 0.2) }}>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 40, color: TIN, background: SOL, padding: '8px 20px 10px', borderRadius: 10 }}>{c.tiempo}</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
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

const Grande: React.FC<{ t: number }> = ({ t }) => {
  const g = activo(GRANDES, t);
  if (!g) return null;
  const cuenta = interpolate(t, [g.t, g.t + 0.9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const s = interpolate(t, [g.fin - 0.2, g.fin], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: g.bg, alignItems: 'center', justifyContent: 'center', clipPath: `circle(${interpolate(t, [g.t, g.t + 0.3], [0, 140], { ...clamp, easing: EXPO }) * (1 - s)}% at 50% 50%)` }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: TIN, background: SOL, padding: '4px 20px 8px', borderRadius: 10, letterSpacing: 2 }}>{g.arriba}</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 470, lineHeight: 0.88, color: NAR, letterSpacing: -20, transform: `scale(${1.15 - 0.15 * cuenta})` }}>{Math.round(g.valor * cuenta)}</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: g.bg === TIN ? '#fff' : TIN }}>{g.abajo}</div>
    </AbsoluteFill>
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

const LoMejor: React.FC<{ t: number }> = ({ t }) => {
  const m = activo(MEJOR, t);
  if (!m) return null;
  const p = spring({ frame: (t - m.t) * FPS, fps: FPS, config: { damping: 9, stiffness: 300, mass: 0.6 } });
  const s = interpolate(t, [m.fin - 0.15, m.fin], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', right: 100, top: 330, maxWidth: 1000, textAlign: 'right', opacity: s, transform: `rotate(-3deg) scale(${interpolate(p, [0, 1], [2.2, 1])})`, transformOrigin: 'right center' }}>
      <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 52, color: TIN, background: SOL, padding: '6px 22px 10px', borderRadius: 10, marginBottom: 14 }}>★ LO MEJOR</span><br />
      <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 84, lineHeight: 1.02, color: '#fff', background: 'rgba(18,18,18,0.88)', padding: '14px 30px 20px', borderRadius: 16, letterSpacing: -2 }}>{m.txt}</span>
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

const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const g = activo(GANCHOS, t);
  if (!g) return null;
  const a = interpolate(t, [g.t, g.t + 0.25], [0, 1], { ...clamp, easing: EXPO });
  const pal = g.txt.split(' ');
  const cada = Math.max(0.12, Math.min(0.2, (g.fin - g.t - 0.6) / pal.length));
  return (
    <AbsoluteFill style={{ background: g.bg, clipPath: `inset(0 ${(1 - a) * 100}% 0 0)`, justifyContent: 'center', padding: '0 130px' }}>
      <div style={{ alignSelf: 'flex-start', fontFamily: F, fontWeight: 900, fontSize: 46, color: TIN, background: SOL, padding: '4px 18px 8px', borderRadius: 10, letterSpacing: 3 }}>{g.chico} →</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: g.fg, letterSpacing: -6, marginTop: 10 }}>
        {pal.map((w, i) => { const ult = i === pal.length - 1; const tw = g.t + 0.15 + i * cada; const e = ent(t, tw, 0.22); return <span key={i} style={{ display: 'inline-block', marginRight: 34, opacity: e, color: ult ? NAR : g.fg, transform: `translateY(${(1 - e) * 70}px)` }}>{w}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

/** Apertura: kilómetro cero, cinco escapadas, menos de 2 horas. */
const Apertura: React.FC<{ t: number }> = ({ t }) => {
  const tSalen = en('intro', 'salen'), tCinco = en('intro', 'cinco'), tDos = en('intro', 'dos'), tDelta = en('intro', 'delta') - 0.05;
  if (t > tDelta) return null;
  return (
    <AbsoluteFill>
      {t < tSalen && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 130 }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 62, color: SOL, letterSpacing: 4, opacity: ent(t, 0) }}>KILÓMETRO</div>
          <div style={{ transform: `scale(${1.25 - 0.25 * ent(t, 0.05, 0.4)})`, transformOrigin: 'left center' }}><Rodillo valor={0} digitos={3} size={330} color="#fff" /></div>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 70, color: '#fff', opacity: ent(t, en('intro', 'obelisco')), marginTop: 40 }}>el Obelisco<span style={{ color: NAR }}>.</span></div>
        </AbsoluteFill>
      )}
      {t >= tCinco && (
        <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 130 }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 250, lineHeight: 0.88, color: '#fff', letterSpacing: -10, textShadow: '0 14px 50px rgba(0,0,0,0.5)', transform: `scale(${1.3 - 0.3 * ent(t, tCinco, 0.3)})`, transformOrigin: 'left center' }}>
            <span style={{ color: NAR }}>5</span> ESCAPADAS</div>
          {t >= tDos && <div style={{ marginTop: 26, transform: `scale(${interpolate(spring({ frame: (t - tDos) * FPS, fps: FPS, config: { damping: 9, stiffness: 260 } }), [0, 1], [2, 1])})`, transformOrigin: 'left center' }}>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 96, color: TIN, background: SOL, padding: '8px 30px 14px', borderRadius: 14 }}>A MENOS DE 2 HORAS</span></div>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Remate prometido en el intro: cuál elegir según tu plan. */
const OPCIONES = [
  { si: 1, cond: 'MEDIO DÍA', w: 'tigre', nombre: 'TIGRE', km: 32, src: 'ti-aerea' },
  { si: 2, cond: 'PARA COMER', w: 'uribelarrea', nombre: 'URIBELARREA', km: 87, src: 'ur-1' },
  { si: 3, cond: 'AGUA', w: 'lobos', nombre: 'LOBOS', km: 103, src: 'lo-atardecer' },
  { si: 4, cond: 'TRADICIÓN', w: 'areco', nombre: 'ARECO', km: 120, src: 'ar-puente' },
  { si: 5, cond: 'UN FINDE ENTERO', w: 'pedro', nombre: 'SAN PEDRO', km: 172, src: 'sp-atardecer' },
];
const Elegir: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.elegir - 0.2;
  if (t < t0 || t > INICIO.cierre) return null;
  const a = interpolate(t, [t0, t0 + 0.3], [0, 1], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill style={{ background: TIN, clipPath: `inset(0 0 ${(1 - a) * 100}% 0)` }}>
      <div style={{ position: 'absolute', left: 110, top: 70, fontFamily: F, fontWeight: 900, fontSize: 92, color: '#fff', letterSpacing: -3 }}>¿Cuál elegir<span style={{ color: NAR }}>?</span></div>
      {OPCIONES.map((o, i) => {
        const ts = alPulso(en('elegir', 'si', o.si) - 0.05), tn = alPulso(en('elegir', o.w) - 0.05);
        if (t < ts) return null;
        const e = ent(t, ts, 0.28), n = spring({ frame: Math.max(0, t - tn) * FPS, fps: FPS, config: { damping: 10, stiffness: 260 } });
        const y = 220 + i * 150;
        return (
          <div key={o.w} style={{ position: 'absolute', left: 110, right: 110, top: y, height: 130, borderRadius: 18, overflow: 'hidden', transform: `translateX(${(1 - e) * -1900}px)`, background: '#1f1f1f' }}>
            {t >= tn && <Img src={staticFile(`doc/${o.src}.jpg`)} style={{ position: 'absolute', left: 620, right: 0, top: 0, height: '100%', width: 1080, objectFit: 'cover', opacity: n, filter: 'saturate(1.15)', transform: `scale(${1.2 - 0.2 * n})` }} />}
            <div style={{ position: 'absolute', left: 620, top: 0, bottom: 0, width: 500, background: 'linear-gradient(90deg, #1f1f1f, rgba(31,31,31,0))' }} />
            <div style={{ position: 'absolute', left: 34, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: F, fontWeight: 900, fontSize: 54, color: SOL }}>{o.cond}</div>
            {t >= tn && <div style={{ position: 'absolute', left: 640, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${1.4 - 0.4 * n})`, transformOrigin: 'left center' }}>
              <span style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: '#fff', letterSpacing: -3, textShadow: '0 4px 24px rgba(0,0,0,0.7)' }}>{o.nombre}</span>
              <span style={{ fontFamily: F, fontWeight: 900, fontSize: 34, color: '#fff', background: NAR, padding: '4px 14px 6px', borderRadius: 8 }}>KM {o.km}</span>
            </div>}
          </div>
        );
      })}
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
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: TIN, letterSpacing: -2, opacity: ent(t, t0 + 0.1) }}>Más escapadas en</div>
        <div style={{ marginTop: 18, minWidth: 1100, height: 170, borderRadius: 85, background: '#fff', border: `6px solid ${TIN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 60px rgba(0,0,0,0.15)' }}>
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: 104, color: TIN, letterSpacing: -3 }}>{url.slice(0, Math.min(n, 10))}<span style={{ color: NAR }}>{n > 10 ? url.slice(10, n) : ''}</span>
            <span style={{ color: NAR, opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span></span>
        </div>
      </AbsoluteFill>
      <AlbusAccion accion="valija" W={1920} H={1080} S={380} desde={Math.round((t0 + 0.2) * FPS)} />
    </AbsoluteFill>
  );
};

/** Subtítulos abajo, siempre prendidos: frases cortas, la palabra que suena en amarillo. */
const FRASES: P[][] = (() => {
  const out: P[][] = [];
  for (const b of BLOQUES) {
    let f: P[] = [];
    for (const p0 of b.v) {
      const p = { ...p0, t: p0.t + INICIO[b.k] };
      f.push(p);
      if ((/[.,:?!]$/.test(p.w) && f.length >= 2) || f.length >= 6) { out.push(f); f = []; }
    }
    if (f.length) out.push(f);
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

/* ---------- sonido ---------- */
const Sfx: React.FC = () => {
  const s = (t: number, src: string, v: number, key: string) => <Sequence key={key} from={Math.max(0, Math.round(t * FPS))}><Audio src={staticFile(src)} volume={v} /></Sequence>;
  return (
    <>
      {TOMAS.slice(1).map((x, i) => s(x.t - 0.08, 'barrido.wav', 0.22, 'w' + i))}
      {NUMS.map((x, i) => s(x.t, 'golpe.wav', 0.45, 'n' + i))}
      {GRANDES.map((x, i) => s(x.t, 'golpe.wav', 0.7, 'g' + i))}
      {LISTAS.map((x, i) => s(x.t, 'pop.wav', 0.5, 'l' + i))}
      {[...MEJOR, ...SELLOS].map((x, i) => s(x.t, 'sello.wav', 0.6, 's' + i))}
      {GANCHOS.map((x, i) => s(x.t - 0.1, 'barrido.wav', 0.55, 'h' + i))}
      {CAP.map((c, i) => s(tKm(c), 'golpe.wav', 0.75, 'k' + i))}
      {CAP.flatMap((c, i) => Array.from({ length: 6 }, (_, j) => s(tKm(c) - 1.2 + j * 0.2, 'tic.wav', 0.35, `t${i}-${j}`)))}
      {s(INICIO.cierre - 0.15, 'barrido.wav', 0.5, 'cz')}
      {s(INICIO.elegir - 0.25, 'barrido.wav', 0.5, 'el')}
      {OPCIONES.flatMap((o, i) => [s(alPulso(en('elegir', 'si', o.si) - 0.05), 'pop.wav', 0.45, 'es' + i), s(alPulso(en('elegir', o.w) - 0.05), 'golpe.wav', 0.5, 'en' + i)])}
    </>
  );
};

/* ---------- la película ---------- */
export const DocEscapadas2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Tomas t={t} />
      <Apertura t={t} />
      <Numero t={t} />
      <Lista t={t} />
      <LoMejor t={t} />
      <Sello t={t} />
      <Grande t={t} />
      <Gancho t={t} />
      <Ruta t={t} />
      <Hud t={t} />
      <Credito t={t} />
      <Elegir t={t} />
      <Cierre t={t} />
      <Subtitulos t={t} />
      {BLOQUES.map((b) => <Sequence key={b.k} from={Math.round(INICIO[b.k] * FPS)}><Audio src={staticFile(`doc/w-${b.k}.mp3`)} /></Sequence>)}
      <Sequence durationInFrames={Math.round((SW + 1) * FPS)}><Cortina musica="pix-road-584375.mp3" desde={ROAD_DESDE} fin={SW + 1} /></Sequence>
      <Sequence from={Math.round(SW * FPS)}><Cortina musica="pix-afro-house-455843.mp3" desde={AFRO_DESDE} fin={DOC2_FIN - SW} /></Sequence>
      <Sfx />
    </AbsoluteFill>
  );
};
export const DOC2_INFO = { INICIO, SW, AFRO_DESDE, T172 };
