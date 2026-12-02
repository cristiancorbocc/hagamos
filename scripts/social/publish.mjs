// Publicador de redes de Che, hagamos (Instagram + TikTok) con las API oficiales.
// Uso:
//   node scripts/social/publish.mjs run      → sincroniza datos, manda respuestas pendientes y publica si toca
//   node scripts/social/publish.mjs dry-run  → lo mismo pero sin llamar a ninguna API (muestra qué haría)
// Credenciales SOLO por variables de entorno (GitHub Secrets). Nunca se imprimen.
//   IG_TOKEN, IG_USER_ID                                  → Instagram (API de Instagram con inicio de sesión de Instagram)
//   TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN → TikTok (Content Posting API)
//   TIKTOK_PRIVACY (por defecto SELF_ONLY hasta que TikTok apruebe la auditoría; después PUBLIC_TO_EVERYONE)
//   SOCIAL_PAUSED=true o el archivo content/social/PAUSA → no publica ni responde (freno de mano).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { validatePost, validateReply } from './validate.mjs';

const SITE = 'https://www.chehagamos.com';
const IG = 'https://graph.instagram.com';
const TT = 'https://open.tiktokapis.com';
const mode = process.argv[2] ?? 'dry-run';
const DRY = mode !== 'run';
const env = process.env;
const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);
const writeJson = (f, v) => {
  mkdirSync(f.replace(/\/[^/]+$/, ''), { recursive: true });
  writeFileSync(f, JSON.stringify(v, null, 2) + '\n');
};

/** Fecha y hora de Buenos Aires (UTC−3, sin horario de verano). */
export function nowBA(d = new Date()) {
  const ba = new Date(d.getTime() - 3 * 3600e3).toISOString();
  return { date: ba.slice(0, 10), time: ba.slice(11, 16) };
}

/** ¿Toca publicar? Si ya pasó la hora pedida (con 6 h de margen por si un turno falló) y todavía no salió. */
export function isDue(post, published, now) {
  if (post.date !== now.date) return false;
  if (now.time < post.publishAt) return false;
  const [h, m] = post.publishAt.split(':').map(Number);
  const [nh, nm] = now.time.split(':').map(Number);
  return nh * 60 + nm - (h * 60 + m) <= 360 && !published;
}

async function api(url, { method = 'GET', token, form, json } = {}) {
  const headers = { Authorization: `Bearer ${token}` };
  let body;
  if (form) body = new URLSearchParams(form);
  if (json) {
    headers['Content-Type'] = 'application/json; charset=UTF-8';
    body = JSON.stringify(json);
  }
  const res = await fetch(url, { method, headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error?.code && data.error.code !== 'ok') {
    const msg = data.error?.message ?? data.error?.code ?? res.status;
    throw new Error(`${method} ${url.replace(/access_token=[^&]+/, 'access_token=***')} → ${msg}`);
  }
  return data;
}

// ---------- Instagram ----------
const igReady = () => Boolean(env.IG_TOKEN && env.IG_USER_ID);
const ig = (path, opts = {}) => api(`${IG}${path}`, { token: env.IG_TOKEN, ...opts });

async function igPublish(post, images) {
  const children = [];
  for (const [i, url] of images.entries()) {
    const form = { image_url: url, is_carousel_item: 'true' };
    if (post.instagram.alt?.[i]) form.alt_text = post.instagram.alt[i];
    children.push((await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form })).id);
  }
  const container = images.length > 1
    ? await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form: { media_type: 'CAROUSEL', children: children.join(','), caption: post.instagram.caption } })
    : await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form: { image_url: images[0], caption: post.instagram.caption, ...(post.instagram.alt?.[0] ? { alt_text: post.instagram.alt[0] } : {}) } });
  for (let i = 0; i < 20; i++) {
    const { status_code } = await ig(`/${container.id}?fields=status_code`);
    if (status_code === 'FINISHED') break;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`Instagram rechazó el contenedor (${status_code})`);
    await sleep(5000);
  }
  const { id } = await ig(`/${env.IG_USER_ID}/media_publish`, { method: 'POST', form: { creation_id: container.id } });
  const { permalink } = await ig(`/${id}?fields=permalink`);
  return { id, permalink, at: new Date().toISOString() };
}

