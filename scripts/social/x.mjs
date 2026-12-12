// X (ex Twitter, 6.ª red, pedido del dueño 07/12/2026): igual que Threads, texto primero en voz porteña, con la misma
// pieza de la cola, la regla de 4 h, el contexto calendario y sin repetir. Lo llama publish.mjs en cada turno.
//
//   node scripts/social/x.mjs dry-run [<stem>] [--ahora AAAA-MM-DDTHH:MM]
//     → muestra el payload exacto, el costo estimado y por qué sale o no, sin llamar a la API.
//
// API oficial: POST https://api.x.com/2/tweets con OAuth 1.0a de usuario (las 4 claves de la App no vencen: no hay
// token que renovar ni que guardar). Credenciales SOLO por entorno (GitHub Secrets): X_API_KEY, X_API_SECRET,
// X_ACCESS_TOKEN, X_ACCESS_SECRET. Sin las cuatro se saltea limpio y las otras redes siguen.
//
// PLATA: desde 2026 la API de X es pago por uso (docs.x.com/x-api/getting-started/pricing, leído el 07/12/2026):
// USD 0,015 por post sin link y USD 0,20 por post CON link. Por eso:
//   X_LINK = perfil (por defecto): sin link en el texto, cierra con "el plan completo, en el link del perfil".
//   X_LINK = post: link medido al plan en cada post (13 veces más caro). Lo decide el dueño.
//   X_TOPE_USD (por defecto 5): tope de gasto estimado del mes calendario; al llegar, X se saltea hasta el mes que viene.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHmac, randomBytes } from 'node:crypto';
import { findSecrets } from '../security/gate.mjs';
import { baEpoch, claveThreads, conPunto, leerAgenda, limpio, lineasDePlanes, repetido, sanitize, vigencia } from './threads.mjs';
import { cabeceraHilo } from './feed-armonia.mjs';

export const X_API = 'https://api.x.com/2';
export const MAX_CHARS = 270; // X permite 280 (un link cuenta 23): margen para que nunca corte.
export const URL_CHARS = 23;
export const COSTO_USD = { texto: 0.015, link: 0.2 }; // precio oficial por post, 07/12/2026
export const HISTORIAL = 'content/social/x-historial.json';
const SITE = 'https://www.chehagamos.com';
const APP = /\bapps?\b/i;
const PRECIO = /\$\s?\d|\b\d[\d.]*\s?(pesos|ars|usd|d[oó]lares)\b/i;
const MARKETING = /imperdible|incre[ií]ble|m[aá]gic[oa]|espectacular|inolvidable|no te lo pod[eé]s perder|experiencia [uú]nica|sumergite|vibrante/i;
// Cualquier cosa que X convierta en link (y cobre como post con URL): http(s), www. o un dominio suelto.
const PARECE_LINK = /https?:\/\/|\bwww\.|\b[a-z0-9-]+\.(com|ar|net|org|io|ly|co|me|tv|app|link)\b/i;

const CLAVES = ['X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_SECRET'];
/**
 * @param {any} [env]
 */
export const xReady = (env = process.env) => CLAVES.every((k) => Boolean(env[k]));
/**
 * @param {any} [env]
 */
export const xLinkMode = (env = process.env) => (env.X_LINK === 'post' ? 'post' : 'perfil');
/**
 * @param {any} [env]
 */
export const xTope = (env = process.env) => {
  const n = Number(env.X_TOPE_USD);
  return Number.isFinite(n) && n >= 0 && env.X_TOPE_USD !== '' && env.X_TOPE_USD !== undefined ? n : 5;
};

/** ¿Va a X? Todo lo de la cola con link al sitio, salvo "x": { "skip": true }.
 * @param {Post} post
 */
export const goesToX = (post) => Boolean(post?.link) && !post.x?.skip;

/** Link con UTM para medir en GA4 lo que llega desde X.
 * @param {any} link
 */
