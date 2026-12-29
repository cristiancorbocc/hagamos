// Instagram a mano (dueño, 25/12/2026: «Usemos sólo esos datos para hacer el análisis e ir aprendiendo»). La cuenta nueva
// @chehagamos.ba se sube a mano. Desde el 28/12/2026 los números los baja la API una vez por semana, los lunes, solo lectura (`lecturaDeApi`; dueño:
// «sí quiero la API para bajar información […] lo único que no quiero es subir»); las capturas del dueño quedan de respaldo. Las dos cuentas nunca se mezclan (otra audiencia, otro promedio): con MIN_PIEZAS
// medidas decide SOLO la nueva; hasta ahí sigue de punto de partida lo aprendido con la anterior. Sin esa espera, el
// mejor molde («Gratis y bueno», 1,58) bajaba a 0,69 sin un solo dato en contra (medido el 25/12/2026).
//   node scripts/social/instagram-manual.mjs <lectura.json>     suma una lectura (nada inventado: dato que no se lee, no va)
// lectura.json: { "at": "2026-12-28T20:00:00-03:00", "seguidores": 20, "piezas": [{ "stem": "2026-12-26-3",
//   "subido": "2026-12-26T08:02:00-03:00", "vistas": 120, "alcance": 90, "guardados": 2, "envios": 3, "likes": 5,
//   "comentarios": 1, "follows": 1, "segundosVistos": 9.5, "duracion": 31 }] }
// Un reel que no está en la cola (los verticales de barrios) lleva además "molde" y "tema".
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export const MIN_PIEZAS = 12; // dos días de turnos completos
export const ARCHIVO = 'instagram-manual.json';
export const RUTA = `content/social/datos/${ARCHIVO}`;
const NUMEROS = ['vistas', 'alcance', 'guardados', 'envios', 'likes', 'comentarios', 'follows', 'segundosVistos', 'duracion'];
/** @param {any} x */
const iso = (x) => typeof x === 'string' && Number.isFinite(Date.parse(x));

/** @param {string} [datos] @returns {any} */
export const leerManual = (datos = 'content/social/datos') => (existsSync(`${datos}/${ARCHIVO}`) ? JSON.parse(readFileSync(`${datos}/${ARCHIVO}`, 'utf8')) : null);

/** Problemas de una lectura (vacío = bien). `enCola(stem)` dice si la pieza existe en la cola.
 * @param {any} l @param {(stem: string) => boolean} [enCola] */
export function problemasDeLectura(l, enCola = () => true) {
  /** @type {string[]} */ const out = [];
  if (!iso(l?.at)) out.push('"at" tiene que ser la fecha y hora de la captura');
  if (l?.seguidores != null && !(Number.isInteger(l.seguidores) && l.seguidores >= 0)) out.push('"seguidores" inválido');
  for (const p of l?.piezas ?? []) {
    const id = p.stem || '(sin stem)';
    if (!p.stem || (!enCola(p.stem) && !(p.molde && p.tema))) out.push(`${id}: no está en la cola; si es un video aparte, falta "molde" y "tema"`);
    if (!iso(p.subido) || Date.parse(p.subido) > Date.parse(l.at)) out.push(`${id}: "subido" falta o es posterior a la captura`);
    for (const c of NUMEROS) if (p[c] != null && !(typeof p[c] === 'number' && p[c] >= 0)) out.push(`${id}: "${c}" inválido`);
    if (p.vistas == null && p.alcance == null) out.push(`${id}: falta "vistas" o "alcance"`);
  }
  return out;
}

/** Suma una lectura (puro). Por pieza queda la captura más nueva; un dato que esa captura no muestra conserva el anterior.
 * @param {any} manual @param {any} l */
export function sumarLectura(manual, l) {
  const piezas = { ...(manual.piezas ?? {}) };
  for (const { stem, ...p } of l.piezas ?? []) {
    const previo = piezas[stem];
    if (previo && Date.parse(previo.visto) > Date.parse(l.at)) continue;
    piezas[stem] = { ...previo, ...Object.fromEntries(Object.entries(p).filter(([, v]) => v != null)), visto: l.at };
  }
  const seguidores = l.seguidores == null ? manual.seguidores : [...(manual.seguidores ?? []).filter((/** @type {any} */ s) => s.at !== l.at), { at: l.at, n: l.seguidores }].sort((/** @type {any} */ a, /** @type {any} */ b) => Date.parse(a.at) - Date.parse(b.at));
  return { ...manual, fetchedAt: Date.parse(l.at) > Date.parse(manual.fetchedAt ?? 0) ? l.at : manual.fetchedAt, seguidores, piezas };
}

