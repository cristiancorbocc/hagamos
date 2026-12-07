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

/** Ícono de la placa (dueño, 07/12/2026): el mismo trazo de las categorías de la agenda, elegido por el tipo de salida. */
export function placaIcon(kind = ''): string {
  const k = kind.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/milonga|tango|danza|baile/, 'Danza'],
    [/música|musica|jazz|recital|peña|concierto/, 'Música'],
    [/teatro|stand-up|ópera|opera/, 'Teatro'],
    [/cine/, 'Cine'],
    [/museo|arte|muestra|galer|exposici|cultura/, 'Exposición'],
    [/boliche|fiesta|bar|cocteler|cervecer/, 'Fiesta'],
    [/feria|mercado/, 'Feria'],
    [/chicos|infantil|niños/, 'Infantil'],
    [/deporte|aventura|estadio|club|kayak/, 'Deporte'],
    [/parque|paseo|plaza|mirador|reserva|jardín|jardin|barrio|isla|laguna|río|rio|pueblo/, 'Paseo'],
    [/restaurante|pizzer|bodeg|parrilla|café|cafe|heladería|helader|comida|gastronom|confiter|vermut|cocina/, 'Gastronomía'],
  ];
  return rules.find(([re]) => re.test(k))?.[1] ?? 'Otros';
}
