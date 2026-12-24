// Página privada (sin indexar) con los textos de TikTok y el link del sticker de la historia de Instagram, con botón Copiar.
// Sirve para los videos que llegan a la bandeja de TikTok: TikTok no deja precargar su texto por API, así que el
// video se arma para entenderse solo y esta página es opcional: si el dueño quiere sumar texto, toca Copiar y lo pega.
// La escribe render.mjs cada vez que dibuja placas: public/redes/p/textos.html (sale con el sitio).
// Estilo y script van en archivos aparte (textos.css, textos.js): la política de seguridad del sitio bloquea lo inline.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { QUEUE_FILE } from './validate.mjs';
import { postCredits, withPlayedMusic } from './musica.mjs';
import { cortarPorPalabra } from './buenas-practicas.mjs';
import { linkMedido, medirLinks, tieneLinkA } from './link-medido.mjs';
import { aplicar, aplicarInstagram, conDestino, motivoDe } from './motivo-link.mjs';
import { igPausado } from './reintento.mjs';

/**
 * @param {any} s
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/**
 * Link del sticker de la historia de Instagram, con UTM para medir en GA4 (canal Organic Social, campaña "historia").
 * El sticker no muestra la URL: lleva la pieza (`stem`) en utm_content (auditoría RED-30, 10/12/2026).
 * @param {any} link
 * @param {any} stem
 */
export const storyLink = (link, stem) => {
  const u = new URL(link);
  u.searchParams.set('utm_source', 'instagram');
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', 'historia');
  if (stem) u.searchParams.set('utm_content', stem);
  return u.toString();
};

/**
 * Link de la descripción de YouTube, limpio a la vista (dueño, 09/12/2026: «quedan horribles las utms»):
 * https://www.chehagamos.com/yt/<ruta>. El sitio lo lleva con 302 a la ruta con utm_source=youtube, utm_medium=social y
 * utm_campaign=shorts, las de siempre (link-medido.mjs y functions/_middleware.ts): GA4 sigue midiendo igual.
 * @param {any} link
 */
export const youtubeLink = (link) => linkMedido(link, 'youtube');

/** Título y descripción para YouTube Shorts (solo publicaciones con video). Título hasta 100 caracteres.
 * @param {Post} post
 */
export function youtubeText(post) {
  // El largo horizontal del dueño (formato 15) puede ir solo a YouTube, sin reel ni TikTok.
  const isVideo = post.instagram?.format === 'reel' || post.tiktok?.format === 'video' || Boolean(post.piezaDelDueno && post.youtube?.formato === 'normal');
  if (!isVideo) return null;
  // Pieza del dueño (11/12/2026): título y descripción tal cual; video normal sin #Shorts.
  if (post.piezaDelDueno && post.youtube?.title && post.youtube?.description) {
    const normal = post.youtube.formato === 'normal';
    return { title: normal ? post.youtube.title.slice(0, 100) : `${cortarPorPalabra(post.youtube.title.replace(/\s*#shorts/gi, ''), 100 - ' #Shorts'.length)} #Shorts`, description: post.youtube.description };
  }
  const base = post.youtube?.title ?? post.tiktok?.title ?? post.slides?.[0]?.title ?? 'Che, hagamos';
  // El #Shorts va una sola vez, aunque el título propio ya lo traiga.
  // Buenas prácticas (08/12/2026): el título se corta por palabra (nunca "Recol #Shorts") y entra en los 100 de YouTube.
  const title = `${cortarPorPalabra(base.replace(/\s*#shorts/gi, ''), 100 - ' #Shorts'.length)} #Shorts`;
  // En YouTube el link va en la misma descripción: "(link en la bio)" no aplica. Todo link al sitio sale corto y medido,
  // y el del plan va una sola vez: si el texto ya lo trae, no se suma "Todo el plan:".
  const crudo = (post.youtube?.description ?? post.instagram?.caption ?? post.tiktok?.caption ?? '').replace(/\s*\(link en la bio\)/gi, '');
  // Prueba P4 (motivo-link.mjs): página exacta y cierre con motivo.
  const destino = conDestino(post);
  const body = medirLinks(aplicar(crudo, post), 'youtube');
  const plan = destino.link && !tieneLinkA(body, destino.link) ? `${motivoDe(post) ?? 'Todo el plan:'} ${youtubeLink(destino.link)}` : '';
  const description = [body, plan, postCredits(post) ?? ''].filter(Boolean).join('\n\n');
  return { title, description };
}

/** Publicaciones de TikTok o Instagram desde ayer en adelante (fecha de Buenos Aires), en orden.
 * @param {any} [dir]
 * @param {any} [now]
 */
