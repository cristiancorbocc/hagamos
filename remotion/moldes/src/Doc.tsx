/**
 * Formato 15 (piloto, dueño 14/12/2026: "Sí, armalo"): video horizontal de YouTube, 1 por semana, 4 a 6 minutos.
 * «Buenos Aires en 5 minutos: 5 escapadas a menos de 2 horas». Guía con intención de búsqueda, no documental:
 * gancho con título desde el cuadro 0, capítulos con número, regla de tiempo desde el Obelisco (dato, no mapa),
 * fotos reales de Commons con movimiento lento y crédito arriba a la derecha, rótulos con datos del sitio,
 * subtítulos abajo siempre prendidos, música como cortina fija y cierre con el sitio real.
 * Todos los datos salen de src/escapadas/escapadas.ts (verificados en sus fuentes).
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { AlbusAccion } from './AlbusAnim';
import { Cortina } from './Cortina';
import vIntro from '../public/doc/v-intro.json';
import v1 from '../public/doc/v-c1.json';
import v2 from '../public/doc/v-c2.json';
import v3 from '../public/doc/v-c3.json';
import v4 from '../public/doc/v-c4.json';
import v5 from '../public/doc/v-c5.json';
import vCierre from '../public/doc/v-cierre.json';
import CRED from '../public/doc/creditos.json';

type P = { t: number; d: number; w: string };
const FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const PAPEL = '#f6f5f2';
const ent = (t: number, t0: number, d = 0.45) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EXPO });
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, '');

/* ---------- línea de tiempo ---------- */
const BLOQUES: { k: string; v: P[] }[] = [
  { k: 'intro', v: vIntro }, { k: 'c1', v: v1 }, { k: 'c2', v: v2 }, { k: 'c3', v: v3 }, { k: 'c4', v: v4 }, { k: 'c5', v: v5 }, { k: 'cierre', v: vCierre },
];
const INICIO: Record<string, number> = {};
let cur = 0.5;
for (const b of BLOQUES) {
  const card = b.k.startsWith('c') && b.k !== 'cierre' ? 0.7 : 0;
  INICIO[b.k] = cur + card;
  const u = b.v[b.v.length - 1];
  cur = INICIO[b.k] + u.t + u.d + (b.k === 'intro' ? 1.4 : 1.1);
}
export const DOC_FIN = INICIO.cierre + vCierre[vCierre.length - 1].t + 5.5;
const PAL: P[] = BLOQUES.flatMap((b) => b.v.map((p) => ({ ...p, t: p.t + INICIO[b.k] })));
/** Tiempo absoluto de la n-ésima palabra que empieza con `w` dentro del bloque `k`. */
const en = (k: string, w: string, n = 1) => {
  const b = BLOQUES.find((x) => x.k === k)!;
  const hits = b.v.filter((p) => norm(p.w).split(' ').some((x) => x.startsWith(norm(w))));
  const p = hits[n - 1];
  if (!p) throw new Error(`falta "${w}" en ${k}`);
  return p.t + INICIO[k];
};
/** Inicio de cada capítulo (con su placa) para la descripción de YouTube. */
export const CAPITULOS = ['intro', 'c1', 'c2', 'c3', 'c4', 'c5', 'cierre'].map((k) => ({ k, t: k === 'intro' ? 0 : INICIO[k] - (k === 'cierre' ? 0 : 0.7) }));

/* ---------- datos de cada escapada (src/escapadas/escapadas.ts) ---------- */
const ESC = [
  { k: 'c1', n: '01', nombre: 'Tigre y el Delta', corto: 'Tigre', min: 26, tiempo: '25 MIN EN AUTO', ideal: 'PARA EL DÍA' },
  { k: 'c2', n: '02', nombre: 'Uribelarrea', corto: 'Uribelarrea', min: 68, tiempo: '1 H 10 MIN EN AUTO', ideal: 'PARA EL DÍA' },
  { k: 'c3', n: '03', nombre: 'Laguna de Lobos', corto: 'Lobos', min: 82, tiempo: '1 H 20 MIN EN AUTO', ideal: 'DÍA O FINDE' },
  { k: 'c4', n: '04', nombre: 'San Antonio de Areco', corto: 'Areco', min: 87, tiempo: '1 H 25 MIN EN AUTO', ideal: 'DÍA O FINDE' },
  { k: 'c5', n: '05', nombre: 'San Pedro', corto: 'San Pedro', min: 118, tiempo: '1 H 58 MIN EN AUTO', ideal: 'PARA UN FINDE' },
];

