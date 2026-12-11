// Capas gráficas propias (dueño, 06/12/2026: "que no dependan solo de fotos"). Tres capas:
// 1. foto real o B-roll atmosférico, con <Tratamiento/> (color unificado) y <Grano/>;
// 2. badges de barrio, hora, costo y clima;
// 3. gráfica editorial: <TarjetaEditorial/> (cuando no hay foto libre en 45 días) y <MiniMapa/> real (OpenStreetMap).
// Además <Subtitulos/>: frase activa con la palabra que suena resaltada, dentro de la zona segura 9:16.
import React from 'react';
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame } from 'remotion';
import { frasesDe, frasesSubs } from './frases';
import { bandaSubs, SUBS_FUENTE, SUBS_GAP, SUBS_PADDING_X, SUBS_PADDING_Y, type Caja } from './maqueta';
import { capaAttrs } from './piezas';
import { BRAND, FPS, INK, PAPER, SUN, type Gasto, type MapaReal, type Palabra, type Paleta, type Parada } from './marca';
import { ZONA } from './zonas';

export { frasesDe, frasesSubs };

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
    <div {...capaAttrs('kicker')} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: o, fontFamily: FUENTE, color, fontWeight: 700, fontSize: 34, letterSpacing: 6, textTransform: 'uppercase' }}>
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
      {...capaAttrs('chip', Math.abs(1 - s) < 0.03)}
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
 * Mini-mapa REAL (dueño, 08/12/2026: "que sea real, no una referencia"): calles, parques, agua y vías del tren de
 * OpenStreetMap alrededor de las paradas (scripts/social/mapa-real.mjs), con el recorrido en orden y las paradas
 * numeradas encima. `actual` resalta la parada que se está contando. Sin datos del mapa no se dibuja nada.
 */
const TRAZO: Record<string, number> = { motorway: 7, trunk: 7, primary: 5.5, secondary: 4.5, tertiary: 3.5, residential: 2, living_street: 1.6, pedestrian: 2.2, unclassified: 1.8 };
export const MiniMapa: React.FC<{ mapa?: MapaReal | null; paradas: Parada[]; actual?: number; tamaño?: number; tinta?: string; fondo?: string; acento?: string }> = ({
  mapa,
  paradas,
  actual = -1,
  tamaño = 420,
  tinta = INK,
  fondo = PAPER,
  acento = BRAND,
}) => {
  const frame = useCurrentFrame();
  const con = paradas.map((p, i) => ({ p, i })).filter((x) => x.p.coords);
  if (!mapa || !con.length) return null;
  const [s, w, n, e] = mapa.bbox;
  const xy = (c: [number, number]) => [((c[1] - w) / (e - w)) * tamaño, ((n - c[0]) / (n - s)) * tamaño] as const;
  const d = (pts: [number, number][], cerrar = false) => pts.map((c, k) => `${k ? 'L' : 'M'}${xy(c).join(' ')}`).join('') + (cerrar ? 'Z' : '');
  const k = tamaño / 300;
  const pts = con.map((x) => ({ ...x, xy: xy(x.p.coords!) }));
  const traza = interpolate(frame, [0, 30], [0, 1], clamp);
  const largo = pts.slice(1).reduce((acc, q, i) => acc + Math.hypot(q.xy[0] - pts[i]!.xy[0], q.xy[1] - pts[i]!.xy[1]), 0);
  const pulso = 1 + 0.18 * Math.abs(Math.sin(frame / 6));
  return (
    <svg {...capaAttrs('mapa')} width={tamaño} height={tamaño} viewBox={`0 0 ${tamaño} ${tamaño}`} style={{ display: 'block', borderRadius: 18, boxShadow: '0 14px 40px rgba(0,0,0,0.35)', overflow: 'hidden' }} aria-hidden>
      <rect width={tamaño} height={tamaño} fill={fondo} />
      {mapa.agua.map((p, i) => <path key={`a${i}`} d={d(p, true)} fill={tinta} fillOpacity={0.14} />)}
      {mapa.verdes.map((p, i) => <path key={`v${i}`} d={d(p, true)} fill={acento} fillOpacity={0.13} />)}
      {mapa.costa.map((p, i) => <path key={`c${i}`} d={d(p)} fill="none" stroke={tinta} strokeOpacity={0.35} strokeWidth={2 * k} />)}
      {mapa.tren.map((p, i) => <path key={`t${i}`} d={d(p)} fill="none" stroke={tinta} strokeOpacity={0.4} strokeWidth={1.6 * k} strokeDasharray={`${5 * k} ${4 * k}`} />)}
      {mapa.vias.map((v, i) => (
        <path key={`c${i}`} d={d(v.p)} fill="none" stroke={tinta} strokeOpacity={(TRAZO[v.k] ?? 2) > 3 ? 0.62 : 0.34} strokeWidth={(TRAZO[v.k] ?? 2) * k} strokeLinecap="round" strokeLinejoin="round" />
      ))}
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
      <text x={tamaño - 26} y={tamaño - 14} textAnchor="end" fontFamily={FUENTE} fontWeight={700} fontSize={14} fill={tinta} opacity={0.6}>
        © OpenStreetMap
      </text>
    </svg>
  );
};

