// TikTok directo (sin tocar "Publicar"): Accounts API de TikTok API for Business (business-api.tiktok.com).
//
// Por qué esta API y no la de developers.tiktok.com (verificado el 09/12/2026, detalle en docs/TIKTOK_AUDITORIA.md):
// - La auditoría de Direct Post de la Content Posting API rechaza, por escrito, las herramientas para subir contenido a
//   las cuentas propias o del equipo, y exige que una persona elija privacidad, interacciones y dé su consentimiento en
//   cada publicación. Un robot que publica a horario en la cuenta propia no entra.
// - La Accounts API sí lo permite: entre sus usos autorizados está manejar la presencia orgánica de las cuentas propias
//   de una marca, incluido publicar videos y fotos, y el desarrollador puede ser la misma empresa.
//
// Credenciales SOLO por variables de entorno (GitHub Secrets); nunca se imprimen:
//   TIKTOK_EMPRESA_APP_ID, TIKTOK_EMPRESA_SECRET → la App de business-api.tiktok.com (My Apps → App Detail)
//   TIKTOK_EMPRESA_REFRESH_TOKEN → lo saca el dueño con scripts/social/tiktok-empresa-auth.mjs (dura un año)
// Variables opcionales: TIKTOK_MODE=directo (sin esto, o sin las tres credenciales, TikTok sigue en bandeja) y
//   TIKTOK_ETIQUETA_IA = auto (por defecto: etiqueta de IA si el video tiene voz sintética), si o no.
//
// Prueba sin credenciales (para el video que pide TikTok): node scripts/social/tiktok-empresa.mjs muestra <fecha-o-stem>
//   → el cuerpo exacto que el robot mandaría para esa pieza de la cola.
// TikTok solo baja videos y fotos de un dominio verificado: tiktok-empresa-auth.mjs dominio (una vez, el dueño).
import { readFileSync } from 'node:fs';
import { postCredits, withPlayedMusic } from './musica.mjs';

export const EMPRESA_API = 'https://business-api.tiktok.com/open_api/v1.3';
/** Redirect URL de la App (TikTok pide URL absoluta que termine en "/", sin parámetros). */
export const REDIRECT_EMPRESA = 'https://www.chehagamos.com/redes/';
/** Topes de TikTok por cuenta en estos endpoints (videos y fotos, cada uno): 6 por minuto y 15 por día. */
export const TOPE_DIARIO = 15;
/** Largos máximos de TikTok (unidades UTF-16, como String.length). */
export const LARGO = { videoTexto: 2200, fotoTitulo: 90, fotoTexto: 4000, fotos: 35 };
/** Motores de voz sintética que usa video.mjs (sello "motorVoz"). Una voz grabada por una persona no va acá. */
export const VOCES_IA = ['edge', 'chatterbox'];

/**
 * @param {any} [env]
 */
export const empresaReady = (env = process.env) =>
  Boolean(env.TIKTOK_EMPRESA_APP_ID && env.TIKTOK_EMPRESA_SECRET && env.TIKTOK_EMPRESA_REFRESH_TOKEN);

/**
 * Modo de TikTok para este turno. "directo" solo si se pidió (TIKTOK_MODE=directo) y están las tres credenciales de
 * la App para empresas; si falta algo, sigue en bandeja con un aviso (nunca se queda una pieza sin salir).
 * @param {any} [env]
 */
export function modoTikTok(env = process.env) {
  const pedido = String(env.TIKTOK_MODE ?? '').trim().toLowerCase();
  if (pedido !== 'directo') return { modo: 'bandeja' };
  if (!empresaReady(env)) return { modo: 'bandeja', aviso: 'TIKTOK_MODE=directo pero faltan las credenciales de TikTok para empresas: sigue en bandeja' };
  return { modo: 'directo' };
}

/**
 * @param {any} s
 * @param {any} max
 */
