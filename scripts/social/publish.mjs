// @ts-check
// Publicador de redes de Che, hagamos (Instagram + TikTok) con las API oficiales.
// Uso:
//   node scripts/social/publish.mjs run      → sincroniza datos, manda respuestas pendientes y publica si toca
//   node scripts/social/publish.mjs dry-run  → lo mismo pero sin llamar a ninguna API (muestra qué haría)
// Credenciales SOLO por variables de entorno (GitHub Secrets). Nunca se imprimen.
//   IG_TOKEN, IG_USER_ID                                  → Instagram. Acepta los dos tipos de token de Meta:
//     IGAA… (inicio de sesión de Instagram, graph.instagram.com, vence a los 60 días y se renueva solo) o
//     EAA…  (inicio de sesión unificado / usuario del sistema, graph.facebook.com, no vence).
//   TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN → TikTok (Content Posting API: bandeja y métricas)
//   TIKTOK_MODE: 'bandeja' (por defecto: llega a la bandeja de TikTok y el dueño toca Publicar) o 'directo' (sale sola
//     por la Accounts API de TikTok para empresas, con TIKTOK_EMPRESA_APP_ID, TIKTOK_EMPRESA_SECRET y
//     TIKTOK_EMPRESA_REFRESH_TOKEN; ver tiktok-empresa.mjs y docs/TIKTOK_AUDITORIA.md). TIKTOK_ETIQUETA_IA: auto, si o no.
//   FB_PAGE_ID, FB_TOKEN → página de Facebook (reels y posts con las placas; lo mismo que va a Instagram).
//   YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN → YouTube Shorts (YouTube Data API v3; cada pieza con video sube
//     como Short en su mismo turno, dentro del bucle de las otras redes, y nunca dos veces: registro + huella + título).
//     YT_PRIVACY: public (por defecto), unlisted o private.
// Registro por red (registro.mjs): lo que sale en cada red queda en content/social/publicado/<pieza>.json y, en el robot
//   de GitHub, también en main apenas esa red responde (un corte a mitad de turno no hace repetir nada).
//   THREADS_ACCESS_TOKEN → Threads (publica en la cuenta del token, /me) (texto primero con link al plan; threads.mjs). THREADS_MODE: text
//     (por defecto) o video. Sin credenciales se saltea limpio. El token vence a los 60 días y se renueva solo cada 7.
//   X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET → X (ex Twitter; x.mjs): texto primero como Threads. Pago por
//     uso: X_LINK = perfil (por defecto, sin link) o post; X_TOPE_USD = tope de gasto del mes (por defecto 5).
//   content/social/PAUSA-instagram → pausa solo Instagram.
//   SOCIAL_PAUSED=true o el archivo content/social/PAUSA → no publica ni responde (freno de mano).
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { problemasDeVideo } from './huella-video.mjs';
import { mp4Sano, videosRotos } from './mp4-sano.mjs';
import { esFormatoViejo, queueStems, soloReels, validatePost, validateReply } from './validate.mjs';
import { postCredits, withPlayedMusic } from './musica.mjs';
import { youtubeText } from './captions.mjs';
import { conTextoFinal } from './texto-final.mjs';
import { SPECS, ganchoAparte, recortarHashtags } from './buenas-practicas.mjs';
import { FEED_DESDE, SERIES, anotarSecuencia, hiloDe, serieDe } from './feed-armonia.mjs';
import { qualityProblems } from './calidad.mjs';
import { estaPodada } from './podar-medios.mjs';
import { RUTA as RUTA_MANUAL, idConocido, idDeLaPagina, leerManual, lecturaDeApi, sumarLectura, tocaLeerApi } from './instagram-manual.mjs';
import { REDES_BASE, anotarReintento, cerrada, frenoEscrituraIg, igPausado, planDelReintento, sinPausadas } from './reintento.mjs';
import { registrar as registrarVisuales } from './visual-history.mjs';
import { anotarHistorial, creditosDeVideo, goesToThreads, leerAgenda, vigencia, leerHistorial, mostrarPrueba, prepararThreads, publicarThreads, thBorrar, thMode, thReady, thRefreshIfOld, thResponder, thSync } from './threads.mjs';
import * as X from './x.mjs';
import { SEGUIDORES_MINIMOS, TRIAL_PARAMS, esPrueba, idsDePrueba, rechazoDePrueba, seguidoresInstagram } from './reels-prueba.mjs';
import { motivoMeta } from './meta-errores.mjs';
import { cuerpoDePrueba, empresaToken, modoTikTok, publicarEmpresa } from './tiktok-empresa.mjs';
import { guardarEnMain, salio } from './registro.mjs';
import { registrarTurno } from './turnos.mjs';
import { fbPortada, portadaDe, repasarPortadas } from './portadas-red.mjs';
import { linkMedido, medirLinks, tieneLinkA } from './link-medido.mjs';
import { aplicar, aplicarInstagram, conDestino, motivoDe } from './motivo-link.mjs';
import { fechaBA, horaBA } from '../../src/lib/fechaBA.ts';

/** Pieza de la cola (content/social/cola/<pieza>.json): forma abierta, la valida validate.mjs. @typedef {Record<string, any>} Post */
/** Opciones de api(): token = Bearer, form = cuerpo urlencoded, json = cuerpo JSON. @typedef {{ method?: string, token?: string, form?: Record<string, any>, json?: any }} ApiOpts */

const SITE = 'https://www.chehagamos.com';
/** Base de la API de Instagram según el tipo de token (EAA… = Facebook Graph; IGAA… = Instagram Graph).
 * @param {string} [token]
 */
export const igBase = (token = '') => (token.startsWith('EAA') ? 'https://graph.facebook.com/v23.0' : 'https://graph.instagram.com');
const IG = igBase(process.env.IG_TOKEN);
const TT = 'https://open.tiktokapis.com';
const mode = process.argv[2] ?? 'dry-run';
const DRY = mode !== 'run';
const env = process.env;
/** Registro por red en main (registro.mjs, auditoría RED-01): solo el robot de GitHub empuja; una corrida a mano no. */
const EN_MAIN = !DRY && env.GITHUB_ACTIONS === 'true';
/**
 * @param {...any} a
 */
const log = (...a) => console.log(...a);
/**
 * @param {number} ms
 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/**
 * @param {any} f
 * @param {any} fallback
 */
const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);
/**
 * @param {any} f
 * @param {any} v
 */
const writeJson = (f, v) => {
  mkdirSync(f.replace(/\/[^/]+$/, ''), { recursive: true });
  writeFileSync(f, JSON.stringify(v, null, 2) + '\n');
};

/** Fecha y hora de Buenos Aires (UTC−3, sin horario de verano).
 * @param {any} [d]
 */
export function nowBA(d = new Date()) {
  return { date: fechaBA(d), time: horaBA(d) };
}

/** Minutos antes de la hora pedida en que ya se puede publicar. GitHub larga los turnos programados tarde (el 03/12/2026
 * el de las 19:30 arrancó 19:41): los turnos empiezan antes, en minutos impares (menos cargados), y el primero que
 * cae dentro de este margen publica. Así sale entre las 19:20 y las 19:30, no a las 19:45. */
export const EARLY_MIN = 10;

/** Threads no recupera turnos viejos: solo hasta THREADS_TARDE_MIN después de la hora pedida (así el primer turno con
 * credenciales no larga de golpe todas las piezas del día, y nunca sale un "para hoy" tarde). */
export const THREADS_TARDE_MIN = 60;
/**
 * @param {Post} post
 * @param {any} now
 */
export function threadsATiempo(post, now) {
  const [h, m] = post.publishAt.split(':').map(Number);
  const [nh, nm] = now.time.split(':').map(Number);
  return nh * 60 + nm - (h * 60 + m) <= THREADS_TARDE_MIN;
}

/** ¿Toca publicar? Desde EARLY_MIN minutos antes de la hora pedida (con 6 h de margen por si un turno falló) y si todavía no salió.
 * @param {Post} post
 * @param {any} published
 * @param {any} now
 */
export function isDue(post, published, now) {
  if (post.date !== now.date || published) return false;
  const [h, m] = post.publishAt.split(':').map(Number);
  const [nh, nm] = now.time.split(':').map(Number);
  const diff = nh * 60 + nm - (h * 60 + m);
  return diff >= -EARLY_MIN && diff <= 360;
}

/**
 * ¿A la pieza le queda alguna red por salir? Cuentan las redes del turno que dejan registro en content/social/publicado:
 * Instagram, TikTok, Facebook y YouTube (las que le tocan). Una red queda pendiente si no tiene registro (publicada u
 * omitida) y su turno no venció: todavía no llegó la hora o está dentro de las 6 h en que isDue la reintenta. Threads y
 * X no cuentan: tienen su propia ventana de una hora y su propio control de la agenda (prepararThreads, prepararX). Una
 * pieza mal armada cuenta como pendiente: el control completo dice qué le falta.
 * @param {Post} post
 * @param {any} [published]
 * @param {any} [now]
 */
export function quedaPorSalir(post, published = {}, now = nowBA()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post?.date ?? '') || !/^\d{2}:\d{2}$/.test(post?.publishAt ?? '')) return true;
  if (post.date !== now.date) return post.date > now.date;
  let redes;
  try {
    redes = { instagram: Boolean(post.instagram), tiktok: Boolean(post.tiktok), facebook: goesToFacebook(post), youtube: goesToYoutube(post) };
  } catch {
    return true;
  }
  const antesDeHora = post.publishAt > now.time;
  return Object.keys(redes).some((red) => redes[red] && (antesDeHora ? !published?.[red] : isDue(post, published?.[red], now)));
}

/**
 * Control de una pieza en el turno (auditoría RED-17, 09/12/2026). Lo que ya salió en todas sus redes no se vuelve a
 * validar: no queda nada que frenar, y la agenda y el pronóstico cambian durante el día. Si un curador sacaba un
 * evento a media tarde, la pieza ya publicada de las 12:30 ponía en rojo cada turno siguiente ("no pasa el control") y
 * llegaba una falsa alarma. Lo pendiente pasa el control completo. `ctx` va tal cual a validatePost (tests).
 * @param {Post} post
 * @param {any} published
 * @param {any} now
 * @param {any} [ctx]
 */
export function controlDelTurno(post, published, now, ctx = {}) {
  return quedaPorSalir(post, published, now) ? validatePost(post, ctx) : [];
}

/**
 * Video aprobado, solo mientras a la pieza le falte alguna red (25/12/2026). El capítulo de San Telmo ya estaba en
 * YouTube y su mp4 se había borrado, como pide docs/SERIE_BARRIOS.md: cada turno siguiente terminaba en rojo con «falta
 * el video». Terminada = todas sus redes, con Threads, tienen registro definitivo (`cerrada`). No mira la hora a
 * propósito: una pieza que no salió y venció sigue avisando que le faltaba el video.
 * @param {string} stem
 * @param {Post} post
 * @param {any} [published]
 * @param {any} [opciones]
 */
export function controlDeVideo(stem, post, published = {}, opciones = {}) {
  const leTocan = { instagram: Boolean(post.instagram), tiktok: Boolean(post.tiktok), facebook: goesToFacebook(post), youtube: goesToYoutube(post), threads: goesToThreads(post) };
  const redes = Object.entries(leTocan).filter(([, va]) => va).map(([red]) => red);
  if (redes.length && redes.every((red) => cerrada(published?.[red]))) return [];
  return problemasDeVideo(stem, post, opciones);
}

/**
 * @param {string} url
 * @param {ApiOpts} [opts]
 * @returns {Promise<any>}
 */
async function api(url, { method = 'GET', token, form, json } = {}) {
  /** @type {Record<string, string>} */ const headers = { Authorization: `Bearer ${token}` };
  let body;
  if (form) body = new URLSearchParams(form);
  if (json) {
    headers['Content-Type'] = 'application/json; charset=UTF-8';
    body = JSON.stringify(json);
  }
  const res = await fetch(url, { method, headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error?.code && data.error.code !== 'ok') {
    // Con el detalle de Meta (error_user_title, error_user_msg y subcódigo): el texto solo suele ser genérico.
    const msg = motivoMeta(data.error, res.status);
    const err = new Error(`${method} ${url.replace(/access_token=[^&]+/, 'access_token=***')} → ${msg}`);
    err.code = data.error?.code;
    throw err;
  }
  return data;
}

// ---------- Instagram ----------
const igReady = () => Boolean(env.IG_TOKEN && env.IG_USER_ID) && !igPausado();
/**
 * @param {any} path
 * @param {any} [opts]
 */
const ig = async (path, opts = {}) => {
  frenoEscrituraIg(opts.method);
  return api(`${IG}${path}`, { token: env.IG_TOKEN, ...opts });
};

/**
 * @param {Post} post
 * @param {any} images
 * @param {any} videoUrl
 * @param {any} [coverUrl]
 * @param {Record<string, any>} opts
 */
async function igPublish(post, images, videoUrl, coverUrl = null, { prueba = false } = {}) {
  // Los reels llevan música de licencia libre: la licencia pide el crédito en el texto.
  const music = postCredits(post, post.instagram.format === 'reel');
  const igCaption = aplicarInstagram(post.instagram.caption, post);
  const caption = music ? `${igCaption}\n\n${music}` : igCaption;
  let container;
  if (post.instagram.format === 'reel') {
    // Reel: Instagram baja el video desde el sitio (la API con inicio de sesión de Instagram solo acepta URL pública).
    // Reel de prueba (reels-prueba.mjs): solo para gente que no sigue la cuenta; pasa al perfil si rinde.
    container = await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form: { media_type: 'REELS', video_url: videoUrl, caption, share_to_feed: 'true', ...(coverUrl ? { cover_url: coverUrl } : { thumb_offset: '800' }), ...(prueba ? { trial_params: TRIAL_PARAMS } : {}) } });
  } else if (images.length > 1) {
    const children = [];
    for (const [i, url] of images.entries()) {
      /** @type {Record<string, any>} */ const form = { image_url: url, is_carousel_item: 'true' };
      if (post.instagram.alt?.[i]) form.alt_text = post.instagram.alt[i];
      children.push((await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form })).id);
    }
    container = await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form: { media_type: 'CAROUSEL', children: children.join(','), caption } });
  } else {
    /** @type {Record<string, any>} */ const form = { image_url: images[0], caption };
    if (post.instagram.alt?.[0]) form.alt_text = post.instagram.alt[0];
    container = await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form });
  }
  const id = await igFinish(container.id);
  // Ya está publicado: si el permalink no llega, igual vuelve el id (sin él no queda anotado y se repetiría).
  const permalink = await ig(`/${id}?fields=permalink`).then((r) => r.permalink ?? null, () => null);
  return conTextoFinal({ id, permalink, at: new Date().toISOString(), ...(prueba ? { prueba: true } : {}) }, caption, conDestino(post).link);
}