/** Datos para que el agente aprenda: cuenta, últimas publicaciones con métricas y comentarios (sin nombres de usuario). */
async function igSync() {
  const account = await ig(`/${env.IG_USER_ID}?fields=followers_count,follows_count,media_count`);
  const { data: media = [] } = await ig(`/${env.IG_USER_ID}/media?fields=id,caption,media_type,timestamp,permalink,like_count,comments_count&limit=20`);
  for (const m of media) {
    try {
      const { data } = await ig(`/${m.id}/insights?metric=reach,views,saved,shares,total_interactions`);
      m.insights = Object.fromEntries(data.map((x) => [x.name, x.values?.[0]?.value ?? x.total_value?.value ?? null]));
    } catch (e) {
      m.insights = { error: String(e.message).slice(0, 120) };
    }
    if (m.comments_count > 0) {
      const { data: comments = [] } = await ig(`/${m.id}/comments?fields=id,text,timestamp,replies{id,from}&limit=50`);
      // Sin nombre de usuario: no guardamos datos personales. Solo si ya respondimos nosotros.
      m.comments = comments.map((c) => ({
        id: c.id,
        text: c.text,
        timestamp: c.timestamp,
        answered: (c.replies?.data ?? []).some((r) => r.from?.id === env.IG_USER_ID),
      }));
    }
    m.caption = m.caption?.slice(0, 160);
  }
  return { fetchedAt: new Date().toISOString(), account, media };
}

async function igRefreshIfOld(state) {
  // El token largo dura 60 días; se renueva cada 7. El nuevo se guarda en GitHub Secrets si hay GH_SECRETS_TOKEN.
  const last = state.igTokenRefreshedAt ? Date.parse(state.igTokenRefreshedAt) : 0;
  if (Date.now() - last < 7 * 864e5) return null;
  const res = await fetch(`${IG}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(env.IG_TOKEN)}`);
  const data = await res.json();
  if (!res.ok || !data.access_token) throw new Error('No se pudo renovar el token de Instagram');
  state.igTokenRefreshedAt = new Date().toISOString();
  state.igTokenExpiresAt = new Date(Date.now() + data.expires_in * 1000).toISOString();
  return data.access_token;
}

// ---------- TikTok ----------
const ttReady = () => Boolean(env.TIKTOK_CLIENT_KEY && env.TIKTOK_CLIENT_SECRET && env.TIKTOK_REFRESH_TOKEN);