export function xLink(link) {
  const u = new URL(link);
  u.searchParams.set('utm_source', 'x');
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', 'perfil');
  return u.toString();
}

/** Largo como lo cuenta X: cada link vale 23.
 * @param {any} text
 */
export const largoX = (text) => text.replace(/https?:\/\/\S+/g, 'x'.repeat(URL_CHARS)).length;

const CIERRE_PERFIL = 'El plan completo, en el link del perfil.';

/**
 * Copy: (serie del día) + gancho + 1 o 2 planes + cierre. Máximo MAX_CHARS como cuenta X.
 * Si el equipo escribió "x": { "text" } en la cola, manda ese texto (en modo post se le suma el link si no lo trae).
 * @param {Post} post
 * @param {any} [mode]
 */
export function xText(post, mode = 'perfil') {
  const link = xLink(post.link);
  const cierreLink = mode === 'post' ? `El plan completo: ${link}` : CIERRE_PERFIL;
  const propio = post.x?.text && sanitize(post.x.text);
  if (propio) return mode === 'post' && !propio.includes('chehagamos.com') ? `${propio}\n\n${link}` : propio;
  const cover = (post.slides ?? []).find((/** @type {any} */ s) => s.kind === 'cover');
  const closing = (post.slides ?? []).find((/** @type {any} */ s) => s.kind === 'closing');
  const gancho = limpio(post.x?.gancho ?? post.threads?.gancho ?? cover?.title ?? post.pillar ?? '');
  const invitacion = limpio(post.x?.cierre ?? post.threads?.cierre ?? closing?.title ?? '¿A cuál vas?');
  const cierre = `${conPunto(invitacion)} ${cierreLink}`;
  const serie = cabeceraHilo(post.hilo)?.split('\n')[0] ?? null;
  const planes = lineasDePlanes(post);
  for (let n = Math.min(2, planes.length); n >= 0; n--) {
    for (const corta of [false, true]) {
      const body = planes.slice(0, n).map((/** @type {any} */ l) => (corta ? l.split('. ')[0] : l));
      for (const cab of serie ? [serie, null] : [null]) {
        const text = sanitize([cab, gancho, body.join('\n'), cierre].filter(Boolean).join('\n\n'));
        if (largoX(text) <= MAX_CHARS) return text;
      }
    }
  }
  return sanitize(`${gancho}\n\n${cierre}`);
}

/** Controles del texto antes de mandarlo. En modo perfil NO puede haber nada que X convierta en link (cuesta 13 veces más).
 * @param {any} text
 * @param {any} [mode]
 */
