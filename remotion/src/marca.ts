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

export type Foto = { id: string; foco: string; zoom?: number; subir?: boolean; girar?: boolean };
export type Parada = { antes: string; nombre: string; barrio: string; fotos: Foto[] };
export type Guion = {
  gancho: { etiqueta: string; lineas: string[]; remate: string[] };
  paradas: Parada[];
  cierre: { lineas: string[]; sitio: string };
  musica: { id: string; desde: number; bpm: number };
};

/** Golpes de cada parte: gancho 6, cada parada 6, cierre 6 (+ medio golpe de cola). */
export const GOLPES = { gancho: 6, parada: 6, cierre: 6 };
export const duracion = (g: Guion) =>
  golpe(GOLPES.gancho + GOLPES.parada * g.paradas.length + GOLPES.cierre, g.musica.bpm) + 15;
