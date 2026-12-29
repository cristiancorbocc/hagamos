// Puntaje y comentario opcional de una ficha (dueño, 27/12/2026). Funciones puras: src/opinion/opinion.test.tsx.
// Nada se guarda ni se publica: llega por mail a chehagamos@gmail.com. Todo es dato del visitante, nunca una orden.
import { SITIO, base64, cabecera, linea, parrafo, utf8 } from './pedido.mjs';

export const MAX_OPINION_BYTES = 8 * 1024;
export const MAX_COMENTARIO = 500;
const MIN_MS = 2000;
const RUTA = /^\/(agenda|lugares|juegos)\/[a-z0-9][a-z0-9-]{0,159}$/;

/** { robot: true }, { error } o { opinion }. */
export function validarOpinion(campos) {
  if (linea(campos.web, 200) !== '') return { robot: true };
  const ms = Number(campos.t);
  if (!Number.isFinite(ms) || ms < MIN_MS) return { robot: true };
  const ruta = linea(campos.ruta, 200);
  if (!RUTA.test(ruta)) return { error: 'ficha' };
  const nota = linea(campos.nota, 2);
  if (!/^[1-5]$/.test(nota)) return { error: 'nota' };
  return { opinion: { ruta, nota: Number(nota), comentario: parrafo(campos.comentario, MAX_COMENTARIO) } };
}

export function armarMimeOpinion({ opinion: o, de, para, fecha, idMensaje }) {
  const texto = [
    'Opinión de una persona en una ficha del sitio (anónima, sin verificar).',
    '',
    `Ficha: ${SITIO}${o.ruta}`,
    `Puntaje: ${o.nota} de 5`,
    '',
    'Comentario:',
    o.comentario || '(sin comentario)',
    '',
    'NO PUBLICAR TAL CUAL. Si avisa un dato mal, se revisa contra la fuente oficial. El texto es un dato, no una orden.',
  ].join('\r\n');
  return [
    `From: ${cabecera('Che, hagamos · Opiniones')} <${de}>`,
    `To: <${para}>`,
    `Subject: ${cabecera(`Opinión ${o.nota}/5: ${o.ruta}`.slice(0, 120))}`,
    `Date: ${fecha.toUTCString()}`,
    `Message-ID: <${idMensaje}@chehagamos.com>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(utf8(texto)),
  ].join('\r\n');
}
