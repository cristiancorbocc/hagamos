/**
 * Placa de marca para lo que no tiene foto (skill zero-attribution-image-pipeline, dueño 04/12/2026: "si
 * necesitamos crearlas, avancemos si tiene costo cero"). Se dibuja con HTML y CSS: no pesa, no lleva crédito, no
 * inventa una foto y sigue los colores de la marca. La misma paleta que scripts/fotos-placa.mjs (redes y OG).
 */
export type PlacaTone = 'carbon' | 'amarillo' | 'crema' | 'naranja';

/** Fondo según la familia (noche, aire libre, cultura, el resto): así una grilla de placas no se ve toda igual. */
export function placaTone(kind = ''): PlacaTone {
  const k = kind.toLowerCase();
  if (/bar|cocteler|cervecer|boliche|terraza|música|musica|milonga|peña|stand-up|jazz|fiesta|noche|recital/.test(k)) return 'carbon';
  if (/parque|paseo|feria|mirador|deporte|aventura|aire libre/.test(k)) return 'amarillo';
  if (/museo|cultura|clases|teatro|arte|cine|muestra/.test(k)) return 'crema';
  return 'naranja';
}

/** Una de tres composiciones, fija para cada id (la misma placa en cada visita). */
export function placaVariant(seed: string): 0 | 1 | 2 {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 3) as 0 | 1 | 2;
}