/* ---------- tomas: foto, cuándo entra y hacia dónde se mueve ---------- */
type Toma = { t: number; src: string; mov?: 'in' | 'out' | 'izq' | 'der'; borrosa?: boolean; foco?: string; zoom?: number };
const TOMAS: Toma[] = [
  { t: 0, src: 'sp-campo', mov: 'in' },
  { t: en('intro', 'salir'), src: 'ar-camino', mov: 'der' },
  { t: en('intro', 'lejos'), src: 'ti-aerea', mov: 'in' },
  { t: en('intro', 'menos'), src: 'lo-cielo', mov: 'in', borrosa: true },
  { t: en('intro', 'delta'), src: 'ti-rio', mov: 'der' },
  { t: en('intro', 'pueblo'), src: 'ur-1', mov: 'in' },
  { t: en('intro', 'laguna'), src: 'lo-atardecer', mov: 'izq' },
  { t: en('intro', 'tradicion'), src: 'ar-puente', mov: 'out' },
  { t: en('intro', 'barrancas'), src: 'sp-costanera', mov: 'der' },
  { t: en('intro', 'vamos') - 0.1, src: 'lo-cielo', mov: 'in', borrosa: true },
  // 01 Tigre
  { t: INICIO.c1 - 0.7, src: 'ti-aerea', mov: 'in' },
  { t: en('c1', 'facil'), src: 'ti-fluvial', mov: 'der', foco: '65% 15%', zoom: 1.2 },
  { t: en('c1', 'agua', 1), src: 'ti-rio', mov: 'in' },
  { t: en('c1', 'catamaran'), src: 'ti-lanchas', mov: 'out' },
  { t: en('c1', 'casas'), src: 'ti-delta', mov: 'izq' },
  { t: en('c1', 'islenos'), src: 'ti-aerea', mov: 'in', foco: '30% 60%', zoom: 1.25 },
  { t: en('c1', 'puerto'), src: 'ti-frutos', mov: 'der' },
  { t: en('c1', 'victorica'), src: 'ti-museo', mov: 'in', foco: '15% 45%', zoom: 1.4 },
  { t: en('c1', 'atardecer'), src: 'ti-sol', mov: 'izq' },
  // 02 Uribelarrea
  { t: INICIO.c2 - 0.7, src: 'ur-1', mov: 'out' },
  { t: en('c2', 'plaza'), src: 'ur-plaza', mov: 'der' },
  { t: en('c2', 'iglesia'), src: 'ur-3', mov: 'in' },
  { t: en('c2', 'casas'), src: 'ur-verano', mov: 'izq' },
  { t: en('c2', 'comer'), src: 'ur-uribe', mov: 'der' },
  { t: en('c2', 'domingo'), src: 'ur-1', mov: 'in' },
  // 03 Lobos
  { t: INICIO.c3 - 0.7, src: 'lo-atardecer', mov: 'in' },
  { t: en('c3', 'verano'), src: 'lo-paseo', mov: 'der' },
  { t: en('c3', 'pescar'), src: 'lo-noche', mov: 'in' },
  { t: en('c3', 'loguercio'), src: 'lo-loguercio', mov: 'izq' },
  { t: en('c3', 'paracaidismo'), src: 'lo-atardecer', mov: 'out', borrosa: true },
  { t: en('c3', 'viento'), src: 'lo-paseo', mov: 'in' },
  // 04 Areco
  { t: INICIO.c4 - 0.7, src: 'ar-rio', mov: 'in' },
  { t: en('c4', 'costanera'), src: 'ar-rivera', mov: 'der' },
  { t: en('c4', 'puente'), src: 'ar-puente', mov: 'in' },
  { t: en('c4', 'talleres'), src: 'ar-plaza', mov: 'out', borrosa: true },
  { t: en('c4', 'pulperias'), src: 'ar-camino', mov: 'izq' },
  { t: en('c4', 'noviembre'), src: 'ar-plaza', mov: 'in' },
  { t: en('c4', 'rinde'), src: 'ar-rio', mov: 'out' },
  // 05 San Pedro
  { t: INICIO.c5 - 0.7, src: 'sp-atardecer', mov: 'in' },
  { t: en('c5', 'boulevard'), src: 'sp-costanera', mov: 'der' },
  { t: en('c5', 'bote'), src: 'sp-pantano', mov: 'izq' },
  { t: en('c5', 'escalera'), src: 'sp-parque', mov: 'in', borrosa: true },
  { t: en('c5', 'obligado'), src: 'sp-obligado', mov: 'out' },
  { t: en('c5', 'panaderia'), src: 'sp-01', mov: 'in', borrosa: true },
  { t: en('c5', 'finde'), src: 'sp-01', mov: 'der' },
];

