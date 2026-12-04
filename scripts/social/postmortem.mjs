// Post-mortem de redes: qué patrones ganan (dueño, 04/12/2026: "detectar patrones ganadores").
// Skill: .claude/skills/analytics-postmortem. Junta cada publicación de la cola con sus números (los mismos que el
// tablero: content/social/datos/*.json) y, si el dueño bajó métricas a mano, con CSVs de content/social/datos/csv/.
// Solo cuenta publicaciones con 48 h o más (antes los números todavía se mueven). Agrupa por formato, horario,
// pilar, estilo y música, y compara cada grupo contra el promedio: así se ve qué repetir y qué dejar.
// Uso: node scripts/social/postmortem.mjs   → content/social/postmortem.md
// CSV (una fila por publicación; columnas, en cualquier orden): fecha,hora,red,vistas,likes,comentarios,compartidos,guardados
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { matchTikTok } from './tablero.mjs';
import { QUEUE_FILE } from './validate.mjs';

const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);
export const DIMENSIONS = { formatoCreativo: 'Formato creativo (F01–F20)', formato: 'Formato', publishAt: 'Horario', pillar: 'Pilar', estilo: 'Estilo', music: 'Música' };

/** CSV simple (con comillas opcionales) → objetos con las columnas en minúscula. */
export function parseCsv(text) {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .map((line) => [...line.matchAll(/("([^"]*(?:""[^"]*)*)"|[^,]*)(,|$)/g)].slice(0, -1).map((m) => (m[2] !== undefined ? m[2].replace(/""/g, '"') : m[1]).trim()));
  const [head = [], ...body] = rows;
  const keys = head.map((h) => h.toLowerCase());
  return body.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ''])));
}

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/**
 * TikTok devuelve algunos videos sin título (los que el dueño publica desde la bandeja sin texto): se unen por la
 * hora, al video publicado hasta 3 h antes o después del turno.
 */
export function matchByTime(post, videos) {
  const at = Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`) / 1000;
  const near = videos.filter((v) => !v.title && Math.abs(num(v.create_time) - at) <= 3 * 3600);
  return near.sort((a, b) => Math.abs(num(a.create_time) - at) - Math.abs(num(b.create_time) - at))[0] ?? null;
}

/** Una observación por publicación: vistas e interacciones (TikTok; si no hay, la fila del CSV). */
export function observations(entries, ttVideos, csvRows = [], now = new Date()) {
  const cutoff = now.getTime() - 48 * 3600 * 1000;
  return entries
    .filter(({ post }) => !post.borrado && Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`) <= cutoff)
    .map(({ stem, post }) => {
      const tt = post.tiktok ? (matchTikTok(post, ttVideos) ?? matchByTime(post, ttVideos)) : null;
      const csv = csvRows.find((r) => r.fecha === post.date && (!r.hora || r.hora === post.publishAt) && (!r.red || /tiktok/i.test(r.red)));
      const views = tt ? num(tt.view_count) : csv ? num(csv.vistas) : null;
      const inter = tt ? num(tt.like_count) + num(tt.comment_count) + num(tt.share_count) : csv ? num(csv.likes) + num(csv.comentarios) + num(csv.compartidos) + num(csv.guardados) : null;
      return { stem, post, views, inter };
    })
    .filter((o) => o.views !== null);
}

/** Por cada dimensión, cada valor con su promedio de vistas y de interacción, contra el promedio general. */
export function patterns(obs) {
  const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const base = { views: mean(obs.map((o) => o.views)), inter: mean(obs.map((o) => o.inter)) };
  const out = {};
  for (const dim of Object.keys(DIMENSIONS)) {
    const groups = new Map();
    for (const o of obs) {
      const key = String(o.post[dim] ?? (dim === 'formato' ? 'placas' : '–'));
      groups.set(key, [...(groups.get(key) ?? []), o]);
    }
    out[dim] = [...groups.entries()]
      .map(([value, g]) => ({ value, n: g.length, views: mean(g.map((o) => o.views)), inter: mean(g.map((o) => o.inter)) }))
      .map((g) => ({ ...g, vsBase: base.views ? g.views / base.views - 1 : 0 }))
      .sort((a, b) => b.views - a.views);
  }
  return { base, n: obs.length, out };
}

/** Cómo leer cada red: cuándo salió cada cosa y qué números mira (Facebook no da vistas por API: solo interacciones). */
export const NETWORKS = {
  instagram: { label: 'Instagram', items: (d) => d.media ?? [], at: (x) => Date.parse(x.timestamp), views: (x) => x.insights?.views ?? null, inter: (x) => num(x.insights?.total_interactions ?? num(x.like_count) + num(x.comments_count)) + num(x.insights?.saved) },
  tiktok: { label: 'TikTok', items: (d) => d.videos ?? [], at: (x) => num(x.create_time) * 1000, views: (x) => num(x.view_count), inter: (x) => num(x.like_count) + num(x.comment_count) + num(x.share_count) },
  youtube: { label: 'YouTube', items: (d) => d.videos ?? [], at: (x) => Date.parse(x.publishedAt), views: (x) => num(x.viewCount), inter: (x) => num(x.likeCount) + num(x.commentCount) },
  facebook: { label: 'Facebook', items: (d) => d.posts ?? [], at: (x) => Date.parse(x.createdAt), views: () => null, inter: (x) => num(x.reactions) + num(x.comments) + num(x.shares) },
};

