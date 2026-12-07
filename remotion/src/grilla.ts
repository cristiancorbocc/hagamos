// Grilla maestra de portadas (dueño, 06/12/2026: armonía de feed y coherencia de perfil). Los mismos números que
// scripts/social/portada.mjs (sharp, la que publica el robot): lo controla src/social/feed-armonia.test.ts.
// - Texto entre y=420 y y=1360 y entre x=80 y x=880: zona universal 9:16 (TikTok, Reels, Shorts) y recorte 3:4 de la
//   grilla del perfil de Instagram (y=240 a 1680).
// - El gancho de las tres familias termina en la misma línea de base (y=1360); pie con logo y serie en y=1440.
export const GRILLA = { w: 1080, h: 1920, x: 80, ancho: 800, arriba: 420, abajo: 1360, pie: 1440, recorte34: { arriba: 240, abajo: 1680 } } as const;

/** Familias de portada: A foto limpia, B placa tipográfica, C contraste (feed-armonia.mjs decide cuál toca). */
export type Familia = 'A' | 'B' | 'C';
export type Variante = 'foto-velo' | 'tipo-papel' | 'tipo-naranja' | 'contraste-noche';
export const VARIANTES: Record<Variante, { familia: Familia; dominante: 'foto' | 'papel' | 'naranja' | 'noche' }> = {
  'foto-velo': { familia: 'A', dominante: 'foto' },
  'tipo-papel': { familia: 'B', dominante: 'papel' },
  'tipo-naranja': { familia: 'B', dominante: 'naranja' },
  'contraste-noche': { familia: 'C', dominante: 'noche' },
};

/** Alto de la foto en la familia C (arriba la foto, abajo el bloque noche). */
export const CORTE_C = 880;