/** Espera a que Instagram procese el contenedor (los videos tardan hasta ~6 minutos) y lo publica.
 * @param {any} containerId
 */
async function igFinish(containerId) {
  for (let i = 0; ; i++) {
    const { status_code } = await ig(`/${containerId}?fields=status_code`);
    if (status_code === 'FINISHED') break;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`Instagram rechazó el contenedor (${status_code})`);
    if (i >= 36) throw new Error('Instagram no terminó de procesar el contenido a tiempo');
    await sleep(10000);
  }
  const { id } = await ig(`/${env.IG_USER_ID}/media_publish`, { method: 'POST', form: { creation_id: containerId } });
  return id;
}

/**
 * Historias de una pieza: UNA sola. Dueño, 09/12/2026: «Sólo tiene que subir a las historias la primer foto del
 * carrusel, no todas». En carrusel va la primera placa vertical (historia/01.jpg); en reel, el mismo video. Las piezas
 * que ya estaban armadas con 2 a 4 placas verticales también suben una sola.
 * @param {Record<string, any>} opts
 */
export function historiasDeLaPieza({ reel, videoUrl, archivos = [], base }) {
  if (reel) return [videoUrl];
  const primera = archivos.filter((/** @type {any} */ f) => f.endsWith('.jpg')).sort()[0];
  return primera ? [`${base}/${primera}`] : [];
}

/**
 * ¿Falta subir la historia de la pieza? (RED-25, 16/12/2026). Antes, un error pasajero de Instagram (el 12/12: "Object
 * with ID … does not exist") dejaba `stories` escrito y nunca se reintentaba. Ahora una historia con error se reintenta
 * en la corrida siguiente: hasta 3 intentos en total y dentro de las 3 h del último error (después ya no es del día).
 * @param {any} stories lo anotado en publicado/ (`{ ids, at }` o `{ error, at, intentos? }`)
 * @param {Date} now
 */
export function historiaPendiente(stories, now) {
  if (!stories) return true;
  if (!stories.error) return false;
  const intentos = stories.intentos ?? 1;
  const desde = now.getTime() - new Date(stories.at).getTime();
  return intentos < 3 && Number.isFinite(desde) && desde < 3 * 3600_000;
}

/** Sube las historias que le pasan, en orden (hoy, una por pieza: ver historiasDeLaPieza).
 * @param {any} urls
 * @param {any} isVideo
 */
async function igStories(urls, isVideo) {
  const ids = [];
  for (const url of urls) {
    const form = isVideo ? { media_type: 'STORIES', video_url: url } : { media_type: 'STORIES', image_url: url };
    const container = await ig(`/${env.IG_USER_ID}/media`, { method: 'POST', form });
    ids.push(await igFinish(container.id));
  }
  return { ids, at: new Date().toISOString() };
}

/** Datos para que el agente aprenda: cuenta, últimas publicaciones con métricas y comentarios (sin nombres de usuario). */
async function igSync({ propios = true, cuantas = 20, cuenta = env.IG_USER_ID } = {}) {
  const account = await ig(`/${cuenta}?fields=followers_count,follows_count,media_count`);
  const { data: media = [] } = await ig(`/${cuenta}/media?fields=id,caption,media_type,timestamp,permalink,like_count,comments_count&limit=${cuantas}`);
  for (const m of media) {
    try {
      // Sonda real del 18/12/2026 (content/social/meta-sonda.json): en reels Meta NO da follows, profile_visits ni
      // impressions (esta última ya no existe: la reemplazó views). Sí da vistas, alcance, interacciones y tiempo visto.
      const reel = m.media_type === 'VIDEO';
      const met = `reach,views,saved,shares,total_interactions${reel ? ',ig_reels_avg_watch_time,ig_reels_video_view_total_time' : ''}`;
      const { data } = await ig(`/${m.id}/insights?metric=${met}`);
      m.insights = Object.fromEntries(data.map((/** @type {any} */ x) => [x.name, x.values?.[0]?.value ?? x.total_value?.value ?? null]));
      // Seguidores nuevos por pieza: Meta solo los da en posts de feed (no reels). Pedido aparte para que no tape lo de arriba.
      if (!reel) {
        try {
          const { data: seg = [] } = await ig(`/${m.id}/insights?metric=follows,profile_visits`);
          for (const x of seg) m.insights[x.name] = x.values?.[0]?.value ?? x.total_value?.value ?? null;
        } catch {
          /* sin follows para esta pieza: el aprendizaje reparte el aumento del día según el alcance */
        }
      }
    } catch (e) {
      m.insights = { error: String(e.message).slice(0, 120) };
    }
    if (propios && m.comments_count > 0) {
      const { data: comments = [] } = await ig(`/${m.id}/comments?fields=id,text,timestamp,replies{id,from}&limit=50`);
      // Sin nombre de usuario: no guardamos datos personales. Solo si ya respondimos nosotros.
      m.comments = comments.map((/** @type {any} */ c) => ({
        id: c.id,
        text: c.text,
        timestamp: c.timestamp,
        answered: (c.replies?.data ?? []).some((/** @type {any} */ r) => r.from?.id === env.IG_USER_ID),
      }));
    }
    m.caption = m.caption?.slice(0, 160);
  }
  // Los reels de prueba no siempre aparecen en la lista del perfil: se piden por id para poder compararlos.
  const vistos = new Set(media.map((/** @type {any} */ m) => m.id));
  for (const id of propios ? idsDePrueba() : []) {
    if (vistos.has(id)) {
      media.find((/** @type {any} */ m) => m.id === id).prueba = true;
      continue;
    }
    try {
      const m = await ig(`/${id}?fields=id,media_type,timestamp,permalink,like_count,comments_count`);
      const { data } = await ig(`/${id}/insights?metric=reach,views,saved,shares,total_interactions`);
      media.push({ ...m, prueba: true, insights: Object.fromEntries(data.map((/** @type {any} */ x) => [x.name, x.values?.[0]?.value ?? x.total_value?.value ?? null])) });
    } catch {
      /* borrado o sin permiso: queda fuera de la comparación */
    }
  }
  return { fetchedAt: new Date().toISOString(), account, media };
}

/** Cuenta que se sube a mano: baja los números de sus reels, solo lectura (dueño, 28/12/2026). Un error no frena a las otras redes. */
async function igLeerManual() {
  const manual = leerManual() ?? { cuenta: '@chehagamos.ba', desde: '2026-12-25' };
  const at = new Date().toISOString();
  let idCuenta = idConocido(env, manual);
  try {
    idCuenta ??= idDeLaPagina(await ig(`/${env.FB_PAGE_ID}?fields=instagram_business_account{id,username}`));
    const dir = 'content/social/cola';
    const cola = readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d.*\.json$/.test(f)).map((f) => ({ stem: f.slice(0, -5), post: readJson(`${dir}/${f}`, {}) }));
    const { sinPieza, ...lectura } = lecturaDeApi(await igSync({ propios: false, cuantas: 50, cuenta: idCuenta }), cola, at);
    writeJson(RUTA_MANUAL, { ...sumarLectura(manual, lectura), idCuenta, apiAt: at, apiError: null, sinPieza });
    return `Instagram: ${lectura.piezas.length} reels leídos, ${sinPieza.length} sin pieza (solo lectura; se sube a mano)`;
  } catch (e) {
    const apiError = String(e.message).slice(0, 160);
    writeJson(RUTA_MANUAL, { ...manual, idCuenta, apiAt: at, apiError });
    return `Aviso: Instagram no dejó leer las métricas (${apiError})`;
  }
}

/**
 * @param {any} state
 */
