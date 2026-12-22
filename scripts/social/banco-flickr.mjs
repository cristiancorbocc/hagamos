// Fotos de Flickr con licencia libre (dueño, 21/12/2026: «¿Arranco con esa primera tanda de Flickr y Coverr?» → «Sí, arrancá»).
// - content/social/banco/flickr.json: fotos elegidas y miradas a mano en el navegador, con autor, licencia y página.
// - Solo CC BY, CC BY-SA, CC0 y dominio público. CC BY y BY-SA llevan SIEMPRE autor y licencia en el crédito.
// - Nada de buscar ni leer flickr.com con un script: su robots.txt no lo permite y su API pide permiso para uso comercial.
//   El armador solo baja el archivo ya elegido, de live.staticflickr.com.
// - Uso en una pieza de molde: "fotos": { "clave": { "flickr": "<id>" } }.
import { readFileSync } from 'node:fs';
import { checkUrl } from '../lib/media-safety.mjs';

export const BANCO_FLICKR = 'content/social/banco/flickr.json';
export const LICENCIAS_FLICKR = /^(CC BY(-SA)? \d\.\d|CC0 1\.0|Dominio público)$/;

/** @param {string} [file] */
export const bancoFlickr = (file = BANCO_FLICKR) => JSON.parse(readFileSync(file, 'utf8')).medios;
/** @param {any[]} [medios] */
export const flickrAptas = (medios = bancoFlickr()) => medios.filter((m) => m.apto === true);

/**
 * La foto pedida, con archivo, licencia y autor controlados.
 * @param {string | number} id
 * @param {any[]} [medios]
 */
export function fotoDeFlickr(id, medios = flickrAptas()) {
  const m = medios.find((x) => String(x.flickr) === String(id));
  if (!m) throw new Error(`Flickr ${id} no está mirada y apta en ${BANCO_FLICKR}`);
  const malo = checkUrl(m.archivo);
  if (malo || !m.archivo.startsWith('https://live.staticflickr.com/')) throw new Error(`Flickr ${id}: archivo no permitido (${malo ?? m.archivo})`);
  if (!LICENCIAS_FLICKR.test(m.licencia)) throw new Error(`Flickr ${id}: licencia no apta (${m.licencia})`);
  if (!m.autor) throw new Error(`Flickr ${id}: sin autor para el crédito`);
  return m;
}