async function ttToken() {
  const res = await fetch(`${TT}/v2/oauth/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: env.TIKTOK_CLIENT_KEY,
      client_secret: env.TIKTOK_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: env.TIKTOK_REFRESH_TOKEN,
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`TikTok no renovó el acceso: ${data.error_description ?? data.error ?? res.status}`);
  return data;
}

async function ttPublish(post, images, token) {
  const info = await api(`${TT}/v2/post/publish/creator_info/query/`, { method: 'POST', token, json: {} });
  const allowed = info.data?.privacy_level_options ?? [];
  const privacy = env.TIKTOK_PRIVACY || 'SELF_ONLY';
  if (allowed.length && !allowed.includes(privacy)) throw new Error(`TikTok no permite la privacidad ${privacy} (permite: ${allowed.join(', ')})`);
  const { data } = await api(`${TT}/v2/post/publish/content/init/`, {
    method: 'POST',
    token,
    json: {
      post_info: { title: post.tiktok.title, description: post.tiktok.caption, privacy_level: privacy, disable_comment: false, auto_add_music: true },
      source_info: { source: 'PULL_FROM_URL', photo_cover_index: 0, photo_images: images },
      post_mode: 'DIRECT_POST',
      media_type: 'PHOTO',
    },
  });
  return { publish_id: data.publish_id, privacy, at: new Date().toISOString() };
}

async function ttSync(token) {
  try {
    const { data } = await api(`${TT}/v2/video/list/?fields=id,title,create_time,share_url,view_count,like_count,comment_count,share_count`, {
      method: 'POST',
      token,
      json: { max_count: 20 },
    });
    return { fetchedAt: new Date().toISOString(), videos: data.videos ?? [] };
  } catch (e) {
    return { fetchedAt: new Date().toISOString(), error: String(e.message).slice(0, 160) };
  }
}

// ---------- Turno ----------
async function waitForUrls(urls) {
  for (let i = 0; i < 30; i++) {
    const ok = await Promise.all(urls.map((u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok, () => false)));
    if (ok.every(Boolean)) return;
    await sleep(20000);
  }
  throw new Error('Las placas no están publicadas en el sitio todavía');
}

export async function main() {
  const paused = env.SOCIAL_PAUSED === 'true' || existsSync('content/social/PAUSA');
  const now = nowBA();
  const statePath = 'content/social/estado.json';
  const state = readJson(statePath, {});
  const report = [];
  if (paused) {
    log('Redes en pausa: no se publica ni se responde.');
    return;
  }

  // 1) Instagram: renovar token, datos y respuestas.
  if (igReady()) {
    if (!DRY) {
      const fresh = await igRefreshIfOld(state).catch((e) => (report.push(`Aviso: ${e.message}`), null));
      if (fresh) writeFileSync(process.env.RUNNER_TEMP ? `${process.env.RUNNER_TEMP}/ig_token` : '.ig_token.tmp', fresh, { mode: 0o600 });
      writeJson('content/social/datos/instagram.json', await igSync());
    }
    const repliesPath = 'content/social/respuestas.json';
    const replies = readJson(repliesPath, []);
    let sent = 0;
    for (const r of replies.filter((x) => x.platform === 'instagram' && x.status === 'pendiente').slice(0, 30)) {
      const problems = validateReply(r);
      if (problems.length) {
        r.status = 'rechazada';
        r.problems = problems;
        continue;
      }
      if (DRY) log(`[prueba] respondería ${r.commentId}: ${r.text}`);
      else {
        try {
          await ig(`/${r.commentId}/replies`, { method: 'POST', form: { message: r.text } });
          r.status = 'enviada';
          r.sentAt = new Date().toISOString();
          sent++;
        } catch (e) {
          r.status = 'error';
          r.error = String(e.message).slice(0, 160);
        }
      }
    }
    if (!DRY) writeJson(repliesPath, replies);
    report.push(`Instagram: ${sent} respuestas enviadas`);
  } else report.push('Instagram: sin credenciales (no se publica)');

  // 2) ¿Toca publicar hoy?
  const queuePath = `content/social/cola/${now.date}.json`;
  const pubPath = `content/social/publicado/${now.date}.json`;
  const published = readJson(pubPath, {});
  if (existsSync(queuePath)) {
    const post = JSON.parse(readFileSync(queuePath, 'utf8'));
    const problems = validatePost(post);
    if (problems.length) throw new Error(`La publicación de hoy no pasa el control:\n- ${problems.join('\n- ')}`);
    const images = post.slides.map((_, i) => `${SITE}/redes/p/${post.date}/${String(i + 1).padStart(2, '0')}.jpg`);
    if (isDue(post, published.instagram, now) && igReady()) {
      if (DRY) log(`[prueba] publicaría en Instagram ${images.length} placas`);
      else {
        await waitForUrls(images);
        published.instagram = await igPublish(post, images);
        report.push(`Instagram publicado: ${published.instagram.permalink}`);
      }
    }
    if (post.tiktok && isDue(post, published.tiktok, now) && ttReady()) {
      if (DRY) log(`[prueba] publicaría en TikTok ${images.length} fotos (${env.TIKTOK_PRIVACY || 'SELF_ONLY'})`);
      else {
        const tok = await ttToken();
        if (tok.refresh_token && tok.refresh_token !== env.TIKTOK_REFRESH_TOKEN)
          writeFileSync(process.env.RUNNER_TEMP ? `${process.env.RUNNER_TEMP}/tt_refresh` : '.tt_refresh.tmp', tok.refresh_token, { mode: 0o600 });
        await waitForUrls(images);
        published.tiktok = await ttPublish(post, images, tok.access_token);
        writeJson('content/social/datos/tiktok.json', await ttSync(tok.access_token));
        report.push(`TikTok enviado (${published.tiktok.privacy})`);
      }
    }
    if (!DRY && Object.keys(published).length) writeJson(pubPath, published);
  } else report.push(`Sin publicación en cola para ${now.date}`);

  if (!DRY) writeJson(statePath, state);
  log(report.join('\n'));
}

if (process.argv[1]?.endsWith('publish.mjs')) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}