async function igRefreshIfOld(state) {
  // El token largo dura 60 días; se renueva cada 7. El nuevo se guarda en GitHub Secrets si hay GH_SECRETS_TOKEN.
  // El token de usuario del sistema (EAA…) no vence: no hay nada que renovar.
  if (env.IG_TOKEN?.startsWith('EAA')) return null;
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

/**
 * TikTok tiene dos modos:
 * - 'bandeja' (por defecto): la publicación llega lista a la bandeja de TikTok de la cuenta (fotos + título + texto +
 *   música automática) y el dueño solo toca "Publicar". Sale pública.
 * - 'directo' (TIKTOK_MODE=directo y las credenciales de la App para empresas): se publica sola por la Accounts API de
 *   TikTok API for Business (tiktok-empresa.mjs). La auditoría de Direct Post de developers.tiktok.com no aprueba
 *   herramientas para las cuentas propias (docs/TIKTOK_AUDITORIA.md): por eso ese camino ya no está.
 * En bandeja, las fotos llegan con título, texto y hashtags cargados. El video llega SIN texto (TikTok no deja
 * precargarlo por API). Por eso el video se arma para entenderse solo: el dueño lo publica tal cual (si quiere sumar
 * texto, lo tiene en www.chehagamos.com/redes/p/textos).
 */

/**
 * TikTok deja hasta 5 envíos a la bandeja sin publicar en 24 h (spam_risk_too_many_pending_share). Si se llena, el
 * aviso dice qué hacer; el turno siguiente lo reintenta solo (dentro de las 6 h de margen).
 * @param {any} e
 */
export function ttMotivo(e) {
  if (e?.code === 'spam_risk_too_many_pending_share')
    return 'la bandeja de TikTok tiene 5 publicaciones sin publicar (tope de TikTok en 24 h): publicalas desde la notificación y el turno siguiente reintenta';
  return e?.message ?? String(e);
}

/**
 * Estado del envío a la bandeja (dueño, 11/12/2026: "no tengo el video en TikTok"). Que TikTok acepte el envío no
 * quiere decir que haya bajado el video: lo baja después y puede fallar. Se consulta hasta que deja de procesar
 * (≤ 2 min) y se anota; SEND_TO_USER_INBOX = llegó a la notificación de la bandeja, FAILED trae el motivo.
 * @param {any} publishId
 * @param {string} token
 * @param {Record<string, any>} opts
 */
export async function ttEstado(publishId, token, { intentos = 12, espera = 10_000, pedir = api } = {}) {
  let ultimo = { status: 'SIN_DATO' };
  for (let i = 0; i < intentos; i++) {
    try {
      const { data } = await pedir(`${TT}/v2/post/publish/status/fetch/`, { method: 'POST', token, json: { publish_id: publishId } });
      ultimo = { status: data?.status ?? 'SIN_DATO', ...(data?.fail_reason ? { fail_reason: data.fail_reason } : {}) };
      if (!String(ultimo.status).startsWith('PROCESSING')) return ultimo;
    } catch (e) {
      ultimo = { status: 'SIN_DATO', error: String(e.message).slice(0, 160) };
    }
    if (i < intentos - 1) await new Promise((r) => setTimeout(r, espera));
  }
  return ultimo;
}

/**
 * Envíos a la bandeja que quedaron sin estado final (dueño, 28/12/2026: "No veo el contenido en la bandeja de entrada de
 * TikTok"): TikTok puede seguir procesando después de los 2 min de ttEstado. Cada corrida los vuelve a mirar por 24 h.
 * @param {{ stem: string, pub: any }[]} registros
 * @param {number} ahora
 * @returns {{ stem: string, pub: any }[]}
 */
export function ttSinConfirmar(registros, ahora) {
  return registros.filter(({ pub }) => {
    const t = pub?.tiktok;
    if (t?.mode !== 'bandeja' || !t.publish_id) return false;
    const edad = ahora - Date.parse(t.at);
    return edad >= 0 && edad <= 24 * 3_600_000 && (t.estado === 'SIN_DATO' || String(t.estado ?? '').startsWith('PROCESSING'));
  });
}

/**
 * @param {Post} post
 * @param {any} images
 * @param {string} token
 * @param {any} videoUrl
 */
async function ttPublish(post, images, token, videoUrl) {
  if (post.tiktok.format === 'video') {
    // El mismo video del reel: TikTok lo baja del sitio (dominio verificado).
    const { data } = await api(`${TT}/v2/post/publish/inbox/video/init/`, {
      method: 'POST',
      token,
      json: { source_info: { source: 'PULL_FROM_URL', video_url: videoUrl } },
    });
    return { publish_id: data.publish_id, mode: 'bandeja', format: 'video', at: new Date().toISOString() };
  }
  const { data } = await api(`${TT}/v2/post/publish/content/init/`, {
    method: 'POST',
    token,
    json: {
      post_info: { title: post.tiktok.title, description: post.tiktok.caption },
      source_info: { source: 'PULL_FROM_URL', photo_cover_index: 0, photo_images: images },
      post_mode: 'MEDIA_UPLOAD',
      media_type: 'PHOTO',
    },
  });
  return { publish_id: data.publish_id, mode: 'bandeja', format: 'photo', at: new Date().toISOString() };
}

/** Token de la Content Posting API (bandeja y métricas). Si TikTok rota el refresh token, el workflow lo guarda. */
async function ttTokenGuardado() {
  const tok = await ttToken();
  if (tok.refresh_token && tok.refresh_token !== env.TIKTOK_REFRESH_TOKEN)
    writeFileSync(process.env.RUNNER_TEMP ? `${process.env.RUNNER_TEMP}/tt_refresh` : '.tt_refresh.tmp', tok.refresh_token, { mode: 0o600 });
  return tok;
}

/** Token de TikTok para empresas (modo directo). Igual que arriba: si cambia el refresh token, se guarda. */
async function ttEmpresaTokenGuardado() {
  const tok = await empresaToken(env);
  if (tok.refresh_token && tok.refresh_token !== env.TIKTOK_EMPRESA_REFRESH_TOKEN)
    writeFileSync(process.env.RUNNER_TEMP ? `${process.env.RUNNER_TEMP}/tt_empresa_refresh` : '.tt_empresa_refresh.tmp', tok.refresh_token, { mode: 0o600 });
  return tok;
}

/**
 * @param {string} token
 */
async function ttSync(token) {
  try {
    const { data } = await api(`${TT}/v2/video/list/?fields=id,title,create_time,share_url,view_count,like_count,comment_count,share_count`, {
      method: 'POST',
      token,
      json: { max_count: 20 },
    });
    const account = await api(`${TT}/v2/user/info/?fields=follower_count,following_count,likes_count,video_count`, { token })
      .then((r) => r.data?.user ?? null)
      .catch(() => null);
    return { fetchedAt: new Date().toISOString(), account, videos: data.videos ?? [] };
  } catch (e) {
    return { fetchedAt: new Date().toISOString(), error: String(e.message).slice(0, 160) };
  }
}

// ---------- Facebook (página) ----------
// FB_PAGE_ID + FB_TOKEN: token de usuario del sistema (no vence) con la página asignada y permisos pages_manage_posts,
// pages_read_engagement, pages_show_list y read_insights. Con ese token se pide el de la página. Si FB_TOKEN ya es el
// token de la página, se usa directo.
const FB = 'https://graph.facebook.com/v23.0';
const fbReady = () => Boolean(env.FB_PAGE_ID && env.FB_TOKEN);

/**
 * Link medido de Facebook, limpio a la vista: https://www.chehagamos.com/fb/<ruta>. El sitio lo lleva con 302 a la ruta
 * con utm_source=facebook, utm_medium=social y utm_campaign=pagina (link-medido.mjs y functions/_middleware.ts).
 * @param {any} link
 */
export const facebookLink = (link) => linkMedido(link, 'facebook');

/** Texto del post de Facebook: el de Instagram sin "link en la bio" (acá el link se clica) más el link medido.
 * @param {Post} post
 */
export function fbText(post) {
  // Buenas prácticas (08/12/2026): en Facebook rinden hasta 3 hashtags; los de más (los de Instagram) se sacan.
  // Y el gancho (primera oración) va en su propio renglón para que se lea antes del "Ver más".
  const base = ganchoAparte(recortarHashtags((post.facebook?.text ?? post.instagram?.caption ?? post.tiktok?.caption ?? '').replace(/\s*\(link en la bio\)/gi, ''), SPECS.facebook.hashtags[1]), SPECS.facebook.visible);
  const music = postCredits(post, post.instagram?.format === 'reel');
  // Dueño, 09/12/2026 («quedan horribles las utms»): todo link al sitio se lee corto y medido, y el del plan va una sola
  // vez. El texto de la cola ya suele traerlo: hasta hoy salía dos veces, uno sin medir y otro con la UTM a la vista.
  // Prueba P4 (motivo-link.mjs): el link va a la página exacta y el cierre dice qué hay del otro lado, no "Más:" a secas.
  const destino = conDestino(post);
  const baseExacta = aplicar(base, post);
  // Pieza del dueño (11/12/2026): su texto tal cual, sin sumar otro link.
  const plan = !post.piezaDelDueno && destino.link && !tieneLinkA(baseExacta, destino.link) ? `${motivoDe(post) ?? 'Todo el plan:'} ${facebookLink(destino.link)}` : '';
  return [medirLinks(baseExacta, 'facebook'), plan, music ?? ''].filter(Boolean).join('\n\n');
}

/** Modo de Threads de la pieza (dueño, 15/12/2026: «subí el vídeo a Threads también horizontal… lo voy a fijar»): una
 * pieza del dueño con "threads": { "video": true } sube su video (public/redes/v/<stem>.mp4) aunque el modo general
 * sea texto. El resto sigue con THREADS_MODE.
 * @param {any} post
 */
export const thModoDe = (post) => (post?.piezaDelDueno && post.threads?.video === true ? 'video' : thMode());
/** ¿Va a Facebook? Todo lo que va a Instagram, salvo "facebook": { "skip": true }.
 * @param {Post} post
 */
export const goesToFacebook = (post) => Boolean(post.instagram) && !post.facebook?.skip;

const FB_DELETE = 'content/social/borrar-facebook.json';

async function fbPageToken() {
  try {
    const { access_token } = await api(`${FB}/${env.FB_PAGE_ID}?fields=access_token`, { token: env.FB_TOKEN });
    return access_token ?? env.FB_TOKEN;
  } catch {
    return env.FB_TOKEN;
  }
}

/** Reel (si hay video) o post con las placas.
 * @param {Post} post
 * @param {any} images
 * @param {any} videoUrl
 * @param {string} token
 */
async function fbPublish(post, images, videoUrl, token) {
  const text = fbText(post);
  const video = post.instagram?.format === 'reel' || post.tiktok?.format === 'video';
  if (video) {
    const start = await api(`${FB}/${env.FB_PAGE_ID}/video_reels`, { method: 'POST', token, json: { upload_phase: 'start' } });
    const up = await fetch(`https://rupload.facebook.com/video-upload/v23.0/${start.video_id}`, { method: 'POST', headers: { Authorization: `OAuth ${token}`, file_url: videoUrl } });
    const upData = await up.json().catch(() => ({}));
    if (!up.ok || upData.success === false) throw new Error(`Facebook no bajó el video: ${upData.debug_info?.message ?? motivoMeta(upData.error, up.status)}`);
    // La portada va después, en el repaso del final de la corrida (portadas-red.mjs): por eso sale con "portada: false".
    await api(`${FB}/${env.FB_PAGE_ID}/video_reels`, { method: 'POST', token, json: { upload_phase: 'finish', video_id: start.video_id, video_state: 'PUBLISHED', description: text } });
    return conTextoFinal({ id: start.video_id, url: `https://www.facebook.com/reel/${start.video_id}`, format: 'reel', at: new Date().toISOString(), portada: false }, text);
  }
  // Fotos: se suben sin publicar y se publican juntas en un solo post.
  const media = [];
  for (const url of images.slice(0, 10)) {
    const { id } = await api(`${FB}/${env.FB_PAGE_ID}/photos`, { method: 'POST', token, json: { url, published: false } });
    media.push({ media_fbid: id });
  }
  const { id } = await api(`${FB}/${env.FB_PAGE_ID}/feed`, { method: 'POST', token, json: { message: text, attached_media: media } });
  return conTextoFinal({ id, url: `https://www.facebook.com/${id}`, format: 'fotos', at: new Date().toISOString() }, text);
}

/** Datos para el equipo: seguidores y últimos posts con reacciones, comentarios y compartidos (sin datos de personas).
 * @param {string} token
 */
async function fbSync(token) {
  try {
    const page = await api(`${FB}/${env.FB_PAGE_ID}?fields=followers_count,fan_count`, { token });
    // Con reacciones y comentarios si Meta lo permite; si no (falta un permiso), al menos la lista de posts.
    const base = `${FB}/${env.FB_PAGE_ID}/posts?limit=20&fields=id,created_time,permalink_url,message`;
    /** @type {any[]} */ let posts = [];
    let warning;
    try {
      ({ data: posts = [] } = await api(`${base},shares,reactions.summary(true).limit(0),comments.summary(true).limit(0)`, { token }));
    } catch (e) {
      warning = metaReason(e);
      ({ data: posts = [] } = await api(base, { token }));
    }
    // Los comentarios de cada post (texto y si ya respondimos): para que el equipo conteste. Sin nombres de personas.
    const commentsOf = async (/** @type {any} */ id) => {
      try {
        const { data = [] } = await api(`${FB}/${id}/comments?fields=id,message,created_time,comments.limit(20){from}&limit=50`, { token });
        return data.map((/** @type {any} */ c) => ({
          id: c.id,
          text: c.message,
          at: c.created_time,
          answered: (c.comments?.data ?? []).some((/** @type {any} */ r) => r.from?.id === env.FB_PAGE_ID),
        }));
      } catch {
        return undefined;
      }
    };
    const out = [];
    for (const p of posts) {
      const n = p.comments?.summary?.total_count ?? 0;
      out.push({
        id: p.id,
        createdAt: p.created_time,
        url: p.permalink_url,
        text: p.message?.slice(0, 160),
        reactions: p.reactions?.summary?.total_count ?? 0,
        comments: n,
        shares: p.shares?.count ?? 0,
        ...(n > 0 ? { commentList: await commentsOf(p.id) } : {}),
      });
    }
    return {
      fetchedAt: new Date().toISOString(),
      ...(warning ? { warning: `sin reacciones ni comentarios: ${warning}` } : {}),
      account: { followers: page.followers_count ?? null, likes: page.fan_count ?? null },
      posts: out,
    };
  } catch (e) {
    return { fetchedAt: new Date().toISOString(), error: metaReason(e) };
  }
}

/** El motivo que da Meta (lo que sigue a la flecha), no la URL: así se lee en los datos.
 * @param {any} e
 */
export const metaReason = (e) => String(e?.message ?? e).split(' → ').pop().slice(0, 200);

// ---------- YouTube ----------
const YT = 'https://www.googleapis.com';
const ytReady = () => Boolean(env.YT_CLIENT_ID && env.YT_CLIENT_SECRET && env.YT_REFRESH_TOKEN);

/** Huella de la pieza en YouTube (auditoría RED-01, 09/12/2026): una etiqueta que no se ve, con el nombre de la pieza.
 * Antes de subir, el robot la busca en el canal y, si ya está, no sube otro igual. */
const HUELLA = 'chehagamos-';
/**
 * @param {any} stem
 */
export const huellaYoutube = (stem) => `${HUELLA}${stem}`;

/** Datos del Short: título (con #Shorts), descripción con link medido, categoría Viajes y eventos, idioma, no es para
 * niños y, si se sabe la pieza, su huella entre las etiquetas.
 * @param {Post} post
 * @param {any} [privacy]
 * @param {any} [stem]
 */
export function ytMetadata(post, privacy = 'public', stem = null) {
  const yt = youtubeText(post);
  if (!yt) return null;
  return {
    snippet: { title: yt.title.slice(0, 100), description: yt.description.slice(0, 4900), categoryId: '19', defaultLanguage: 'es-419', defaultAudioLanguage: 'es-419', tags: ['Buenos Aires', 'qué hacer en Buenos Aires', 'Che hagamos', ...(stem ? [huellaYoutube(stem)] : [])] },
    status: ytProgramada(post)
      ? { privacyStatus: 'private', publishAt: ytProgramada(post), selfDeclaredMadeForKids: false, containsSyntheticMedia: false }
      : { privacyStatus: ['public', 'unlisted', 'private'].includes(privacy) ? privacy : 'public', selfDeclaredMadeForKids: false, containsSyntheticMedia: false },
  };
}

/** ¿Va a YouTube? Toda publicación con video, salvo que pida "youtube": { "skip": true }.
 * @param {Post} post
 */
export const goesToYoutube = (post) => Boolean(ytMetadata(post)) && !post.youtube?.skip;

async function ytToken() {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: 'refresh_token' }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`Google no renovó el acceso a YouTube: ${data.error_description ?? data.error ?? res.status}`);
  return data.access_token;
}

/** Miniatura del video (thumbnails.set, 50 unidades de cuota).
 * @param {any} videoId
 * @param {any} file
 * @param {string} token
 */
