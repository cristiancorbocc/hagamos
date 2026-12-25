/**
 * Formato 15, n.º 2 — YouTube horizontal «5 planes gratis en Buenos Aires para este verano» (dueño 25/12/2026: «Dale, armalo»).
 * Mismas reglas que Doc2 (aprobado 14/12): un pico cada 5–8 s, cortes al pulso, gancho entre capítulos, remate y cierre corto.
 * Hilo conductor: el contador de entradas, que se vuelve loco antes de cada plan y siempre cae en $0.
 * Datos y fuentes: remotion/moldes/piezas/youtube-02-gratis.md.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { loadFont } from '@remotion/fonts';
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

const NAR = '#ff4a1c', TIN = '#121212', SOL = '#ffc21a', F = 'Archivo';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
for (const w of [700, 800, 900]) loadFont({ family: F, url: staticFile(`archivo-${w}.woff2`), weight: String(w) });

type P = { t: number; d: number; w: string };
const FPS = 30;
const PAPEL = '#f6f5f2';
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const ent = (t: number, t0: number, d = 0.3) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EXPO });
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '');

/* ---------- línea de tiempo ---------- */
const BLOQUES: { k: string; v: P[] }[] = [
  { k: 'intro', v: wIntro }, { k: 'c1', v: w1 }, { k: 'c2', v: w2 }, { k: 'c3', v: w3 }, { k: 'c4', v: w4 }, { k: 'c5', v: w5 }, { k: 'elegir', v: wElegir }, { k: 'cierre', v: wCierre },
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
  for (const b of BLOQUES) {
    if (b.k === 'intro') INICIO[b.k] = 0.25;
    else if (b.k === 'elegir' || b.k === 'cierre') INICIO[b.k] = fin + (b.k === 'cierre' ? 1.1 : 0.6);
    else INICIO[b.k] = fin + 0.95; // deja lugar al contador antes de «Plan…»
    const u = b.v[b.v.length - 1];
    fin = INICIO[b.k] + u.t + u.d;
  }
}
export const DOC3_FIN = INICIO.cierre + wCierre[wCierre.length - 1].t + 3.2;
const en = (k: string, w: string, n = 1) => INICIO[k] + palabra(bloque(k), w, n);
const finBloque = (k: string) => { const v = bloque(k); const u = v[v.length - 1]; return INICIO[k] + u.t + u.d; };

/* ---------- música: tres temas, y el golpe de cada uno cae en el número de un capítulo ---------- */
const TR = [0, INICIO.c3 + w3[1].t, INICIO.c5 + w5[1].t]; // golpes: arranque, «tres», «cinco»
const BPM = [113, 98, 148];
const GOLPE = [0.015 + 9 * 4 * 60 / 113, 0.05 + 4 * 4 * 60 / 98, 0.01 + 2 * 4 * 60 / 148]; // segundo del tema que cae en el golpe
const ANTES = [0, 1.6, 1.62]; // cuánto antes del golpe entra
const seg = (t: number) => (t < TR[1] ? 0 : t < TR[2] ? 1 : 2);
const largo = (t: number) => 60 / BPM[seg(t)];
const pulso = (t: number) => { const g = TR[seg(t)], b = largo(t); return g + Math.round((t - g) / b) * b; };
const alPulso = (t: number) => { const b = pulso(t); return Math.abs(b - t) < 0.2 ? b : t; };

/* ---------- capítulos ---------- */
const CAP = [
  { k: 'c1', n: 1, nombre: 'BOTÁNICO', sub: 'JARDÍN · PALERMO', w: 'botanico' },
  { k: 'c2', n: 2, nombre: 'FLORALIS', sub: 'GENÉRICA · RECOLETA', w: 'floralis' },
  { k: 'c3', n: 3, nombre: 'SAN TELMO', sub: 'LA FERIA · LOS DOMINGOS', w: 'telmo' },
  { k: 'c4', n: 4, nombre: 'CAMINITO', sub: 'LA BOCA', w: 'caminito' },
  { k: 'c5', n: 5, nombre: 'LA RESERVA', sub: 'ECOLÓGICA COSTANERA SUR', w: 'reserva' },
] as const;
const tKm = (c: (typeof CAP)[number]) => INICIO[c.k] + bloque(c.k)[1].t;
const tNombre = (c: (typeof CAP)[number]) => en(c.k, c.w);

