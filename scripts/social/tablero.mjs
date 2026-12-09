// Tablero de redes: una fila por publicación con sus números en Instagram y TikTok, para iterar con datos.
// Lo corre el robot en cada turno (después de bajar las métricas) y escribe content/social/tablero.md.
// Uso: node scripts/social/tablero.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { QUEUE_FILE } from './validate.mjs';

const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);
const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const pct = (n, d) => (d ? `${((100 * n) / d).toFixed(1)} %` : '–');

/** El video de TikTok de una publicación: TikTok no devuelve el id que mandamos (va a la bandeja), así que se busca por el texto. */
export function matchTikTok(post, videos) {
  const keys = [post.tiktok?.title, post.tiktok?.caption, post.slides?.[0]?.title].filter(Boolean).map((k) => norm(k).slice(0, 30));
  return videos.find((v) => keys.some((k) => k && norm(v.title).includes(k))) ?? null;
}

/** Filas del tablero, de la más nueva a la más vieja. */
export function boardRows(entries, igMedia, ttVideos) {
  return entries
    .map(({ stem, post, published }) => {
      const ig = igMedia.find((m) => m.id === published?.instagram?.id) ?? null;
      const ins = ig?.insights ?? {};
      const igInter = (ig?.like_count ?? 0) + (ig?.comments_count ?? 0) + (ins.saved ?? 0) + (ins.shares ?? 0);
      // TikTok directo (API para empresas) devuelve el id del video; lo que salió desde la bandeja se busca por el texto.
      const ttIds = (published?.tiktok?.post_ids ?? []).map(String);
      const tt = post.tiktok ? (ttVideos.find((v) => ttIds.includes(String(v.id))) ?? matchTikTok(post, ttVideos)) : null;
      const ttInter = (tt?.like_count ?? 0) + (tt?.comment_count ?? 0) + (tt?.share_count ?? 0);
      return {
        stem,
        when: `${post.date} ${post.publishAt}`,
        hook: `${post.slides?.[0]?.title ?? ''}${post.borrado ? ' (borrada)' : ''}`,
        experiment: post.experimento?.cambio ?? '',
        ig: ig ? { reach: ins.reach ?? 0, views: ins.views ?? 0, likes: ig.like_count ?? 0, comments: ig.comments_count ?? 0, saved: ins.saved ?? 0, shares: ins.shares ?? 0, rate: pct(igInter, ins.reach) } : null,
        tt: tt ? { views: tt.view_count ?? 0, likes: tt.like_count ?? 0, comments: tt.comment_count ?? 0, shares: tt.share_count ?? 0, rate: pct(ttInter, tt.view_count) } : null,
      };
    })
    .sort((a, b) => b.when.localeCompare(a.when));
}

export function boardMarkdown(rows, fetchedAt = '') {
  const cell = (s) => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
  const lines = [
    '# Tablero de redes',
    '',
    `Lo arma el robot en cada turno (scripts/social/tablero.mjs)${fetchedAt ? `; datos del ${fetchedAt.slice(0, 16).replace('T', ' ')} UTC` : ''}. Tasa = (likes + comentarios + guardados + compartidos) / alcance en Instagram, y (likes + comentarios + compartidos) / vistas en TikTok. TikTok aparece cuando el dueño ya publicó desde la bandeja.`,
    '',
    '| Publicación | Gancho | Cambio probado | IG alcance | IG guard. / comp. / coment. | IG tasa | TT vistas | TT likes / comp. / coment. | TT tasa |',
    '|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) =>
      [
        r.when,
        cell(r.hook),
        cell(r.experiment || '–'),
        r.ig ? r.ig.reach : '–',
        r.ig ? `${r.ig.saved} / ${r.ig.shares} / ${r.ig.comments}` : '–',
        r.ig ? r.ig.rate : '–',
        r.tt ? r.tt.views : '–',
        r.tt ? `${r.tt.likes} / ${r.tt.shares} / ${r.tt.comments}` : '–',
        r.tt ? r.tt.rate : '–',
      ].join(' | ').replace(/^/, '| ').replace(/$/, ' |'),
    ),
    '',
  ];
  return lines.join('\n');
}

if (process.argv[1]?.endsWith('tablero.mjs')) {
  const dir = 'content/social/cola';
  const entries = (existsSync(dir) ? readdirSync(dir) : [])
    .filter((f) => QUEUE_FILE.test(f))
    .map((f) => {
      const stem = f.slice(0, -5);
      return { stem, post: readJson(`${dir}/${f}`, {}), published: readJson(`content/social/publicado/${stem}.json`, null) };
    })
    .filter((e) => e.published);
  const ig = readJson('content/social/datos/instagram.json', {});
  const tt = readJson('content/social/datos/tiktok.json', {});
  writeFileSync('content/social/tablero.md', boardMarkdown(boardRows(entries, ig.media ?? [], tt.videos ?? []), ig.fetchedAt ?? ''));
  console.log(`tablero: ${entries.length} publicaciones`);
}