async function ytThumbnail(videoId, file, token) {
  const res = await fetch(`${YT}/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/jpeg' }, body: readFileSync(file) });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message ?? String(res.status));
  }
}

/** La miniatura de la pieza en YouTube: el largo trae la suya (youtube.miniatura, jpg); el Short usa la portada de la
 * grilla. Null si el largo no trae una válida.
 * @param {any} post
 * @param {string} stem
 */
export const ytMiniatura = (post, stem) => {
  if (!ytNormal(post)) return portadaDe(stem);
  return /^(public|content)\/[a-z0-9/_-]+\.jpg$/.test(post.youtube.miniatura ?? '') ? post.youtube.miniatura : null;
};

/** Listas de YouTube, una por serie del hilo del día (dueño, 06/12/2026: "que las haga YouTube"): el robot las crea si
 *  faltan y suma cada video a la de su serie. */
const DESCRIPCION_LISTA = {
  'finde-en-caba': 'Planes para el finde y los feriados en Buenos Aires, curados y verificados. Más en chehagamos.com',
  'radar-de-barrio': 'Un barrio de Buenos Aires por vez: qué hacer cerca, curado y verificado. Más en chehagamos.com',
  'sin-auto': 'Recorridos a pie por los barrios de Buenos Aires, sin auto. Más en chehagamos.com',
};
/** Listas propias de los largos, aparte de las del hilo (dueño, 25/12/2026: un mini documental por barrio los viernes,
 *  «armamos una playlist aparte»). La pieza la pide con "youtube": { "lista": "<clave>" }. */
const LISTAS_LARGOS = /** @type {Record<string, { titulo: string, descripcion: string }>} */ ({
  'barrio-por-barrio': { titulo: 'Buenos Aires, barrio por barrio', descripcion: 'Mini documentales de los barrios de Buenos Aires: su historia y qué hacer hoy. Un barrio nuevo cada tres días. Más en chehagamos.com' },
});
/** Título y descripción de la lista de una serie (null si la serie no existe).
 * @param {any} serie
 */
export function listaYoutube(serie) {
  if (Object.hasOwn(LISTAS_LARGOS, serie)) return LISTAS_LARGOS[serie];
  return /** @type {Record<string, string>} */ (SERIES)[serie] ? { titulo: /** @type {Record<string, string>} */ (SERIES)[serie], descripcion: /** @type {Record<string, string>} */ (DESCRIPCION_LISTA)[serie] } : null;
}
/** Serie de la pieza para YouTube: la lista propia que pida un largo; si no, la del hilo, si ya se calculó; si no, la de la pieza.
 * @param {Post} post
 */
export const serieYoutube = (post) => (post.youtube?.formato === 'normal' ? post.youtube.lista : null) ?? post.hilo?.serie ?? serieDe(post);

/** Id de la lista de la serie: la busca en el canal (1 unidad) y, si no está, la crea pública (50 unidades).
 * @param {any} serie
 * @param {string} token
 */
async function ytLista(serie, token) {
  const lista = listaYoutube(serie);
  if (!lista) return null;
  const { items = [] } = await api(`${YT}/youtube/v3/playlists?part=snippet&mine=true&maxResults=50`, { token });
  const ya = items.find((/** @type {any} */ it) => it.snippet?.title === lista.titulo);
  if (ya) return ya.id;
  const nueva = await api(`${YT}/youtube/v3/playlists?part=snippet,status`, {
    method: 'POST',
    token,
    json: { snippet: { title: lista.titulo, description: lista.descripcion, defaultLanguage: 'es-419' }, status: { privacyStatus: 'public' } },
  });
  return nueva.id;
}

/** Suma el video a la lista de su serie (50 unidades). Devuelve el título de la lista.
 * @param {Post} post
 * @param {any} videoId
 * @param {string} token
 */
async function ytSumarALista(post, videoId, token) {
  const serie = serieYoutube(post);
  const playlistId = await ytLista(serie, token);
  if (!playlistId) return null;
  await api(`${YT}/youtube/v3/playlistItems?part=snippet`, { method: 'POST', token, json: { snippet: { playlistId, resourceId: { kind: 'youtube#video', videoId } } } });
  return listaYoutube(serie)?.titulo ?? null;
}

/** Subida reanudable (2 pedidos): primero los datos, después el archivo entero. videos.insert tiene su propio cupo de
 * 100 subidas por día (no sale de las 10.000 unidades de datos). Lleva la huella de la pieza entre las etiquetas.
 * @param {any} meta
 * @param {any} largo
 * @param {string} token
 */
const ytPedirSubida = (meta, largo, token) =>
  fetch(`${YT}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(largo), 'X-Upload-Content-Type': 'video/mp4' },
    body: JSON.stringify(meta),
  });
/**
 * @param {any} res
 */
const ytMotivo = async (res) => (await res.json().catch(() => ({}))).error?.message ?? res.status;

/** YouTube normal (dueño, 11/12/2026: «que suba todo a YouTube, no solamente Shorts»): una pieza del dueño puede
 * pedir "youtube": { "formato": "normal", "video": "public/redes/v/<nombre>.mp4" } (16:9, con su sello); si no, el
 * Short de siempre con el video de la pieza.
 * @param {Post} post
 */
export const ytNormal = (post) => Boolean(post?.piezaDelDueno && post.youtube?.formato === 'normal' && YT_NORMAL_VIDEO.test(post.youtube.video ?? ''));
/** Dónde puede estar el 16:9: junto a los videos del sitio o, si pesa más de lo que acepta Cloudflare (25 MiB), en
 * content/youtube/ (fuera del sitio). Los largos semanales (formato 15, dueño 14/12/2026) van ahí. */
export const YT_NORMAL_VIDEO = /^(public\/redes\/v|content\/youtube)\/[a-z0-9-]+\.mp4$/;
/** Hora de salida programada en YouTube (dueño, 14/12/2026: «Programa este contenido para el viernes a las 9am»): la
 * pieza sube antes como privada con "youtube": { "programar": "HH:MM" } y YouTube la hace pública a esa hora (Buenos
 * Aires, UTC−3) del día de la pieza. Sin "programar", sale pública al subir.
 * @param {Post} post
 * @param {number} [ahora]
 */
export const ytProgramada = (post, ahora = Date.now()) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post?.date ?? '') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(post?.youtube?.programar ?? '')) return null;
  const iso = new Date(`${post.date}T${post.youtube.programar}:00-03:00`).toISOString();
  // Si el turno corrió tarde y la hora ya pasó, sale pública al subir (YouTube rechaza un publishAt en el pasado).
  return Date.parse(iso) > ahora + 60_000 ? iso : null;
};
/**
 * @param {Post} post
 * @param {any} videoFile
 */
export const ytArchivo = (post, videoFile) => (ytNormal(post) ? post.youtube.video : videoFile);
/**
 * Un corte de video por red (dueño 19/12/2026): TikTok usa `<stem>.tiktok.mp4` y YouTube Shorts `<stem>.youtube.mp4` si
 * existen y se pueden abrir; si no (o en las demás redes), el video de siempre. Nunca frena un turno por falta de corte.
 * @param {string} stem
 * @param {string} red
 * @param {{ existe?: (f: string) => boolean, site?: string }} [o]
 * @returns {{ url: string, file: string, corte: 'tiktok' | 'youtube' | 'principal' }}
 */
export function videoDeRed(stem, red, { existe = mp4Sano, site = SITE } = {}) {
  const corte = red === 'tiktok' || red === 'youtube' ? red : null;
  if (corte && existe(`public/redes/v/${stem}.${corte}.mp4`)) return { url: `${site}/redes/v/${stem}.${corte}.mp4`, file: `public/redes/v/${stem}.${corte}.mp4`, corte };
  return { url: `${site}/redes/v/${stem}.mp4`, file: `public/redes/v/${stem}.mp4`, corte: 'principal' };
}
/**
 * @param {Post} post
 * @param {any} id
 */
export const ytUrl = (post, id) => (ytNormal(post) ? `https://www.youtube.com/watch?v=${id}` : `https://www.youtube.com/shorts/${id}`);

/**
 * @param {Post} post
 * @param {any} videoFile
 * @param {string} token
 * @param {any} stem
 */
export async function ytUpload(post, videoFile, token, stem) {
  const bytes = readFileSync(videoFile);
  const pedida = env.YT_PRIVACY || 'public';
  let meta = ytMetadata(post, pedida, stem);
  let init = await ytPedirSubida(meta, bytes.length, token);
  // 09/12/2026: las dos primeras corridas con la huella no subieron y el motivo quedó en un log que pide admin. Si
  // YouTube rechaza el pedido con la huella, se pide una vez más sin ella: la pieza sale igual (el control de
  // duplicados sigue por título) y el rechazo queda en `sinHuella`, a la vista en el resumen del turno.
  let sinHuella = null;
  if (!init.ok && stem) {
    sinHuella = String(await ytMotivo(init));
    if (esCuotaYoutube(sinHuella)) throw new Error(`YouTube no aceptó el pedido de subida: ${sinHuella}`);
    meta = ytMetadata(post, pedida, null);
    init = await ytPedirSubida(meta, bytes.length, token);
  }
  const location = init.headers.get('location');
  if (!init.ok || !location) throw new Error(`YouTube no aceptó el pedido de subida: ${await ytMotivo(init)}${sinHuella ? ` (con la huella: ${sinHuella})` : ''}`);
  const put = await fetch(location, { method: 'PUT', headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(bytes.length) }, body: bytes });
  const data = await put.json().catch(() => ({}));
  if (!put.ok || !data.id) throw new Error(`YouTube no aceptó el video: ${data.error?.message ?? put.status}`);
  // Hasta que YouTube aprueba la auditoría del proyecto, lo subido por API queda privado y bloqueado: se mira cómo quedó.
  const requested = meta.status.privacyStatus;
  const check = await api(`${YT}/youtube/v3/videos?part=status&id=${data.id}`, { token }).catch(() => null);
  const privacy = check?.items?.[0]?.status?.privacyStatus ?? data.status?.privacyStatus ?? requested;
  return { id: data.id, url: ytUrl(post, data.id), privacy, requested, locked: privacy !== requested, at: new Date().toISOString(), ...(sinHuella ? { sinHuella } : {}) };
}

/** Tope de subidas por día. Causa raíz de "en YouTube no sale" (dueño, 07/12/2026 noche): el código creía que cada
 * subida costaba 1.600 unidades de las 10.000 diarias y se frenaba en 5 (primero las de ayer, después 5 turnos), así
 * que 3 de cada 8 piezas nunca llegaban y el resto salía 10 a 27 h tarde. Google hoy le da a videos.insert su propio
 * cupo: 100 subidas por día a 1 unidad cada una (developers.google.com/youtube/v3/determine_quota_cost); miniatura y
 * lista (50 + 50) salen de las 10.000. 12 cubre las piezas del día con margen y deja de sobra la cuota de datos. */
export const YT_DAILY = 12;
/** Subidas ATRASADAS por corrida (cada una tarda): la pieza en hora nunca espera; lo que quedó atrás (una falla, un
 * video que tardó) se pone al día de a YT_POR_CORRIDA, para no demorar el turno. */
export const YT_POR_CORRIDA = 3;
/** Minutos desde la hora pedida de la pieza (negativo = antes).
 * @param {Post} post
 * @param {any} now
 */
export function minutosDesde(post, now) {
  const [h, m] = post.publishAt.split(':').map(Number);
  const [nh, nm] = now.time.split(':').map(Number);
  return nh * 60 + nm - (h * 60 + m);
}
/**
 * ¿Sube a YouTube en esta corrida? (auditoría RED-02, 09/12/2026: 6 de 46 Shorts en hora, porque YouTube iba al final,
 * en otra vuelta, y esperaba a que la pieza saliera antes en otra red). Ahora es una red más del turno, dentro del mismo
 * bucle: mismo isDue que las otras (desde 10 min antes hasta 6 h después, una sola vez, nunca de otro día).
 * null = no le toca; { sube: false, motivo, falla? } = le toca pero no puede; { sube: true, atrasada }.
 * @param {Post} post
 * @param {any} published
 * @param {any} now
 * @param {Record<string, any>} opts
 */
export function decidirYoutube(post, published, now, { hayVideo = true, atrasadasEnCorrida = 0, quedanHoy = YT_DAILY, esperandoAuditoria = false, reintento = false } = {}) {
  // Reintento (12/12/2026): la ventana de 6 h ya pasó; igual se respeta la cuota, el video y la auditoría. Siempre cuenta como atrasada.
  if (!goesToYoutube(post) || (reintento ? cerrada(published?.youtube) : !isDue(post, published?.youtube, now))) return null;
  if (esperandoAuditoria) return { sube: false, motivo: 'espera la auditoría de YouTube (lo subido queda privado)' };
  if (quedanHoy <= 0) return { sube: false, motivo: `tope diario de ${YT_DAILY} subidas alcanzado` };
  if (!hayVideo) return { sube: false, falla: true, motivo: 'falta el video del día' };
  const atrasada = reintento || minutosDesde(post, now) > EARLY_MIN;
  if (atrasada && atrasadasEnCorrida >= YT_POR_CORRIDA) return { sube: false, motivo: `atrasada: se pone al día en la corrida siguiente (de a ${YT_POR_CORRIDA})` };
  return { sube: true, atrasada };
}
/** ¿YouTube cortó por cuota o por el tope de subidas del canal? Entonces no se insiste en esta corrida (se reintenta en
 * la próxima). El tope del canal (09/12/2026, ~10 Shorts en 24 h) llega con el mensaje "The user has exceeded the number
 * of videos they may upload" (motivo uploadLimitExceeded).
 * @param {any} [msg]
 */
export const esCuotaYoutube = (msg = '') => /quota|uploadLimitExceeded|rateLimitExceeded|exceeded the number of videos/i.test(msg);
/**
 * @param {any} [msg]
 */
export const esTopeDelCanal = (msg = '') => /uploadLimitExceeded|exceeded the number of videos/i.test(msg);
/**
 * ¿La pieza se quedó sin YouTube? Salió en otra red, iba a YouTube, no tiene registro de YouTube (ni subida ni omitida)
 * y ya no le queda ventana: 6 h desde su horario y nunca de otro día (isDue). Es lo único del tope del canal que sale en
 * rojo; el tope en sí es un aviso en amarillo mientras la pieza tenga tiempo (dueño, 09/12/2026: "Sí, en amarillo").
 * Devuelve el motivo para anotar, o null.
 * @param {Post} post
 * @param {any} published
 * @param {any} now
 */
export function sinYoutube(post, published, now) {
  if (!goesToYoutube(post) || published?.youtube) return null;
  if (!Object.entries(published ?? {}).some(([red, v]) => red !== 'youtube' && salio(v))) return null;
  const vencio = post.date < now.date || (post.date === now.date && minutosDesde(post, now) > 360);
  return vencio ? `se quedó sin YouTube: venció su ventana (6 h desde las ${post.publishAt}, nunca de otro día) sin subir` : null;
}
/** La cuota de YouTube se renueva a la medianoche del Pacífico (05:00 de Buenos Aires), no a la de Buenos Aires.
 * @param {any} [d]
 */
export const ytQuotaDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(d);
/**
 * @param {any} state
 * @param {any} date
 */