/* ---------- tomas (foto, palabra que la dispara, encuadre) ---------- */
type Toma = { t: number; src: string; foco?: string; zoom?: number; borrosa?: boolean };
const T = (k: string, w: string, src: string, o: Partial<Toma> = {}, n = 1): Toma => ({ t: alPulso(en(k, w, n) - 0.04), src, ...o });
const TOMAS: Toma[] = [
  { t: 0, src: 'px22690815', foco: '50% 45%' },
  T('intro', 'cinco', 'px596143'),
  T('intro', 'jardin', 'bo10'),
  T('intro', 'flor', 'px13284100'),
  T('intro', 'feria', 'st7'),
  T('intro', 'calle', 'px8242976'),
  T('intro', 'al', 're8', { borrosa: true }),
  T('intro', 'final', 're11', { borrosa: true }, 2),
  T('intro', 'arrancamos', 're9', { zoom: 1.15 }),
  // 1 Botánico
  T('c1', 'botanico', 'bo1'),
  T('c1', 'verde', 'bo2'),
  T('c1', '1580', 'bo10', { zoom: 1.2 }),
  T('c1', 'lleva', 'bo4'),
  T('c1', '1898', 'bo4', { zoom: 1.45, foco: '35% 40%' }),
  T('c1', 'busca', 'ig1'),
  T('c1', 'francia', 'ig1', { zoom: 1.4, foco: '55% 45%' }),
  T('c1', 'camino', 'bo3', { foco: '30% 70%' }),
  T('c1', 'fuentes', 'bo5'),
  T('c1', 'mariposas', 'bo7'),
  T('c1', 'mejor', 'bo11'),
  T('c1', 'calor', 'bo1', { zoom: 1.35, foco: '20% 60%' }),
  T('c1', 'ojo', 'bo2', { zoom: 1.35, foco: '40% 60%' }),
  T('c1', 'pero', 'bo5', { borrosa: true }),
  // 2 Floralis
  T('c2', 'floralis', 'flo', { foco: '55% 85%' }),
  T('c2', '20', 'px13543308'),
  T('c2', '18', 'px33666976'),
  T('c2', 'diseno', 'px412033', { foco: '50% 25%' }),
  T('c2', '2002', 'px33666976', { zoom: 1.35, foco: '75% 40%' }),
  T('c2', 'temporal', 'px13543308', { borrosa: true }),
  T('c2', 'mejor', 'px17362545'),
  T('c2', 'color', 'px13284100', { zoom: 1.15 }),
  T('c2', 'pasto', 'flo', { foco: '60% 92%', zoom: 1.3 }),
  T('c2', 'fotos', 'px22690815', { zoom: 1.2 }),
  T('c2', 'preferis', 'px22690815', { borrosa: true }),
  // 3 San Telmo
  T('c3', 'telmo', 'st6'),
  T('c3', '1970', 'defensa'),
  T('c3', 'hoy', 'st1'),
  T('c3', 'sifones', 'st7'),
  T('c3', 'tazas', 'st8'),
  T('c3', 'carteles', 'st4'),
  T('c3', 'antiguedades', 'st2'),
  T('c3', 'dorrego', 'tango'),
  T('c3', 'mejor', 'px32441068'),
  T('c3', 'caminas', 'px32441068', { zoom: 1.4, foco: '45% 30%' }),
  T('c3', 'museo', 'st8', { zoom: 1.4, foco: '30% 60%' }),
  T('c3', 'ojo', 'st6', { zoom: 1.35, foco: '60% 70%' }),
  T('c3', 'sigue', 'st4', { borrosa: true }),
  // 4 Caminito
  T('c4', 'caminito', 'ca6'),
  T('c4', '150', 'px16150836'),
  T('c4', 'pared', 'px596143', { zoom: 1.2 }),
  T('c4', 'primero', 'ca3', { borrosa: true }),
  T('c4', '1959', 'ca9'),
  T('c4', 'benito', 'ca9', { zoom: 1.45, foco: '30% 65%' }),
  T('c4', 'museo', 'ca7', { zoom: 1.35, foco: '85% 65%' }),
  T('c4', '1926', 'px8281151'),
  T('c4', 'mejor', 'px8242971'),
  T('c4', 'pintados', 'px8242976', { zoom: 1.2, foco: '30% 50%' }),
  T('c4', 'ojo', 'ca5'),
  T('c4', 'ultima', 're2', { borrosa: true }),
  // 5 Reserva
  T('c5', 'reserva', 're9'),
  T('c5', '350', 're8'),
  T('c5', 'rascacielos', 're11'),
  T('c5', 'cuanto', 're7', { borrosa: true }),
  T('c5', 'lagunas', 're11', { zoom: 1.25, foco: '40% 80%' }),
  T('c5', 'pastizales', 're2'),
  T('c5', 'senderos', 're9', { zoom: 1.4, foco: '35% 60%' }),
  T('c5', '343', 're13'),
  T('c5', '50', 're13', { zoom: 1.35, foco: '35% 35%' }),
  T('c5', 'mejor', 're12'),
  T('c5', 'olvidas', 're7'),
  T('c5', 'ojo', 're5'),
  T('c5', 'lleva', 're4'),
].sort((a, b) => a.t - b.t);