/**
 * Las piezas a mano con la forma que da la API. Solo entran las leídas con 24 h o más de subidas (HORAS_LECTURA): una
 * captura temprana haría parecer flojo a un reel recién subido.
 * @param {any} manual @param {number} [horas] @returns {any[]}
 */
export function mediaManual(manual, horas = 24) {
  return Object.entries(/** @type {Record<string, any>} */ (manual?.piezas ?? {}))
    .filter(([, p]) => Date.parse(p.visto) - Date.parse(p.subido) >= horas * 3600e3)
    .map(([stem, p]) => ({
      id: `mano:${stem}`, stem, timestamp: p.subido, like_count: p.likes, comments_count: p.comentarios, molde: p.molde, tema: p.tema,
      insights: {
        views: p.vistas, reach: p.alcance, saved: p.guardados, shares: p.envios, follows: p.follows,
        ...(p.segundosVistos != null && p.duracion ? { average_view_percentage: Math.min(100, (p.segundosVistos / p.duracion) * 100) } : {}),
      },
    }));
}

/** Las piezas de la cuenta nueva si ya alcanzan para decidir; si no, null y sigue la referencia anterior. @param {any} manual */
export function mediaQueDecide(manual) {
  const media = manual ? mediaManual(manual) : [];
  return media.length >= MIN_PIEZAS ? media : null;
}

/** El Instagram de una pieza: por el turno si se subió a mano, por el id si salió por la API.
 * @param {string} stem @param {any} publicado @param {any[]} media */
export const buscarInstagram = (stem, publicado, media) => media.find((m) => (m.stem ? m.stem === stem : publicado?.instagram?.id != null && String(m.id) === String(publicado.instagram.id))) ?? null;

/** La cuenta con la forma de instagram.json; los seguidores solo cuentan el día en que se leyeron.
 * @param {any} manual @param {string} hoy @param {(d: Date) => string} fecha */
export function cuentaManual(manual, hoy, fecha) {
  const s = (manual?.seguidores ?? []).filter((/** @type {any} */ x) => fecha(new Date(x.at)) === hoy).at(-1);
  return { account: s ? { followers_count: s.n } : {}, media: mediaManual(manual) };
}

/** Separa los seguidores de la cuenta anterior: compararlos con los de la nueva daría una caída que no existió.
 * @param {any} hist @param {string} desde */
export function separarCuentaAnterior(hist, desde) {
  const fechas = Object.fromEntries(Object.entries(/** @type {Record<string, any>} */ (hist?.fechas ?? {})).map(([f, { instagram, ...r }]) => [f, instagram == null ? r : f < desde ? { ...r, instagram_anterior: instagram } : { ...r, instagram }]));
  return { ...hist, fechas };
}

/** La cuenta que Meta cerró: sus números no se piden más ni se mezclan con los de la nueva. */
export const CUENTA_ANTERIOR = '17841440453287173';

/** @param {any} s @returns {Set<string>} */
const palabras = (s) => new Set(String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]{4,}/g) ?? []);
/** @param {any} p */
const textosDe = (p) => [p.title, p.instagram?.caption, p.tiktok?.title, p.tiktok?.caption, p.youtube?.title, p.youtube?.description, p.facebook?.text].filter(Boolean).join(' ');

/**
 * De qué pieza es un reel subido a mano (puro): la que comparte las palabras del comienzo del texto, escrita para esos días. Si dos
 * se parecen igual o ninguna alcanza, null: queda en `sinPieza` y no se adivina. `cola`: [{ stem, post }].
 * @param {any} m @param {{ stem: string, post: any }[]} cola @returns {string | null}
 */