export function ytLeft(state, date) {
  if (state.ytDay?.date !== date) state.ytDay = { date, count: 0 };
  return YT_DAILY - state.ytDay.count;
}

/** Publicación y archivo de un nombre de la fila: <fecha>[-N] (cola) o ejemplo-<formato> (modelos de formato).
 * @param {any} stem
 */
export function backlogPaths(stem) {
  const m = stem.match(/^ejemplo-([a-z]+)$/);
  return { post: m ? `content/social/ejemplos/${m[1]}.json` : `content/social/cola/${stem}.json`, video: `public/redes/v/${stem}.mp4` };
}

// Interacción en Instagram, Facebook y TikTok (para los informes de métricas).
/**
 * @param {any} [s]
 */
const norm = (s = '') => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();
/**
 * @param {...any} n
 */
const sum = (...n) => n.reduce((a, b) => a + (Number(b) || 0), 0);

/** Interacción de una publicación en las otras tres redes (me gusta, comentarios, guardados y compartidos) y vistas.
 * @param {Post} post
 * @param {any} pub
 * @param {any} datos
 */
export function engagementOf(post, pub, datos) {
  const ig = (datos.instagram?.media ?? []).find((/** @type {any} */ m) => pub.instagram?.id && m.id === pub.instagram.id);
  const fb = (datos.facebook?.posts ?? []).find((/** @type {any} */ x) => pub.facebook?.id && String(x.url ?? x.id).includes(pub.facebook.id));
  // TikTok en directo devuelve el id del video (post_ids); desde la bandeja lo publica el dueño y se reconoce por el texto.
  const ttIds = (pub.tiktok?.post_ids ?? []).map(String);
  const cap = norm(post.tiktok?.caption ?? post.tiktok?.title ?? '');
  const tt = (ttIds.length ? (datos.tiktok?.videos ?? []).find((/** @type {any} */ v) => ttIds.includes(String(v.id))) : undefined) ?? (cap.length >= 20 ? (datos.tiktok?.videos ?? []).find((/** @type {any} */ v) => {
    const t = norm(v.title);
    return t.length >= 20 && (cap.includes(t.slice(0, 40)) || t.includes(cap.slice(0, 40)));
  }) : undefined);
  const igI = ig ? (ig.insights?.total_interactions ?? sum(ig.like_count, ig.comments_count, ig.insights?.saved, ig.insights?.shares)) : 0;
  const interacciones = sum(igI, fb?.reactions, fb?.comments, fb?.shares, tt?.like_count, tt?.comment_count, tt?.share_count);
  const vistas = sum(ig?.insights?.views, tt?.view_count);
  return { interacciones, vistas, redes: [ig && 'instagram', fb && 'facebook', tt && 'tiktok'].filter(Boolean) };
}

// ---------- YouTube sin duplicados (auditoría RED-01, 09/12/2026) ----------
// El 08/12 a las 22:00 y el 09/12 a las 12:30 el mismo Short subió dos veces (corridas encoladas con el registro viejo).
// El token del robot no puede borrar ni privatizar: hay que prevenir. Antes de subir se mira el registro (el de main,
// ya unido por registro.mjs) y el canal: la huella de la pieza o el mismo título.
/**
 * @param {any} [t]
 */
const normTitulo = (t = '') => norm(String(t).replace(/#shorts/gi, ''));
/**
 * @param {any} [tags]
 */
const stemDeHuella = (tags = []) => tags.find((/** @type {any} */ t) => t.startsWith(HUELLA))?.slice(HUELLA.length) ?? null;

/**
 * ¿La pieza ya está en el canal? Por la huella (su etiqueta) o por el mismo título. `videos`: los últimos del canal
 * ({ id, title, tags, publishedAt, privacy }). `ajenos`: { idDeVideo: stem } de los registros de todas las piezas.
 * Devuelve null o { video, por, deOtraPieza } (deOtraPieza: la pieza dueña de ese video, si no es esta).
 * @param {Record<string, any>} opts
 * @param {any} [videos]
 * @param {any} [ajenos]
 */
export function yaEnElCanal({ stem, titulo }, videos = [], ajenos = {}) {
  const porHuella = videos.find((/** @type {any} */ v) => (v.tags ?? []).includes(huellaYoutube(stem)));
  if (porHuella) return { video: porHuella, por: 'huella', deOtraPieza: null };
  const t = normTitulo(titulo);
  const video = t ? videos.find((/** @type {any} */ v) => normTitulo(v.title) === t) : null;
  if (!video) return null;
  const duenio = ajenos[video.id] ?? stemDeHuella(video.tags);
  return { video, por: 'título', deOtraPieza: duenio && duenio !== stem ? duenio : null };
}

/** Lo que queda anotado cuando la pieza ya estaba en el canal: su id (se recupera el registro perdido) o, si el video
 * es de otra pieza con el mismo título, un omitido con el motivo (nunca dos Shorts iguales en el canal).
 * @param {Record<string, any>} opts
 * @param {Record<string, any>} opts
 */
export function registroDelCanal({ video, por, deOtraPieza }, { stem, titulo }) {
  const at = new Date().toISOString();
  if (deOtraPieza) return { omitido: `ya hay un Short con el mismo título (${video.id}, de ${deOtraPieza}): no se sube otro igual`, at };
  return { id: video.id, url: `https://www.youtube.com/shorts/${video.id}`, privacy: video.privacy ?? null, at: video.publishedAt ?? at, titulo, huella: huellaYoutube(stem), recuperado: `ya estaba en el canal (por ${por}): no se subió de nuevo` };
}

/**
 * Sube la pieza a YouTube solo si no está ya: registro (el de main), huella o mismo título en el canal. `canal()` trae
 * los videos recientes del canal; `subir()` hace la subida. Devuelve { registro, subio, motivo }: el registro se anota
 * siempre, así la corrida siguiente tampoco insiste.
 * @param {Record<string, any>} opts
 */
export async function youtubeSinDuplicar({ stem, post, published = {}, canal, subir, ajenos = {}, bajas = [] }) {
  if (salio(published.youtube)) return { registro: published.youtube, subio: false, motivo: 'ya estaba en el registro' };
  const titulo = ytMetadata(post, 'public', stem)?.snippet.title ?? '';
  // Un video dado de baja por el dueño queda privado en el canal: no cuenta como subido, así entra su versión corregida (27/12/2026).
  const ya = yaEnElCanal({ stem, titulo }, ((await canal()) ?? []).filter((/** @type {any} */ v) => !bajas.includes(v.id)), ajenos);
  if (ya) {
    const registro = registroDelCanal(ya, { stem, titulo });
    return { registro, subio: false, motivo: registro.recuperado ?? registro.omitido };
  }
  const subida = await subir();
  return { registro: { ...subida, titulo, huella: subida.sinHuella ? null : huellaYoutube(stem) }, subio: true, motivo: 'subido' };
}

/** { idDeVideo: pieza } de los registros de YouTube de todas las piezas (para saber de quién es un título repetido).
 * @param {any} [dir]
 */
export function youtubeDeRegistros(dir = 'content/social/publicado') {
  /** @type {Record<string, string>} */ const out = {};
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    try {
      const id = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).youtube?.id;
      if (id) out[id] = f.slice(0, -5);
    } catch {
      /* registro ilegible: no cuenta */
    }
  }
  return out;
}

/** Los últimos 50 videos del canal con sus etiquetas (3 unidades de la cuota de datos; incluye los privados).
 * @param {string} token
 */
async function ytCanal(token) {
  const { items: [ch] = [] } = await api(`${YT}/youtube/v3/channels?part=contentDetails&mine=true`, { token });
  const uploads = ch?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new Error('la cuenta no tiene canal');
  const { items: lista = [] } = await api(`${YT}/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}`, { token });
  const ids = lista.map((/** @type {any} */ x) => x.contentDetails?.videoId).filter(Boolean);
  if (!ids.length) return [];
  const { items = [] } = await api(`${YT}/youtube/v3/videos?part=snippet,status&id=${ids.join(',')}`, { token });
  return items.map((/** @type {any} */ v) => ({ id: v.id, title: v.snippet?.title ?? '', tags: v.snippet?.tags ?? [], publishedAt: v.snippet?.publishedAt ?? null, privacy: v.status?.privacyStatus ?? null }));
}

/** Si la lista del canal no llega: los videos que bajó la corrida anterior (sin etiquetas: se compara por título). */
function ytCanalDeDatos() {
  try {
    return (readJson('content/social/datos/youtube.json', {}).videos ?? []).map((/** @type {any} */ v) => ({ id: v.id, title: v.title ?? '', tags: [], publishedAt: v.publishedAt ?? null, privacy: v.privacy ?? null }));
  } catch {
    return [];
  }
}


/** Datos para el agente: suscriptores, vistas y los últimos 20 Shorts con sus números (sin datos de personas).
 * @param {string} token
 */
async function ytSync(token) {
  try {
    const { items: [ch] = [] } = await api(`${YT}/youtube/v3/channels?part=statistics,contentDetails&mine=true`, { token });
    if (!ch) return { fetchedAt: new Date().toISOString(), error: 'la cuenta no tiene canal' };
    const uploads = ch.contentDetails?.relatedPlaylists?.uploads;
    const { items: list = [] } = await api(`${YT}/youtube/v3/playlistItems?part=contentDetails&maxResults=20&playlistId=${uploads}`, { token });
    const ids = list.map((/** @type {any} */ x) => x.contentDetails.videoId).join(',');
    const { items: videos = [] } = ids ? await api(`${YT}/youtube/v3/videos?part=snippet,statistics,status&id=${ids}`, { token }) : { items: [] };
    // Comentarios de cada Short (texto y si el canal ya respondió), para que el equipo conteste. Sin nombres de personas.
    let warning;
    const commentsOf = async (/** @type {any} */ videoId) => {
      try {
        const { items = [] } = await api(`${YT}/youtube/v3/commentThreads?part=snippet,replies&maxResults=50&textFormat=plainText&videoId=${videoId}`, { token });
        return items.map((/** @type {any} */ t) => ({
          id: t.snippet?.topLevelComment?.id ?? t.id,
          text: t.snippet?.topLevelComment?.snippet?.textDisplay,
          at: t.snippet?.topLevelComment?.snippet?.publishedAt,
          answered: (t.replies?.comments ?? []).some((/** @type {any} */ r) => r.snippet?.authorChannelId?.value === ch.id),
        }));
      } catch (e) {
        warning = `sin comentarios: ${String(e.message).slice(0, 160)}`;
        return undefined;
      }
    };
    const out = [];
    for (const v of videos) {
      const n = Number(v.statistics?.commentCount ?? 0);
      out.push({ id: v.id, title: v.snippet?.title, publishedAt: v.snippet?.publishedAt, privacy: v.status?.privacyStatus, ...v.statistics, ...(n > 0 ? { commentList: await commentsOf(v.id) } : {}) });
    }
    return { fetchedAt: new Date().toISOString(), ...(warning ? { warning } : {}), account: ch.statistics, videos: out };
  } catch (e) {
    return { fetchedAt: new Date().toISOString(), error: String(e.message).slice(0, 160) };
  }
}

// ---------- Turno ----------
/**
 * Espera a que el sitio sirva las URLs. Para el video compara además el tamaño con el archivo local (dueño, 07/12/2026):
 * si el video se rearmó con el mismo nombre (por ejemplo, para sumarle la voz), el viejo ya responde 200 y la red se
 * llevaba ese. `tamaños`: { url: bytes }.
 * @param {any} r
 * @param {any} esperado
 */
export const sirveLaVersion = (r, esperado) => r.ok && (!esperado || !r.headers.get('content-length') || Number(r.headers.get('content-length')) === esperado);
/**
 * @param {any} urls
 * @param {any} [tamaños]
 */