/* ---------- picos ---------- */
type Num = { t: number; valor: number; pre?: string; suf?: string; arriba: string; abajo?: string; bg: string; fg: string; lado: 'izq' | 'der'; ano?: boolean; dur?: number };
const N = (k: string, w: string, o: Omit<Num, 't'>, n = 1): Num => ({ t: alPulso(en(k, w, n) - 0.05), ...o });
const NUMS: Num[] = [
  N('intro', '1580', { valor: 1580, arriba: 'UN JARDÍN CON', abajo: 'especies de plantas', bg: TIN, fg: '#fff', lado: 'izq' }),
  N('intro', '18', { valor: 18, arriba: 'UNA FLOR DE', abajo: 'toneladas', bg: PAPEL, fg: TIN, lado: 'der' }),
  N('intro', '1970', { valor: 1970, arriba: 'UNA FERIA DE', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.4 }),
  N('intro', '150', { valor: 150, suf: ' m', arriba: 'UNA CALLE DE', abajo: 'toda de colores', bg: PAPEL, fg: TIN, lado: 'der' }),
  N('c1', 'siete', { valor: 7, suf: ' ha', arriba: 'DE VERDE', abajo: 'en plena ciudad', bg: PAPEL, fg: TIN, lado: 'izq' }),
  N('c1', '1580', { valor: 1580, arriba: 'ESPECIES', abajo: 'de plantas', bg: TIN, fg: '#fff', lado: 'der' }),
  N('c1', '1898', { valor: 1898, arriba: 'FUNCIONA DESDE', bg: PAPEL, fg: TIN, lado: 'der', ano: true, dur: 1.7 }),
  N('c1', '1897', { valor: 1897, arriba: 'EL INVERNÁCULO', abajo: 'llegó desde Francia', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.9 }),
  N('c2', '20', { valor: 20, suf: ' m', arriba: 'DE ALTO', bg: PAPEL, fg: TIN, lado: 'izq', dur: 1.8 }),
  N('c2', '18', { valor: 18, arriba: 'PESA', abajo: 'toneladas de metal', bg: TIN, fg: '#fff', lado: 'der' }),
  N('c2', '2002', { valor: 2002, arriba: 'EDUARDO CATALANO', abajo: 'la diseñó y la donó', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.8 }),
  N('c3', '1970', { valor: 1970, arriba: 'NACIÓ EN', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.3 }),
  N('c3', '30', { valor: 30, arriba: 'EMPEZÓ CON', abajo: 'puestos', bg: TIN, fg: '#fff', lado: 'der', dur: 1.3 }),
  N('c3', '180', { valor: 180, arriba: 'HOY SON MÁS DE', abajo: 'puestos', bg: PAPEL, fg: TIN, lado: 'der' }),
  N('c4', '150', { valor: 150, suf: ' m', arriba: 'DE CALLE', bg: TIN, fg: '#fff', lado: 'izq', dur: 1.7 }),
  N('c4', '1959', { valor: 1959, arriba: 'LO RESCATARON', abajo: 'los vecinos y Quinquela', bg: PAPEL, fg: TIN, lado: 'der', ano: true }),
  N('c4', '1926', { valor: 1926, arriba: 'EL TANGO «CAMINITO»', bg: TIN, fg: '#fff', lado: 'izq', ano: true, dur: 1.7 }),
  N('c5', '350', { valor: 350, suf: ' ha', arriba: 'DE NATURALEZA', bg: PAPEL, fg: TIN, lado: 'izq', dur: 1.9 }),
  N('c5', '343', { valor: 343, arriba: 'ESPECIES DE AVES', abajo: 'registradas', bg: TIN, fg: '#fff', lado: 'izq' }),
  N('c5', '50', { valor: 50, arriba: 'EN 2 HORAS, UNAS', abajo: 'especies distintas', bg: PAPEL, fg: TIN, lado: 'der' }),
];
const GRANDES = [
  { t: alPulso(en('intro', 'mas') - 0.05), fin: en('intro', 'final', 2) - 0.15, valor: 7, pre: '+', arriba: 'Y UN LUGAR DONDE ENTRAN…', abajo: 'Vaticanos', bg: PAPEL },
];
const L = (k: string, ws: [string, string, number?][], finEn: number) => ws.map(([w, txt, n]) => ({ t: alPulso(en(k, w, n ?? 1) - 0.03), txt, fin: finEn }));
const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...L('c1', [['esculturas', 'ESCULTURAS'], ['fuentes', 'FUENTES'], ['palmeras', 'PALMERAS'], ['mariposas', 'JARDÍN DE MARIPOSAS']], en('c1', 'mejor') - 0.3),
  ...L('c3', [['sifones', 'SIFONES'], ['tazas', 'TAZAS'], ['carteles', 'FILETEADO'], ['antiguedades', 'ANTIGÜEDADES']], en('c3', 'dorrego') - 0.5),
  ...L('c4', [['arroyo', '1. UN ARROYO'], ['tren', '2. EL TREN'], ['abandonado', '3. ABANDONO']], en('c4', '1959') - 0.15),
  ...L('c5', [['lagunas', 'LAGUNAS'], ['pastizales', 'PASTIZALES'], ['caminar', 'A PIE'], ['bici', 'O EN BICI']], en('c5', '343') - 0.3),
];
const MEJOR: { t: number; txt: string; fin: number }[] = [
  { t: alPulso(en('c1', 'mejor')), txt: 'LA SOMBRA, EN PLENO CALOR', fin: en('c1', 'ojo') - 0.05 },
  { t: alPulso(en('c2', 'mejor')), txt: 'EL ATARDECER', fin: en('c2', 'pasto') - 0.05 },
  { t: alPulso(en('c3', 'mejor')), txt: 'MIRAR ES GRATIS', fin: en('c3', 'ojo') - 0.05 },
  { t: alPulso(en('c4', 'mejor')), txt: 'LOS CONVENTILLOS DE CHAPA', fin: en('c4', 'ojo') - 0.05 },
  { t: alPulso(en('c5', 'mejor')), txt: 'TERMINA EN EL RÍO DE LA PLATA', fin: en('c5', 'ojo') - 0.05 },
];
const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('intro', 'final', 2)), txt: 'AL FINAL: CUÁL ELEGIR SEGÚN TU PLAN', fin: en('intro', 'arrancamos') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c1', 'ojo')), txt: 'OJO: LOS LUNES CIERRA', fin: en('c1', 'pero') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c2', 'pasto')), txt: 'LLEVÁ UNA LONA', fin: en('c2', 'fotos') - 0.3, bg: SOL, fg: TIN },
  { t: alPulso(en('c3', 'tango') - 0.1), txt: 'TANGO EN PLAZA DORREGO', fin: en('c3', 'mejor') - 0.3, bg: TIN, fg: '#fff' },
  { t: alPulso(en('c3', 'ojo')), txt: 'OJO: ANDÁ TEMPRANO', fin: en('c3', 'sigue') - 0.3, bg: SOL, fg: TIN },
  { t: alPulso(en('c4', 'museo')), txt: 'MUSEO A CIELO ABIERTO', fin: en('c4', 'nombre') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('c4', 'ojo')), txt: 'OJO: ANDÁ DE DÍA', fin: en('c4', 'ultima') - 0.3, bg: SOL, fg: TIN },
  { t: alPulso(en('c5', 'ojo')), txt: 'OJO: LUNES Y LLUVIA, CERRADA', fin: en('c5', 'lleva') - 0.05, bg: SOL, fg: TIN },
  { t: alPulso(en('c5', 'agua')), txt: 'AGUA Y GORRA', fin: finBloque('c5') + 0.3, bg: TIN, fg: '#fff' },
];
const GANCHOS = [
  { t: alPulso(en('c1', 'pero')), fin: finBloque('c1') + 0.3, chico: 'EL QUE SIGUE', txt: '¿BUSCÁS UNA BUENA FOTO?', bg: PAPEL, fg: TIN },
  { t: alPulso(en('c2', 'preferis')), fin: finBloque('c2') + 0.3, chico: 'EL QUE SIGUE', txt: '¿RUIDO, TANGO Y ANTIGÜEDADES?', bg: TIN, fg: '#fff' },
  { t: alPulso(en('c3', 'sigue') - 0.3), fin: finBloque('c3') + 0.3, chico: 'EL QUE SIGUE', txt: 'LA CALLE MÁS COLORIDA DE TODAS', bg: PAPEL, fg: TIN },
  { t: alPulso(en('c4', 'ultima') - 0.2), fin: finBloque('c4') + 0.3, chico: 'EL ÚLTIMO', txt: 'EL MÁS GRANDE DE TODOS', bg: TIN, fg: '#fff' },
];

