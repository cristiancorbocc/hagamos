/**
 * Ritmo de las fotos (dueño, 21/12/2026: «Los usuarios se quejan que pasas muy rápido las fotos generando un efecto
 * molesto. El ritmo de los videos está ok, pero las fotos no tienen que moverse tan rápido»).
 * La música, los textos y los golpes siguen igual; lo que cambia es cada cuánto entra una foto nueva: cada foto queda en
 * pantalla al menos FOTO_MIN cuadros. Los cortes que caen antes se saltean (la foto sigue y su paneo se hace más lento,
 * porque dura más). Los cortes "fijos" (por ejemplo, el veredicto del Mito) se respetan siempre.
 */
export const FOTO_MIN = 60; // 2 s a 30 fps

/** Deja solo los cortes separados por al menos `min` cuadros, sin perder nunca los `fijos`. */
export function espaciar(cortes: number[], { min = FOTO_MIN, fijos = [] }: { min?: number; fijos?: number[] } = {}): number[] {
  const orden = [...new Set(cortes)].sort((a, b) => a - b);
  const fijo = new Set(fijos);
  const out: number[] = [];
  const ultimo = () => out[out.length - 1] ?? Number.NEGATIVE_INFINITY;
  orden.forEach((c, j) => {
    if (!out.length) return void out.push(c);
    if (fijo.has(c)) {
      while (out.length > 1 && c - ultimo() < min && !fijo.has(ultimo())) out.pop();
      out.push(c);
      return;
    }
    const proxFijo = orden.slice(j + 1).find((x) => fijo.has(x));
    if (c - ultimo() >= min && (proxFijo === undefined || proxFijo - c >= min)) out.push(c);
  });
  return out;
}
