// Marca de Che, hagamos para los videos (mismos colores que scripts/social/render.mjs).
export const BRAND = '#FF4A1C';
export const INK = '#121212';
export const PAPER = '#FFF7F2';
export const SUN = '#FFC21A';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Cuadro en que cae el golpe número `b` de un tema de `bpm` (los cortes van al compás). */
export const golpe = (b: number, bpm: number) => Math.round((b * 60 * FPS) / bpm);

/**
 * Paletas (dueño, 04/12/2026: "no quiero que salgan todos iguales"; "usá los colores de la marca solamente"): solo
 * naranja, tinta, papel y sol; cambia qué color manda.
 * acento = barra del nombre y etiqueta; remate = segunda barra del gancho; cierre = pantalla final.
 */
export const PALETAS = {
  naranja: { acento: BRAND, tintaAcento: PAPER, remate: SUN, tintaRemate: INK, cierre: BRAND, cierre1: INK, cierre2: PAPER, chip: PAPER, tintaChip: INK, pin: BRAND, globo: PAPER, puntos: INK, logo: INK, barrido: BRAND, velo: 'rgba(18,18,18,0.42)' },
  noche: { acento: SUN, tintaAcento: INK, remate: PAPER, tintaRemate: INK, cierre: INK, cierre1: SUN, cierre2: PAPER, chip: INK, tintaChip: PAPER, pin: SUN, globo: SUN, puntos: INK, logo: PAPER, barrido: SUN, velo: 'rgba(8,8,20,0.55)' },
  papel: { acento: INK, tintaAcento: PAPER, remate: BRAND, tintaRemate: PAPER, cierre: PAPER, cierre1: BRAND, cierre2: INK, chip: INK, tintaChip: PAPER, pin: BRAND, globo: BRAND, puntos: PAPER, logo: INK, barrido: PAPER, velo: 'rgba(18,18,18,0.38)' },
  sol: { acento: SUN, tintaAcento: INK, remate: BRAND, tintaRemate: PAPER, cierre: SUN, cierre1: INK, cierre2: BRAND, chip: INK, tintaChip: SUN, pin: SUN, globo: INK, puntos: SUN, logo: INK, barrido: SUN, velo: 'rgba(18,18,18,0.45)' },
} as const;

export type Paleta = (typeof PALETAS)[keyof typeof PALETAS];
export type Look = { paleta: keyof typeof PALETAS; titulo: 'bloque' | 'contorno' | 'sticker'; transicion: 'flash' | 'barrido' | 'zoom' };
export const LOOK_BASE: Look = { paleta: 'naranja', titulo: 'bloque', transicion: 'flash' };

export type Foto = { id: string; foco: string; zoom?: number; subir?: boolean; girar?: boolean };
/**
 * Una parada. Sin fotos (bloqueadas 45 días o sin foto libre) sale la capa gráfica: tarjeta editorial + mini-mapa.
 * porque / evitar: el criterio editorial (por qué vale la pena, qué esquivar). hora: hora sugerida de la ruta.
 * lugar: id de src/places (render.mjs completa coords desde src/places/coords.ts para el mini-mapa).
 */
export type Parada = { antes: string; nombre: string; barrio: string; fotos: Foto[]; porque?: string; evitar?: string; hora?: string; lugar?: string; coords?: [number, number] };
export type Palabra = { w: string; t0: number; t1: number };
export type Gasto = 'gratis' | 'bajo' | 'medio' | 'alto';
/**
 * Plantillas:
 * - lista: gancho + 3 a 5 paradas + cierre.
 * - versus: dos lugares, uno contra otro, y la pregunta.
 * - foco: un lugar, cuatro fotos y tres datos.
 * - ruta: micro-itinerario de 3 paradas con hora, mini-mapa y gasto estimado (06/12/2026).
 */
export type Plantilla = 'lista' | 'versus' | 'foco' | 'ruta';
export type Guion = {
  plantilla?: Plantilla;
  look?: Look;
  /** fotos: para el montaje del gancho cuando las paradas no tienen foto (escenas generales de la ciudad). */
  gancho: { etiqueta: string; lineas: string[]; remate: string[]; fotos?: Foto[] };
  paradas: Parada[];
  /** foco: tres datos cortos, uno por foto. */
  datos?: string[];
  /** versus: la pregunta de la pantalla dividida del final. */
  duelo?: { pregunta: string };
  cierre: { lineas: string[]; sitio: string };
  musica: { id: string; desde: number; bpm: number };
  /** Formato editorial (anti-plan, micro-itinerario, duelo, zoom, mapa-barrio, clima): sale como etiqueta de revista. */
  formato?: string;
  /** Nombre de revista de un formato nuevo del registro vivo (lo completa render.mjs). */
  formatoNombre?: string;
  /** Gasto total estimado de la ruta (sin montos). */
  gasto?: Gasto;
  /** Clima real del día (radar de Open-Meteo), para el formato reactivo. */
  clima?: { tipo: 'lluvia' | 'calor' | 'frio' | 'lindo'; temp: number };
  /** Voz en off: archivo en remotion/public/ y marcas por palabra para los subtítulos activos. */
  voz?: { archivo: string; palabras: Palabra[] };
};

/** Golpes de cada parte (lista): gancho 6, cada parada 6, cierre 6. */
export const GOLPES = { gancho: 6, parada: 6, cierre: 6, duelo: 4, dato: 4 };

/** Partes del video en golpes, en orden. */
export function partes(g: Guion): { parte: string; golpes: number }[] {
  const p = g.plantilla ?? 'lista';
  if (p === 'versus') return [{ parte: 'gancho', golpes: 6 }, { parte: 'a', golpes: 6 }, { parte: 'b', golpes: 6 }, { parte: 'duelo', golpes: GOLPES.duelo }, { parte: 'cierre', golpes: 6 }];
  if (p === 'foco') return [{ parte: 'gancho', golpes: 6 }, ...(g.datos ?? []).map((_, i) => ({ parte: `dato${i}`, golpes: GOLPES.dato })), { parte: 'cierre', golpes: 6 }];
  // lista y ruta: gancho, una parte por parada y cierre.
  return [{ parte: 'gancho', golpes: 6 }, ...g.paradas.map((_, i) => ({ parte: `parada${i}`, golpes: 6 })), { parte: 'cierre', golpes: 6 }];
}

/** Golpe en que empieza cada parte. */
export const inicios = (g: Guion) => {
  let b = 0;
  return partes(g).map((x) => ({ ...x, desde: (b += x.golpes) - x.golpes }));
};

/** Largo del video: los golpes de las partes y, si hay voz, que entre entera (el cierre se estira). */
export const duracion = (g: Guion) => {
  const base = golpe(partes(g).reduce((s, x) => s + x.golpes, 0), g.musica.bpm) + 15;
  const voz = g.voz?.palabras.length ? Math.ceil((g.voz.palabras[g.voz.palabras.length - 1].t1 + 1) * FPS) : 0;
  return Math.max(base, voz);
};