/** La Floralis pierde dos pétalos y los recupera. */
const Petalos: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('c2', 'temporal') - 0.1), cae = alPulso(en('c2', 'dos') - 0.05), vuelve = alPulso(en('c2', 'restauraron')), seis = alPulso(en('c2', 'seis') - 0.1), fin = en('c2', 'mejor') - 0.2;
  if (t < a || t > fin) return null;
  const sin = alPulso(en('c2', 'ciudad') - 0.1);
  const e = ent(t, a, 0.35), s = interpolate(t, [fin - 0.2, fin], [1, 0], clamp);
  const c = Math.max(0, t - cae), v = interpolate(t, [seis - 0.9, seis], [0, 1], { ...clamp, easing: EXPO });
  const viento = t < cae + 0.3 ? Math.sin(t * 40) * 5 : 0;
  const roto = t >= cae && t < seis;
  const late = Math.max(0, 1 - Math.abs(t - pulso(t)) / 0.12) * 0.025;
  return (
    <AbsoluteFill style={{ background: roto ? TIN : t < cae ? '#22303a' : NAR, opacity: e * s }}>
      {t < cae + 0.6 && Array.from({ length: 40 }, (_, i) => <div key={i} style={{ position: 'absolute', left: ((i * 197 + t * 900) % 2200) - 200, top: (i * 131 + t * 1700) % 1200 - 60, width: 5, height: 90, background: 'rgba(255,255,255,0.35)', transform: 'rotate(-28deg)' }} />)}
      <svg viewBox="-500 -500 1000 1000" style={{ position: 'absolute', left: 60, top: 40, width: 900, height: 900, transform: `rotate(${viento + (t > cae ? Math.sin(t * 1.6) * 5 : 0)}deg) scale(${1 + late})`, overflow: 'visible' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const malo = i === 1 || i === 2;
          const y = malo && t >= cae ? (1 - v) * Math.min(1500, c * c * 1300) : 0, x = malo && t >= cae ? (1 - v) * c * (i === 1 ? 260 : 420) : 0, r = malo && t >= cae ? (1 - v) * c * 170 : 0;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${i * 60 + r})`}>
            <path d="M0,-40 C-170,-150 -150,-360 0,-440 C150,-360 170,-150 0,-40 Z" fill={i % 2 ? '#dfe5ea' : '#c3ccd4'} stroke={TIN} strokeWidth={12} />
            <path d="M0,-90 L0,-400" stroke={TIN} strokeWidth={5} opacity={0.35} />
          </g>;
        })}
        <circle r={62} fill={SOL} stroke={TIN} strokeWidth={12} />
      </svg>
      <div style={{ position: 'absolute', left: 1010, top: 330, width: 860 }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: TIN, background: SOL, padding: '6px 22px 10px', borderRadius: 10 }}>{t < vuelve ? 'DICIEMBRE DE 2023' : 'FINES DE 2025'}</span>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 108, lineHeight: 0.97, letterSpacing: -4, color: '#fff', marginTop: 30 }}>{t < cae ? 'UN TEMPORAL' : t < sin ? 'PERDIÓ 2 PÉTALOS' : t < vuelve ? 'LA CIUDAD, SIN SU FLOR' : t < seis ? 'LA ARREGLARON' : 'OTRA VEZ, LOS 6'}</div>
      </div>
    </AbsoluteFill>
  );
};

/** 350 hectáreas en Vaticanos: siete bloques que entran al pulso (44 ha cada uno, y sobra lugar). */
const Vaticanos: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('c5', 'cuanto') - 0.05), m = alPulso(en('c5', 'mas') - 0.05), fin = en('c5', 'lagunas') - 0.15;
  if (t < a || t > fin) return null;
  const e = ent(t, a, 0.3), s = interpolate(t, [fin - 0.2, fin], [1, 0], clamp);
  const paso = Math.max(0.12, (en('c5', 'uno') - m) / 7), n = t < m ? 0 : Math.min(7, 1 + Math.floor((t - m) / paso));
  const W = 1640, ancho = (W * 44) / 350;
  return (
    <AbsoluteFill style={{ background: TIN, opacity: s, clipPath: `circle(${e * 140}% at 50% 50%)` }}>
      <div style={{ position: 'absolute', left: 140, top: 130, fontFamily: F, fontWeight: 900, fontSize: 120, letterSpacing: -5, color: '#fff' }}>{n ? <><span style={{ color: NAR }}>{n === 7 ? '+7' : n}</span> {n === 1 ? 'VATICANO' : 'VATICANOS'}</> : <>¿CUÁNTO ES ESO<span style={{ color: NAR }}>?</span></>}</div>
      <div style={{ position: 'absolute', left: 140, top: 330, width: W, height: 380, border: '8px solid #fff', borderRadius: 24, overflow: 'hidden', background: '#2c6b3f' }}>
        {Array.from({ length: n }, (_, i) => { const p = spring({ frame: (t - m - i * paso) * FPS, fps: FPS, config: { damping: 11, stiffness: 260 } });
          return <div key={i} style={{ position: 'absolute', left: i * ancho, top: 0, bottom: 0, width: ancho - 6, background: i % 2 ? SOL : PAPEL, transform: `translateY(${(1 - p) * -420}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, color: TIN }}>
            <span style={{ fontSize: 110, lineHeight: 1 }}>{i + 1}</span><span style={{ fontSize: 26 }}>VATICANO</span></div>; })}
      </div>
      <div style={{ position: 'absolute', left: 140, top: 745, fontFamily: F, fontWeight: 800, fontSize: 46, color: '#fff' }}>La Reserva: 350 hectáreas</div>
    </AbsoluteFill>
  );
};

