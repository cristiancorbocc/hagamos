// Capas gráficas propias (dueño, 06/12/2026: "que no dependan solo de fotos"). Tres capas:
// 1. foto real o B-roll atmosférico, con <Tratamiento/> (color unificado) y <Grano/>;
// 2. badges de barrio, hora, costo y clima;
// 3. gráfica editorial: <TarjetaEditorial/> (cuando no hay foto libre en 45 días) y <MiniMapa/> esquemático.
// Además <Subtitulos/>: frase activa con la palabra que suena resaltada, dentro de la zona segura 9:16.
import React from 'react';
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame } from 'remotion';
import { BRAND, FPS, INK, PAPER, SUN, type Gasto, type Palabra, type Paleta, type Parada } from './marca';

const FUENTE = 'Archivo, sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Tratamiento de color unificado sobre cualquier foto (Commons, Pexels, Pixabay): mismo look de la casa. */
export const Tratamiento: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: 'contrast(1.06) saturate(0.86) sepia(0.07) brightness(0.98)' }}>{children}</AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${SUN}22 0%, transparent 45%, ${BRAND}26 100%)`, mixBlendMode: 'soft-light' }} />
  </AbsoluteFill>
);

/** Grano de película fino, distinto en cada cuadro (va arriba de todo, salvo los subtítulos). */
export const Grano: React.FC<{ fuerza?: number }> = ({ fuerza = 0.09 }) => {
  const frame = useCurrentFrame();
  const semilla = Math.floor(random(`grano-${frame}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: fuerza, mixBlendMode: 'overlay' }}>
      <svg width="100%" height="100%" aria-hidden>
        <filter id={`g${semilla}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={semilla} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${semilla})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Etiqueta de sección, tipo revista: "EL ANTI-PLAN · N.º 02". */
export const Kicker: React.FC<{ texto: string; color?: string; desde?: number }> = ({ texto, color = PAPER, desde = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - desde, [0, 8], [0, 1], clamp);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: o, fontFamily: FUENTE, color, fontWeight: 700, fontSize: 34, letterSpacing: 6, textTransform: 'uppercase' }}>
      <div style={{ width: 64 * o, height: 4, backgroundColor: color }} />
      {texto}
    </div>
  );
};

const GASTO: Record<Gasto, string> = { gratis: 'GRATIS', bajo: 'Gasto bajo', medio: 'Gasto medio', alto: 'Gasto alto' };
const CLIMA = { lluvia: 'Lluvia', calor: 'Calor', frio: 'Frío', lindo: 'Día lindo' } as const;

/** Badge chico (barrio, hora, costo, clima). Entra deslizándose. */
export const Badge: React.FC<{ texto: string; desde?: number; fondo?: string; tinta?: string; icono?: React.ReactNode }> = ({ texto, desde = 0, fondo = PAPER, tinta = INK, icono }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - desde, fps: FPS, config: { damping: 16, stiffness: 170 } });
  if (frame < desde) return null;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        backgroundColor: fondo,
        color: tinta,
        fontFamily: FUENTE,
        fontWeight: 700,
        fontSize: 40,
        padding: '10px 26px',
        borderRadius: 10,
        transform: `translateY(${(1 - s) * 40}px)`,
        opacity: s,
        boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
      }}
    >
      {icono}
      {texto}
    </div>
  );
};

export const BadgeGasto: React.FC<{ gasto: Gasto; desde?: number }> = ({ gasto, desde }) => (
  <Badge texto={GASTO[gasto]} desde={desde} fondo={gasto === 'gratis' ? SUN : INK} tinta={gasto === 'gratis' ? INK : PAPER} />
);
export const BadgeHora: React.FC<{ hora: string; desde?: number }> = ({ hora, desde }) => <Badge texto={hora} desde={desde} fondo={BRAND} tinta={INK} />;
export const BadgeClima: React.FC<{ tipo: keyof typeof CLIMA; temp: number; desde?: number }> = ({ tipo, temp, desde }) => (
  <Badge texto={`${CLIMA[tipo]} · ${Math.round(temp)} °C`} desde={desde} fondo={SUN} tinta={INK} />
);

/**
 * Mini-mapa esquemático (sin mapas de terceros): las paradas proyectadas desde sus coordenadas reales, una cuadrícula
 * girada como el damero porteño y el recorrido en orden. `actual` resalta la parada que se está contando.
 */
export const MiniMapa: React.FC<{ paradas: Parada[]; actual?: number; tamaño?: number; tinta?: string; fondo?: string; acento?: string }> = ({
  paradas,
  actual = -1,
  tamaño = 420,
  tinta = INK,
  fondo = PAPER,
  acento = BRAND,
}) => {
  const frame = useCurrentFrame();
  const con = paradas.map((p, i) => ({ p, i })).filter((x) => x.p.coords);
  if (!con.length) return null;
  const lats = con.map((x) => x.p.coords![0]);
  const lons = con.map((x) => x.p.coords![1]);
  const margen = 0.0025;
  const [la0, la1] = [Math.min(...lats) - margen, Math.max(...lats) + margen];
  const [lo0, lo1] = [Math.min(...lons) - margen, Math.max(...lons) + margen];
  const lado = Math.max(la1 - la0, (lo1 - lo0) * Math.cos((-34.6 * Math.PI) / 180));
  const pad = 56;
  const xy = (c: [number, number]) => {
    const x = (((c[1] - (lo0 + lo1) / 2) * Math.cos((-34.6 * Math.PI) / 180)) / lado + 0.5) * (tamaño - pad * 2) + pad;
    const y = (0.5 - (c[0] - (la0 + la1) / 2) / lado) * (tamaño - pad * 2) + pad;
    return [x, y] as const;
  };
  const pts = con.map((x) => ({ ...x, xy: xy(x.p.coords!) }));
  const traza = interpolate(frame, [0, 30], [0, 1], clamp);
  const largo = pts.slice(1).reduce((s, q, k) => s + Math.hypot(q.xy[0] - pts[k]!.xy[0], q.xy[1] - pts[k]!.xy[1]), 0);
  const pulso = 1 + 0.18 * Math.abs(Math.sin(frame / 6));
  return (
    <svg width={tamaño} height={tamaño} viewBox={`0 0 ${tamaño} ${tamaño}`} style={{ borderRadius: 18, boxShadow: '0 14px 40px rgba(0,0,0,0.35)' }} aria-hidden>
      <rect width={tamaño} height={tamaño} fill={fondo} />
      <g transform={`rotate(-38 ${tamaño / 2} ${tamaño / 2})`} opacity={0.16}>
        {Array.from({ length: 18 }, (_, k) => (
          <React.Fragment key={k}>
            <line x1={-tamaño} x2={tamaño * 2} y1={k * 44 - tamaño / 2} y2={k * 44 - tamaño / 2} stroke={tinta} strokeWidth={k % 4 ? 2 : 6} />
            <line y1={-tamaño} y2={tamaño * 2} x1={k * 44 - tamaño / 2} x2={k * 44 - tamaño / 2} stroke={tinta} strokeWidth={k % 5 ? 2 : 6} />
          </React.Fragment>
        ))}
      </g>
      {pts.length > 1 ? (
        <polyline
          points={pts.map((q) => q.xy.join(',')).join(' ')}
          fill="none"
          stroke={acento}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={largo}
          strokeDashoffset={largo * (1 - traza)}
        />
      ) : null}
      {pts.map((q) => {
        const es = q.i === actual;
        return (
          <g key={q.i} transform={`translate(${q.xy[0]} ${q.xy[1]}) scale(${es ? pulso : 1})`}>
            <circle r={es ? 30 : 24} fill={es ? acento : tinta} stroke={fondo} strokeWidth={5} />
            <text y={11} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={30} fill={fondo}>
              {q.i + 1}
            </text>
          </g>
        );
      })}
      <text x={tamaño - 18} y={tamaño - 16} textAnchor="end" fontFamily={FUENTE} fontWeight={700} fontSize={18} fill={tinta} opacity={0.55}>
        Esquema, no a escala
      </text>
    </svg>
  );
};

/**
 * Tarjeta editorial a pantalla completa: la capa gráfica para una parada sin foto libre. Tipografía de revista
 * (número grande, filete, barrio y el "por qué"), papel con grano y, si hay coordenadas, el mini-mapa.
 */
export const TarjetaEditorial: React.FC<{ p: Parada; n: number; pal: Paleta; paradas?: Parada[]; oscuro?: boolean }> = ({ p, n, pal, paradas, oscuro = false }) => {
  const frame = useCurrentFrame();
  const fondo = oscuro ? INK : PAPER;
  const tinta = oscuro ? PAPER : INK;
  const entra = spring({ frame, fps: FPS, config: { damping: 18, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ backgroundColor: fondo, fontFamily: FUENTE }}>
      <div style={{ position: 'absolute', top: 500, left: 90, right: 90, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 260, fontWeight: 800, letterSpacing: -12, lineHeight: 0.8, color: pal.acento === INK && !oscuro ? BRAND : pal.acento, transform: `translateY(${(1 - entra) * 60}px)` }}>
          {String(n).padStart(2, '0')}
        </div>
        {p.coords ? <MiniMapa paradas={paradas ?? [p]} actual={(paradas ?? [p]).indexOf(p)} tamaño={340} tinta={tinta} fondo={oscuro ? '#18181b' : '#ffffff'} acento={BRAND} /> : null}
      </div>
      <div style={{ position: 'absolute', top: 900, left: 90, right: 90, height: 6, backgroundColor: tinta, transform: `scaleX(${entra})`, transformOrigin: 'left' }} />
      {p.porque ? (
        <div style={{ position: 'absolute', top: 930, left: 90, right: 90, color: tinta, fontSize: 50, fontWeight: 700, lineHeight: 1.15, opacity: interpolate(frame, [8, 18], [0, 1], clamp) }}>
          {p.porque}
        </div>
      ) : null}
      <Grano fuerza={0.12} />
    </AbsoluteFill>
  );
};

/** Línea "Evitá: …" con tachado que se pinta: el criterio del formato Anti-Plan. */
export const Evitar: React.FC<{ texto: string; desde: number }> = ({ texto, desde }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - desde, [0, 10], [0, 1], clamp);
  if (frame < desde) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, backgroundColor: 'rgba(18,18,18,0.78)', color: PAPER, fontFamily: FUENTE, fontWeight: 700, fontSize: 42, padding: '10px 24px', borderRadius: 10, opacity: p }}>
      <span style={{ color: SUN, fontWeight: 800 }}>Evitá</span>
      <span style={{ position: 'relative' }}>
        {texto}
        <span style={{ position: 'absolute', left: 0, top: '54%', height: 5, width: `${p * 100}%`, backgroundColor: BRAND }} />
      </span>
    </div>
  );
};

/** Palabras que no cierran un renglón: "para tirarte en el" / "de chicos y se" se leían cortadas (dueño, 07/12/2026). */
const DEBIL = /^[¿¡]?(el|la|los|las|un|una|unos|unas|de|del|al|a|en|y|e|o|u|que|se|para|con|por|sin|su|sus|mi|tu|lo|le|les|me|te|nos|muy|más|tan)$/i;

/**
 * Frases de hasta 4 palabras, cortadas en los signos del guion (. , ; : ? !) o en una pausa de la voz. Nunca terminan
 * en artículo, preposición o conjunción (se estira hasta 6) ni dejan una palabra sola al final de la oración.
 */
export function frasesDe(palabras: Palabra[], max = 4) {
  const out: Palabra[][] = [];
  let cur: Palabra[] = [];
  // Una marca con dos palabras ("casi nadie") se separa en dos, repartiendo el tiempo por letras.
  const sueltas = palabras.flatMap((p) => {
    const ws = p.w.trim().split(/\s+/).filter(Boolean);
    if (ws.length < 2) return [p];
    const n = ws.reduce((s, w) => s + w.length, 0);
    let t = p.t0;
    return ws.map((w) => {
      const t1 = t + ((p.t1 - p.t0) * w.length) / n;
      const x = { w, t0: t, t1 };
      t = t1;
      return x;
    });
  });
  const cierra = (w: string) => /[.,;:?!…]$/.test(w);
  sueltas.forEach((p, i) => {
    if (cur.length && p.t0 - cur[cur.length - 1]!.t1 > 0.3) {
      out.push(cur);
      cur = [];
    }
    cur.push(p);
    const sig = sueltas[i + 1];
    // Si lo que queda de la oración es una sola palabra, va en este renglón ("de 1951." no queda huérfano).
    const huerfana = sig && cierra(sig.w) && !cierra(p.w) && cur.length < max + 2;
    if (cierra(p.w) || (cur.length >= max && !huerfana && (!DEBIL.test(p.w) || cur.length >= max + 2))) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
}

/**
 * Subtítulos activos sincronizados con la voz: la frase que suena, con la palabra actual resaltada. Zona segura 9:16:
 * abajo (estándar desde el 07/12/2026: justo encima de los 420 px de botones) o arriba (a 330 px), lejos de la interfaz de TikTok/Reels de abajo y del costado derecho.
 */
export const Subtitulos: React.FC<{ palabras: Palabra[]; acento?: string; abajo?: boolean }> = ({ palabras, acento = BRAND, abajo = false }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const frases = frasesDe(palabras);
  const f = frases.find((ws) => t >= ws[0]!.t0 - 0.05 && t <= ws[ws.length - 1]!.t1 + 0.25);
  if (!f) return null;
  return (
    // Abajo (prueba del 07/12): justo encima de la franja de botones de TikTok/Reels (420 px), donde se buscan los subtítulos.
    <div style={{ position: 'absolute', ...(abajo ? { bottom: 440 } : { top: 330 }), left: 80, right: 140, display: 'flex', justifyContent: 'center' }}>
      {/* Palabras separadas por un espacio real y un hueco fijo: nunca se pegan ("casi nadie", no "casinadie"). La palabra
          activa cambia de color y se subraya, sin agrandarse (agrandar la montaba sobre la de al lado). */}
      <div style={{ backgroundColor: 'rgba(18,18,18,0.82)', borderRadius: 16, padding: '14px 30px', fontFamily: FUENTE, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: PAPER, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18, rowGap: 4, maxWidth: 820 }}>
        {f.map((p, k) => {
          const activa = t >= p.t0 && t < p.t1 + 0.05;
          return (
            <span key={k} style={{ color: activa ? acento : PAPER, whiteSpace: 'nowrap', borderBottom: `5px solid ${activa ? acento : 'transparent'}` }}>
              {p.w}
              {k < f.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