/* ---------- rótulos con datos (abajo a la izquierda, arriba de los subtítulos) ---------- */
const ROTULOS: { t: number; txt: string; tip?: boolean }[] = [
  { t: en('c1', 'panamericana'), txt: 'PANAMERICANA · O TREN HASTA TIGRE' },
  { t: en('c1', 'colectiva'), txt: 'LANCHA COLECTIVA' },
  { t: en('c1', 'puerto'), txt: 'PUERTO DE FRUTOS · DESDE 1938' },
  { t: en('c1', 'victorica'), txt: 'PASEO VICTORICA' },
  { t: en('c1', 'consejo'), txt: 'ANDÁ UN DÍA DE SEMANA', tip: true },
  { t: en('c2', 'iglesia'), txt: 'IGLESIA NUESTRA SEÑORA DE LUJÁN' },
  { t: en('c2', 'comer'), txt: 'PARRILLAS · PULPERÍAS · CASAS DE TÉ' },
  { t: en('c2', 'cabalgatas'), txt: 'CABALGATAS DE UNAS 3 HORAS' },
  { t: en('c2', 'reserva'), txt: 'EL DOMINGO, RESERVÁ PARA COMER', tip: true },
  { t: en('c3', '800'), txt: 'UNAS 800 HECTÁREAS DE LAGUNA' },
  { t: en('c3', 'kayak'), txt: 'KAYAK · REMO · KITESURF · SUP' },
  { t: en('c3', 'licencia'), txt: 'PESCA: LICENCIA DE LA PROVINCIA', tip: true },
  { t: en('c3', 'loguercio'), txt: 'VILLA LOGÜERCIO' },
  { t: en('c4', 'puente'), txt: 'PUENTE VIEJO · 1857' },
  { t: en('c4', 'noviembre'), txt: 'FIESTA DE LA TRADICIÓN · NOVIEMBRE' },
  { t: en('c5', 'boulevard'), txt: 'BOULEVARD PARANÁ' },
  { t: en('c5', 'bote'), txt: 'PASEOS EN BOTE POR RIACHOS E ISLAS' },
  { t: en('c5', 'obligado'), txt: 'VUELTA DE OBLIGADO · 1845' },
];

/* ---------- placas tipográficas a pantalla completa (sobre la foto desenfocada) ---------- */
const PLACAS: { t: number; fin: number; arriba: string; grande: string; abajo?: string }[] = [
  { t: en('c3', 'paracaidismo'), fin: en('c3', 'viento'), arriba: 'LOBOS ES LA', grande: 'CAPITAL DEL PARACAIDISMO', abajo: 'Saltos en tándem sobre la laguna' },
  { t: en('c4', 'talleres'), fin: en('c4', 'pulperias'), arriba: 'TALLERES ABIERTOS', grande: 'PLATEROS Y TALABARTEROS', abajo: 'Se ve cómo trabajan' },
  { t: en('c5', 'escalera'), fin: en('c5', 'obligado'), arriba: 'ESCALERA DE LAS FLORES', grande: '114 ESCALONES', abajo: 'Cubiertos de mosaicos' },
  { t: en('c5', 'panaderia'), fin: en('c5', 'finde'), arriba: 'LO TÍPICO DE SAN PEDRO', grande: 'LA ENSAIMADA', abajo: 'Torta en caracol de origen mallorquín' },
];

