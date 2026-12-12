// Motivo para entrar al sitio (prueba P4, número N3 del tablero, 11/12/2026). En 28 días las redes trajeron 10 personas por
// semana contra una meta de 565: los cierres decían "Más: <link>" sin decir qué había del otro lado, y una pieza de cinco
// paradas en Palermo llevaba a la ficha de un solo lugar. Acá se resuelve las dos cosas, sin tocar horarios ni la plantilla:
//  1. destinoDe(post): la página exacta de lo que promete la pieza. Una pieza de barrio que nombra 2 o más lugares de ese
//     barrio va a /barrios/<barrio> (que los lista con mapa), no a la ficha del primero. El resto queda como está.
//  2. cierreDe(post): una línea concreta con el motivo ("Los 5 lugares de Palermo, con mapa y cómo llegar:") que reemplaza al
//     "Más:" pelado. Solo dice lo que la página de destino de verdad tiene arriba: nada de horarios ni precios.
// Todo es puro y a prueba de errores: ante cualquier duda devuelve lo que había (un error acá nunca frena un turno).
import { readFileSync } from 'node:fs';
import { lugaresDelSitio } from './anti-turista.mjs';
import { SITE, paginaDe } from './link-medido.mjs';

/**
 * @param {any} s
 */
const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/**
 * @param {any} s
 */
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let cache = null;
function datos() {
  if (cache) return cache;
  const lugares = lugaresDelSitio();
  const src = readFileSync('src/places/details.ts', 'utf8');
  const bloque = src.split('export const BARRIO_INTROS')[1]?.split(/\n\};/)[0] ?? '';
  const intros = new Set([...bloque.matchAll(/^\s{2}(?:'([^']+)'|([A-Za-zÁÉÍÓÚÑáéíóúñ]+)):/gm)].map((m) => m[1] ?? m[2]));
  // Páginas por tipo (src/places/typePages.ts): slug y tipos de lugar que listan.
  const tp = readFileSync('src/places/typePages.ts', 'utf8');
  const tipos = [...tp.matchAll(/slug: '([a-z0-9-]+)',[\s\S]*?kinds: \[([^\]]*)\]/g)].map((m) => ({ slug: m[1], kinds: [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]) }));
  cache = { lugares, intros, tipos };
  return cache;
}

/** Lugares de la guía que el texto de la pieza nombra (por nombre completo o por su primera parte antes de " y ").
 * @param {Post} post
 * @param {any} texto
 */
export function lugaresNombrados(post, texto) {
  const t = norm(texto);
  return datos().lugares.filter((/** @type {any} */ l) => {
    const n = norm(l.name);
    return t.includes(n) || (n.includes(' y ') && t.includes(n.split(' y ')[0]));
  });
}

/**
 * @param {Post} post
 */
const textoDe = (post) => [post.instagram?.caption, post.facebook?.text, post.youtube?.description, post.tiktok?.caption, ...(post.slides ?? []).map((/** @type {any} */ s) => `${s.title ?? ''} ${s.text ?? ''}`)].filter(Boolean).join('\n');

/** Barrio de la pieza con página indexable y, si nombra 2 o más de sus lugares, cuántos y cuál.
 * @param {Post} post
 */
function barrioDePieza(post) {
  const { lugares, intros } = datos();
  const barrio = post.barrio && lugares.find((/** @type {any} */ l) => norm(l.barrio) === norm(post.barrio))?.barrio;
  if (!barrio || !intros.has(barrio)) return null;
  if (lugares.filter((/** @type {any} */ l) => l.barrio === barrio).length < 2) return null;
  const nombrados = lugaresNombrados(post, textoDe(post)).filter((/** @type {any} */ l) => l.barrio === barrio);
  return nombrados.length >= 2 ? { barrio, n: nombrados.length } : null;
}

/** Página exacta adonde debe llevar la pieza. Devuelve el link de siempre si no hay una mejor.
 * @param {Post} post
 */