/* ---------- piezas ---------- */
const credito = (src: string) => {
  const c = (CRED as Record<string, { autor?: string; licencia?: string; pexels?: number }>)[src];
  if (!c) return '';
  return c.pexels ? 'Foto: Pexels' : `Foto: ${(c.autor ?? '').replace(/ from .*$/, '')} · ${c.licencia} · Wikimedia Commons`;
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
        const sig = TOMAS[j + 1]?.t ?? DOC3_FIN;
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
/** Lo que marca el contador de entradas: se dispara y siempre cae en 0. */
const contador = (t: number) => {
  const c = CAP.find((x) => t >= tKm(x) - 1.1 && t < tKm(x));
  if (!c) return 0;
  const p = (t - (tKm(c) - 1.1)) / 1.1;
  return p < 0.7 ? 9999 * Easing.out(Easing.quad)(p / 0.7) * 0.98 : 9799 * (1 - Easing.in(Easing.cubic)((p - 0.7) / 0.3));
};

/** Contador fijo arriba a la izquierda + los 5 puntos del recorrido. */
const Hud: React.FC<{ t: number }> = ({ t }) => {
  if (t < INICIO.c1 || t > INICIO.elegir - 0.3 || CAP.some((c) => t >= tKm(c) - 1.1 && t < tNombre(c))) return null;
  const cap = CAP.filter((c) => t >= tKm(c) - 1.1).length;
  return (
    <div style={{ position: 'absolute', top: 26, left: 36, display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ background: TIN, borderRadius: 12, padding: '6px 16px 8px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 22, color: SOL }}>ENTRADAS</span>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 40, lineHeight: 1, color: '#fff' }}>$0</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {CAP.map((c, i) => <div key={c.k} style={{ width: i + 1 === cap ? 30 : 12, height: 12, borderRadius: 6, background: i + 1 < cap ? '#fff' : i + 1 === cap ? NAR : 'rgba(255,255,255,0.35)', boxShadow: '0 0 6px rgba(0,0,0,0.5)' }} />)}
      </div>
    </div>
  );
};

/** Apertura de cada plan: el contador se vuelve loco y cae en $0; después entra el nombre de golpe. */
const Ruta: React.FC<{ t: number }> = ({ t }) => {
  const c = CAP.find((x) => t >= tKm(x) - 1.1 && t < tNombre(x) + 1.2);
  if (!c) return null;
  const a = tKm(c) - 1.1, k = tKm(c), nm = tNombre(c);
  const sale = interpolate(t, [nm + 0.85, nm + 1.2], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cero = t >= k, nombre = t >= nm;
  const golpe = cero ? spring({ frame: (t - k) * FPS, fps: FPS, config: { damping: 9, stiffness: 260 } }) : 0;
  const tiemblo = cero && t < k + 0.25 ? Math.sin((t - k) * 90) * 14 * (1 - (t - k) / 0.25) : !cero ? Math.sin(t * 70) * 4 : 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - sale, transform: `translateX(${-sale * 300}px)` }}>
      {!nombre && <AbsoluteFill style={{ background: cero ? SOL : TIN, opacity: ent(t, a, 0.15), alignItems: 'center', justifyContent: 'center', paddingBottom: 90 }}>
        {!cero && Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: 'absolute', left: (i * 263) % 1920, top: ((i * 317 + (t - a) * 1500) % 1300) - 150, width: 92, height: 92, borderRadius: 46, background: SOL, border: '7px solid #e09c00', color: '#e09c00', fontFamily: F, fontWeight: 900, fontSize: 56, lineHeight: '78px', textAlign: 'center', opacity: 0.55, transform: `scaleX(${Math.cos(t * 9 + i)})` }}>$</div>)}
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 54, color: cero ? TIN : SOL, letterSpacing: 4, zIndex: 1 }}>PLAN {c.n} · ENTRADA</div>
        <div style={{ zIndex: 1, display: 'flex', alignItems: 'center', fontFamily: F, fontWeight: 900, fontSize: cero ? 480 : 300, lineHeight: 1, letterSpacing: cero ? -20 : 0, color: cero ? TIN : '#fff', transform: `scale(${cero ? 1.4 - 0.4 * golpe : 1}) translate(${tiemblo}px, ${tiemblo * 0.6}px)` }}>
          ${cero ? '0' : <Rodillo valor={contador(t)} digitos={4} size={300} color="#fff" />}
        </div>
      </AbsoluteFill>}
      {nombre && (
        <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 120, background: `linear-gradient(90deg, rgba(18,18,18,0.6), rgba(18,18,18,0) 75%)` }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 1920, background: SOL, transform: `translateX(${interpolate(t, [nm, nm + 0.22], [0, 1920], { ...clamp, easing: Easing.in(Easing.cubic) })}px)` }} />
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 46, color: SOL, letterSpacing: 3, opacity: ent(t, nm + 0.05), textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>{String(c.n).padStart(2, '0')} · {c.sub}</div>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 250, lineHeight: 0.95, color: '#fff', letterSpacing: -10, whiteSpace: 'nowrap', textShadow: '0 12px 50px rgba(0,0,0,0.55)', transform: `scale(${1.35 - 0.35 * ent(t, nm, 0.35)})`, transformOrigin: 'left center' }}>{c.nombre}</div>
          <div style={{ marginTop: 20, opacity: ent(t, nm + 0.2) }}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 40, color: TIN, background: SOL, padding: '8px 20px 10px', borderRadius: 10 }}>ENTRADA GRATIS</span></div>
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
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 470, lineHeight: 0.88, color: NAR, letterSpacing: -20, transform: `scale(${1.15 - 0.15 * cuenta})` }}>{g.pre}{Math.round(g.valor * cuenta)}</div>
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

