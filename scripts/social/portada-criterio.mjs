// Criterio de las portadas (dueño, 29/12/2026: «me gustaría es que vos tuvieras criterio, aesthetic»): cuándo una foto alcanza
// para la cara de una pieza y, si no alcanza, qué pieza propia va. El porqué de cada punto está en docs/REDES_PORTADAS.md.
// Todavía no lo usa nadie: lo toma portada.mjs cuando el dueño elija el estilo.

/** Una portada queda quieta: se estira menos que una toma de video (ahí el tope es 2). */
export const ESTIRADA_PORTADA = 1.3;
export const LUCES = ['celeste', 'dorada', 'noche', 'interior'];
/** Promedios de 0 a 255 (brillo) y de 0 a 1 (color). Una noche con luces es oscura a propósito. */
export const BRILLO_MIN = 70;
export const BRILLO_MIN_NOCHE = 35;
export const COLOR_MIN = 0.12;

/**
 * @typedef {{ protagonista?: string, luz?: string, estorbos?: string[], recorte?: boolean, esDelLugar?: boolean }} Mirada
 * @typedef {{ estirada: number, brillo: number, color: number }} Medidas
 */

/** Por qué una foto no llega a portada. Vacío = va. Sin `mirada` no va: nadie la abrió. @param {Mirada | undefined} m @param {Medidas} [n] @returns {string[]} */
export function motivosContraFoto(m, n) {
  if (!m) return ['nadie la miró en grande'];
  /** @type {string[]} */
  const e = [];
  const palabras = (m.protagonista ?? '').trim().split(/\s+/).filter(Boolean).length;
  if (!palabras) e.push('no tiene un protagonista claro');
  else if (palabras > 8) e.push('hay que explicar el protagonista: no se entiende en chico');
  if (!LUCES.includes(m.luz ?? '')) e.push(`la luz no ayuda (${m.luz || 'sin anotar'})`);
  if (m.estorbos?.length) e.push(`tapan o ensucian: ${m.estorbos.join(', ')}`);
  if (m.recorte !== true) e.push('el protagonista no entra entero en 3:4 por encima del globo');
  if (m.esDelLugar !== true) e.push('no muestra lo que dice la portada');
  if (n) {
    if (n.estirada > ESTIRADA_PORTADA) e.push(`queda estirada ${n.estirada.toFixed(1)} veces`);
    if (n.brillo < (m.luz === 'noche' || m.luz === 'interior' ? BRILLO_MIN_NOCHE : BRILLO_MIN)) e.push('queda oscura');
    if (n.color < COLOR_MIN) e.push('queda apagada');
  }
  return e;
}

/** Brillo y color promedio de una imagen en RGB crudo. @param {Uint8Array | Buffer} rgb @returns {{ brillo: number, color: number }} */
export function medirLuz(rgb) {
  let brillo = 0;
  let color = 0;
  const n = Math.floor(rgb.length / 3);
  for (let i = 0; i < n * 3; i += 3) {
    const [r, g, b] = [rgb[i], rgb[i + 1], rgb[i + 2]];
    const max = Math.max(r, g, b);
    brillo += 0.299 * r + 0.587 * g + 0.114 * b;
    color += max ? (max - Math.min(r, g, b)) / max : 0;
  }
  return { brillo: brillo / n, color: color / n };
}

/**
 * Qué va en la portada: la primera foto que pasa o, si ninguna, una pieza propia.
 * @param {{ fotos?: { file: string, mirada?: Mirada, medidas?: Medidas }[], dibujo?: string, numero?: string, mapa?: boolean }} p
 * @returns {{ tipo: 'foto' | 'dibujo' | 'numero' | 'mapa' | 'texto', file?: string, descartadas: { file: string, motivos: string[] }[] }}
 */
export function elegirPortada({ fotos = [], dibujo, numero, mapa } = {}) {
  /** @type {{ file: string, motivos: string[] }[]} */
  const descartadas = [];
  for (const f of fotos) {
    const motivos = motivosContraFoto(f.mirada, f.medidas);
    if (!motivos.length) return { tipo: 'foto', file: f.file, descartadas };
    descartadas.push({ file: f.file, motivos });
  }
  return { tipo: dibujo ? 'dibujo' : numero ? 'numero' : mapa ? 'mapa' : 'texto', descartadas };
}
