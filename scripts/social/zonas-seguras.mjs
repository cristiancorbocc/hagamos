// Zonas seguras (dueño, 08/12/2026: "que el contenido considere las zonas seguras y las buenas prácticas de cada red").
// Una sola fuente de verdad, zonas-seguras.json, que leen render.mjs, formats.mjs, video.mjs y Remotion.
// La zona "universal" es la intersección de las de cada red: lo que queda adentro no lo tapa ninguna interfaz.
import { readFileSync } from 'node:fs';

// Ruta desde la raíz del repo, como el resto de los scripts de redes (en los tests import.meta.url no es file://).
export const ZONAS = JSON.parse(readFileSync('scripts/social/zonas-seguras.json', 'utf8'));

/** Rectángulo libre (x, y, w, h, x2, y2) de unos márgenes sobre un lienzo. */
export function rectZona(m, lienzo) {
  const x = m.izq;
  const y = m.arriba;
  const w = lienzo.w - m.izq - m.der;
  const h = lienzo.h - m.arriba - m.abajo;
  return { x, y, w, h, x2: x + w, y2: y + h };
}

/** Zona universal del lienzo: 'vertical' (1080×1920) o 'feed' (1080×1350). */
export const zona = (tipo) => rectZona(ZONAS[tipo].universal, ZONAS[tipo].lienzo);

/** Zona según el alto del lienzo (las placas de 1350 y los cuadros de video de 1920). */
export const zonaDeAlto = (h) => zona(h > 1500 ? 'vertical' : 'feed');

/** ¿La universal es de verdad la más estricta de todas las redes? Lista lo que no cierra (vacío = bien). */
export function universalProblemas(tipo = 'vertical') {
  const u = ZONAS[tipo].universal;
  const out = [];
  for (const [red, m] of Object.entries(ZONAS[tipo].redes ?? {}))
    for (const lado of ['arriba', 'abajo', 'izq', 'der']) if (u[lado] < m[lado]) out.push(`${tipo}: ${lado} ${u[lado]} < ${m[lado]} de ${red}`);
  return out;
}

/**
 * Qué se sale de la zona. `cajas`: [{ nombre, x, y, w, h }] en px del lienzo. Tolerancia de 2 px por el redondeo.
 * Devuelve frases ("título: 40 px dentro de la franja de abajo") para el sello y los reportes.
 */
export function fueraDeZona(cajas, z, tol = 2) {
  const out = [];
  for (const c of cajas) {
    const lados = [];
    if (c.y < z.y - tol) lados.push(`${Math.round(z.y - c.y)} px en la franja de arriba`);
    if (c.y + c.h > z.y2 + tol) lados.push(`${Math.round(c.y + c.h - z.y2)} px en la franja de abajo`);
    if (c.x < z.x - tol) lados.push(`${Math.round(z.x - c.x)} px en el borde izquierdo`);
    if (c.x + c.w > z.x2 + tol) lados.push(`${Math.round(c.x + c.w - z.x2)} px bajo los botones de la derecha`);
    if (lados.length) out.push(`${c.nombre}: ${lados.join(', ')}`);
  }
  return out;
}

/** Versión del diseño por zonas: el sello de placas y videos la guarda; lo dibujado con otra se rehace sin apuro. */
export const ZONAS_VERSION = ZONAS.version;

/** ¿La pieza ya salió en alguna red? (no vale la pena redibujar lo publicado). */
export function yaPublicada(stem, root = 'content/social/publicado') {
  try {
    const pub = JSON.parse(readFileSync(`${root}/${stem}.json`, 'utf8'));
    return Object.values(pub).some((x) => x && x.id);
  } catch {
    return false;
  }
}

/** Subtítulos y escena (video vertical): dónde termina el texto de la escena para dejarles su franja. */
export const SUBS = ZONAS.subtitulos;
export const fondoEscenaConSubs = () => SUBS.abajo + SUBS.alto + SUBS.aire;