/** Apertura: $0 desde el cuadro cero, cinco planes gratis. */
const Apertura: React.FC<{ t: number }> = ({ t }) => {
  const tCinco = alPulso(en('intro', 'cinco') - 0.05), tBA = en('intro', 'buenos'), fin = en('intro', 'jardin') - 0.35;
  if (t > fin) return null;
  const som = '0 14px 50px rgba(0,0,0,0.6)';
  return (
    <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 130, background: 'linear-gradient(90deg, rgba(18,18,18,0.65), rgba(18,18,18,0) 80%)' }}>
      {t < tCinco ? <>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 620, lineHeight: 0.85, color: '#fff', letterSpacing: -30, textShadow: som, transform: `scale(${1.25 - 0.25 * ent(t, 0, 0.5)})`, transformOrigin: 'left center' }}>$<span style={{ color: SOL }}>0</span></div>
        <div style={{ marginTop: 40, opacity: ent(t, en('intro', 'entrada')) }}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: TIN, background: SOL, padding: '8px 28px 14px', borderRadius: 14 }}>DE ENTRADA</span></div>
      </> : <>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 250, lineHeight: 0.88, color: '#fff', letterSpacing: -10, textShadow: som, transform: `scale(${1.3 - 0.3 * ent(t, tCinco, 0.3)})`, transformOrigin: 'left center' }}><span style={{ color: NAR }}>5</span> PLANES<br />GRATIS</div>
        {t >= tBA && <div style={{ marginTop: 30, transform: `scale(${interpolate(spring({ frame: (t - tBA) * FPS, fps: FPS, config: { damping: 9, stiffness: 260 } }), [0, 1], [2, 1])})`, transformOrigin: 'left center' }}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: TIN, background: SOL, padding: '8px 30px 14px', borderRadius: 14 }}>EN BUENOS AIRES</span></div>}
      </>}
    </AbsoluteFill>
  );
};