async function waitForUrls(urls, tamaños = {}) {
  for (let i = 0; i < 30; i++) {
    const ok = await Promise.all(urls.map((/** @type {any} */ u) => fetch(u, { method: 'HEAD', cache: 'no-store' }).then((r) => sirveLaVersion(r, tamaños[u]), () => false)));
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
  /** @type {string[]} */ const failures = [];
  // Estado de los envíos a la bandeja de TikTok: se consulta en paralelo y se espera al final, sin atrasar a las otras redes.
  const estadosTT = [];
  // Avisos en amarillo: se ven en la corrida pero no la ponen en rojo (el tope de subidas del canal de YouTube).
  /** @type {any[]} */ const avisos = [];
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
    for (const r of replies.filter((/** @type {any} */ x) => x.platform === 'instagram' && x.status === 'pendiente').slice(0, 30)) {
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
  } else if (igPausado() && !DRY && env.IG_TOKEN && tocaLeerApi(leerManual(), fechaBA(new Date()), fechaBA)) {
    report.push(await igLeerManual());
  } else report.push(igPausado() ? 'Instagram: en pausa (content/social/PAUSA-instagram); las demás redes siguen' : 'Instagram: sin credenciales (no se publica)');

  // 1b) Threads: renovar el token largo (60 días) cada 7. Un error acá no frena a las otras redes.
  if (thReady() && !DRY) {
    const fresh = await thRefreshIfOld(state).catch((e) => (report.push(`Aviso: ${e.message}`), null));
    if (fresh) writeFileSync(process.env.RUNNER_TEMP ? `${process.env.RUNNER_TEMP}/th_token` : '.th_token.tmp', fresh, { mode: 0o600 });
  } else if (!thReady()) report.push('Threads: sin credenciales (no se publica)');
  if (!X.xReady()) report.push('X: sin credenciales (no se publica)');
  let thAgenda = null;

  // 2) ¿Toca publicar hoy?
  // Puede haber más de una publicación por día: <fecha>.json y <fecha>-2.json (por ejemplo, la segunda de TikTok).
  const stems = queueStems(existsSync('content/social/cola') ? readdirSync('content/social/cola') : [], now.date);
  if (!stems.length) report.push(`Sin publicación en cola para ${now.date}`);
  let ttTok = null;
  let ttEmpresaTok = null;
  const tiktok = modoTikTok(env);
  if (tiktok.aviso) report.push(`Aviso: ${tiktok.aviso}`);
  let ytTok = null;
  let fbTok = null;
  // YouTube, una red más del turno (RED-02): el canal se mira una sola vez por corrida (3 unidades de la cuota de datos)
  // y lo atrasado se pone al día de a YT_POR_CORRIDA.
  /** @type {any[] | null} */ let ytVideos = null;
  let ytAjenos = null;
  let ytAtrasadas = 0;
  let ytCortado = false;
  // Lo que falla, sale después (reintento.mjs, dueño 12/12/2026): además de las piezas del turno, UNA pieza pendiente de las
  // últimas 48 h sale en la red donde faltó (Instagram, Facebook o TikTok). Va al final: nunca atrasa a las del turno, y si
  // algo falla acá es un aviso (la pieza sigue pendiente), no una corrida en rojo. La reserva (pieza que ya no vale) la arma
  // el paso previo del workflow.
  /** @type {{ stem: string, soloRed: string | null }[]} */
  const trabajos = stems.map((/** @type {string} */ stem) => ({ stem, soloRed: null }));
  /** @type {any} */ let reint = null;
  try {
    const redes = [...sinPausadas(REDES_BASE), ...(ytReady() && !state.ytLocked ? ['youtube'] : []), ...(thReady() ? ['threads'] : [])];
    const plan = planDelReintento({ now, agenda: (thAgenda ??= leerAgenda()), redes });
    if (plan.accion === 'original') {
      reint = plan;
      trabajos.push({ stem: plan.stem, soloRed: plan.red });
    }
  } catch (e) {
    report.push(`Aviso: reintento sin revisar (${String(e.message).slice(0, 120)})`);
  }
  let inicioReintento = 0;
  /** @type {{ stem: string, ini: number }[]} */ const rangosTurno = [];
  for (const { stem, soloRed } of trabajos) {
    rangosTurno.push({ stem, ini: failures.length });
    if (soloRed) inicioReintento = failures.length;
    // En el reintento solo cuenta la red que faltó: las demás ya salieron o se omitieron a propósito.
    const dueRed = (/** @type {Post} */ p, /** @type {string} */ red, /** @type {any} */ pub) => (soloRed ? red === soloRed && !cerrada(pub) : isDue(p, pub, now));
    const pubPath = `content/social/publicado/${stem}.json`;
    /** @type {any} */ let published;
    try {
      published = readJson(pubPath, {});
    } catch (e) {
      // Sin saber qué salió no se publica nada de la pieza: repetir es peor que esperar (registro.mjs lo repara).
      failures.push(`${stem}: registro ilegible (${String(e.message).slice(0, 120)}); no se publica para no repetir`);
      continue;
    }
    // Medios podados (salió hace más de 3 días, podar-medios.mjs): nunca se vuelve a publicar ni se pide el binario.
    if (estaPodada(stem)) continue;
    // Instagram solo reels (dueño, 13/12/2026): un carrusel que quedó en la cola sale como reel, no se frena.
    const queued = soloReels(JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8')));
    // Solo moldes desde el 16/12/2026 (dueño, 14/12): la pieza de formato viejo no sale. Es lo pedido, no una falla:
    // queda anotado en el parte y la corrida no se pone en rojo.
    if (esFormatoViejo(queued)) {
      report.push(`${stem}: no sale (formato viejo; desde el 16/12 solo moldes)`);
      continue;
    }
    // Video aprobado (dueño, 14/12/2026): una pieza del dueño sale solo con el video exacto que se aprobó.
    const videoMal = controlDeVideo(stem, queued, published);
    if (videoMal.length) {
      failures.push(`${stem} no sale: ${videoMal.join('; ')}`);
      continue;
    }
    // Video roto (25/12/2026): el principal no sale a ninguna red; un corte roto se reemplaza por el principal (videoDeRed).
    const rotos = videosRotos(stem);
    if (rotos.some((r) => r.corte === 'principal')) {
      failures.push(`${stem} no sale: el video principal ${rotos[0].problema}`);
      continue;
    }
    for (const r of rotos) report.push(`Aviso: ${stem}: el corte de ${r.corte} ${r.problema}; esa red usa el video principal`);
    const problems = controlDelTurno(queued, published, now, { stem });
    if (problems.length) {
      failures.push(`${stem} no pasa el control: ${problems.join('; ')}`);
      continue;
    }
    // Control de calidad: sin sello (fotos en alta, nada estirado, video medido) no sale a ninguna red.
    const goes = { instagram: Boolean(queued.instagram), tiktok: Boolean(queued.tiktok), facebook: goesToFacebook(queued), youtube: goesToYoutube(queued) };
    let due = soloRed ? !cerrada(published[soloRed]) : Object.keys(goes).some((n) => goes[n] && isDue(queued, published[n], now));
    // Registro por red (RED-01): antes de publicar se trae lo que main ya sabe de la pieza. Otra corrida pudo haberla
    // publicado y esta haber arrancado con un registro viejo (09/12/2026, 12:30: dos corridas encoladas).
    if (due && EN_MAIN) {
      const r = guardarEnMain(stem, published, { motivo: 'antes de publicar' });
      published = r.registro;
      if (!r.ok) report.push(`Aviso: ${stem} sin el registro de main (${r.error}): sigue con el de la corrida`);
      due = soloRed ? !cerrada(published[soloRed]) : Object.keys(goes).some((n) => goes[n] && isDue(queued, published[n], now));
    }
    // Cada red queda anotada apenas responde: en el archivo y, si publicó, también en main (registro.mjs). Así un corte
    // a mitad de turno no hace repetir nada. Lo demás (omitidos, miniatura y lista de YouTube) lo sube el paso "Guardar
    // el registro" del workflow, enseguida después de publicar.
    const anotar = (/** @type {any} */ red, /** @type {any} */ valor) => {
      published[red] = valor;
      if (DRY) return;
      writeJson(pubPath, published);
      if (!EN_MAIN || !salio(valor)) return;
      const r = guardarEnMain(stem, published, { motivo: red });
      published = r.registro;
      if (!r.ok) report.push(`Aviso: el registro de ${red} (${stem}) no llegó a main todavía (${r.error}): lo sube el paso siguiente`);
    };
    const bad = due ? qualityProblems(stem, queued) : [];
    if (bad.length) {
      failures.push(`${stem} frenada por calidad: ${bad.join('; ')}`);
      continue;
    }
    // Regla de 4 h en las cinco redes (dueño, 06/12/2026): si un evento de la pieza empieza en menos de 4 h (hora de
    // Buenos Aires), es hoy sin hora o ya terminó, la pieza no sale en ninguna red. Queda anotada para no reintentar.
    if (due) {
      const vig = vigencia(queued, (thAgenda ??= leerAgenda()), Date.now(), now.date);
      if (!vig.ok) {
        const motivo = vig.chequeos.filter((c) => !c.ok).map((c) => c.motivo).join(' · ').slice(0, 400);
        if (DRY) log(`[prueba] ${stem} no sale por la regla de 4 h: ${motivo}`);
        else {
          const omitido = { omitido: `4 h: ${motivo}`, at: new Date().toISOString() };
          for (const n of soloRed ? [soloRed] : [...Object.keys(goes).filter((k) => goes[k]), 'threads', 'x']) if (soloRed ? !cerrada(published[n]) : !published[n]) published[n] = omitido;
          writeJson(pubPath, published);
        }
        report.push(`${stem} no sale (regla de 4 h): ${motivo}`);
        continue;
      }
    }
    // El crédito de la música sale del tema que suena en el video (sello), no de lo que pedía la cola.
    const post = withPlayedMusic(queued, stem);
    // Hilo del día recalculado desde la cola al publicar (si algo de la mañana se bajó, la bitácora no lo nombra).
    if ((post.date ?? '') >= FEED_DESDE) post.hilo = hiloDe(post, stem);
    const portadaFile = `public/redes/p/${stem}/portada.jpg`;
    const coverUrl = existsSync(portadaFile) ? `${SITE}/redes/p/${stem}/portada.jpg` : null;
    const images = post.slides.map((/** @type {any} */ _, /** @type {any} */ i) => `${SITE}/redes/p/${stem}/${String(i + 1).padStart(2, '0')}.jpg`);
    const videoUrl = `${SITE}/redes/v/${stem}.mp4`;
    const videoFile = `public/redes/v/${stem}.mp4`;
    const vTT = videoDeRed(stem, 'tiktok');
    const vYT = videoDeRed(stem, 'youtube');
    const tamVideo = Object.fromEntries([[videoUrl, videoFile], [vTT.url, vTT.file]].filter(([, f]) => existsSync(f)).map(([u, f]) => [u, statSync(f).size]));
    // En pausa queda anotado como omitido: al volver no salen de golpe las piezas viejas.
    if (post.instagram && igPausado() && dueRed(post, 'instagram', published.instagram)) {
      if (DRY) log(`[prueba] ${stem}: Instagram en pausa`);
      else anotar('instagram', { omitido: 'Instagram en pausa', at: new Date().toISOString() });
    }
    if (post.instagram && !post.instagram.manual && dueRed(post, 'instagram', published.instagram) && igReady()) {
      const reel = post.instagram.format === 'reel';
      if (DRY) log(`[prueba] publicaría en Instagram ${reel ? 'un reel' : `${images.length} placas`}`);
      else {
        try {
          await waitForUrls(reel ? [videoUrl, ...(coverUrl ? [coverUrl] : [])] : images, tamVideo);
          const pruebasHoy = readdirSync('content/social/publicado').filter((f) => f.startsWith(now.date)).filter((f) => readJson(`content/social/publicado/${f}`, {}).instagram?.prueba).length;
          const opcionesPrueba = { eventos: vigencia(post, (thAgenda ??= leerAgenda()), Date.now(), now.date).eventos, pruebasHoy, state };
          const seguidores = seguidoresInstagram();
          const prueba = esPrueba(post, { ...opcionesPrueba, seguidores });
          // Instagram pide 200 seguidores para reels de prueba (09/12/2026): hasta entonces ni se intenta, y queda dicho.
          if (!prueba && esPrueba(post, { ...opcionesPrueba, seguidores: SEGUIDORES_MINIMOS })) {
            report.push(`Instagram (${stem}): reel normal; la prueba espera ${SEGUIDORES_MINIMOS} seguidores (hay ${seguidores ?? 'sin dato'})`);
          }
          try {
            anotar('instagram', await igPublish(post, images, videoUrl, reel ? coverUrl : null, { prueba }));
          } catch (e) {
            // Si Instagram no acepta la prueba (permiso o seguidores), sale como reel normal y no se reintenta en 7 días.
            if (!prueba || !rechazoDePrueba(e.message)) throw e;
            state.igPruebaRechazadaAt = new Date().toISOString();
            report.push(`Instagram no aceptó el reel de prueba (${String(e.message).slice(0, 120)}): sale normal`);
            anotar('instagram', await igPublish(post, images, videoUrl, reel ? coverUrl : null));
          }
          report.push(`Instagram publicado${published.instagram.prueba ? ' (reel de prueba)' : ''}: ${published.instagram.permalink ?? published.instagram.id}`);
        } catch (e) {
          failures.push(`Instagram: ${e.message}`);
        }
      }
    }
    // TikTok: en bandeja llega lista y el dueño toca Publicar; en directo sale sola por la API para empresas. Si el
    // directo falla antes de publicar, la pieza va a la bandeja igual (nunca se queda sin salir).
    if (post.tiktok && dueRed(post, 'tiktok', published.tiktok) && (DRY || tiktok.modo === 'directo' || ttReady())) {
      // Fotos: llegan con el texto cargado. Video: el mismo del reel (en bandeja llega sin texto: se entiende solo).
      const video = post.tiktok.format === 'video';
      let motivoDirecto = null;
      if (DRY) {
        log(`[prueba] publicaría en TikTok ${video ? 'un video' : `${images.length} fotos`} (${tiktok.modo === 'directo' ? 'directo, por la API de TikTok para empresas' : 'a la bandeja'})`);
        if (String(env.TIKTOK_MODE ?? '').trim().toLowerCase() === 'directo') log(JSON.stringify(cuerpoDePrueba({ post, images, videoUrl: vTT.url, videoFile: vTT.file, env }), null, 2));
      } else if (tiktok.modo === 'directo') {
        try {
          const tok = (ttEmpresaTok ??= await ttEmpresaTokenGuardado());
          if (video && !existsSync(vTT.file)) throw new Error('falta el video del día');
          await waitForUrls(video ? [vTT.url] : images, tamVideo);
          anotar('tiktok', { ...(await publicarEmpresa({ post, images, videoUrl: vTT.url, videoFile: vTT.file, token: tok.access_token, businessId: tok.open_id, env, dormir: sleep })), corte: vTT.corte });
          const et = published.tiktok.etiquetas;
          report.push(`TikTok publicado solo (${published.tiktok.estado}${et.ia ? ', etiqueta de IA' : ''}${et.pagado ? ', colaboración pagada' : et.promocional ? ', contenido promocional' : ''})`);
        } catch (e) {
          motivoDirecto = String(e.message).slice(0, 300);
        }
        // Métricas: siguen saliendo de la Content Posting API (mismo formato para el tablero), si están sus credenciales.
        if (published.tiktok && ttReady()) {
          try {
            writeJson('content/social/datos/tiktok.json', await ttSync((ttTok ??= await ttTokenGuardado()).access_token));
          } catch (e) {
            report.push(`Aviso: métricas de TikTok sin actualizar (${String(e.message).slice(0, 120)})`);
          }
        }
      }
      if (!DRY && !published.tiktok && (tiktok.modo === 'bandeja' || ttReady())) {
        try {
          const tok = (ttTok ??= await ttTokenGuardado());
          if (video && !existsSync(vTT.file)) throw new Error('falta el video del día');
          await waitForUrls(video ? [vTT.url] : images, tamVideo);
          const envio = await ttPublish(post, images, tok.access_token, vTT.url);
          anotar('tiktok', { ...envio, corte: vTT.corte });
          writeJson('content/social/datos/tiktok.json', await ttSync(tok.access_token));
          report.push(`TikTok enviado (a la bandeja: falta tocar Publicar desde la notificación de TikTok)${motivoDirecto ? `; el directo falló: ${motivoDirecto}` : ''}`);
          const que = video ? 'el video' : 'las fotos';
          estadosTT.push(
            ttEstado(envio.publish_id, tok.access_token).then((estado) => {
              anotar('tiktok', { ...envio, estado: estado.status, ...(estado.fail_reason ? { fail_reason: estado.fail_reason } : {}) });
              if (estado.status === 'FAILED') failures.push(`TikTok (${stem}): aceptó el envío pero no pudo bajar ${que} (${estado.fail_reason ?? 'sin motivo'})`);
              else report.push(`TikTok (${stem}): estado de la bandeja ${estado.status}`);
            }),
          );
        } catch (e) {
          failures.push(`TikTok: ${ttMotivo(e)}${motivoDirecto ? ` (antes falló el directo: ${motivoDirecto})` : ''}`);
        }
      } else if (motivoDirecto) failures.push(`TikTok (directo): ${motivoDirecto}`);
    }
    // Facebook: lo mismo que Instagram, en el mismo turno (reel o post con las placas).
    if (goesToFacebook(post) && dueRed(post, 'facebook', published.facebook) && fbReady()) {
      const video = post.instagram?.format === 'reel' || post.tiktok?.format === 'video';
      if (DRY) log(`[prueba] publicaría en Facebook ${video ? 'un reel' : `${images.length} placas`}`);
      else {
        try {
          if (video && !existsSync(videoFile)) throw new Error('falta el video del día');
          await waitForUrls(video ? [videoUrl] : images, tamVideo);
          anotar('facebook', await fbPublish(post, images, videoUrl, (fbTok ??= await fbPageToken())));
          report.push(`Facebook publicado: ${published.facebook.url}`);
        } catch (e) {
          failures.push(`Facebook: ${e.message}`);
        }
      }
    }
    // YouTube (auditoría RED-02, 09/12/2026: 6 de 46 Shorts en hora): una red más del turno, en este mismo bucle, sin
    // esperar a que la pieza salga antes en otra red. Antes de subir mira el registro y el canal (huella o mismo título)
    // y, si ya está, no sube otro (RED-01). Lo atrasado se pone al día de a YT_POR_CORRIDA; lo que está en hora no espera.
    // Si se le venció la ventana sin subir (por el tope del canal u otro motivo), queda anotada una vez y sale en rojo.
    // No cuenta con YouTube apagado a propósito (sin credenciales o esperando la auditoría): eso ya va en el resumen.
    const perdidaYt = !soloRed && ytReady() && !state.ytLocked ? sinYoutube(post, published, now) : null;
    if (perdidaYt) {
      anotar('youtube', { omitido: perdidaYt, recuperable: true, at: new Date().toISOString() });
      failures.push(`YouTube (${stem}): ${perdidaYt}`);
    }
    const dYt = soloRed && soloRed !== 'youtube' ? null : decidirYoutube(post, published, now, { reintento: soloRed === 'youtube', hayVideo: existsSync(ytArchivo(post, vYT.file)), atrasadasEnCorrida: ytAtrasadas, quedanHoy: ytLeft(state, ytQuotaDay()), esperandoAuditoria: Boolean(state.ytLocked) });
    if (dYt?.sube && ytCortado) report.push(`YouTube (${stem}): queda para la corrida siguiente (YouTube cortó las subidas en esta)`);
    else if (dYt && !DRY && !ytReady()) report.push(`YouTube (${stem}): faltan las credenciales (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN)`);
    else if (dYt && !dYt.sube) (dYt.falla ? failures : report).push(`YouTube (${stem}): ${dYt.motivo}`);
    else if (dYt?.sube) {
      if (dYt.atrasada) ytAtrasadas++;
      if (DRY) log(`[prueba] subiría a YouTube "${ytMetadata(post, 'public', stem).snippet.title}"${dYt.atrasada ? ' (atrasada)' : ''} si no está ya en el canal`);
      else {
        try {
          const tok = (ytTok ??= await ytToken());
          const yt = await youtubeSinDuplicar({
            stem,
            post,
            published,
            bajas: [...readJson('content/social/borrados.json', []), ...readJson('content/social/borrar.json', [])].filter((/** @type {any} */ b) => (b.network ?? b.red) === 'youtube' && !b.noBorrado).map((/** @type {any} */ b) => b.id),
            canal: async () => (ytVideos ??= await ytCanal(tok).catch((e) => (report.push(`Aviso: YouTube sin la lista del canal (${String(e.message).slice(0, 120)}): se compara por título con los datos de la corrida anterior`), ytCanalDeDatos()))),
            subir: () => ytUpload(post, ytArchivo(post, vYT.file), tok, stem),
            ajenos: (ytAjenos ??= youtubeDeRegistros()),
          });
          anotar('youtube', yt.subio && salio(yt.registro) ? { ...conTextoFinal(yt.registro, youtubeText(post)?.description), corte: vYT.corte } : yt.registro);
          if (!yt.subio) report.push(`YouTube (${stem}): ${yt.motivo}`);
          else {
            const up = yt.registro;
            state.ytDay.count++;
            state.ytLocked = up.locked;
            ytVideos?.unshift({ id: up.id, title: up.titulo, tags: [up.huella], publishedAt: up.at, privacy: up.privacy });
            ytAjenos[up.id] = stem;
            report.push(`YouTube: ${up.url} (${stem}${dYt.atrasada ? ', atrasada' : ''})${up.locked ? ' quedó privado: falta la auditoría' : ''}${up.sinHuella ? `; salió sin la huella porque YouTube la rechazó (${up.sinHuella})` : ''}`);
            // Miniatura oficial (la portada de la grilla maestra; pide canal verificado) y lista de su serie. Si fallan, el
            // video ya está publicado igual. Quedan en el archivo; a main las sube el paso "Guardar el registro".
            const extra = {};
            // Si falla, queda en false con el motivo y el repaso del final la vuelve a probar (portadas-red.mjs).
            const mini = ytMiniatura(post, stem);
            if (mini && existsSync(mini)) {
              extra.portada = await ytThumbnail(up.id, mini, tok).then(() => true).catch((e) => {
                extra.portadaError = String(e.message).slice(0, 200);
                report.push(`YouTube: miniatura no aplicada (${e.message}); se reintenta al final`);
                return false;
              });
            }
            extra.lista = await ytSumarALista(post, up.id, tok).catch((e) => (report.push(`YouTube: no se sumó a la lista (${e.message})`), null));
            published.youtube = { ...published.youtube, ...extra };
            writeJson(pubPath, published);
          }
        } catch (e) {
          // El tope del canal se libera solo y la pieza se reintenta en cada corrida dentro de sus 6 h: amarillo. Si se le
          // vence la ventana sin subir, sinYoutube la marca en rojo (dueño, 09/12/2026).
          const tope = esTopeDelCanal(e.message);
          (tope ? avisos : failures).push(`YouTube (${stem}): ${e.message}${tope ? ' (tope de subidas del canal en 24 h: se reintenta en cada corrida mientras la pieza esté dentro de sus 6 h)' : ''}`);
          if (esCuotaYoutube(e.message)) ytCortado = true;
        }
      }
    }
    // Threads: texto porteño + link al plan, con la regla de 4 h y sin repetir (threads.mjs). En la prueba muestra el
    // payload aunque no haya credenciales; en serio, sin credenciales se saltea y las otras redes siguen igual.
    if (goesToThreads(post) && (soloRed === 'threads' ? !cerrada(published.threads) : !soloRed && isDue(post, published.threads, now) && threadsATiempo(post, now)) && (DRY || thReady())) {
      const nowMs = Date.now();
      const prep = prepararThreads(post, { stem, nowMs, hoy: now.date, agenda: (thAgenda ??= leerAgenda()), historial: leerHistorial(), mode: thModoDe(post), hayVideo: existsSync(videoFile), videoUrl });
      if (DRY) log(`[prueba] ${mostrarPrueba(prep, now)}`);
      // Dueño, 28/12/2026: «subas todo vídeo. Ya no más texto». Sin el video no sale texto: queda en rojo y se reintenta.
      else if (thModoDe(post) === 'video' && prep.payload.media_type !== 'VIDEO') failures.push(`Threads (${stem}): falta el video del turno; no sale como texto`);
      else if (!prep.sale) {
        anotar('threads', { omitido: prep.motivos.join(' · ').slice(0, 400), at: new Date().toISOString() });
        report.push(`Threads: ${stem} no sale (${prep.motivos[0]})`);
      } else {
        try {
          if (prep.payload.media_type === 'VIDEO') await waitForUrls([videoUrl], tamVideo);
          anotar('threads', await publicarThreads(prep));
          anotarHistorial({ clave: prep.clave, stem, id: published.threads.id, at: published.threads.at });
          report.push(`Threads publicado: ${published.threads.permalink ?? published.threads.id}`);
          const creditos = prep.payload.media_type === 'VIDEO' ? creditosDeVideo(post) : null;
          if (creditos) await thResponder(published.threads.id, creditos).catch((/** @type {any} */ e) => report.push(`Aviso: Threads salió sin la respuesta con el crédito de la música (${metaReason(e)})`));
        } catch (e) {
          failures.push(`Threads: ${metaReason(e)}`);
        }
      }
    }
    // RED-12 (12/12/2026): Threads llegó más tarde de su ventana de 1 h. No se publica acá (sería fuera de turno), pero queda
    // rastro "recuperable": el reintento (reintento.mjs) lo toma con la regla de 4 h y sin repetir.
    if (goesToThreads(post) && !soloRed && !DRY && isDue(post, published.threads, now) && !threadsATiempo(post, now) && thReady()) {
      anotar('threads', { omitido: `tarde: llegó más de ${THREADS_TARDE_MIN} min después de su hora (${post.publishAt}); lo retoma el reintento`, recuperable: true, at: new Date().toISOString() });
    }
    // X (07/12/2026): mismo texto primero que Threads, sin link por defecto (cuesta 13 veces más) y con tope de gasto
    // del mes. Sin las cuatro claves se saltea; en la prueba muestra el payload igual.
    if (!soloRed && X.goesToX(post) && isDue(post, published.x, now) && threadsATiempo(post, now) && (DRY || X.xReady())) {
      const prep = X.prepararX(post, { stem, nowMs: Date.now(), hoy: now.date, agenda: (thAgenda ??= leerAgenda()), historial: X.leerHistorial() });
      if (DRY) log(`[prueba] ${X.mostrarPrueba(prep, now)}`);
      else if (!prep.sale) {
        anotar('x', { omitido: prep.motivos.join(' · ').slice(0, 400), at: new Date().toISOString() });
        report.push(`X: ${stem} no sale (${prep.motivos[0]})`);
      } else {
        try {
          anotar('x', await X.publicarX(prep));
          X.anotarHistorial({ clave: prep.clave, stem, id: published.x.id, costo: prep.costo, at: published.x.at });
          report.push(`X publicado: ${published.x.url}`);
        } catch (e) {
          failures.push(`X: ${String(e.message).slice(0, 200)}`);
        }
      }
    }
    // Historias: al final de la pieza, después de todas las redes (un video tarda hasta 6 min en procesarse y antes
    // demoraba a TikTok, Facebook y YouTube): una sola, la primera placa vertical o el video del reel.
    // El reel de prueba no va a historias: lo verían los seguidores y se ensucia la comparación.
    if (post.instagram && published.instagram?.id && !published.instagram.prueba && historiaPendiente(published.stories, new Date()) && igReady()) {
      const reel = post.instagram.format === 'reel';
      const dir = `public/redes/p/${stem}/historia`;
      const urls = historiasDeLaPieza({ reel, videoUrl, archivos: existsSync(dir) ? readdirSync(dir) : [], base: `${SITE}/redes/p/${stem}/historia` });
      if (!urls.length) report.push(`Instagram: ${stem} sin historias (no hay placas verticales)`);
      else if (DRY) log(`[prueba] subiría ${urls.length} historia(s) a Instagram`);
      else {
        try {
          await waitForUrls(urls);
          anotar('stories', await igStories(urls, reel));
          report.push(`Instagram: ${urls.length} historia(s) publicadas`);
        } catch (e) {
          anotar('stories', { error: String(e.message).slice(0, 160), at: new Date().toISOString(), intentos: (published.stories?.intentos ?? (published.stories?.error ? 1 : 0)) + 1 });
          failures.push(`Historias de Instagram: ${e.message}`);
        }
      }
    }
    if (!DRY && Object.keys(published).length) {
      writeJson(pubPath, published);
      // Secuencia del perfil (armonía de feed): lo que salió queda fijo para la guardia de los turnos que siguen.
      if (published.instagram?.id || published.facebook?.id || published.tiktok?.publish_id) {
        try {
          anotarSecuencia(post, stem, 'publicada');
        } catch (err) {
          report.push(`Secuencia del feed sin actualizar: ${err.message}`);
        }
      }
      // Historial visual: lo que salió no vuelve en 45 días (visual-history.mjs).
      try {
        registrarVisuales(queued, stem, { hoy: now.date });
      } catch (err) {
        report.push(`Historial visual sin actualizar: ${err.message}`);
      }
    }
  }

  // Registro por turno (RED-04): estado y motivo por pieza y red en content/social/turnos/<fecha>.json. Nunca frena nada.
  if (!DRY) {
    try {
      const piezas = rangosTurno.map((r, i) => ({
        stem: r.stem,
        pub: (() => {
          try {
            return readJson(`content/social/publicado/${r.stem}.json`, {});
          } catch {
            return {};
          }
        })(),
        fallos: failures.slice(r.ini, rangosTurno[i + 1]?.ini ?? failures.length),
      }));
      registrarTurno({ fecha: now.date, hora: now.time, piezas });
    } catch (e) {
      report.push(`Registro de turnos sin actualizar: ${String(e.message).slice(0, 120)}`);
    }
  }

  // Reintento: lo que falló dentro del reintento es un aviso (amarillo) y la pieza sigue pendiente; queda anotado el turno.
  if (reint) {
    const nuevos = failures.splice(inicioReintento);
    avisos.push(...nuevos.map((m) => `Reintento de ${reint.stem} en ${reint.red}: ${m}`));
    const pub = readJson(`content/social/publicado/${reint.stem}.json`, {});
    const ok = salio(pub[reint.red]);
    report.push(`Reintento ${reint.stem} en ${reint.red}: ${DRY ? 'prueba' : ok ? 'salió' : 'sigue pendiente'}`);
    if (!DRY) anotarReintento({ turno: reint.turno, stem: reint.stem, red: reint.red, salio: ok, modo: 'original', hoy: now.date });
  }

  // Piezas de AYER que se quedaron sin YouTube: las de la noche vencen después de la última corrida del día, así que se
  // anotan (una vez, en rojo) en la primera corrida de hoy. Las de hoy las marca el bucle de arriba.
  const ayer = new Date(Date.parse(`${now.date}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  const piezasDeAyer = ytReady() && !state.ytLocked && existsSync('content/social/cola') ? queueStems(readdirSync('content/social/cola'), ayer) : [];
  for (const stem of piezasDeAyer) {
    const pubPath = `content/social/publicado/${stem}.json`;
    try {
      const published = readJson(pubPath, {});
      const motivo = sinYoutube(JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8')), published, now);
      if (!motivo) continue;
      failures.push(`YouTube (${stem}): ${motivo}`);
      if (!DRY) writeJson(pubPath, { ...published, youtube: { omitido: motivo, recuperable: true, at: new Date().toISOString() } });
    } catch (e) {
      report.push(`Aviso: no se pudo revisar si ${stem} quedó sin YouTube (${String(e.message).slice(0, 120)})`);
    }
  }

  // Bajas de Facebook: SOLO por pedido del dueño. Lista de ids en content/social/borrar-facebook.json; cada id
  // borrado sale de la lista y queda anotado en content/social/borrados.json.
  const toDelete = readJson(FB_DELETE, []);
  if (toDelete.length && fbReady() && !DRY) {
    const done = readJson('content/social/borrados.json', []);
    const left = [];
    for (const id of toDelete) {
      try {
        await api(`${FB}/${id}`, { method: 'DELETE', token: (fbTok ??= await fbPageToken()) });
        done.push({ network: 'facebook', id, at: new Date().toISOString() });
        report.push(`Facebook: borrado ${id}`);
      } catch (e) {
        left.push(id);
        failures.push(`Facebook (borrar ${id}): ${metaReason(e)}`);
      }
    }
    writeJson(FB_DELETE, left);
    writeJson('content/social/borrados.json', done);
  }

  // Bajas en Instagram, Threads y Facebook: SOLO por pedido del dueño (06/12/2026: el after office del domingo víspera
  // de finde XL). content/social/borrar.json = [{ red, id, stem, motivo }]. Lo borrado pasa a borrados.json; lo que la
  // API rechaza se reintenta en los 2 turnos siguientes y después queda anotado con el error (no frena el turno).
  const BORRAR = 'content/social/borrar.json';
  const pendientes = readJson(BORRAR, []);
  if (pendientes.length && !DRY) {
    const done = readJson('content/social/borrados.json', []);
    const left = [];
    for (const b of pendientes) {
      const at = new Date().toISOString();
      try {
        if (b.red === 'instagram' && igReady()) await ig(`/${b.id}`, { method: 'DELETE' });
        else if (b.red === 'threads' && thReady()) await thBorrar(b.id);
        else if (b.red === 'x' && X.xReady()) await X.xBorrar(b.id);
        else if (b.red === 'facebook' && fbReady()) await api(`${FB}/${b.id}`, { method: 'DELETE', token: (fbTok ??= await fbPageToken()) });
        // YouTube (dueño, 08/12/2026: "bajá el video, la música se escucha horrible"): queda PRIVADO, no se borra
        // (se puede volver atrás desde YouTube Studio). videos.update con part=status.
        else if (b.red === 'youtube' && ytReady()) await api(`${YT}/youtube/v3/videos?part=status`, { method: 'PUT', token: (ytTok ??= await ytToken()), json: { id: b.id, status: { privacyStatus: 'private', selfDeclaredMadeForKids: false } } });
        else {
          left.push(b);
          continue;
        }
        done.push({ network: b.red, id: b.id, stem: b.stem, motivo: b.motivo, at });
        report.push(`${b.red}: borrado ${b.id} (${b.stem ?? ''})`);
      } catch (e) {
        const intentos = (b.intentos ?? 0) + 1;
        if (intentos < 3) left.push({ ...b, intentos, error: metaReason(e) });
        else done.push({ network: b.red, id: b.id, stem: b.stem, motivo: b.motivo, at, noBorrado: metaReason(e) });
        report.push(`${b.red}: no se pudo borrar ${b.id} (intento ${intentos}): ${metaReason(e)}`);
      }
    }
    writeJson(BORRAR, left);
    writeJson('content/social/borrados.json', done);
  }

  if (fbReady() && !DRY) writeJson('content/social/datos/facebook.json', await fbSync((fbTok ??= await fbPageToken())));
  else if (!fbReady()) report.push('Facebook: sin credenciales (no se publica)');

  if (ytReady() && !DRY) {
    try {
      writeJson('content/social/datos/youtube.json', await ytSync((ytTok ??= await ytToken())));
    } catch (e) {
      report.push(`Aviso: ${e.message}`);
    }
  } else if (!ytReady()) report.push('YouTube: sin credenciales (no se sube)');

  // Threads: comentarios de los posts de las últimas 2 semanas (para que el equipo los conteste).
  if (thReady() && !DRY) {
    try {
      const respondidos = new Set(readJson('content/social/respuestas.json', []).filter((/** @type {any} */ r) => r.platform === 'threads' && r.status === 'enviada').map((/** @type {any} */ r) => r.commentId));
      writeJson('content/social/datos/threads.json', await thSync({ respondidos }));
    } catch (e) {
      report.push(`Aviso: Threads sin comentarios (${String(e.message).slice(0, 120)})`);
    }
  }

  // Respuestas en Facebook, YouTube y Threads (Instagram ya respondió arriba). Las escribe el Social Media Manager en
  // content/social/respuestas.json; acá pasan el mismo control y se mandan. TikTok y Pinterest no tienen API para esto.
  {
    const repliesPath = 'content/social/respuestas.json';
    const replies = readJson(repliesPath, []);
    /** @type {Record<string, any>} */ const listo = { facebook: fbReady(), youtube: ytReady(), threads: thReady() };
    /** @type {Record<string, number>} */ const enviadas = { facebook: 0, youtube: 0, threads: 0 };
    for (const r of replies.filter((/** @type {any} */ x) => listo[x.platform] && x.status === 'pendiente').slice(0, 30)) {
      const problems = validateReply(r);
      if (problems.length) {
        r.status = 'rechazada';
        r.problems = problems;
        continue;
      }
      if (DRY) {
        log(`[prueba] respondería en ${r.platform} ${r.commentId}: ${r.text}`);
        continue;
      }
      try {
        if (r.platform === 'facebook') await api(`${FB}/${r.commentId}/comments`, { method: 'POST', form: { message: r.text }, token: (fbTok ??= await fbPageToken()) });
        else if (r.platform === 'youtube') await api(`${YT}/youtube/v3/comments?part=snippet`, { method: 'POST', json: { snippet: { parentId: r.commentId, textOriginal: r.text } }, token: (ytTok ??= await ytToken()) });
        else await thResponder(r.commentId, r.text);
        r.status = 'enviada';
        r.sentAt = new Date().toISOString();
        enviadas[r.platform]++;
      } catch (e) {
        r.status = 'error';
        r.error = String(e.message).slice(0, 160);
      }
    }
    if (!DRY) writeJson(repliesPath, replies);
    for (const [red, n] of Object.entries(enviadas)) if (n) report.push(`${red}: ${n} respuestas enviadas`);
  }

  await Promise.all(estadosTT);
  // Los que TikTok seguía procesando en una corrida anterior: una consulta por envío. No reenvía nada (saldría repetido).
  if (!DRY && ttReady()) {
    const dirPub = 'content/social/publicado';
    const registros = readdirSync(dirPub).filter((/** @type {string} */ f) => f.endsWith('.json')).map((/** @type {string} */ f) => ({ stem: f.slice(0, -5), pub: readJson(`${dirPub}/${f}`, {}) }));
    for (const { stem, pub } of ttSinConfirmar(registros, Date.now())) {
      try {
        /** @type {any} */ const e = await ttEstado(pub.tiktok.publish_id, (ttTok ??= await ttTokenGuardado()).access_token, { intentos: 1 });
        if (e.status === 'SIN_DATO') {
          avisos.push(`TikTok (${stem}): no se pudo consultar si llegó a la bandeja`);
          continue;
        }
        if (e.status !== pub.tiktok.estado) {
          pub.tiktok = { ...pub.tiktok, estado: e.status, ...(e.fail_reason ? { fail_reason: e.fail_reason } : {}) };
          writeJson(`${dirPub}/${stem}.json`, pub);
        }
        if (e.status === 'FAILED') failures.push(`TikTok (${stem}): no llegó a la bandeja (${e.fail_reason ?? 'sin motivo'})`);
        else if (e.status.startsWith('PROCESSING')) avisos.push(`TikTok (${stem}): sigue procesando, todavía no llegó a la bandeja`);
        else report.push(`TikTok (${stem}): estado de la bandeja ${e.status}`);
      } catch (/** @type {any} */ e) {
        avisos.push(`TikTok (${stem}): estado sin revisar (${String(e.message).slice(0, 120)})`);
      }
    }
  }
  // Portadas de Facebook y YouTube que faltan (dueño, 01/01/2027): las de este turno y las que fallaron antes. Nunca frena.
  if (!DRY) {
    try {
      const portadas = await repasarPortadas({
        subir: {
          facebook: fbReady() ? async (id, archivo) => fbPortada(id, archivo, (fbTok ??= await fbPageToken())) : null,
          youtube: ytReady() ? async (id, archivo) => ytThumbnail(id, archivo, (ytTok ??= await ytToken())) : null,
        },
        archivoDe: (stem, red) => (red === 'youtube' ? ytMiniatura(readJson(`content/social/cola/${stem}.json`, {}), stem) : portadaDe(stem)),
        guardar: (stem, registro) => {
          writeJson(`content/social/publicado/${stem}.json`, registro);
          if (EN_MAIN) guardarEnMain(stem, registro, { motivo: 'portada' });
        },
      });
      for (const p of portadas) {
        if (p.ok) report.push(`Portada puesta en ${p.red} (${p.stem})`);
        else avisos.push(`Portada sin poner en ${p.red} (${p.stem}): ${p.error}${p.ultimo ? '; no se reintenta más' : '; se reintenta en la próxima corrida'}`);
      }
    } catch (/** @type {any} */ e) {
      avisos.push(`Repaso de portadas: ${String(e.message).slice(0, 160)}`);
    }
  }
  if (!DRY) writeJson(statePath, state);
  log(report.join('\n'));
  if (avisos.length) log(`Avisos:\n- ${avisos.join('\n- ')}`);
  // El log de la corrida pide permisos de admin para leerlo: el resumen y las fallas salen también como anotaciones,
  // que se ven en la página de la corrida y por la API sin permisos (09/12/2026). Los avisos van en amarillo y no
  // ponen la corrida en rojo.
  if (env.GITHUB_ACTIONS === 'true') {
    if (report.length) log(anotacionGithub('notice', 'Resumen del turno', report.join('\n')));
    if (avisos.length) log(anotacionGithub('warning', 'Aviso del turno', avisos.join('\n')));
    if (failures.length) log(anotacionGithub('error', 'No se pudo publicar', failures.join('\n')));
  }
  if (failures.length) throw new Error(`No se pudo publicar:\n- ${failures.join('\n- ')}`);
}

/** Una anotación de GitHub Actions en una sola línea: sin saltos que abran otro comando y sin tokens a la vista.
 * @param {any} nivel
 * @param {any} titulo
 * @param {any} texto
 */
export function anotacionGithub(nivel, titulo, texto) {
  const tapado = String(texto)
    .replace(/\b(access_token|refresh_token|client_secret|token)=[^&\s"']+/gi, '$1=***')
    .replace(/\bBearer\s+[^\s"']+/gi, 'Bearer ***');
  const dato = (/** @type {any} */ s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  const propiedad = (/** @type {any} */ s) => dato(s).replace(/:/g, '%3A').replace(/,/g, '%2C');
  return `::${nivel} title=${propiedad(titulo)}::${dato(tapado)}`;
}

if (process.argv[1]?.endsWith('publish.mjs')) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}