export function piezaDe(m, cola) {
  const inicio = palabras(String(m.caption ?? '').replace(/#\S+/g, '').slice(0, 160));
  if (inicio.size < 3) return null;
  const dias = (/** @type {string} */ stem) => (Date.parse(m.timestamp) - Date.parse(`${stem.slice(0, 10)}T00:00:00-03:00`)) / 864e5;
  const [a, b] = cola
    .filter(({ stem }) => dias(stem) >= -1 && dias(stem) <= 4)
    .map(({ stem, post }) => { const t = palabras(textosDe(post)); return { stem, parecido: [...inicio].filter((x) => t.has(x)).length / inicio.size }; })
    .sort((x, y) => y.parecido - x.parecido);
  return a && a.parecido >= 0.6 && a.parecido - (b?.parecido ?? 0) >= 0.15 ? a.stem : null;
}

/** Lo que devuelve la API con la forma de una lectura (puro). Un reel cuyos números fallaron no entra: no se carga como cero.
 * @param {any} datos @param {{ stem: string, post: any }[]} cola @param {string} at */
export function lecturaDeApi({ account, media = [] }, cola, at) {
  /** @type {any[]} */ const piezas = [], /** @type {any[]} */ sinPieza = [];
  for (const m of media) {
    const i = m.insights ?? {};
    if (i.error || (i.views == null && i.reach == null)) continue;
    const stem = piezaDe(m, cola);
    if (!stem || piezas.some((p) => p.stem === stem)) { sinPieza.push({ id: m.id, permalink: m.permalink, subido: m.timestamp, vistas: i.views }); continue; }
    piezas.push({ stem, subido: m.timestamp, vistas: i.views, alcance: i.reach, guardados: i.saved, envios: i.shares, likes: m.like_count, comentarios: m.comments_count, follows: i.follows,
      segundosVistos: i.ig_reels_avg_watch_time == null ? null : i.ig_reels_avg_watch_time / 1000 });
  }
  return { at, seguidores: account?.followers_count, piezas, sinPieza };
}

export const USUARIO = 'chehagamos.ba';

/** El número de la cuenta nueva si ya se conoce: el secreto IG_USER_ID o el que el robot encontró; nunca el de la anterior.
 * @param {any} env @param {any} [manual] @returns {string | null} */
export const idConocido = (env, manual) => [env?.IG_USER_ID, manual?.idCuenta].find((x) => /^\d+$/.test(String(x ?? '')) && String(x) !== CUENTA_ANTERIOR) ?? null;

/** El número de la cuenta según la página de Facebook a la que está vinculada (puro): así el dueño no lo tiene que buscar (28/12/2026).
 * @param {any} pagina respuesta de /{página}?fields=instagram_business_account{id,username} */
export function idDeLaPagina(pagina) {
  const c = pagina?.instagram_business_account;
  if (c?.username === USUARIO && /^\d+$/.test(String(c.id))) return String(c.id);
  throw new Error(c ? `la página de Facebook tiene vinculada @${c.username ?? 'otra cuenta'}, no @${USUARIO}` : `la página de Facebook no tiene vinculada @${USUARIO}, o al token le falta permiso para verla`);
}

/** ¿Toca leer? Una vez por semana, el lunes antes del análisis (dueño, 28/12/2026: «no hace falta todos los días. Tampoco me gusta llamar
 * la atención de Meta»). Si ese lunes no se pudo, el día siguiente.
 * @param {any} manual @param {string} hoy @param {(d: Date) => string} fecha */
export function tocaLeerApi(manual, hoy, fecha) {
  if (!manual?.apiAt) return true;
  const ultima = fecha(new Date(manual.apiAt));
  const dia = new Date(`${hoy}T12:00:00Z`);
  const lunes = new Date(dia.getTime() - ((dia.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
  return ultima < lunes || Boolean(manual.apiError && ultima !== hoy);
}

if (process.argv[1]?.endsWith('instagram-manual.mjs')) {
  const l = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const malas = problemasDeLectura(l, (stem) => existsSync(`content/social/cola/${stem}.json`));
  if (malas.length) {
    console.error(malas.map((x) => `✗ ${x}`).join('\n'));
    process.exit(1);
  }
  const manual = sumarLectura(leerManual() ?? { cuenta: '@chehagamos.ba', desde: '2026-12-25' }, l);
  writeFileSync(RUTA, `${JSON.stringify(manual, null, 1)}\n`);
  console.log(`${RUTA}: ${Object.keys(manual.piezas ?? {}).length} piezas, ${mediaManual(manual).length} con 24 h o más (con ${MIN_PIEZAS} decide solo la cuenta nueva). Ahora: node scripts/social/analyze-learnings.mjs`);
}
