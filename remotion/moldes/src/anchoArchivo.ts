/** Ancho de cada letra de Archivo 900, en partes del tamaño de letra (medido en remotion/moldes/base/archivo-900.woff2). Contar letras
 *  no alcanza: «ALEJANDRO» y «SICILIANI» tienen nueve y el primero es un cuarto más ancho (03/01/2027: salía «ALEJANDR»). */
const LETRAS: Record<string, string> = { '0.369': 'I', '0.667': 'FJL', '0.722': 'EPSTZ', '0.778': 'ABCDRVXY', '0.833': 'GHKNOQU', '0.972': 'M', '1': 'W', '0.18': ' ', '0.333': '.-', '0.278': "'" };
const ANCHO = new Map(Object.entries(LETRAS).flatMap(([a, ls]) => [...ls].map((l) => [l, Number(a)] as const)));

/** Ancho en píxeles de un texto en mayúsculas. Una letra desconocida cuenta como la más ancha. */
export const anchoDe = (texto: string, tam: number, espacio: number) => {
  const ls = [...texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()];
  return ls.reduce((s, l) => s + (ANCHO.get(l) ?? 1) * tam, 0) + espacio * (ls.length - 1);
};
/** El tamaño más grande, hasta `tope`, con el que el texto entra en `ancho`. */
export const tamQueEntra = (texto: string, tope: number, ancho: number, espacio: number) => {
  let t = tope;
  while (t > 20 && anchoDe(texto, t, espacio) > ancho) t--;
  return t;
};
