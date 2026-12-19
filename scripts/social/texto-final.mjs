// Lo que de verdad salió en cada red (RED 4,5, 11/12/2026): el registro de content/social/publicado/<pieza>.json
// guardaba el texto de la cola, no el final con el destino exacto y el cierre con motivo (motivo-link.mjs). Cada red
// anota ahora `texto_final` (el texto tal cual se mandó) y `link_final` (a dónde llevaba). Sin datos personales ni
// tokens: es el mismo texto público del post. Nunca frena un turno: ante cualquier problema devuelve el registro igual.
const SITE = 'https://www.chehagamos.com';
const MAX = 2500;

/** Primer link a chehagamos.com que trae un texto (sin puntuación final), o null.
 * @param {any} texto
 */
export function primerLink(texto) {
  try {
    const m = String(texto ?? '').match(/https:\/\/www\.chehagamos\.com[^\s)"']*/);
    return m ? m[0].replace(/[.,;:!?]+$/, '') : null;
  } catch {
    return null;
  }
}

/** El texto sin nada que parezca un token (clave larga seguida de "token=", "access_token", etc.): por las dudas.
 * @param {any} t
 */
const limpiar = (t) => String(t).replace(/(access_token|token|key)=\S+/gi, '$1=…').slice(0, MAX);

/** Suma texto_final y link_final al registro de una red. Si no hay texto, lo deja como está.
 * @param {any} registro
 * @param {any} texto
 * @param {any} [link]
 */
export function conTextoFinal(registro, texto, link = null) {
  try {
    if (!registro || typeof registro !== 'object' || typeof texto !== 'string' || !texto.trim()) return registro;
    const l = link ?? primerLink(texto);
    return { ...registro, texto_final: limpiar(texto), link_final: l && String(l).startsWith(SITE) ? l : null };
  } catch {
    return registro;
  }
}
