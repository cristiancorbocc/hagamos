// Links que la gente lee en los posts de Facebook y Threads y en la descripción de los Shorts de YouTube (dueño,
// 09/12/2026: «quedan horribles las utms»). El post muestra https://www.chehagamos.com/fb/<ruta> (o /th/<ruta>, o
// /yt/<ruta>) y el sitio lo lleva con 302 a /<ruta> con la UTM de esa red (functions/_middleware.ts, linkDePost): el
// link se lee limpio y GA4 sigue sabiendo de qué red vino.
// Sin UTM y midiendo por referrer no alcanzaba: en GA4 (25/11 al 09/12) 3 de las 4 visitas de Threads llegaron con
// referrer de facebook.com, así que Threads se habría mezclado con Facebook.
// Si una ruta no entra en el patrón del middleware (mayúsculas, acentos, puntos…), va el link largo con la UTM: nunca un
// link corto que el sitio no sepa resolver. src/social/link-medido.test.ts controla que los dos lados coincidan.

export const SITE = 'https://www.chehagamos.com';

/** Prefijo y UTM de cada red: los mismos de UTM_POSTS en functions/_middleware.ts. */
export const REDES_MEDIDAS = {
  facebook: { prefijo: 'fb', utm: { utm_source: 'facebook', utm_medium: 'social', utm_campaign: 'pagina' } },
  threads: { prefijo: 'th', utm: { utm_source: 'threads', utm_medium: 'social', utm_campaign: 'perfil' } },
  youtube: { prefijo: 'yt', utm: { utm_source: 'youtube', utm_medium: 'social', utm_campaign: 'shorts' } },
};

/** Ruta de una página que el middleware acepta: de 1 a 6 tramos de [a-z0-9-] que empiezan con letra o número. */
const RUTA = /^(?:\/[a-z0-9][a-z0-9-]{0,119}){1,6}$/;
/** Primeros tramos que son links cortos y no páginas: los de las bios (/ig, /tt, /yt, /fb, /th) y los de los posts. */
const RESERVADOS = new Set(['ig', 'tt', 'yt', 'fb', 'th']);
const PREFIJOS = new Set(Object.values(REDES_MEDIDAS).map((r) => r.prefijo));
/** Un link al sitio dentro de un texto; la puntuación que lo cierra se separa después. */
const LINK_SITIO = /https:\/\/www\.chehagamos\.com(?:[/?#][^\s]*)?/g;
const PUNTUACION_FINAL = /[.,;:!?…)\]}»”"']+$/u;

/**
 * @param {any} nombre
 */
function red(nombre) {
  const r = REDES_MEDIDAS[nombre];
  if (!r) throw new Error(`"${nombre}" no tiene link medido (redes: ${Object.keys(REDES_MEDIDAS).join(', ')})`);
  return r;
}

/**
 * @param {any} u
 */
const sinUtm = (u) => {
  for (const clave of [...u.searchParams.keys()]) if (clave.startsWith('utm_')) u.searchParams.delete(clave);
  return u;
};

/**
 * Link largo con la UTM de la red: adonde lleva el corto; también va en la tarjeta de Threads (no se lee entero).
 * `contenido` suma utm_content con la pieza que llevó a la gente (auditoría RED-30, 10/12/2026). Va solo donde la URL no
 * se lee: en el texto de los posts los links siguen limpios y la pieza se reconoce por página y día (por-pieza.mjs).
 * @param {any} link
 * @param {any} nombre
 * @param {any} contenido
 */
export function conUtm(link, nombre, contenido) {
  const u = sinUtm(new URL(link));
  for (const [clave, valor] of Object.entries(red(nombre).utm)) u.searchParams.set(clave, valor);
  if (contenido) u.searchParams.set('utm_content', String(contenido));
  return u.toString();
}

/**
 * La página de un link del sitio, sin UTM ni prefijo de red: { ruta, search, hash }. null si es de otro sitio, la
 * portada, un link corto de bio o una ruta que el middleware no aceptaría.
 * @param {any} link
 */
export function paginaDe(link) {
  let u;
  try {
    u = new URL(link);
  } catch {
    return null;
  }
  if (u.origin !== SITE) return null;
  const tramos = u.pathname.split('/').filter(Boolean);
  if (RESERVADOS.has(tramos[0])) {
    if (tramos.length === 1 || !PREFIJOS.has(tramos[0])) return null;
    tramos.shift(); // ya era corto (/fb/…, /th/… o /yt/…): se rearma con el prefijo de la red que corresponde
  }
  const ruta = `/${tramos.join('/')}`;
  if (!RUTA.test(ruta)) return null;
  return { ruta, search: sinUtm(u).search, hash: u.hash };
}

/** Link corto y medido para leer en el post (www.chehagamos.com/fb/<ruta>); si la ruta no entra, el largo con UTM.
 * @param {any} link
 * @param {any} nombre
 */
export function linkMedido(link, nombre) {
  const p = paginaDe(link);
  return p ? `${SITE}/${red(nombre).prefijo}${p.ruta}${p.search}${p.hash}` : conUtm(link, nombre);
}

/** Cambia cada link a una página del sitio dentro del texto por su versión corta y medida. El resto queda igual.
 * @param {any} texto
 * @param {any} nombre
 */
export function medirLinks(texto, nombre) {
  red(nombre);
  return String(texto ?? '').replace(LINK_SITIO, (crudo) => {
    const fin = crudo.match(PUNTUACION_FINAL)?.[0] ?? '';
    const link = crudo.slice(0, crudo.length - fin.length);
    return paginaDe(link) ? `${linkMedido(link, nombre)}${fin}` : crudo;
  });
}

/** ¿El texto ya trae un link a la misma página que `link` (largo, corto, con UTM o sin)?
 * @param {any} texto
 * @param {any} link
 */
export function tieneLinkA(texto, link) {
  const objetivo = paginaDe(link);
  if (!objetivo) return false;
  const clave = (/** @type {any} */ p) => `${p.ruta}${p.search}`;
  return [...String(texto ?? '').matchAll(LINK_SITIO)].some(([crudo]) => {
    const p = paginaDe(crudo.replace(PUNTUACION_FINAL, ''));
    return p !== null && clave(p) === clave(objetivo);
  });
}
