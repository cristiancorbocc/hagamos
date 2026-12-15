// Retención del video largo de YouTube (dueño, 14/12/2026): reemplaza la descarga manual del CSV de YouTube Studio.
// Busca en el canal el último video horizontal (≥ 2 min) publicado hace al menos 6 días, pide a YouTube Analytics la
// curva "Retención de público" (audienceWatchRatio y relativeRetentionPerformance por tramo del video) y lo guarda en
// content/youtube/retencion/<fecha-publicacion>-<id>.json + .csv. El análisis lo hace la skill yt-retention.
// Necesita YT_CLIENT_ID, YT_CLIENT_SECRET y un YT_REFRESH_TOKEN con el permiso yt-analytics.readonly
// (scripts/social/youtube-auth.mjs desde el 14/12). Sin ese permiso avisa y sale sin error (no frena nada).
// Uso: node scripts/social/yt-retencion.mjs [--video <id>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { env, argv } from 'node:process';

const DIR = 'content/youtube/retencion';
const MIN_SEGUNDOS = 120;
const MIN_DIAS = 6;

if (!env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET || !env.YT_REFRESH_TOKEN) {
  console.log('::notice::Faltan los secretos de YouTube: no bajo la retención.');
  process.exit(0);
}

const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: 'refresh_token' }),
});
const tok = await tokenRes.json();
if (!tok.access_token) throw new Error(`Google no renovó el acceso a YouTube: ${tok.error_description ?? tok.error ?? tokenRes.status}`);
if (!String(tok.scope ?? '').includes('yt-analytics.readonly')) {
  console.log('::warning::El YT_REFRESH_TOKEN no tiene el permiso de estadísticas (yt-analytics.readonly). El dueño tiene que volver a correr youtube-auth.mjs.');
  process.exit(0);
}
const auth = { Authorization: `Bearer ${tok.access_token}` };

/** @param {string} url */
async function get(url) {
  const r = await fetch(url, { headers: auth });
  const d = await r.json();
  if (!r.ok) throw new Error(`YouTube respondió ${r.status}: ${d.error?.message ?? ''}`);
  return d;
}

/** ISO 8601 (PT4M12S) → segundos. @param {string} iso */
const segundos = (iso) => {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso ?? '') ?? [];
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
};

const i = argv.indexOf('--video');
let ids = i > 0 ? [argv[i + 1]] : [];
if (!ids.length) {
  const canal = await get('https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true');
  const uploads = canal.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  const lista = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}`);
  ids = (lista.items ?? []).map((/** @type {any} */ x) => x.contentDetails.videoId);
}
const videos = await get(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status&id=${ids.join(',')}`);
const limite = Date.now() - MIN_DIAS * 864e5;
const video = (videos.items ?? [])
  .filter((/** @type {any} */ v) => i > 0 || (v.status?.privacyStatus === 'public' && segundos(v.contentDetails.duration) >= MIN_SEGUNDOS && Date.parse(v.snippet.publishedAt) <= limite))
  .sort((/** @type {any} */ a, /** @type {any} */ b) => Date.parse(b.snippet.publishedAt) - Date.parse(a.snippet.publishedAt))[0];
if (!video) {
  console.log('::notice::No hay video largo público con 6 días o más: nada que bajar.');
  process.exit(0);
}

const desde = video.snippet.publishedAt.slice(0, 10);
const hasta = new Date().toISOString().slice(0, 10);
const base = `https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${desde}&endDate=${hasta}&filters=video==${video.id}`;
const curva = await get(`${base}&dimensions=elapsedVideoTimeRatio&metrics=audienceWatchRatio,relativeRetentionPerformance`);
const totales = await get(`${base}&metrics=views,averageViewDuration,averageViewPercentage,estimatedMinutesWatched`);

const dur = segundos(video.contentDetails.duration);
const filas = (curva.rows ?? []).map((/** @type {number[]} */ [ratio, watch, rel]) => ({ segundo: Math.round(ratio * dur), ratio, audienceWatchRatio: watch, relativeRetentionPerformance: rel }));
const [views, avgDur, avgPct, minutos] = totales.rows?.[0] ?? [];
const salida = {
  generatedAt: new Date().toISOString(),
  video: { id: video.id, titulo: video.snippet.title, publicado: video.snippet.publishedAt, duracionSeg: dur },
  periodo: { desde, hasta },
  totales: { views, averageViewDuration: avgDur, averageViewPercentage: avgPct, estimatedMinutesWatched: minutos },
  curva: filas,
};

mkdirSync(DIR, { recursive: true });
const nombre = `${DIR}/${desde}-${video.id}`;
writeFileSync(`${nombre}.json`, `${JSON.stringify(salida, null, 2)}\n`);
writeFileSync(`${nombre}.csv`, `segundo,ratio,audienceWatchRatio,relativeRetentionPerformance\n${filas.map((/** @type {any} */ f) => `${f.segundo},${f.ratio},${f.audienceWatchRatio},${f.relativeRetentionPerformance}`).join('\n')}\n`);
console.log(`Retención de «${video.snippet.title}»: ${filas.length} tramos, ${views ?? 0} vistas, ${avgPct ?? '?'} % visto en promedio → ${nombre}.json`);
