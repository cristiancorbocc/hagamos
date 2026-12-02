// Página privada (sin indexar) con los textos de TikTok de hoy y los próximos días, con botón Copiar.
// Sirve para los videos que llegan a la bandeja de TikTok: TikTok no deja precargar su texto por API, así que el
// video se arma para entenderse solo y esta página es opcional: si el dueño quiere sumar texto, toca Copiar y lo pega.
// La escribe render.mjs cada vez que dibuja placas: public/redes/p/textos.html (sale con el sitio).
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { QUEUE_FILE } from './validate.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** Publicaciones de TikTok desde ayer en adelante (fecha de Buenos Aires), en orden. */
export function captionEntries(dir = 'content/social/cola', now = new Date()) {
  const yesterday = new Date(now.getTime() - 27 * 3600e3).toISOString().slice(0, 10);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => QUEUE_FILE.test(f) && f.slice(0, 10) >= yesterday)
    .map((f) => ({ stem: f.slice(0, -5), post: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
    .filter(({ post }) => post.tiktok)
    .sort((a, b) => (a.post.date + a.post.publishAt).localeCompare(b.post.date + b.post.publishAt));
}

export function captionsHtml(entries) {
  const cards = entries
    .map(({ stem, post }, i) => {
      const d = new Date(`${post.date}T12:00:00Z`);
      const when = `${DAYS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1} · ${post.publishAt}`;
      const video = post.tiktok.format === 'video';
      const text = video ? `${post.tiktok.title}\n\n${post.tiktok.caption}` : post.tiktok.caption;
      return `<article>
  <p class="when">${esc(when)} · ${video ? 'Video: pegá este texto' : 'Fotos: el texto ya llega cargado'}</p>
  <h2>${esc(post.slides[0]?.title ?? stem)}</h2>
  <textarea id="t${i}" readonly rows="6">${esc(text)}</textarea>
  <button type="button" data-copy="t${i}">Copiar texto</button>
</article>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Textos para TikTok · Che, hagamos</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; font: 16px/1.45 system-ui, sans-serif; background: #FFF7F2; color: #121212; }
  main { max-width: 560px; margin: 0 auto; padding: 20px 16px 48px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  .intro { margin: 0 0 20px; color: #555; }
  article { background: #fff; border-radius: 14px; padding: 16px; margin: 0 0 16px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  .when { margin: 0; font-size: 13px; color: #FF4A1C; font-weight: 700; text-transform: capitalize; }
  h2 { font-size: 18px; margin: 4px 0 10px; }
  textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 15px; border: 1px solid #ddd; border-radius: 10px; padding: 10px; resize: vertical; }
  button { margin-top: 10px; width: 100%; padding: 14px; font: inherit; font-weight: 700; color: #fff; background: #FF4A1C; border: 0; border-radius: 10px; }
  button.ok { background: #121212; }
</style>
</head>
<body>
<main>
<h1>Textos para TikTok</h1>
<p class="intro">Tocá Copiar, abrí TikTok, pegá el texto en la publicación que llegó a la bandeja y tocá Publicar.</p>
${cards || '<p>No hay publicaciones de TikTok en cola.</p>'}
</main>
<script>
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-copy]');
  if (!b) return;
  const t = document.getElementById(b.dataset.copy);
  try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
  b.textContent = '¡Copiado!'; b.classList.add('ok');
  setTimeout(() => { b.textContent = 'Copiar texto'; b.classList.remove('ok'); }, 2000);
});
</script>
</body>
</html>
`;
}

export function writeCaptionsPage(out = 'public/redes/p/textos.html') {
  writeFileSync(out, captionsHtml(captionEntries()));
  return out;
}

if (process.argv[1]?.endsWith('captions.mjs')) console.log(writeCaptionsPage());