export function xProblems(text, mode = 'perfil') {
  const e = [];
  if (!text) return ['texto vacío'];
  if (largoX(text) > MAX_CHARS) e.push(`${largoX(text)} caracteres (máximo ${MAX_CHARS})`);
  const secretos = findSecrets(text);
  if (secretos.length) e.push(`parece traer un secreto (${secretos.map((s) => s.name).join(', ')})`);
  const links = text.match(/https?:\/\/\S+/g) ?? [];
  if (mode === 'post') {
    if (!links.length) e.push('falta el link a chehagamos.com');
    if (links.some((/** @type {any} */ l) => !l.startsWith(SITE))) e.push('solo links a https://www.chehagamos.com');
  } else if (PARECE_LINK.test(text)) e.push('modo perfil: sin links ni dominios en el texto (X los cobra como post con URL)');
  if (APP.test(text)) e.push('dice “app”: somos un sitio web');
  if (PRECIO.test(text)) e.push('sin precios (a lo sumo GRATIS)');
  if (MARKETING.test(text)) e.push(`sin marketing (“${text.match(MARKETING)[0]}”)`);
  if (/(^|\s)@\w/.test(text)) e.push('sin menciones a usuarios');
  if ((text.match(/(^|\s)#[\p{L}\d_]+/gu) ?? []).length > 1) e.push('como mucho un hashtag');
  return e;
}

// ---------- Plata ----------
/**
 * @param {number} ms
 */
const mesBA = (ms) => new Date(ms - 3 * 3600e3).toISOString().slice(0, 7);
/** Gasto estimado del mes calendario (hora de Buenos Aires) según lo publicado en x-historial.json.
 * @param {any} historial
 * @param {any} nowMs
 */
export function gastoDelMes(historial, nowMs) {
  const mes = mesBA(nowMs);
  return historial.filter((/** @type {any} */ h) => mesBA(Date.parse(h.at)) === mes).reduce((/** @type {any} */ s, /** @type {any} */ h) => s + (h.costo ?? COSTO_USD.texto), 0);
}

// ---------- Payload ----------
/** Todo lo que se mandaría a X y por qué sale o no. No llama a ninguna API.
 * @param {Post} post
 * @param {Record<string, any>} opts
 */
export function prepararX(post, { stem, nowMs = Date.now(), hoy, agenda = leerAgenda(), historial = [], mode = xLinkMode(), tope = xTope() } = {}) {
  const text = xText(post, mode);
  const problemas = xProblems(text, mode);
  const vig = vigencia(post, agenda, nowMs, hoy);
  const clave = claveThreads(post, text);
  const rep = repetido(clave, historial, nowMs);
  const costo = mode === 'post' ? COSTO_USD.link : COSTO_USD.texto;
  const gastado = gastoDelMes(historial, nowMs);
  const motivos = [
    ...problemas.map((p) => `texto: ${p}`),
    ...vig.chequeos.filter((c) => !c.ok).map((c) => `4 h: ${c.motivo}`),
    ...(rep ? [`repetido: ya salió ${rep.stem} (${rep.at.slice(0, 10)})`] : []),
    ...(gastado + costo > tope ? [`tope del mes: USD ${gastado.toFixed(3)} gastados de ${tope} (X_TOPE_USD)`] : []),
  ];
  return { stem, sale: motivos.length === 0, motivos, payload: { text }, chars: largoX(text), clave, costo, gastado, tope, mode, vigencia: vig };
}

// ---------- OAuth 1.0a (HMAC-SHA1) ----------
/**
 * @param {any} s
 */
const pct = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
/** Cabecera Authorization de OAuth 1.0a. El cuerpo JSON no entra en la firma (solo los parámetros oauth_ y de la URL).
 * @param {any} method
 * @param {string} url
 * @param {any} [env]
 * @param {Record<string, any>} opts
 */
export function oauthHeader(method, url, env = process.env, { nonce = randomBytes(16).toString('hex'), timestamp = Math.floor(Date.now() / 1000) } = {}) {
  const u = new URL(url);
  const oauth = {
    oauth_consumer_key: env.X_API_KEY,
    oauth_nonce: nonce,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(timestamp),
    oauth_token: env.X_ACCESS_TOKEN,
    oauth_version: '1.0',
  };
  const params = [...Object.entries(oauth), ...u.searchParams.entries()].map(([k, v]) => [pct(k), pct(v)]).sort(([a, x], [b, y]) => (a === b ? (x < y ? -1 : 1) : a < b ? -1 : 1));
  const base = [method.toUpperCase(), pct(`${u.origin}${u.pathname}`), pct(params.map(([k, v]) => `${k}=${v}`).join('&'))].join('&');
  const firma = createHmac('sha1', `${pct(env.X_API_SECRET)}&${pct(env.X_ACCESS_SECRET)}`).update(base).digest('base64');
  return `OAuth ${Object.entries({ ...oauth, oauth_signature: firma }).map(([k, v]) => `${pct(k)}="${pct(v)}"`).join(', ')}`;
}

/**
 * @param {any} path
 * @param {Record<string, any>} opts
 */
async function xApi(path, { method = 'GET', json, env = process.env }) {
  const url = `${X_API}${path}`;
  const res = await fetch(url, {
    method,
    headers: { Authorization: oauthHeader(method, url, env), ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.errors?.length) {
    const msg = data.detail ?? data.title ?? data.errors?.[0]?.message ?? res.status;
    throw new Error(`X ${method} ${path} → ${res.status} ${msg}`);
  }
  return data;
}

/** Publica el post. Devuelve id y link público.
 * @param {any} prep
 * @param {Record<string, any>} opts
 */
export async function publicarX(prep, { env = process.env } = {}) {
  const { data } = await xApi('/tweets', { method: 'POST', json: prep.payload, env });
  return { id: data.id, url: `https://x.com/i/web/status/${data.id}`, mode: prep.mode, costo: prep.costo, clave: prep.clave, at: new Date().toISOString() };
}

/** Borra un post propio. Solo por pedido del dueño (borrar.json).
 * @param {any} id
 * @param {any} [env]
 */
export const xBorrar = (id, env = process.env) => xApi(`/tweets/${encodeURIComponent(id)}`, { method: 'DELETE', env });

export const leerHistorial = () => (existsSync(HISTORIAL) ? JSON.parse(readFileSync(HISTORIAL, 'utf8')) : []);
/**
 * @param {any} entry
 */
export function anotarHistorial(entry) {
  const h = leerHistorial();
  h.push(entry);
  const corte = Date.now() - 90 * 864e5;
  mkdirSync('content/social', { recursive: true });
  writeFileSync(HISTORIAL, JSON.stringify(h.filter((/** @type {any} */ x) => Date.parse(x.at) >= corte), null, 2) + '\n');
}

/** Vista de la prueba: el payload exacto (las claves nunca se muestran).
 * @param {any} prep
 * @param {any} now
 */
export function mostrarPrueba(prep, now) {
  const v = prep.vigencia;
  return [
    `── X · ${prep.stem} · ${prep.sale ? 'SALE' : 'NO SALE'} (${now.date} ${now.time} ART) · modo ${prep.mode}`,
    `POST ${X_API}/tweets`,
    JSON.stringify(prep.payload, null, 2),
    `Caracteres: ${prep.chars}/${MAX_CHARS} · costo USD ${prep.costo} · mes: USD ${prep.gastado.toFixed(3)} de ${prep.tope} · clave: ${prep.clave}`,
    `Regla de 4 h: ${v.eventos ? v.chequeos.map((/** @type {any} */ c) => (c.ok ? `ok "${c.id}" ${c.que} en ${c.faltan} min (${c.dia})` : `✗ ${c.motivo}`)).join(' | ') : 'sin eventos con fecha (lugar o guía siempre disponible)'}`,
    ...(prep.motivos.length ? [`Motivos: ${prep.motivos.join(' · ')}`] : []),
  ].join('\n');
}

if (process.argv[1]?.endsWith('x.mjs')) {
  const args = process.argv.slice(2).filter((a) => a !== 'dry-run');
  const i = args.indexOf('--ahora');
  const ahora = i >= 0 ? args.splice(i, 2)[1] : null;
  const nowMs = ahora ? baEpoch(ahora.slice(0, 10), ahora.slice(11, 16)) : Date.now();
  const ba = new Date(nowMs - 3 * 3600e3).toISOString();
  const now = { date: ba.slice(0, 10), time: ba.slice(11, 16) };
  const stems = args.length ? args : readdirSync('content/social/cola').filter((f) => f.startsWith(now.date)).map((f) => f.slice(0, -5)).sort();
  const agenda = leerAgenda();
  const historial = leerHistorial();
  for (const stem of stems) {
    const post = JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8'));
    console.log(`${mostrarPrueba(prepararX(post, { stem, nowMs, hoy: now.date, agenda, historial }), now)}\n`);
  }
  console.log(`Credenciales: ${xReady() ? 'cargadas' : 'faltan X_API_KEY / X_API_SECRET / X_ACCESS_TOKEN / X_ACCESS_SECRET (en el robot se saltea limpio)'} · modo ${xLinkMode()} · tope USD ${xTope()} · prueba: no se llamó a ninguna API.`);
}