/* ---------- piezas ---------- */
const credito = (src: string) => {
  const c = (CRED as Record<string, { autor: string; licencia: string }>)[src];
  return c ? `Foto: ${c.autor} · ${c.licencia} · Wikimedia Commons` : '';
};

const Tomas: React.FC<{ t: number }> = ({ t }) => {
  const i = TOMAS.findLastIndex((x) => x.t <= t);
  const vis = TOMAS.slice(Math.max(0, i - 1), i + 1);
  return (
    <AbsoluteFill style={{ background: TIN }}>
      {vis.map((x) => {
        const j = TOMAS.indexOf(x);
        const fin = (TOMAS[j + 1]?.t ?? DOC_FIN) + 0.6;
        const p = interpolate(t, [x.t, fin], [0, 1], clamp);
        const z = (x.zoom ?? 1) * (x.mov === 'out' ? 1.16 - 0.1 * p : x.mov === 'in' ? 1.05 + 0.11 * p : 1.12);
        const dx = x.mov === 'izq' ? 50 - 100 * p : x.mov === 'der' ? -50 + 100 * p : 0;
        const a = ent(t, x.t, 0.5);
        return <Img key={j} src={staticFile(`doc/${x.src}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: a,
          transform: `translateX(${dx}px) scale(${z})`, transformOrigin: x.foco ?? '50% 50%', filter: x.borrosa ? 'blur(18px) brightness(0.45)' : undefined }} />;
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(18,18,18,0.45) 0%, rgba(18,18,18,0) 22%, rgba(18,18,18,0) 55%, rgba(18,18,18,0.75) 100%)' }} />
    </AbsoluteFill>
  );
};

const Credito: React.FC<{ t: number }> = ({ t }) => {
  const x = TOMAS[TOMAS.findLastIndex((y) => y.t <= t)];
  if (!x || x.borrosa || t > INICIO.cierre - 0.3) return null;
  return <div style={{ position: 'absolute', top: 34, right: 44, fontFamily: F, fontWeight: 600, fontSize: 19, color: '#fff', opacity: 0.8, textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>{credito(x.src)}</div>;
};

const Pill: React.FC<{ children: React.ReactNode; bg: string; color: string; size?: number }> = ({ children, bg, color, size = 34 }) => (
  <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: size, letterSpacing: 0.5, color, background: bg, padding: '8px 18px 10px', borderRadius: 10, marginRight: 14 }}>{children}</span>
);

/** Regla del tiempo desde el Obelisco (0 a 2 h): un punto por escapada. `activa` = índice resaltado. */
const Regla: React.FC<{ t: number; desde: number; activa?: number; y: number }> = ({ t, desde, activa, y }) => {
  const X0 = 300, X1 = 1620, x = (m: number) => X0 + ((X1 - X0) * m) / 120;
  const linea = ent(t, desde, 0.9);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 200 }}>
      <div style={{ position: 'absolute', left: X0, top: 98, height: 6, width: (X1 - X0) * linea, background: 'rgba(255,255,255,0.85)', borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: X0 - 250, top: 82, width: 220, textAlign: 'right', fontFamily: F, fontWeight: 900, fontSize: 30, color: '#fff', opacity: ent(t, desde) }}>OBELISCO</div>
      <div style={{ position: 'absolute', left: X1 + 26, top: 82, fontFamily: F, fontWeight: 900, fontSize: 30, color: SOL, opacity: ent(t, desde + 0.6) }}>2 H</div>
      {ESC.map((e, i) => {
        const a = ent(t, desde + 0.25 + i * 0.16, 0.4);
        const on = activa === i, pasado = activa !== undefined && i < activa;
        const r = on ? 26 : 15;
        return (
          <React.Fragment key={e.k}>
            <div style={{ position: 'absolute', left: x(e.min) - r, top: 101 - r, width: r * 2, height: r * 2, borderRadius: r, transform: `scale(${a})`,
              background: on ? NAR : pasado || activa === undefined ? '#fff' : 'rgba(255,255,255,0.35)', boxShadow: on ? '0 0 0 8px rgba(255,74,28,0.3)' : undefined }} />
            <div style={{ position: 'absolute', left: x(e.min) - 120, width: 240, textAlign: 'center', top: i % 2 ? 140 : 18, opacity: a * (activa === undefined || on ? 1 : 0.55),
              fontFamily: F, fontWeight: on ? 900 : 700, fontSize: on ? 32 : 26, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.7)' }}>{e.corto}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Portada: React.FC<{ t: number }> = ({ t }) => {
  const fin = en('intro', 'menos') - 0.05;
  if (t > fin + 0.4) return null;
  const s = interpolate(t, [fin, fin + 0.35], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ padding: '0 140px', justifyContent: 'center', opacity: s }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: SOL, letterSpacing: -1 }}>BUENOS AIRES EN 5 MINUTOS</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 190, lineHeight: 0.9, color: '#fff', letterSpacing: -7, marginTop: 10, textShadow: '0 10px 40px rgba(0,0,0,0.5)' }}>5 ESCAPADAS</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 92, lineHeight: 1, color: '#fff', letterSpacing: -3, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.5)' }}>
        a menos de <span style={{ color: NAR }}>2 horas</span>
      </div>
    </AbsoluteFill>
  );
};

/** Etiquetas del gancho: cada palabra clave nombra lo que se ve. */
const GANCHO = [['delta', 'UN DELTA'], ['pueblo', 'UN PUEBLO DE CAMPO'], ['laguna', 'UNA LAGUNA ENORME'], ['tradicion', 'TRADICIÓN GAUCHA'], ['barrancas', 'BARRANCAS SOBRE EL PARANÁ']] as const;
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const vamos = en('intro', 'vamos') - 0.1;
  const tiempos = GANCHO.map(([w]) => en('intro', w));
  const i = tiempos.findLastIndex((x) => x <= t);
  if (i < 0 || t > vamos + 0.2) return null;
  const a = ent(t, tiempos[i], 0.35);
  return (
    <div style={{ position: 'absolute', left: 140, top: 430, opacity: interpolate(t, [vamos - 0.1, vamos + 0.2], [1, 0], clamp) }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, color: '#fff', letterSpacing: -5, lineHeight: 0.95, transform: `translateY(${(1 - a) * 60}px)`, opacity: a, textShadow: '0 10px 40px rgba(0,0,0,0.5)' }}>
        <span style={{ color: SOL, fontSize: 70, letterSpacing: -1, display: 'block', marginBottom: 6 }}>{i + 1} de 5</span>{GANCHO[i][1]}
      </div>
    </div>
  );
};

const PlacaCapitulo: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const e = ESC[i], t0 = INICIO[e.k] - 0.7, sale = INICIO[e.k] + 3.4;
  if (t < t0 || t > sale + 0.6) return null;
  const s = interpolate(t, [sale, sale + 0.45], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `rgba(18,18,18,${0.5 * (1 - s)})` }}>
      <div style={{ position: 'absolute', left: 140, top: 200, transform: `translateX(${-s * 1400}px)` }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 300, lineHeight: 0.8, color: NAR, letterSpacing: -12, transform: `translateX(${(1 - ent(t, t0, 0.5)) * -300}px)` }}>{e.n}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 116, color: '#fff', letterSpacing: -4, marginTop: 20, opacity: ent(t, t0 + 0.15), transform: `translateY(${(1 - ent(t, t0 + 0.15)) * 40}px)` }}>{e.nombre}</div>
        <div style={{ marginTop: 26, opacity: ent(t, t0 + 0.35) }}>
          <Pill bg={SOL} color={TIN}>{e.tiempo}</Pill><Pill bg={PAPEL} color={TIN}>{e.ideal}</Pill>
        </div>
      </div>
      <div style={{ opacity: 1 - s }}><Regla t={t} desde={t0 + 0.2} activa={i} y={700} /></div>
    </AbsoluteFill>
  );
};

const Etiqueta: React.FC<{ t: number }> = ({ t }) => {
  const c = ESC.findLast((e) => INICIO[e.k] + 3.4 <= t && t < INICIO[e.k] + 200);
  if (!c || t > INICIO.cierre - 1) return null;
  const sig = ESC[ESC.indexOf(c) + 1];
  if (sig && t > INICIO[sig.k] - 0.8) return null;
  const a = ent(t, INICIO[c.k] + 3.6);
  return <div style={{ position: 'absolute', top: 30, left: 44, opacity: a * 0.95, fontFamily: F, fontWeight: 900, fontSize: 26, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>
    <span style={{ color: NAR }}>{c.n}</span> · {c.nombre.toUpperCase()}</div>;
};

const Rotulo: React.FC<{ t: number }> = ({ t }) => {
  const i = ROTULOS.findLastIndex((r) => r.t <= t);
  if (i < 0) return null;
  const r0 = ROTULOS[i];
  const placa = ESC.find((e) => r0.t < INICIO[e.k] + 3.9 && r0.t > INICIO[e.k] - 1);
  const r = placa ? { ...r0, t: INICIO[placa.k] + 3.9 } : r0; // nunca encima de la placa del capítulo
  if (t < r.t) return null;
  if (PLACAS.some((x) => t >= x.t - 0.1 && t < x.fin)) return null;
  const otra = TOMAS.find((x) => x.t > r.t + 0.15)?.t ?? 1e9;
  const fin = Math.min(r.t + 4.2, ROTULOS[i + 1]?.t ?? 1e9, otra - 0.2);
  if (t > fin + 0.4) return null;
  const a = ent(t, r.t, 0.4) * interpolate(t, [fin, fin + 0.3], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 120, top: 760, opacity: a, transform: `translateX(${(1 - ent(t, r.t, 0.4)) * -80}px)`, display: 'flex', alignItems: 'stretch' }}>
      <div style={{ width: 12, background: r.tip ? SOL : NAR, borderRadius: '6px 0 0 6px' }} />
      <div style={{ background: 'rgba(18,18,18,0.88)', padding: '14px 26px 16px', borderRadius: '0 10px 10px 0', fontFamily: F, fontWeight: 900, fontSize: 40, color: '#fff' }}>
        {r.tip && <span style={{ color: SOL }}>TIP · </span>}{r.txt}
      </div>
    </div>
  );
};

const Placa: React.FC<{ t: number }> = ({ t }) => {
  const p = PLACAS.find((x) => t >= x.t - 0.1 && t < x.fin);
  if (!p) return null;
  const a = ent(t, p.t, 0.45), b = ent(t, p.t + 0.25, 0.5), s = interpolate(t, [p.fin - 0.3, p.fin], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', opacity: s }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 48, color: SOL, letterSpacing: 2, opacity: a }}>{p.arriba}</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: p.grande.length > 16 ? 124 : 170, lineHeight: 0.95, color: '#fff', letterSpacing: -5, marginTop: 14, transform: `scale(${1.25 - 0.25 * b})`, opacity: b, maxWidth: 1600 }}>{p.grande}</div>
      {p.abajo && <div style={{ fontFamily: F, fontWeight: 700, fontSize: 44, color: '#fff', opacity: ent(t, p.t + 0.6), marginTop: 26 }}>{p.abajo}</div>}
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
      const corte = /[.,:?!]$/.test(p.w) && f.length >= 3;
      if (corte || f.length >= 7) { out.push(f); f = []; }
    }
    if (f.length) out.push(f);
  }
  return out;
})();
const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const i = FRASES.findLastIndex((f) => f[0].t - 0.05 <= t);
  if (i < 0) return null;
  const f = FRASES[i], u = f[f.length - 1];
  const hasta = Math.min(u.t + u.d + 0.6, FRASES[i + 1]?.[0].t ?? 1e9);
  if (t > hasta) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 64, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', maxWidth: 1400, background: 'rgba(18,18,18,0.78)', borderRadius: 12, padding: '10px 26px 14px', fontFamily: F, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: '#fff' }}>
        {f.map((p, j) => <span key={j} style={{ color: t >= p.t - 0.03 && t < p.t + p.d + 0.08 ? SOL : '#fff' }}>{p.w}{j < f.length - 1 ? ' ' : ''}</span>)}
      </span>
    </div>
  );
};

/* ---------- cierre: el sitio real ---------- */
const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.cierre - 0.6;
  if (t < t0) return null;
  const tQue = en('cierre', 'que'), tUrl = en('cierre', 'chehagamos'), tSin = en('cierre', 'sin'), tConf = en('cierre', 'confirma');
  const tCual = en('cierre', 'cual'), tChe = en('cierre', 'che', 2);
  const a = ent(t, t0, 0.6);
  const url = 'chehagamos.com/escapadas';
  const tipeo = Math.round(interpolate(t, [tUrl, tUrl + 1.6], [0, url.length], clamp));
  const scroll = interpolate(t, [t0 + 0.8, tQue], [0, 1700], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const enAreco = t >= tQue && t < tUrl;
  const navegador = t < tUrl;
  const fondo = t >= tChe ? PAPEL : TIN;
  return (
    <AbsoluteFill style={{ background: fondo, opacity: a }}>
      {navegador && (
        <div style={{ position: 'absolute', left: 260, top: 70, width: 1400, height: 820, borderRadius: 22, overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.6)', background: '#fff',
          transform: `translateY(${(1 - a) * 120}px) scale(${interpolate(t, [tUrl, tUrl + 0.6], [1, 0.92], { ...clamp, easing: EXPO })})` }}>
          <div style={{ height: 64, background: '#ececec', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12 }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
            <div style={{ marginLeft: 24, flex: 1, height: 40, borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: F, fontWeight: 700, fontSize: 24, color: TIN }}>
              {t >= tUrl ? <>{url.slice(0, tipeo)}<span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: NAR }}>|</span></> : enAreco ? 'chehagamos.com/escapadas/san-antonio-de-areco' : 'chehagamos.com/escapadas'}
            </div>
          </div>
          <div style={{ position: 'relative', height: 756, overflow: 'hidden' }}>
            {enAreco
              ? <Img src={staticFile('doc/w-areco.png')} style={{ width: 1400, transform: `scale(${interpolate(t, [tQue, tUrl], [1, 1.06], clamp)})`, transformOrigin: '40% 30%' }} />
              : <Img src={staticFile('doc/wl-esc.png')} style={{ width: 1400, transform: `translateY(${-scroll}px)` }} />}
          </div>
        </div>
      )}
      {t >= tUrl && t < tCual && (
        <div style={{ position: 'absolute', left: 260, right: 260, top: 330, height: 150, borderRadius: 75, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 60px',
          boxShadow: '0 30px 90px rgba(0,0,0,0.5)', transform: `scale(${1.1 - 0.1 * ent(t, tUrl)})`, opacity: ent(t, tUrl, 0.3) }}>
          <span style={{ fontFamily: F, fontWeight: 900, fontSize: 78, color: TIN, letterSpacing: -2 }}>{url.slice(0, tipeo).replace('/escapadas', '')}<span style={{ color: NAR }}>{url.slice(0, tipeo).includes('/') ? url.slice(url.indexOf('/'), tipeo) : ''}</span>
            <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: NAR }}>|</span></span>
        </div>
      )}
      {t >= tSin && t < tCual && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: ent(t, tSin) }}>
          <Pill bg={NAR} color="#fff" size={40}>SIN CUENTA</Pill><Pill bg={PAPEL} color={TIN} size={40}>SIN VUELTAS</Pill>
          {t >= tConf && <Pill bg={SOL} color={TIN} size={40}>CONFIRMÁ HORARIOS EN LA FUENTE</Pill>}
        </div>
      )}
      {t >= tCual && t < tChe && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, color: '#fff', letterSpacing: -5, transform: `scale(${1.2 - 0.2 * ent(t, tCual)})` }}>¿Cuál hacés <span style={{ color: NAR }}>primero?</span></div>
          <div style={{ display: 'flex', gap: 22, marginTop: 40, opacity: ent(t, tCual + 0.4) }}>
            {ESC.map((e, i) => <Pill key={e.k} bg={i % 2 ? PAPEL : SOL} color={TIN} size={34}>{e.n} {e.corto.toUpperCase()}</Pill>)}
          </div>
        </AbsoluteFill>
      )}
      {t >= tChe && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 170, color: TIN, letterSpacing: -7, transform: `scale(${1.15 - 0.15 * ent(t, tChe)})` }}>Che, hagamos<span style={{ color: NAR }}>.</span></div>
          <div style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: TIN, marginTop: 6, opacity: ent(t, tChe + 0.5) }}>chehagamos.com/<span style={{ color: NAR }}>escapadas</span></div>
        </AbsoluteFill>
      )}
      {t >= tChe && <AlbusAccion accion="valija" W={1920} H={1080} S={380} desde={Math.round(tChe * FPS)} />}
    </AbsoluteFill>
  );
};

/* ---------- la película ---------- */
export const DocEscapadas: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const mitad = INICIO.c4 - 0.7; // road (2:34) hasta Areco, elegant (2:22) hasta el final
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Tomas t={t} />
      <Portada t={t} />
      <Gancho t={t} />
      {t >= en('intro', 'menos') - 0.1 && t < en('intro', 'delta') - 0.05 && <Regla t={t} desde={en('intro', 'menos')} y={440} />}
      {t >= en('intro', 'vamos') - 0.1 && t < INICIO.c1 - 0.7 && <Regla t={t} desde={en('intro', 'vamos')} y={440} />}
      {ESC.map((_, i) => <PlacaCapitulo key={i} t={t} i={i} />)}
      <Etiqueta t={t} />
      <Credito t={t} />
      <Rotulo t={t} />
      <Placa t={t} />
      <Cierre t={t} />
      <Subtitulos t={t} />
      {BLOQUES.map((b) => <Sequence key={b.k} from={Math.round(INICIO[b.k] * FPS)}><Audio src={staticFile(`doc/v-${b.k}.mp3`)} /></Sequence>)}
      <Sequence durationInFrames={Math.round((mitad + 1.5) * FPS)}><Cortina musica="pix-road-584375.mp3" fin={mitad + 1.5} /></Sequence>
      <Sequence from={Math.round(mitad * FPS)}><Cortina musica="pix-elegant-508012.mp3" fin={DOC_FIN - mitad} /></Sequence>
      {ESC.map((e) => <Sequence key={'w' + e.k} from={Math.round((INICIO[e.k] - 0.75) * FPS)}><Audio src={staticFile('barrido.wav')} volume={0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};

/* ---------- miniatura de YouTube (1280×720) ---------- */
export const DocMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: TIN }}>
    <Img src={staticFile('doc/lo-atardecer.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.08)', transformOrigin: '60% 50%' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,0.85) 0%, rgba(18,18,18,0.55) 48%, rgba(18,18,18,0) 75%)' }} />
    <div style={{ position: 'absolute', left: 64, top: 70 }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 250, lineHeight: 0.8, color: NAR, letterSpacing: -10 }}>5</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 150, lineHeight: 0.9, color: '#fff', letterSpacing: -6 }}>ESCAPADAS</div>
      <div style={{ marginTop: 26, display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 58, color: TIN, background: SOL, padding: '6px 18px 10px', borderRadius: 10 }}>A MENOS DE 2 H</div>
      <div style={{ marginTop: 14, fontFamily: F, fontWeight: 900, fontSize: 44, color: '#fff' }}>de Buenos Aires<span style={{ color: NAR }}>.</span></div>
    </div>
  </AbsoluteFill>
);