/** Alto del número grande de la tarjeta editorial (la pila de texto de la escena no puede subir hasta él). */
export const TARJETA_NUMERO_ALTO = 210;

/**
 * Tarjeta editorial a pantalla completa: la capa gráfica para una parada sin foto libre. Tipografía de revista
 * (número grande, filete, barrio y el "por qué"), papel con grano y, si hay coordenadas, el mini-mapa. El mapa
 * y el filete se ubican donde dice la maqueta (maqueta.ts), no donde caiga: así nunca quedan debajo del texto.
 */
export const TarjetaEditorial: React.FC<{ p: Parada; n: number; pal: Paleta; paradas?: Parada[]; oscuro?: boolean; mapa?: MapaReal | null; caja?: Caja | null; arriba?: number; regla?: number }> = ({ p, n, pal, paradas, oscuro = false, mapa, caja, arriba = 500, regla }) => {
  const frame = useCurrentFrame();
  const fondo = oscuro ? INK : PAPER;
  const tinta = oscuro ? PAPER : INK;
  const entra = spring({ frame, fps: FPS, config: { damping: 18, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ backgroundColor: fondo, fontFamily: FUENTE }}>
      <div {...capaAttrs('numero')} style={{ position: 'absolute', top: arriba, left: 90, fontSize: 260, fontWeight: 800, letterSpacing: -12, lineHeight: 0.8, color: pal.acento === INK && !oscuro ? BRAND : pal.acento, transform: `translateY(${(1 - entra) * 60}px)` }}>
        {String(n).padStart(2, '0')}
      </div>
      {p.coords && caja ? (
        <div style={{ position: 'absolute', top: caja.top, left: caja.left }}>
          <MiniMapa mapa={mapa} paradas={paradas ?? [p]} actual={(paradas ?? [p]).indexOf(p)} tamaño={caja.width} tinta={tinta} fondo={oscuro ? '#18181b' : '#ffffff'} acento={BRAND} />
        </div>
      ) : null}
      {regla !== undefined ? <div style={{ position: 'absolute', top: regla, left: 90, right: ZONA.der, height: 6, backgroundColor: tinta, transform: `scaleX(${entra})`, transformOrigin: 'left' }} /> : null}
      <Grano fuerza={0.12} />
    </AbsoluteFill>
  );
};

/**
 * "Antes" de la parada (el kicker): una línea de contexto sobre el nombre ("A una cuadra de Corrientes:"). Sobre una
 * foto clara el blanco pelado no se lee (dueño, 11/12/2026): va en una chapa oscura como los subtítulos, con los
 * renglones ya cortados por la maqueta (nunca se parte solo ni se monta sobre el título).
 */
