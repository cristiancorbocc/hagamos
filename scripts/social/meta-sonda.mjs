#!/usr/bin/env node
// Sonda de solo lectura de las métricas de Meta (dueño, 18/12/2026: «probá la API real de Meta para entender los
// seguidores por pieza como así también las visualizaciones, impresiones e interacciones»). Prueba cada métrica POR
// SEPARADO contra las últimas piezas de Instagram y Facebook y anota cuál responde, con qué valor y cuál da error.
// No publica ni cambia nada. Escribe content/social/meta-sonda.json (solo nombres de métricas, valores y errores; nunca
// tokens). La corre .github/workflows/meta-sonda.yml cuando cambia este archivo o a mano desde Actions.
import { writeFileSync } from 'node:fs';

const env = process.env;
const IG = (env.IG_TOKEN ?? '').startsWith('EAA') ? 'https://graph.facebook.com/v23.0' : 'https://graph.instagram.com';
const FB = 'https://graph.facebook.com/v23.0';
const limpio = (/** @type {string} */ s) => String(s).replace(/access_token=[^&\s"]+/g, 'access_token=…').slice(0, 160);

/** @param {string} url @param {string} token */
async function get(url, token) {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(limpio(j.error?.message ?? `HTTP ${r.status}`));
  return j;
}
/** @param {any} x */
const valor = (x) => x?.total_value?.value ?? x?.values?.[0]?.value ?? null;

/** Prueba una métrica por vez: así una que no existe para ese tipo de pieza no tapa a las otras.
 * @param {string} base @param {string[]} metricas @param {string} token @param {string} [extra] */
async function probar(base, metricas, token, extra = '') {
  /** @type {Record<string, any>} */
  const out = {};
  for (const m of metricas) {
    try {
      const { data = [] } = await get(`${base}/insights?metric=${m}${extra}`, token);
      out[m] = data.length ? valor(data[0]) : 'sin datos';
    } catch (e) {
      out[m] = { error: limpio(/** @type {Error} */ (e).message) };
    }
  }
  return out;
}

const IG_PIEZA = ['views', 'reach', 'likes', 'comments', 'saved', 'shares', 'total_interactions', 'follows', 'profile_visits', 'profile_activity', 'ig_reels_avg_watch_time', 'ig_reels_video_view_total_time', 'impressions', 'plays', 'navigation', 'replies'];
const IG_CUENTA = ['follower_count', 'reach', 'views', 'accounts_engaged', 'total_interactions', 'profile_links_taps', 'follows_and_unfollows', 'website_clicks', 'profile_views'];
const FB_PAGINA = ['page_follows', 'page_daily_follows_unique', 'page_daily_unfollows_unique', 'page_impressions_unique', 'page_media_view', 'page_post_engagements', 'page_video_views', 'page_views_total'];
const FB_POST = ['post_impressions_unique', 'post_media_view', 'post_clicks', 'post_reactions_by_type_total', 'post_video_views'];
const FB_REEL = ['blue_reels_play_count', 'fb_reels_total_plays', 'fb_reels_replay_count', 'post_impressions_unique', 'post_video_avg_time_watched', 'post_video_followers', 'post_video_social_actions', 'post_video_likes_by_reaction_type'];

/** @type {Record<string, any>} */
const sonda = { at: new Date().toISOString(), instagram: {}, facebook: {} };

if (env.IG_TOKEN && env.IG_USER_ID) {
  const ig = sonda.instagram;
  try {
    ig.cuenta = await get(`${IG}/${env.IG_USER_ID}?fields=followers_count,follows_count,media_count`, env.IG_TOKEN);
    ig.cuentaDia = await probar(`${IG}/${env.IG_USER_ID}`, IG_CUENTA, env.IG_TOKEN, '&period=day&metric_type=total_value');
    const { data = [] } = await get(`${IG}/${env.IG_USER_ID}/media?limit=6&fields=id,media_type,media_product_type,timestamp`, env.IG_TOKEN);
    ig.piezas = [];
    for (const m of data) ig.piezas.push({ id: m.id, tipo: `${m.media_product_type}/${m.media_type}`, at: m.timestamp, metricas: await probar(`${IG}/${m.id}`, IG_PIEZA, env.IG_TOKEN) });
  } catch (e) {
    ig.error = limpio(/** @type {Error} */ (e).message);
  }
} else sonda.instagram.error = 'faltan IG_TOKEN o IG_USER_ID';

if (env.FB_TOKEN && env.FB_PAGE_ID) {
  const fb = sonda.facebook;
  try {
    let token = env.FB_TOKEN;
    try {
      token = (await get(`${FB}/${env.FB_PAGE_ID}?fields=access_token`, env.FB_TOKEN)).access_token ?? token;
    } catch {
      /* FB_TOKEN ya es el de la página */
    }
    fb.pagina = await get(`${FB}/${env.FB_PAGE_ID}?fields=followers_count,fan_count`, token);
    fb.paginaDia = await probar(`${FB}/${env.FB_PAGE_ID}`, FB_PAGINA, token, '&period=day');
    const { data: posts = [] } = await get(`${FB}/${env.FB_PAGE_ID}/posts?limit=3&fields=id,created_time`, token);
    fb.posts = [];
    for (const p of posts) fb.posts.push({ id: p.id, at: p.created_time, metricas: await probar(`${FB}/${p.id}`, FB_POST, token) });
    const { data: reels = [] } = await get(`${FB}/${env.FB_PAGE_ID}/video_reels?limit=3&fields=id,created_time`, token);
    fb.reels = [];
    for (const v of reels) {
      /** @type {Record<string, any>} */
      const metricas = {};
      for (const m of FB_REEL) {
        try {
          const { data = [] } = await get(`${FB}/${v.id}/video_insights?metric=${m}`, token);
          metricas[m] = data.length ? valor(data[0]) : 'sin datos';
        } catch (e) {
          metricas[m] = { error: limpio(/** @type {Error} */ (e).message) };
        }
      }
      fb.reels.push({ id: v.id, at: v.created_time, metricas });
    }
  } catch (e) {
    fb.error = limpio(/** @type {Error} */ (e).message);
  }
} else sonda.facebook.error = 'faltan FB_TOKEN o FB_PAGE_ID';

writeFileSync('content/social/meta-sonda.json', `${JSON.stringify(sonda, null, 2)}\n`);
const ok = (/** @type {any} */ o) => Object.entries(o ?? {}).filter(([, v]) => !(v && typeof v === 'object' && 'error' in v)).map(([k]) => k);
console.log('IG por pieza responde:', ok(sonda.instagram.piezas?.[0]?.metricas).join(', ') || sonda.instagram.error);
console.log('FB reel responde:', ok(sonda.facebook.reels?.[0]?.metricas).join(', ') || sonda.facebook.error);