const recortar = (s, max) => (s.length <= max ? s : `${s.slice(0, Math.max(max - 1, 0)).trimEnd()}…`);
/** Texto + créditos sin pasar el máximo: si no entra, se recorta el texto y los créditos quedan enteros (licencias).
 * @param {any} texto
 * @param {any} creditos
 * @param {any} max
 */
function conCreditos(texto, creditos, max) {
  const base = String(texto ?? '').trim();
  if (!creditos) return recortar(base, max);
  const lugar = max - creditos.length - 2;
  if (lugar < 20) return recortar(`${base}\n\n${creditos}`, max);
  return `${recortar(base, lugar)}\n\n${creditos}`;
}

/** Texto del video: el de TikTok más los créditos que pide la licencia (música CC BY, fotos), hasta 2200.
 * @param {Post} post
 */
export const textoVideo = (post) => conCreditos(post.tiktok?.caption, postCredits(post, true), LARGO.videoTexto);

/** Título y texto de las fotos (TikTok les pone su música: solo van los créditos de las fotos).
 * @param {Post} post
 */
export const textoFotos = (post) => ({
  title: recortar(String(post.tiktok?.title ?? '').trim(), LARGO.fotoTitulo),
  caption: conCreditos(post.tiktok?.caption, postCredits(post, false), LARGO.fotoTexto),
});

/**
 * Aviso de contenido comercial (TikTok lo pide en cada publicación por API):
 * - "patrocinado" en la pieza (nos pagan o hay canje) → Colaboración pagada (is_branded_content);
 * - "tiktok.promocional" (la pieza promociona a Che, hagamos en sí) → Contenido promocional (is_brand_organic);
 * - las recomendaciones editoriales de siempre van sin etiqueta, igual que hoy desde la bandeja.
 * @param {Post} post
 */
export function etiquetasComerciales(post) {
  const pago = Boolean(post?.patrocinado);
  return { is_brand_organic: !pago && post?.tiktok?.promocional === true, is_branded_content: pago };
}

/**
 * Etiqueta "Generado por IA". TikTok exige etiquetar el contenido de IA con imagen, audio o video realistas
 * (support.tiktok.com, "Acerca del contenido generado con IA"); la voz sintética de los videos lo es. auto = sí cuando
 * el sello del video dice que la voz es sintética; si / no = siempre / nunca (decisión del dueño, docs/TIKTOK_AUDITORIA.md).
 * @param {any} sello
 * @param {any} [env]
 */
export function etiquetaIA(sello, env = process.env) {
  const pedido = String(env.TIKTOK_ETIQUETA_IA ?? 'auto').trim().toLowerCase();
  if (pedido === 'si' || pedido === 'sí') return true;
  if (pedido === 'no') return false;
  return Boolean(sello?.voz) && VOCES_IA.includes(sello?.motorVoz);
}

/** Sello de calidad del video (video.mjs): duración, voz y cuadro de portada. Sin sello, vacío.
 * @param {any} videoFile
 */
export function selloDe(videoFile) {
  try {
    return JSON.parse(readFileSync(videoFile.replace(/\.mp4$/, '.calidad.json'), 'utf8'));
  } catch {
    return {};
  }
}

/** Lo que impide publicar según los ajustes de la cuenta (/business/video/settings/). Vacío = se puede.
 * @param {any} ajustes
 * @param {Record<string, any>} opts
 */
export function problemasDeAjustes(ajustes, { duracionSeg } = {}) {
  const p = [];
  const opciones = ajustes?.privacy_level_options ?? [];
  if (opciones.length && !opciones.includes('PUBLIC_TO_EVERYONE'))
    p.push(`la cuenta de TikTok no deja publicar en público (permite ${opciones.join(', ')}): ¿quedó como cuenta privada?`);
  const max = Number(ajustes?.max_video_post_duration_sec);
  if (duracionSeg && max && duracionSeg > max) p.push(`el video dura ${Math.round(duracionSeg)} s y la cuenta permite hasta ${max} s`);
  return p;
}

