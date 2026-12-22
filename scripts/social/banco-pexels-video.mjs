// Cuadros de videos de Pexels de Buenos Aires (dueño, 21/12/2026: «¿Cómo conseguimos aún más fotos?» → «Sí, arrancá»).
// - content/social/banco/pexels-videos.json: cada entrada es UN cuadro (video + segundo) mirado a mano, con su tema y,
//   si muestra un lugar del sitio, su id ("lugar"). Misma licencia que las fotos de Pexels: sin atribución obligatoria.
// - No se guarda ninguna imagen en el repo: el armador (remotion/moldes/herramientas/auto-pieza.mjs) saca el cuadro del
//   video en 4K o Full HD con ffmpeg en el momento, leyendo solo ese tramo del archivo de videos.pexels.com.
// - content/social/banco/coverr-videos.json (21/12/2026): lo mismo con videos de Coverr (uso comercial gratis y sin
//   atribución obligatoria bajados de su web; nunca los que Coverr marca como hechos con IA).
// - Uso en una pieza de molde: "fotos": { "clave": { "cuadro": "pexelsv-<video>-<n>" } } (o "coverr-<video>-<n>").
import { readFileSync } from 'node:fs';
import { checkUrl } from '../lib/media-safety.mjs';

export const BANCO_PEXELS_VIDEO = 'content/social/banco/pexels-videos.json';
export const BANCO_COVERR_VIDEO = 'content/social/banco/coverr-videos.json';
const ORIGENES = ['https://videos.pexels.com/', 'https://cdn.coverr.co/'];

/** @param {string} [file] */
export const bancoCuadros = (file = BANCO_PEXELS_VIDEO) => JSON.parse(readFileSync(file, 'utf8')).medios;
/** @param {any[]} [medios] */
export const cuadrosAptos = (medios = [...bancoCuadros(), ...bancoCuadros(BANCO_COVERR_VIDEO)]) => medios.filter((m) => m.apto === true);

/**
 * El cuadro pedido, con su archivo controlado (solo videos.pexels.com o cdn.coverr.co, https).
 * @param {string} id
 * @param {any[]} [medios]
 */
export function cuadro(id, medios = cuadrosAptos()) {
  const m = medios.find((x) => x.id === id);
  if (!m) throw new Error(`el cuadro ${id} no está mirado y apto en ${BANCO_PEXELS_VIDEO} ni en ${BANCO_COVERR_VIDEO}`);
  const malo = checkUrl(m.archivo);
  if (malo || !ORIGENES.some((o) => m.archivo.startsWith(o))) throw new Error(`cuadro ${id}: archivo no permitido (${malo ?? m.archivo})`);
  if (!(Number(m.t) >= 0)) throw new Error(`cuadro ${id}: sin segundo`);
  return m;
}

/**
 * Argumentos de ffmpeg para sacar el cuadro en alta (lee solo el tramo pedido del video).
 * @param {any} m
 * @param {string} destino
 */
export const argsCuadro = (m, destino) => ['-v', 'error', '-y', '-ss', String(m.t), '-i', m.archivo, '-frames:v', '1', '-q:v', '2', destino];