export const Antes: React.FC<{ lineas: string[]; tamaño: number }> = ({ lineas, tamaño }) => (
  <div style={{ width: 'fit-content', backgroundColor: 'rgba(18,18,18,0.78)', borderRadius: 12, padding: '8px 18px', marginBottom: 10, color: PAPER, fontWeight: 700, fontSize: tamaño, lineHeight: 1.15 }}>
    {lineas.map((l) => (
      <div key={l} style={{ whiteSpace: 'nowrap' }}>
        {l}
      </div>
    ))}
  </div>
);

/** Línea "Evitá: …" con tachado que se pinta: el criterio del formato Anti-Plan. */
export const Evitar: React.FC<{ texto: string; desde: number }> = ({ texto, desde }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - desde, [0, 10], [0, 1], clamp);
  if (frame < desde) return null;
  return (
    <div {...capaAttrs('evitar')} style={{ display: 'inline-flex', alignItems: 'center', gap: 16, backgroundColor: 'rgba(18,18,18,0.78)', color: PAPER, fontFamily: FUENTE, fontWeight: 700, fontSize: 42, padding: '10px 24px', borderRadius: 10, opacity: p }}>
      <span style={{ color: SUN, fontWeight: 800 }}>Evitá</span>
      <span style={{ position: 'relative' }}>
        {texto}
        <span style={{ position: 'absolute', left: 0, top: '54%', height: 5, width: `${p * 100}%`, backgroundColor: BRAND }} />
      </span>
    </div>
  );
};

/** Palabras que no cierran un renglón: "para tirarte en el" / "de chicos y se" se leían cortadas (dueño, 07/12/2026). */
/**
 * Subtítulos activos sincronizados con la voz: la frase que suena, con la palabra actual resaltada. Zona segura 9:16
 * (zonas.ts, 08/12/2026): abajo (estándar desde el 07/12/2026) apoyados en el borde de la zona universal (y=1360, por
 * encima del canal y el título de Shorts y del texto de TikTok y Reels) o arriba (a 330 px); nunca bajo los botones.
 */
export const Subtitulos: React.FC<{ palabras: Palabra[]; acento?: string; abajo?: boolean; conRecorrido?: boolean }> = ({ palabras, acento = BRAND, abajo = false, conRecorrido = false }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // Frases de hasta dos renglones (maqueta.ts): la franja reservada alcanza justo para eso, así nunca suben a pisar el texto de la escena.
  const frases = frasesSubs(palabras);
  const f = frases.find((ws) => t >= ws[0]!.t0 - 0.05 && t <= ws[ws.length - 1]!.t1 + 0.25);
  if (!f) return null;
  const banda = bandaSubs(abajo ? 'abajo' : 'arriba', conRecorrido);
  return (
    // Abajo (prueba del 07/12): justo encima de la franja de botones de TikTok/Reels (420 px), donde se buscan los subtítulos.
    <div {...capaAttrs('subs')} style={{ position: 'absolute', ...(abajo ? { bottom: 1920 - banda.bottom } : { top: banda.top }), left: banda.left, right: 1080 - banda.right, display: 'flex', justifyContent: 'center' }}>
      {/* Palabras separadas por un espacio real y un hueco fijo: nunca se pegan ("casi nadie", no "casinadie"). La palabra
          activa cambia de color y se subraya, sin agrandarse (agrandar la montaba sobre la de al lado). */}
      <div style={{ backgroundColor: 'rgba(18,18,18,0.82)', borderRadius: 16, padding: `${SUBS_PADDING_Y}px ${SUBS_PADDING_X}px`, fontFamily: FUENTE, fontWeight: 800, fontSize: SUBS_FUENTE, lineHeight: 1.2, color: PAPER, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: SUBS_GAP, rowGap: 0, maxWidth: ZONA.ancho }}>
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