/** Interacciones: abiertas, salvo las que la cuenta tiene cerradas en su configuración (TikTok no deja abrirlas).
 * @param {any} [ajustes]
 * @param {any} [video]
 */
const interacciones = (ajustes = {}, video = true) => ({
  disable_comment: Boolean(ajustes.comment_disabled),
  ...(video ? { disable_duet: Boolean(ajustes.duet_disabled), disable_stitch: Boolean(ajustes.stitch_disabled) } : {}),
});

/** Cuerpo de /business/video/publish/ (video público en la cuenta propia; TikTok lo baja del sitio verificado).
 * @param {Record<string, any>} opts
 */
export function cuerpoVideo({ businessId, post, videoUrl, portadaMs, ajustes = {}, ia = false }) {
  return {
    business_id: businessId,
    video_url: videoUrl,
    post_info: {
      caption: textoVideo(post),
      ...etiquetasComerciales(post),
      ...interacciones(ajustes, true),
      ...(Number.isFinite(portadaMs) ? { thumbnail_offset: Math.max(0, Math.round(portadaMs)) } : {}),
      ...(ia ? { is_ai_generated: true } : {}),
    },
  };
}

/** Cuerpo de /business/photo/publish/ (carrusel público con la música automática de TikTok).
 * @param {Record<string, any>} opts
 */
export function cuerpoFotos({ businessId, post, images, ajustes = {} }) {
  const { title, caption } = textoFotos(post);
  return {
    business_id: businessId,
    photo_images: images.slice(0, LARGO.fotos),
    photo_cover_index: 0,
    post_info: { title, caption, privacy_level: 'PUBLIC_TO_EVERYONE', auto_add_music: true, ...interacciones(ajustes, false), ...etiquetasComerciales(post) },
  };
}

/**
 * Llamada a la API para empresas. Responde { code, message, request_id, data }: code 0 es OK. El error lleva el
 * código de TikTok (err.code) y nunca el token (va en la cabecera Access-Token, no en la URL).
 * @param {any} path
 * @param {Record<string, any>} opts
 */
