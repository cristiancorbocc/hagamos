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
export type Parada = { antes: string; nombre: string; barrio: string; fotos: Foto[] };
/**
 * Plantillas:
 * - lista: gancho + 3 a 5 paradas + cierre.
 * - versus: dos lugares, uno contra otro, y la pregunta.
 * - foco: un lugar, cuatro fotos y tres datos.
 */
export type Plantilla = 'lista' | 'versus' | 'foco';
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
};

/** Golpes de cada parte (lista): gancho 6, cada parada 6, cierre 6. */
export const GOLPES = { gancho: 6, parada: 6, cierre: 6, duelo: 4, dato: 4 };

/** Partes del video en golpes, en orden. */
export function partes(g: Guion): { parte: string; golpes: number }[] {
  const p = g.plantilla ?? 'lista';
  if (p === 'versus') return [{ parte: 'gancho', golpes: 6 }, { parte: 'a', golpes: 6 }, { parte: 'b', golpes: 6 }, { parte: 'duelo', golpes: GOLPES.duelo }, { parte: 'cierre', golpes: 6 }];
  if (p === 'foco') return [{ parte: 'gancho', golpes: 6 }, ...(g.datos ?? []).map((_, i) => ({ parte: `dato${i}`, golpes: GOLPES.dato })), { parte: 'cierre', golpes: 6 }];
  return [{ parte: 'gancho', golpes: 6 }, ...g.paradas.map((_, i) => ({ parte: `parada${i}`, golpes: 6 })), { parte: 'cierre', golpes: 6 }];
}

/** Golpe en que empieza cada parte. */
export const inicios = (g: Guion) => {
  let b = 0;
  return partes(g).map((x) => ({ ...x, desde: (b += x.golpes) - x.golpes }));
};

export const duracion = (g: Guion) => golpe(partes(g).reduce((s, x) => s + x.golpes, 0), g.musica.bpm) + 15;