/** Remate prometido en el intro: cuál elegir según tu plan. */
const OPCIONES = [
  { si: 1, cond: 'HACE CALOR', w: 'botanico', nombre: 'BOTÁNICO', src: 'bo10' },
  { si: 2, cond: 'LA FOTO', w: 'floralis', nombre: 'FLORALIS', src: 'px22690815' },
  { si: 3, cond: 'ES DOMINGO', w: 'telmo', nombre: 'SAN TELMO', src: 'st7' },
  { si: 4, cond: 'COLOR', w: 'caminito', nombre: 'CAMINITO', src: 'px596143' },
  { si: 5, cond: 'NATURALEZA', w: 'reserva', nombre: 'LA RESERVA', src: 're8' },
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
              <span style={{ fontFamily: F, fontWeight: 900, fontSize: 34, color: '#fff', background: NAR, padding: '4px 14px 6px', borderRadius: 8 }}>$0</span>
            </div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Se paga la promesa del primer segundo. */
const Total: React.FC<{ t: number }> = ({ t }) => {
  const a = en('elegir', 'cuanto') - 0.15, z = alPulso(en('elegir', 'cero') - 0.04);
  if (t < a || t > INICIO.cierre + 0.2) return null;
  const g = spring({ frame: Math.max(0, t - z) * FPS, fps: FPS, config: { damping: 8, stiffness: 280 } });
  return (
    <AbsoluteFill style={{ background: t >= z ? SOL : PAPEL, clipPath: `circle(${ent(t, a, 0.3) * 150}% at 50% 50%)`, alignItems: 'center', justifyContent: 'center', paddingBottom: 90 }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: TIN, letterSpacing: -2 }}>¿CUÁNTO PAGASTE DE ENTRADA?</div>
      <div style={{ height: 560, marginTop: 20, fontFamily: F, fontWeight: 900, fontSize: 480, lineHeight: '560px', letterSpacing: -30, color: TIN }}>{t >= z && <span style={{ display: 'inline-block', transform: `scale(${2.2 - 1.2 * g})` }}>$0</span>}</div>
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
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: TIN, letterSpacing: -2, opacity: ent(t, t0 + 0.1) }}>Más planes gratis en</div>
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
    const cuelga = /^(de|del|la|las|el|los|en|un|una|unas|con|y|o|a|al|que|por|para|si|es|son|ni|su|sus|lo|le|te|mas|muy|buenos|san|rio|plaza|calle|carlos|benito|quinquela|[0-9]+)$/;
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
      {CAP.flatMap((c, i) => Array.from({ length: 9 }, (_, j) => s(tKm(c) - 1.05 + j * 0.11, 'tic.wav', 0.35, `t${i}-${j}`)))}
      {s(en('elegir', 'cero') - 0.04, 'golpe.wav', 0.8, 'cero')}
      {s(en('c2', 'dos') - 0.05, 'golpe.wav', 0.6, 'p1')}
      {s(en('c2', 'seis') - 0.1, 'sello.wav', 0.6, 'p2')}
      {Array.from({ length: 7 }, (_, i) => s(en('c5', 'mas') - 0.05 + i * Math.max(0.12, (en('c5', 'uno') - en('c5', 'mas')) / 7), 'pop.wav', 0.5, 'v' + i))}
      {s(INICIO.cierre - 0.15, 'barrido.wav', 0.5, 'cz')}
      {s(INICIO.elegir - 0.25, 'barrido.wav', 0.5, 'el')}
      {OPCIONES.flatMap((o, i) => [s(alPulso(en('elegir', 'si', o.si) - 0.05), 'pop.wav', 0.45, 'es' + i), s(alPulso(en('elegir', o.w) - 0.05), 'golpe.wav', 0.5, 'en' + i)])}
    </>
  );
};

