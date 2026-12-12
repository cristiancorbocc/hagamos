// Buenas prácticas de cada red (dueño, 08/12/2026: "que el contenido considere las zonas seguras y tome las buenas
// prácticas de cada medio para publicar"). Tres capas:
//   1. SPECS: formato, duración y textos de cada red (detalle y fuentes en docs/REDES_BUENAS_PRACTICAS.md).
//   2. avisosBuenasPracticas(post): lo que conviene corregir al producir (validate.mjs lo muestra con "⚠"). No frena
//      la publicación: una pieza que llega a su turno sale en hora (dueño, 08/12/2026: "en tiempo y en forma").
//   3. Ajustes automáticos al publicar (captions.mjs y publish.mjs): título de Shorts cortado por palabra, hashtags
//      recortados al máximo que rinde en cada red.
// Las zonas seguras de la imagen viven en zonas-seguras.json (render.mjs, formats.mjs, video.mjs y Remotion).

export const SPECS = {
  instagram: { video: '1080×1920 (9:16)', feed: '1080×1350 (4:5)', segundos: [3, 90], caption: 2200, visible: 125, hashtags: [3, 5] },
  tiktok: { video: '1080×1920 (9:16)', segundos: [3, 90], caption: 2200, titulo: 90, visible: 150, hashtags: [3, 5] },
  youtube: { video: '1080×1920 (9:16)', segundos: [3, 180], titulo: 100, tituloVisible: 70, descripcion: 5000, hashtags: [1, 3] },
  facebook: { video: '1080×1920 (9:16)', segundos: [3, 90], visible: 125, hashtags: [0, 3] },
  threads: { texto: 500, hashtags: [0, 1] },
  pinterest: { imagen: '1000×1500 (2:3)', titulo: 100, descripcion: 500 },
};

/** Duración que aceptan las cinco redes de video a la vez (Reels de Facebook por API: 3 a 90 s). */
export const SEGUNDOS_VIDEO = [3, 90];

const HASHTAG = /#[\p{L}\p{N}_]+/gu;
/**
 * @param {any} [t]
 */
const hashtags = (t = '') => t.match(HASHTAG) ?? [];
/**
 * @param {any} [t]
 */
const primeraLinea = (t = '') => t.split('\n').find((/** @type {any} */ l) => l.trim())?.trim() ?? '';

/** Corta un texto en el último espacio antes de `max` caracteres (nunca a mitad de palabra) y saca la puntuación suelta.
 * @param {any} texto
 * @param {any} max
 */
export function cortarPorPalabra(texto, max) {
  const t = String(texto ?? '').trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max + 1);
  const i = corte.lastIndexOf(' ');
  return (i > max * 0.5 ? corte.slice(0, i) : t.slice(0, max)).replace(/[\s,;:·—–-]+$/u, '').trim();
}

/** Deja solo los primeros `max` hashtags (los de más se borran con su espacio).
 * @param {any} texto
 * @param {any} max
 */
export function recortarHashtags(texto, max) {
  let n = 0;
  return String(texto ?? '')
    .replace(/[ \t]*#[\p{L}\p{N}_]+/gu, (m) => (++n <= max ? m : ''))
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Gancho aparte: si el primer renglón pasa de `max` caracteres (se corta en "Ver más"), la primera oración que entra
 * queda sola en su renglón. Las palabras no cambian: solo el salto de línea.
 * @param {any} texto
 * @param {any} max
 */
export function ganchoAparte(texto, max) {
  const t = String(texto ?? '');
  const fin = t.indexOf('\n');
  const l1 = fin === -1 ? t : t.slice(0, fin);
  if (l1.length <= max) return t;
  let corte = -1;
  for (const m of l1.slice(0, max + 1).matchAll(/[.!?…:](?=\s)/gu)) corte = m.index + 1;
  if (corte < 20) return t;
  return `${l1.slice(0, corte)}\n${l1.slice(corte).trimStart()}${fin === -1 ? '' : t.slice(fin)}`;
}

/** Lo que conviene corregir al producir (no frena la publicación). Frases cortas, en castellano.
 * @param {any} p
 */
export function avisosBuenasPracticas(p) {
  if (!p || p.borrado) return [];
  const out = [];
  const ig = p.instagram?.caption;
  if (ig) {
    const l1 = primeraLinea(ig);
    if (l1.length > SPECS.instagram.visible) out.push(`Instagram: el gancho de la caption (primer renglón) tiene ${l1.length} caracteres; antes del "más" se ven ${SPECS.instagram.visible}`);
    if (hashtags(ig).length < SPECS.instagram.hashtags[0]) out.push(`Instagram: ${hashtags(ig).length} hashtags; rinden de ${SPECS.instagram.hashtags[0]} a ${SPECS.instagram.hashtags[1]} específicos (barrio, tema, Buenos Aires)`);
  }
  const tt = p.tiktok?.caption;
  if (tt) {
    const l1 = primeraLinea(tt);
    if (l1.length > SPECS.tiktok.visible) out.push(`TikTok: el primer renglón tiene ${l1.length} caracteres; en la pantalla se ven unos ${SPECS.tiktok.visible} antes del "más": la palabra clave va al principio`);
    if (hashtags(tt).length < SPECS.tiktok.hashtags[0]) out.push(`TikTok: ${hashtags(tt).length} hashtags; rinden de ${SPECS.tiktok.hashtags[0]} a ${SPECS.tiktok.hashtags[1]} (los busca su buscador interno)`);
  }
  const esVideo = p.instagram?.format === 'reel' || p.tiktok?.format === 'video';
  if (esVideo) {
    const base = String(p.youtube?.title ?? p.tiktok?.title ?? p.slides?.[0]?.title ?? '').replace(/\s*#shorts/gi, '').trim();
    if (base.length > SPECS.youtube.tituloVisible) out.push(`YouTube: el título tiene ${base.length} caracteres; en el feed de Shorts y en la búsqueda se ven unos ${SPECS.youtube.tituloVisible}`);
  }
  const fb = p.facebook?.text;
  // publish.mjs ya separa la primera oración (ganchoAparte): solo avisa si ni así entra.
  const l1fb = primeraLinea(ganchoAparte(fb, SPECS.facebook.visible));
  if (fb && l1fb.length > SPECS.facebook.visible) out.push(`Facebook: el primer renglón tiene ${l1fb.length} caracteres y no hay un punto antes de los ${SPECS.facebook.visible} que se ven antes del "Ver más": empezá con una oración corta`);
  return out;
}