export async function empresaApi(path, { token, method = 'GET', query, json, fetchImpl = fetch } = {}) {
  const url = new URL(`${EMPRESA_API}${path}`);
  for (const [k, v] of Object.entries(query ?? {})) url.searchParams.set(k, String(v));
  const headers = { ...(token ? { 'Access-Token': token } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) };
  const res = await fetchImpl(url, { method, headers, body: json ? JSON.stringify(json) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.code !== 0) {
    const err = new Error(`TikTok para empresas ${path} → ${data.message ?? `HTTP ${res.status}`}${data.code ? ` (código ${data.code})` : ''}`);
    err.code = data.code;
    throw err;
  }
  return data.data ?? {};
}

/** Acceso del día (vence en 24 h) con el refresh token (dura un año). Trae open_id = business_id de la cuenta.
 * @param {any} [env]
 * @param {any} [fetchImpl]
 */
export async function empresaToken(env = process.env, fetchImpl = fetch) {
  const data = await empresaApi('/tt_user/oauth2/refresh_token/', {
    method: 'POST',
    json: { client_id: env.TIKTOK_EMPRESA_APP_ID, client_secret: env.TIKTOK_EMPRESA_SECRET, grant_type: 'refresh_token', refresh_token: env.TIKTOK_EMPRESA_REFRESH_TOKEN },
    fetchImpl,
  });
  if (!data.access_token || !data.open_id) throw new Error('TikTok para empresas no renovó el acceso');
  const permisos = String(data.scope ?? '').split(',');
  if (data.scope && !permisos.includes('video.publish')) throw new Error('el permiso de TikTok para empresas no incluye video.publish: volvé a autorizar con tiktok-empresa-auth.mjs');
  return data;
}

/** Espera el resultado (/business/publish/status/): PUBLISH_COMPLETE o FAILED; si tarda, devuelve el último estado.
 * @param {Record<string, any>} opts
 */
export async function esperarPublicacion({ token, businessId, publishId, intentos = 9, esperaMs = 10000, fetchImpl = fetch, dormir }) {
  let estado = {};
  for (let i = 0; i < intentos; i++) {
    estado = await empresaApi('/business/publish/status/', { token, query: { business_id: businessId, publish_id: publishId }, fetchImpl });
    if (estado.status === 'PUBLISH_COMPLETE' || estado.status === 'FAILED') return estado;
    if (i < intentos - 1) await dormir(esperaMs);
  }
  return estado;
}

/**
 * Publica una pieza en TikTok sin bandeja: lee los ajustes de la cuenta, frena si algo no se puede (cuenta privada,
 * video más largo que lo permitido), publica y espera el resultado. Devuelve el registro para publicado/<stem>.json.
 * Si tira error, la pieza NO salió (así el turno puede mandarla a la bandeja sin duplicarla): un problema al consultar
 * el estado después de publicar no es error, queda "sin_confirmar".
 * @param {Record<string, any>} opts
 */
export async function publicarEmpresa({ post, images, videoUrl, videoFile, token, businessId, env = process.env, fetchImpl = fetch, dormir }) {
  const video = post.tiktok?.format === 'video';
  const sello = video ? selloDe(videoFile) : {};
  const ajustes = await empresaApi('/business/video/settings/', { token, query: { business_id: businessId }, fetchImpl });
  const problemas = problemasDeAjustes(ajustes, { duracionSeg: Number(sello.seconds) || 0 });
  if (problemas.length) throw new Error(problemas.join('; '));
  const ia = video && etiquetaIA(sello, env);
  const portadaMs = sello.portada > 0 ? (sello.portada * 1000) / 2 : undefined;
  const cuerpo = video ? cuerpoVideo({ businessId, post, videoUrl, portadaMs, ajustes, ia }) : cuerpoFotos({ businessId, post, images, ajustes });
  const { share_id: publishId } = await empresaApi(video ? '/business/video/publish/' : '/business/photo/publish/', { token, method: 'POST', json: cuerpo, fetchImpl });
  if (!publishId) throw new Error('TikTok para empresas no devolvió el id de la publicación');
  const estado = await esperarPublicacion({ token, businessId, publishId, fetchImpl, dormir }).catch(() => ({ status: 'sin_confirmar' }));
  if (estado.status === 'FAILED') throw new Error(`TikTok no publicó la pieza (${estado.reason ?? 'sin motivo'})`);
  const { is_brand_organic: promocional, is_branded_content: pagado } = cuerpo.post_info;
  return {
    publish_id: publishId,
    mode: 'directo',
    api: 'empresa',
    format: video ? 'video' : 'photo',
    estado: estado.status ?? 'enviado',
    ...(estado.post_ids?.length ? { post_ids: estado.post_ids } : {}),
    etiquetas: { ia, promocional, pagado },
    at: new Date().toISOString(),
  };
}

/** Lo que mostraría el turno de prueba (dry-run): el cuerpo exacto que se mandaría, sin credenciales.
 * @param {Record<string, any>} opts
 */
export function cuerpoDePrueba({ post, images, videoUrl, videoFile, env = process.env }) {
  const video = post.tiktok?.format === 'video';
  const sello = video ? selloDe(videoFile) : {};
  const businessId = '(open_id de la cuenta)';
  if (!video) return { endpoint: '/business/photo/publish/', cuerpo: cuerpoFotos({ businessId, post, images }) };
  const portadaMs = sello.portada > 0 ? (sello.portada * 1000) / 2 : undefined;
  return { endpoint: '/business/video/publish/', cuerpo: cuerpoVideo({ businessId, post, videoUrl, portadaMs, ia: etiquetaIA(sello, env) }) };
}

/** Código de autorización de la dirección a la que vuelve TikTok (solo si vuelve a chehagamos.com).
 * @param {any} direccion
 */
export function codigoDeVuelta(direccion) {
  let u;
  try {
    u = new URL(String(direccion).trim());
  } catch {
    throw new Error('Eso no es una dirección: copiá la de la barra del navegador.');
  }
  if (u.protocol !== 'https:' || !/(^|\.)chehagamos\.com$/.test(u.hostname)) throw new Error('La dirección tiene que ser de https://www.chehagamos.com/redes/…');
  const code = u.searchParams.get('code') ?? u.searchParams.get('auth_code');
  if (!code) throw new Error('Esa dirección no trae ?code=. Probá de nuevo desde el link de autorización.');
  return code;
}

/**
 * Dominio de los videos y las fotos. TikTok solo los baja de un dominio verificado (registro TXT en el DNS); al verificar
 * chehagamos.com quedan cubiertos www.chehagamos.com y cualquier otro subdominio.
 */
export const DOMINIO = 'chehagamos.com';

/**
 * Verificación del dominio en TikTok para empresas (una sola vez, la corre el dueño con tiktok-empresa-auth.mjs dominio).
 * Lo suma a la App (si ya estaba, sigue) y consulta el estado. Devuelve la firma que va en el registro TXT.
 * Estados de TikTok: 0 pendiente, 1 verificado, 2 falló (falta el TXT o todavía no se propagó: probar de nuevo).
 * @param {Record<string, any>} opts
 */
export async function dominioTikTok({ appId, secret, fetchImpl = fetch }) {
  const json = { app_id: appId, secret, url_property_meta: { property_type: 1, url: DOMINIO } };
  let info = null;
  let errorAlSumar = null;
  try {
    info = (await empresaApi('/business/property/add/', { method: 'POST', json, fetchImpl })).url_property_info ?? null;
  } catch (e) {
    errorAlSumar = e; // Lo más común: ya estaba sumado. La consulta de abajo lo aclara.
  }
  try {
    info = (await empresaApi('/business/property/verify/', { method: 'POST', json, fetchImpl })).url_property_info ?? info;
  } catch (e) {
    if (!info) throw new Error([errorAlSumar?.message, e.message].filter(Boolean).join(' / '));
  }
  const estado = Number(info?.property_status ?? 0);
  return { verificado: estado === 1, estado, firma: String(info?.signature ?? '') };
}

/** El link de autorización tiene que ser de TikTok (se abre en el navegador del dueño).
 * @param {any} texto
 */
export function linkDeAutorizacion(texto) {
  let u;
  try {
    u = new URL(String(texto).trim());
  } catch {
    throw new Error('Eso no es un link: copiá el "TikTok account holder authorization URL" de la App.');
  }
  if (u.protocol !== 'https:' || !/(^|\.)tiktok\.com$/.test(u.hostname)) throw new Error('El link de autorización tiene que ser de https://www.tiktok.com/…');
  if (!u.searchParams.has('disable_auto_auth')) u.searchParams.set('disable_auto_auth', '1');
  return u.toString();
}

if (process.argv[1]?.endsWith('tiktok-empresa.mjs')) {
  const [orden, stem] = process.argv.slice(2);
  if (orden !== 'muestra' || !/^[\w-]+$/.test(stem ?? '')) {
    console.log('Uso: node scripts/social/tiktok-empresa.mjs muestra <fecha-o-stem>   (por ejemplo 2026-12-10-3)');
    process.exit(1);
  }
  const SITE = 'https://www.chehagamos.com';
  const post = withPlayedMusic(JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8')), stem);
  if (!post.tiktok) {
    console.log(`${stem} no va a TikTok.`);
    process.exit(0);
  }
  const images = (post.slides ?? []).map((/** @type {any} */ _, /** @type {any} */ i) => `${SITE}/redes/p/${stem}/${String(i + 1).padStart(2, '0')}.jpg`);
  const { endpoint, cuerpo } = cuerpoDePrueba({ post, images, videoUrl: `${SITE}/redes/v/${stem}.mp4`, videoFile: `public/redes/v/${stem}.mp4` });
  console.log(`POST ${EMPRESA_API}${endpoint}\n${JSON.stringify(cuerpo, null, 2)}`);
}