export function destinoDe(post) {
  try {
    const pag = paginaDe(post.link ?? '');
    if (!pag) return post.link;
    if (/^\/lugares\/[a-z0-9-]+$/.test(pag.ruta) && !pag.ruta.startsWith('/lugares/tipo/')) {
      const b = barrioDePieza(post);
      if (b) return `${SITE}/barrios/${slug(b.barrio)}`;
      // Varios lugares del mismo tipo en distintos barrios (3 parques, 4 museos): la lista de ese tipo, no una ficha.
      const nom = lugaresNombrados(post, textoDe(post));
      const tipo = nom.length >= 3 ? datos().tipos.find((/** @type {any} */ t) => t.kinds.length && nom.every((/** @type {any} */ l) => t.kinds.includes(l.kind))) : null;
      if (tipo) return `${SITE}/lugares/tipo/${tipo.slug}`;
    }
  } catch {
    /* ante cualquier duda, el link de siempre */
  }
  return post.link;
}

/** Línea que dice qué se va a encontrar del otro lado (sin el link). Solo lo que esa página tiene arriba.
 * @param {Post} post
 */
export function motivoDe(post) {
  try {
    const dest = destinoDe(post);
    const pag = paginaDe(dest ?? '');
    if (!pag) return null;
    const r = pag.ruta;
    const b = r.startsWith('/barrios/') ? barrioDePieza(post) : null;
    if (b) return `Los ${b.n} lugares de ${b.barrio}, con mapa y cómo llegar:`;
    if (r.startsWith('/barrios/')) return 'Los lugares del barrio, con mapa y cómo llegar:';
    if (r.startsWith('/lugares/tipo/')) return 'La lista completa, con barrio y cómo llegar:';
    if (r.startsWith('/lugares/')) {
      const l = datos().lugares.find((/** @type {any} */ x) => x.id === r.split('/')[2]);
      return l ? `${l.name}: cómo llegar y la fuente para confirmar horarios:` : 'Cómo llegar y la fuente para confirmar días y horarios:';
    }
    if (r.startsWith('/agenda/')) return /\/(hoy|manana|este-finde|gratis|semana)$/.test(r) || /-este-finde$/.test(r) ? 'La lista completa, con días y cómo llegar:' : 'Día, lugar y la fuente para confirmar:';
    if (r.startsWith('/escapadas')) return 'Cómo llegar, cuánto se tarda y qué hacer:';
    if (r.startsWith('/blog/')) return 'La guía completa, con la fuente de cada dato:';
    if (r.startsWith('/arma-tu-salida') || r.startsWith('/salida')) return 'Armá tu salida con lo que te gusta:';
    return null;
  } catch {
    return null;
  }
}

/** "Más: <link>" o "Todo el plan: <link>" → "<motivo> <link>". Si el texto ya trae un motivo propio, queda como está.
 * @param {any} texto
 * @param {any} motivo
 */
export function conMotivo(texto, motivo) {
  if (!motivo || !texto) return texto;
  return texto.replace(/(^|\n|\s)(?:Más|Todo el plan)\s*:\s*(https:\/\/www\.chehagamos\.com\S*)/i, (/** @type {any} */ _m, /** @type {any} */ pre, /** @type {any} */ url) => `${pre}${motivo} ${url}`);
}

/** Copia de la pieza con el destino exacto (solo cambia `link`; el resto, igual).
 * @param {Post} post
 */
export function conDestino(post) {
  const link = destinoDe(post);
  return link && link !== post.link ? { ...post, link } : post;
}

/** Texto de una red con el link al destino exacto y el cierre con motivo. `post` es el original (con su link de cola).
 * @param {any} texto
 * @param {Post} post
 */
export function aplicar(texto, post) {
  try {
    if (!texto) return texto;
    const dest = destinoDe(post);
    let t = texto;
    if (dest && post.link && dest !== post.link) t = t.split(post.link).join(dest);
    return conMotivo(t, motivoDe(post));
  } catch {
    return texto;
  }
}

/** Instagram no lleva link en el texto: el motivo va antes de "link en la bio".
 * @param {any} caption
 * @param {Post} post
 */
export function aplicarInstagram(caption, post) {
  try {
    const motivo = motivoDe(post);
    if (!caption || !motivo) return caption;
    return caption.replace(/Más en chehagamos\.com\s*\(link en la bio\)\.?/i, `${motivo.replace(/:$/, '')}: link en la bio.`);
  } catch {
    return caption;
  }
}