export function captionEntries(dir = 'content/social/cola', now = new Date()) {
  const yesterday = new Date(now.getTime() - 27 * 3600e3).toISOString().slice(0, 10);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => QUEUE_FILE.test(f) && f.slice(0, 10) >= yesterday)
    .map((f) => ({ stem: f.slice(0, -5), post: withPlayedMusic(JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')), f.slice(0, -5)) }))
    .filter(({ post }) => post.tiktok || post.instagram)
    .sort((a, b) => (a.post.date + a.post.publishAt).localeCompare(b.post.date + b.post.publishAt));
}

/**
 * @param {any} entries
 */
export function captionsHtml(entries, { igAMano = igPausado() } = {}) {
  const cards = entries
    .map(({ stem, post }, /** @type {any} */ i) => {
      const d = new Date(`${post.date}T12:00:00Z`);
      const when = `${DAYS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1} · ${post.publishAt}`;
      const video = post.tiktok?.format === 'video';
      const text = post.tiktok ? (video ? `${post.tiktok.title}\n\n${post.tiktok.caption}` : post.tiktok.caption) : '';
      const tiktok = post.tiktok
        ? `
  <p class="label">TikTok: ${video ? 'video, pegá este texto' : 'fotos, el texto ya llega cargado'}</p>
  <textarea id="t${i}" readonly rows="6">${esc(text)}</textarea>
  <button type="button" data-copy="t${i}">Copiar texto de TikTok</button>`
        : '';
      const story =
        post.instagram && post.link
          ? `
  <p class="label">Instagram: link para el sticker de la historia</p>
  <input id="l${i}" readonly value="${esc(storyLink(post.link, stem))}">
  <button type="button" data-copy="l${i}">Copiar link</button>`
          : '';
      // Reel manual: el dueño lo sube desde el celular con un audio de Instagram (la API no permite música).
      // Con Instagram en pausa (24/12/2026, cuenta nueva sin API) todas las piezas se ofrecen para subir a mano: video,
      // portada y el mismo texto que mandaba el robot. La de las 12:30 (<fecha>.json) va marcada: es una por día.
      const elegida = igAMano && /^\d{4}-\d{2}-\d{2}$/.test(stem) && post.instagram;
      const aMano = igAMano && post.instagram?.format === 'reel' && !post.instagram.manual;
      const igTexto = aMano ? [aplicarInstagram(post.instagram.caption, post), postCredits(post, true)].filter(Boolean).join('\n\n') : '';
      const paraInstagram = aMano
        ? `
  <p class="label">Instagram: reel para subir vos</p>
  <a class="download" href="/redes/v/${esc(stem)}.mp4" download>Descargar video</a>
  <a class="download" href="/redes/p/${esc(stem)}/portada.jpg" download>Descargar portada</a>
  <textarea id="i${i}" readonly rows="6">${esc(igTexto)}</textarea>
  <button type="button" data-copy="i${i}">Copiar texto de Instagram</button>`
        : '';
      const manual = post.instagram?.manual
        ? `
  <p class="label">Instagram: reel para subir vos, con música</p>
  <a class="download" href="/redes/v/${esc(stem)}.mp4" download>Descargar video</a>
  <textarea id="i${i}" readonly rows="6">${esc(post.instagram.caption)}</textarea>
  <button type="button" data-copy="i${i}">Copiar texto de Instagram</button>`
        : "";
      // YouTube Shorts (pedido del dueño, 03/12/2026): el mismo video, subido a mano desde la app de YouTube.
      const yt = youtubeText(post);
      const youtube = yt
        ? `
  <p class="label">YouTube Shorts: descargá el video y subilo con este título y esta descripción</p>
  <a class="download" href="/redes/v/${esc(stem)}.mp4" download>Descargar video</a>
  <input id="y${i}" readonly value="${esc(yt.title)}">
  <button type="button" data-copy="y${i}">Copiar título</button>
  <textarea id="d${i}" readonly rows="5">${esc(yt.description)}</textarea>
  <button type="button" data-copy="d${i}">Copiar descripción</button>`
        : '';
      return `<article>
  <p class="when">${esc(when)}${elegida ? ' · ⭐ La de Instagram' : ''}</p>
  <h2>${esc(post.slides[0]?.title ?? stem)}</h2>${paraInstagram}${tiktok}${manual}${story}${youtube}
</article>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Textos y links para redes · Che, hagamos</title>
<link rel="stylesheet" href="/redes/p/textos.css">
</head>
<body>
<main>
<h1>Textos y links para redes</h1>
<p class="intro">TikTok: tocá Copiar, abrí TikTok, pegá el texto en la publicación que llegó a la bandeja y tocá Publicar. Instagram: en la historia del día, sumá el sticker de Link y pegá el link copiado. YouTube: tocá Descargar video, abrí la app de YouTube, tocá + → Video corto, elegí el video y pegá el título y la descripción.</p>
${cards || '<p>No hay publicaciones en cola.</p>'}
</main>
<script src="/redes/p/textos.js" defer></script>
</body>
</html>
`;
}

/**
 * @param {any} [out]
 */
export function writeCaptionsPage(out = 'public/redes/p/textos.html') {
  writeFileSync(out, captionsHtml(captionEntries()));
  return out;
}

if (process.argv[1]?.endsWith('captions.mjs')) console.log(writeCaptionsPage());