/* ---------- la película ---------- */
export const DocGratis: React.FC = () => {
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
      <Petalos t={t} />
      <Vaticanos t={t} />
      <Hud t={t} />
      <Credito t={t} />
      <Elegir t={t} />
      <Total t={t} />
      <Cierre t={t} />
      <Subtitulos t={t} />
      {BLOQUES.map((b) => <Sequence key={b.k} from={Math.round(INICIO[b.k] * FPS)}><Audio src={staticFile(`doc/w-${b.k}.mp3`)} /></Sequence>)}
      {['pix-elegant-508012.mp3', 'pix-dembow-469940.mp3', 'pix-stylish-504589.mp3'].map((m, i) => {
        const a = TR[i] - ANTES[i], fin = i < 2 ? TR[i + 1] : DOC3_FIN;
        return <Sequence key={m} from={Math.round(a * FPS)} durationInFrames={Math.round((fin - a) * FPS)}><Cortina musica={m} desde={GOLPE[i] - ANTES[i]} fin={fin - a} /></Sequence>;
      })}
      <Sfx />
    </AbsoluteFill>
  );
};
export const DOC3_INFO = { INICIO, TR, FIN: DOC3_FIN };

/** Miniatura 1280×720. */
export const GratisMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: TIN }}>
    <Img src={staticFile('doc/px596143.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.2) contrast(1.05)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,0.88) 0%, rgba(18,18,18,0.62) 55%, rgba(18,18,18,0) 92%)' }} />
    <div style={{ position: 'absolute', left: 56, top: 20, fontFamily: F, fontWeight: 900 }}>
      <div style={{ fontSize: 400, lineHeight: 0.95, color: SOL, letterSpacing: -20 }}>$0</div>
      <div style={{ fontSize: 108, lineHeight: 0.98, color: '#fff', letterSpacing: -4, textShadow: '0 6px 26px rgba(0,0,0,0.75)' }}><span style={{ color: NAR }}>5</span> PLANES GRATIS</div>
      <div style={{ marginTop: 22, display: 'inline-block', fontSize: 54, color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>EN BUENOS AIRES</div>
    </div>
  </AbsoluteFill>
);