/**
 * Tablero diario por red (dueño, 04/12/2026: "retroalimentación con los datos para mejorar día a día"): cada
 * publicación de la cola se une, en cada red, con lo publicado hasta 3 h antes o después de su turno. Desde 24 h
 * (marcado "parcial" hasta las 48 h). Devuelve, por red, las filas y el promedio.
 */
export function byNetwork(entries, data, now = new Date(), minHours = 24) {
  const out = {};
  for (const [key, net] of Object.entries(NETWORKS)) {
    const items = net.items(data[key] ?? {});
    const rows = [];
    for (const { stem, post } of entries) {
      if (post.borrado) continue;
      const at = Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`);
      const age = (now.getTime() - at) / 3600000;
      if (age < minHours) continue;
      const near = items.filter((x) => Math.abs(net.at(x) - at) <= 3 * 3600000).sort((a, b) => Math.abs(net.at(a) - at) - Math.abs(net.at(b) - at))[0];
      if (!near) continue;
      rows.push({ stem, title: post.slides?.[0]?.title ?? stem, formato: post.formato ?? 'placas', views: net.views(near), inter: net.inter(near), partial: age < 48 });
    }
    const metric = (r) => r.views ?? r.inter;
    const avg = rows.length ? rows.reduce((a, r) => a + metric(r), 0) / rows.length : 0;
    out[key] = { label: net.label, avg, metric: rows.some((r) => r.views !== null) ? 'vistas' : 'interacciones', rows: rows.map((r) => ({ ...r, vsAvg: avg ? metric(r) / avg - 1 : 0 })).sort((a, b) => b.stem.localeCompare(a.stem)) };
  }
  return out;
}

export function networkMarkdown(nets) {
  const pct = (x) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)} %`;
  const lines = ['## Tablero diario por red', '', 'Cada publicación contra el promedio de su red (desde 24 h; "parcial" hasta las 48 h). Lo lee `redes-empaquetado` cada mañana para decidir un cambio por red.', ''];
  for (const n of Object.values(nets)) {
    lines.push(`### ${n.label} · promedio ${Math.round(n.avg)} ${n.metric} (${n.rows.length} publicaciones)`, '');
    if (!n.rows.length) {
      lines.push('Todavía sin publicaciones unidas con 24 h o más.', '');
      continue;
    }
    lines.push('| Publicación | Formato | Vistas | Interacciones | Contra el promedio |', '|---|---|---|---|---|');
    for (const r of n.rows.slice(0, 8)) lines.push(`| ${r.stem}${r.partial ? ' (parcial)' : ''} · ${r.title} | ${r.formato} | ${r.views ?? '—'} | ${r.inter} | ${pct(r.vsAvg)} |`);
    const best = [...n.rows].sort((a, b) => b.vsAvg - a.vsAvg)[0];
    const worst = [...n.rows].sort((a, b) => a.vsAvg - b.vsAvg)[0];
    lines.push('', `Mejor: ${best.stem} (${pct(best.vsAvg)}). Peor: ${worst.stem} (${pct(worst.vsAvg)}).`, '');
  }
  return lines.join('\n');
}

/** Veredicto honesto: con menos de 3 publicaciones por grupo, es una pista, no una conclusión. */
export const verdict = (g) => (g.n < 3 ? 'pista (pocas publicaciones)' : g.vsBase >= 0.2 ? 'gana: repetir y escalar' : g.vsBase <= -0.2 ? 'pierde: probar otra cosa' : 'empata');

export function postmortemMarkdown({ base, n, out }, when = new Date()) {
  const pct = (x) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)} %`;
  const lines = [
    '# Post-mortem de redes',
    '',
    `Lo arma scripts/social/postmortem.mjs (skill analytics-postmortem) el ${when.toISOString().slice(0, 10)}. ${n} publicaciones con 48 h o más; promedio en TikTok: ${Math.round(base.views)} vistas y ${base.inter.toFixed(1)} interacciones (likes + comentarios + compartidos).`,
    '',
  ];
  for (const [dim, label] of Object.entries(DIMENSIONS)) {
    lines.push(`## ${label}`, '', '| Valor | Publicaciones | Vistas (prom.) | Interacciones (prom.) | Contra el promedio | Lectura |', '|---|---|---|---|---|---|');
    for (const g of out[dim]) lines.push(`| ${g.value} | ${g.n} | ${Math.round(g.views)} | ${g.inter.toFixed(1)} | ${pct(g.vsBase)} | ${verdict(g)} |`);
    lines.push('');
  }
  return lines.join('\n');
}

if (process.argv[1]?.endsWith('postmortem.mjs')) {
  const dir = 'content/social/cola';
  const entries = (existsSync(dir) ? readdirSync(dir) : []).filter((f) => QUEUE_FILE.test(f)).map((f) => ({ stem: f.slice(0, -5), post: readJson(`${dir}/${f}`, {}) }));
  const csvDir = 'content/social/datos/csv';
  const csvRows = existsSync(csvDir) ? readdirSync(csvDir).filter((f) => f.endsWith('.csv')).flatMap((f) => parseCsv(readFileSync(`${csvDir}/${f}`, 'utf8'))) : [];
  const tt = readJson('content/social/datos/tiktok.json', {});
  const result = patterns(observations(entries, tt.videos ?? [], csvRows));
  const data = Object.fromEntries(Object.keys(NETWORKS).map((k) => [k, readJson(`content/social/datos/${k}.json`, {})]));
  writeFileSync('content/social/postmortem.md', `${postmortemMarkdown(result)}
${networkMarkdown(byNetwork(entries, data))}
`);
  console.log(`post-mortem: ${result.n} publicaciones con 48 h o más`);
}
