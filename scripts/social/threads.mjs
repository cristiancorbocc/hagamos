// Threads (5.ª red, dueño 06/12/2026): texto primero. Un post corto en voz porteña con link clickeable al plan.
// Lo llama publish.mjs en cada turno, con la misma publicación de la cola que va a las otras cuatro redes.
//
//   node scripts/social/threads.mjs dry-run [<stem>] [--ahora AAAA-MM-DDTHH:MM]
//     → muestra el payload exacto (texto, link, chequeo de 4 h y de repetidos) sin llamar a la API.
//
// API oficial (graph.threads.net, v1.0): POST /me/threads (contenedor) → POST /{id}/threads_publish.
// Credenciales SOLO por entorno (GitHub Secrets): THREADS_ACCESS_TOKEN (token largo de Threads; publica en /me,
// 60 días, se renueva solo cada 7 con th_refresh_token). Sin credenciales: se saltea limpio y las otras redes siguen.
// THREADS_MODE: text (por defecto) | video (si existe el .mp4 del turno lo sube con el texto; si no, texto).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { findSecrets } from '../security/gate.mjs';
import { agendaConPagina, todayInBuenosAires } from '../../src/events/importer.ts';
import { FECHAS } from '../../src/events/fechas.ts';
import { cabeceraHilo, retomaTexto } from './feed-armonia.mjs';
import { conUtm, linkMedido, medirLinks } from './link-medido.mjs';
import { aplicar, conDestino, motivoDe } from './motivo-link.mjs';
import { conTextoFinal } from './texto-final.mjs';
import { motivoMeta } from './meta-errores.mjs';
import { fechaBA, horaBA } from '../../src/lib/fechaBA.ts';

/** @typedef {Record<string, any>} Post Pieza de la cola (la misma forma abierta que en publish.mjs). */

export const TH = 'https://graph.threads.net/v1.0';
export const MAX_CHARS = 480; // Threads permite 500: margen para que nunca corte.
export const MIN_ANTICIPACION_MIN = 240; // 4 h entre ahora y el inicio del evento (hora de Buenos Aires).
export const DIAS_SIN_REPETIR = 7; // el mismo plan (misma URL) no vuelve a Threads en 7 días, como los lugares en variedad.mjs
export const HISTORIAL = 'content/social/threads-historial.json';
const SITE = 'https://www.chehagamos.com';
const APP = /\bapps?\b/i; // somos un sitio web, nunca "app"
const PRECIO = /\$\s?\d|\b\d[\d.]*\s?(pesos|ars|usd|d[oó]lares)\b/i; // sin precios: a lo sumo "GRATIS"
const MARKETING = /imperdible|incre[ií]ble|m[aá]gic[oa]|espectacular|inolvidable|no te lo pod[eé]s perder|experiencia [uú]nica|sumergite|vibrante/i;
// Páginas "de lista" que cambian solas (agenda de hoy, gratis, finde…): ahí se repite el link, no el texto.
const HUB = /^\/(agenda(\/(hoy|manana|este-finde|gratis|semana|[a-z-]+-este-finde))?|planes|escapadas|mapa|blog|arma-tu-salida|lugares(\/tipo\/[a-z-]+)?)?\/?$/;

// Se publica en la cuenta dueña del token (/me): el número de cuenta no hace falta. El 06/12/2026 el primer turno falló
// con "The requested resource does not exist" porque THREADS_USER_ID no era el de la cuenta (queda solo como referencia).
/**
 * @param {any} [env]
 */
export const thReady = (env = process.env) => Boolean(env.THREADS_ACCESS_TOKEN);
export const TH_CUENTA = 'me';
/**
 * @param {any} [env]
 */
export const thMode = (env = process.env) => (env.THREADS_MODE === 'video' ? 'video' : 'text');

/** ¿Va a Threads? Todo lo de la cola, salvo "threads": { "skip": true }.
 * @param {Post} post
 */
export const goesToThreads = (post) => Boolean(post?.link) && !post.threads?.skip;

/**
 * Link con UTM para medir en GA4 lo que llega desde Threads. Va en la tarjeta del post (link_attachment), que muestra
 * foto, título y dominio, nunca la URL entera. En el texto, si hace falta un link, va el corto (link-medido.mjs).
 * Con la pieza (`stem`) en utm_content: así GA4 sabe qué post trajo a cada persona (auditoría RED-30, 10/12/2026).
 * @param {any} link
 * @param {any} stem
 */
export const threadsLink = (link, stem) => conUtm(link, 'threads', stem);

// ---------- Texto ----------
/** Sanitiza: NFC, sin caracteres de control ni invisibles, sin espacios dobles, máximo 2 saltos seguidos.
 * @param {any} [text]
 */
export function sanitize(text = '') {
  return String(text)
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * @param {any} [s]
 */
export const limpio = (s = '') => sanitize(s).replace(/\s*\(link en la bio\)/gi, '').replace(/\s*(Más|Todas?|Todos)[^.]*chehagamos\.com\.?/gi, '').trim();
/**
 * @param {any} s
 */
export const conPunto = (s) => (/[.!?…:]$/.test(s) ? s : `${s}.`);

/** Líneas de planes: las placas de cada plan; si el video no tiene placas de plan, las líneas con emoji del texto de IG.
 * @param {Post} post
 */
export function lineasDePlanes(post) {
  const items = (post.slides ?? []).filter((/** @type {any} */ s) => s.kind === 'item' && s.title);
  if (items.length >= 2) return items.map((/** @type {any} */ s) => `• ${limpio(s.title)}${s.lines?.[0] ? `. ${conPunto(limpio(s.lines[0]))}` : ''}`);
  const cap = post.instagram?.caption ?? post.tiktok?.caption ?? '';
  return cap
    .split('\n')
    .slice(1)
    .map((/** @type {any} */ l) => l.trim())
    .filter((/** @type {any} */ l) => /^\p{Extended_Pictographic}|^[•·-]\s/u.test(l))
    .map((/** @type {any} */ l) => `• ${limpio(l.replace(/^(\p{Extended_Pictographic}|️|[•·-])+\s*/u, ''))}`);
}

/**
 * Copy del post con video (dueño, 28/12/2026: «En el copy no quiero citas de ningún tipo… subas todo vídeo. Ya no más texto»):
 * el texto de Facebook de la pieza, sin música, fotos, fuentes ni «según…», y el link corto en su renglón.
 * @param {any} post @param {string} link @returns {string | null}
 */
export function copyDeVideo(post, link) {
  const fb = post.piezaDelDueno && post.facebook?.text;
  if (!fb) return null;
  const parrafos = sanitize(fb).split('\n').filter((l) => !/^(M[uú]sica|Fotos?|Mapa|Fuentes?|Cr[eé]ditos?)\b/i.test(l.trim()));
  const limpioDeCitas = parrafos
    .join('\n')
    .replace(/,? según (la Ciudad|Turismo( de)? (la Ciudad|Buenos Aires)|su sitio|la fuente)( oficial)?/gi, '')
    .replace(/confirm(alo|á) en la fuente(?: antes de ir)?/gi, (m) => (m[0] === 'C' ? 'Confirmá antes de ir' : 'confirmá antes de ir'))
    .replace(/\s*https:\/\/www\.chehagamos\.com\/\S*/g, ' ')
    .replace(/ (?:[^.?!\n]*):\s*$/g, '');
  const texto = `${sanitize(limpioDeCitas)}\n\n${link}`;
  return texto.length <= MAX_CHARS ? texto : null;
}

/** Lo que piden las licencias (música CC BY) va en una respuesta al propio post, nunca en el copy. @param {any} post */
export function creditosDeVideo(post) {
  const textos = [post.facebook?.text, post.instagram?.caption, post.tiktok?.caption, post.youtube?.description].filter(Boolean).join('\n');
  const musica = textos.match(/^Música: .*CC BY.*$/m)?.[0]?.trim();
  if (!musica) return null;
  return `${conPunto(musica)}${/fotos ilustrativas/i.test(textos) ? ' Fotos ilustrativas.' : ''}`;
}

/** ¿El link va en la tarjeta? Sí en los posts de texto; un video no lleva tarjeta (link_attachment es solo de texto). */
const conTarjeta = () => thMode() !== 'video';

/**
 * Copy Text-First: gancho (línea 1) + 2 o 3 líneas de planes + cierre que lleva al link. Máximo MAX_CHARS.
 * Si el equipo escribió "threads": { "text" } en la cola, manda ese texto (en un video se le suma el link si no lo trae).
 * Dueño, 09/12/2026 («quedan horribles las utms»): en un post de texto el link va solo en la tarjeta, con la UTM, y el
 * texto invita a abrirla; en un video va en el texto, corto y medido (www.chehagamos.com/th/<ruta>). Cualquier otro
 * link al sitio que traiga el texto también se acorta y se mide.
 * @param {Post} post
 * @param {Record<string, any>} opts
 */
export function threadsText(post, { tarjeta = conTarjeta() } = {}) {
  const original = post;
  post = conDestino(post); // prueba P4: la página exacta de lo que promete la pieza
  const link = tarjeta ? null : linkMedido(post.link, 'threads');
  // Bitácora del día (feed-armonia.mjs, dueño 06/12/2026): "Finde en CABA · 3/5" y, si retoma, la frase con el barrio
  // real de la pieza de más temprano. Sale del hilo que la guardia calcula desde la cola: nunca inventa una conexión.
  const cabecera = original.piezaDelDueno ? null : cabeceraBitacora(post.hilo); // pieza del dueño: su texto tal cual (11/12/2026)
  const propio = post.threads?.text && medirLinks(aplicar(sanitize(post.threads.text), original), 'threads');
  if (propio) {
    const conLink = !link || propio.includes('chehagamos.com') ? propio : `${propio}\n\n${link}`;
    const conCabecera = cabecera && !conLink.includes(cabecera.split('\n')[0]) ? `${cabecera}\n\n${conLink}` : conLink;
    return conCabecera.length <= MAX_CHARS ? conCabecera : conLink;
  }
  const deVideo = link && copyDeVideo(original, link);
  if (deVideo) return deVideo;
  const cover = (post.slides ?? []).find((/** @type {any} */ s) => s.kind === 'cover');
  const closing = (post.slides ?? []).find((/** @type {any} */ s) => s.kind === 'closing');
  const gancho = limpio(post.threads?.gancho ?? cover?.title ?? post.pillar ?? '');
  const invitacion = limpio(post.threads?.cierre ?? closing?.title ?? '¿A cuál vas?');
  const motivo = motivoDe(original)?.replace(/:$/, '');
  const cierre = link ? `${conPunto(invitacion)} ${motivo ?? 'El plan completo'}: ${link}` : `${conPunto(invitacion)} ${motivo ? `${motivo}, en el link de abajo` : 'El plan completo, en el link de abajo'}.`;
  const planes = lineasDePlanes(post);
  // Sin líneas de planes (cuenta, adivina, juegos y demás moldes) el gancho de la portada se repite entre piezas («¿De
  // qué barrio es?»): manda el texto de Facebook de la misma pieza, que ya la cuenta con nombres (control del 28/12/2026).
  if (!planes.length && !post.threads?.gancho && !post.threads?.cierre) {
    const especifico = textoEspecifico(post, link ? `${motivo ?? 'El plan completo'}: ${link}` : `${motivo ?? 'El plan completo'}, en el link de abajo.`, cabecera);
    if (especifico) return especifico;
  }
  // Hasta 3 líneas; si no entra, se acortan y después se sacan (nunca se corta una palabra). La retoma de la bitácora
  // pesa más que el largo de las líneas: con el mismo número de planes, primero se acortan las líneas y recién después
  // queda solo la serie y la posición.
  for (let n = Math.min(3, planes.length); n >= 0; n--) {
    for (const cab of cabecera ? [cabecera, cabecera.split('\n')[0]] : [null]) {
      for (const corta of [false, true]) {
        const body = planes.slice(0, n).map((/** @type {any} */ l) => (corta ? l.split('. ')[0] : l));
        const resto = planes.length - n;
        if (resto > 0 && n > 0) body.push(`Y ${resto} más en el link.`);
        const text = medirLinks(sanitize([cab, gancho, body.join('\n'), cierre].filter(Boolean).join('\n\n')), 'threads');
        if (text.length <= MAX_CHARS) return text;
      }
    }
  }
  return medirLinks(sanitize(`${gancho}\n\n${cierre}`), 'threads').slice(0, MAX_CHARS);
}

/** El primer párrafo del texto de Facebook sin su link (ni el rótulo que lo presenta), más el cierre. Si no entra, se
 * sacan oraciones enteras antes de la última (la pregunta). null = no hay texto de Facebook.
 * @param {any} post
 * @param {string} cierre
 * @param {string | null} cabecera
 */
function textoEspecifico(post, cierre, cabecera) {
  const parrafo = sanitize(post.facebook?.text ?? '').split('\n\n')[0];
  if (!parrafo) return null;
  const oraciones = parrafo
    .replace(/https?:\/\/\S+/g, '')
    .trim()
    .split(/(?<=[.?!…])\s+(?=[¿¡"«\p{Lu}\d])/u)
    .filter((o) => !o.endsWith(':'));
  const armar = () => {
    const [gancho, ...resto] = oraciones;
    return sanitize([cabecera, gancho, resto.join(' '), cierre].filter(Boolean).join('\n\n'));
  };
  while (oraciones.length > 2 && armar().length > MAX_CHARS) oraciones.splice(-2, 1);
  return oraciones.length && armar().length <= MAX_CHARS ? armar() : null;
}

/** Encabezado de la bitácora de Threads: serie y posición, y cómo retoma (o que sigue más tarde).
 * @param {any} hilo
 */
export function cabeceraBitacora(hilo) {
  const cab = cabeceraHilo(hilo);
  if (!cab) return null;
  const retoma = retomaTexto(hilo) ?? (hilo.rol === 'abre' && hilo.total > 1 ? `Arranca ${hilo.nombre}: sigue en este hilo.` : null);
  return [cab, retoma].filter(Boolean).join('\n');
}

/**
 * Controles del texto antes de mandarlo (mismos patrones de secretos que scripts/security/gate.mjs). Con tarjeta, el
 * link va en link_attachment y el texto puede no traer ninguno; sin tarjeta (video), el texto lo tiene que traer.
 * @param {any} text
 * @param {Record<string, any>} opts
 */
export function threadsProblems(text, { tarjeta = conTarjeta() } = {}) {
  const e = [];
  if (!text) return ['texto vacío'];
  if (text.length > MAX_CHARS) e.push(`${text.length} caracteres (máximo ${MAX_CHARS})`);
  const secretos = findSecrets(text);
  if (secretos.length) e.push(`parece traer un secreto (${secretos.map((s) => s.name).join(', ')})`);
  const links = text.match(/https?:\/\/\S+/g) ?? [];
  if (!links.length && !tarjeta) e.push('falta el link a chehagamos.com');
  if (links.some((/** @type {any} */ l) => !l.startsWith(SITE))) e.push('solo links a https://www.chehagamos.com');
  if (APP.test(text)) e.push('dice “app”: somos un sitio web');
  if (PRECIO.test(text)) e.push('sin precios (a lo sumo GRATIS)');
  if (MARKETING.test(text)) e.push(`sin marketing (“${text.match(MARKETING)[0]}”)`);
  if (/(^|\s)@\w/.test(text)) e.push('sin menciones a usuarios');
  if ((text.match(/(^|\s)#[\p{L}\d_]+/gu) ?? []).length > 1) e.push('Threads admite un solo tema (#)');
  return e;
}

// ---------- Regla de 4 horas ----------
/** Epoch (ms) de un día y hora de Buenos Aires (UTC−3 fijo, sin horario de verano).
 * @param {any} day
 * @param {any} [hhmm]
 */
export const baEpoch = (day, hhmm = '00:00') => {
  const [y, m, d] = day.split('-').map(Number);
  const [h, min] = hhmm.split(':').map(Number);
  return Date.UTC(y, m - 1, d, h + 3, min);
};
/**
 * @param {any} [s]
 */
const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/**
 * @param {any} h
 * @param {any} m
 */
const hh = (h, m) => `${String(h).padStart(2, '0')}:${m ?? '00'}`;

/**
 * Hora del evento leída del texto de horarios. Conservadora: con varias funciones toma la MÁS TEMPRANA; con horario de
 * apertura ("de 14 a 20 h") devuelve el rango. Sin hora clara → null (nunca se inventa).
 * @param {any} [schedule]
 */
export function horaDelEvento(schedule = '') {
  const t = norm(schedule)
    .replace(/\b(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\s+\d{1,2}\b(?!\s*(?:h\b|hs\b|horas?\b|[:.]\d))/g, '$1')
    .replace(/\b(?:del|al|el)\s+\d{1,2}(?:\s+de\s+[a-z]+)?/g, ' ')
    .replace(/\b\d{1,2}\s+de\s+[a-z]+/g, ' ');
  const C = '(?<!\\d)(2[0-3]|[01]?\\d)(?:[:.]([0-5]\\d))?(?!\\d)';
  const rango = new RegExp(`${C}\\s*(?:h|hs|horas?)?\\.?\\s+a\\s+(?:las\\s+)?${C}\\s*(?:h|hs|horas?)\\b`).exec(t) ??
    new RegExp(`\\bde\\s+(?:las\\s+)?${C}\\s*(?:h|hs|horas?)?\\s+a\\s+(?:las\\s+)?${C}`).exec(t);
  if (rango) return { kind: 'range', from: hh(rango[1], rango[2]), to: hh(rango[3], rango[4]) };
  const horas = [];
  for (const m of t.matchAll(new RegExp(`((?:${C}\\s*(?:,|y)\\s*)*${C})\\s*(?:h|hs|horas?)\\b`, 'g')))
    for (const one of m[1].matchAll(new RegExp(C, 'g'))) horas.push(hh(one[1], one[2]));
  for (const m of t.matchAll(/(?:a las\s+)(2[0-3]|[01]?\d)(?:[:.]([0-5]\d))?\b/g)) horas.push(hh(m[1], m[2]));
  if (!horas.length) for (const m of t.matchAll(/(?<![\d.])(2[0-3]|[01]?\d)[:.]([0-5]\d)(?![\d.])/g)) horas.push(hh(m[1], m[2]));
  if (!horas.length) return null;
  return { kind: 'times', times: [...new Set(horas)].sort() };
}

/**
 * @param {any} day
 */
const diaSemana = (day) => new Date(`${day}T12:00:00Z`).getUTCDay();
/** ¿Tiene función ese día? (días puntuales, días de la semana o rango corrido).
 * @param {any} e
 * @param {any} day
 */
export function ocurreEl(e, day) {
  if (e.days) return e.days.includes(day);
  if (!e.start || day < e.start || day > (e.end ?? e.start)) return false;
  return !e.weekdays || e.weekdays.includes(diaSemana(day));
}
/** Próximo día con función desde `day` (inclusive), o null si ya terminó.
 * @param {any} e
 * @param {any} day
 */
export function proximoDia(e, day) {
  if (e.days) return e.days.filter((/** @type {any} */ d) => d >= day).sort()[0] ?? null;
  const fin = e.end ?? e.start;
  for (let d = e.start > day ? e.start : day, i = 0; d <= fin && i < 400; i++) {
    if (ocurreEl(e, d)) return d;
    d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
  }
  return null;
}

/**
 * Día del que habla la pieza (dueño, 07/12/2026: "Mañana también es feriado" se frenó porque se juzgó la función de
 * HOY). "diaDelPlan" explícito manda; si no, una pieza que dice "mañana" (no "a la mañana") habla del día siguiente.
 * @param {Post} post
 * @param {any} hoy
 */
export function diaDelPlan(post, hoy) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(post?.diaDelPlan ?? '')) return post.diaDelPlan;
  const texto = [post?.remotion?.gancho?.etiqueta, ...(post?.remotion?.gancho?.lineas ?? []), post?.voz?.bloques?.[0], post?.slides?.[0]?.title, String(post?.instagram?.caption ?? '').split('\n')[0]].filter(Boolean).join(' · ');
  const manana = /(?<!(?:^|[^\p{L}])(?:la|esta|de|por|a|pasado)\s)(?<!\p{L})mañana(?!\p{L})/iu.test(texto);
  return manana ? new Date(Date.parse(`${hoy}T12:00:00Z`) + 864e5).toISOString().slice(0, 10) : hoy;
}

/**
 * Regla dura (dueño, 06/12/2026): inicio del evento − ahora ≥ 4 h, en hora de Buenos Aires.
 * - Se juzga la función del día del que habla la pieza (`dia`, por defecto hoy; ver diaDelPlan) o la siguiente.
 * - Hora puntual: la más temprana tiene que empezar en 4 h o más. Sin hora clara y es hoy → no sale.
 * - Horario de apertura ("de 14 a 20 h", muestras y paseos): sale si abre en 4 h o más, o si ya abrió y quedan 4 h o
 *   más antes del cierre (07/12/2026: una muestra abierta no "empezó" para el que lee).
 * - Terminado → no sale.
 * @param {any} e
 * @param {any} nowMs
 * @param {any} hoy
 * @param {any} [dia]
 */
export function chequeoHorario(e, nowMs, hoy, dia = hoy) {
  const base = dia > hoy ? dia : hoy;
  const day = ocurreEl(e, base) ? base : proximoDia(e, base);
  if (!day) return { ok: false, motivo: `"${e.title}" ya terminó` };
  const hora = horaDelEvento(e.schedule);
  if (!hora && day === hoy) return { ok: false, motivo: `"${e.title}" es hoy y la fuente no da la hora: no se puede asegurar 4 h de anticipación` };
  const inicio = baEpoch(day, !hora ? '00:00' : hora.kind === 'range' ? hora.from : hora.times[0]);
  const faltan = Math.round((inicio - nowMs) / 60000);
  if (faltan >= MIN_ANTICIPACION_MIN) return { ok: true, dia: day, faltan, que: 'empieza' };
  if (hora?.kind === 'range') {
    const fin = baEpoch(day, hora.to) + (hora.to <= hora.from ? 864e5 : 0);
    const cierra = Math.round((fin - nowMs) / 60000);
    if (cierra >= MIN_ANTICIPACION_MIN) return { ok: true, dia: day, faltan: cierra, que: 'cierra' };
    return { ok: false, motivo: `"${e.title}" cierra en ${cierra} min (mínimo ${MIN_ANTICIPACION_MIN} de horario abierto)`, dia: day, faltan: cierra };
  }
  return { ok: false, motivo: `"${e.title}" empieza en ${faltan} min (mínimo ${MIN_ANTICIPACION_MIN})`, dia: day, faltan };
}

/** Eventos de la agenda que nombra la publicación: link /agenda/<id>, sources "content/…events.json#id" o threads.evento.
 * @param {Post} post
 * @param {any} agenda
 */
export function eventosDelPost(post, agenda) {
  const byId = new Map(agenda.map((/** @type {any} */ e) => [e.id, e]));
  const ids = new Set();
  const path = new URL(post.link).pathname;
  const m = path.match(/^\/agenda\/([a-z0-9-]+)\/?$/);
  if (m && byId.has(m[1])) ids.add(m[1]);
  for (const s of post.sources ?? []) {
    const x = String(s).match(/events\.json#([\w-]+)/);
    if (x) ids.add(x[1]);
  }
  for (const id of [post.threads?.evento ?? []].flat()) ids.add(id);
  return [...ids].map((id) => byId.get(id) ?? { id, title: id, faltante: true });
}

/**
 * La agenda que muestra el sitio, a partir de los datos crudos (dueño, 09/12/2026; auditoría CUR-02): la misma validación,
 * fecha y deduplicación que el build (`agendaConPagina` de src/events/importer.ts, la cuenta que genera las fichas
 * /agenda/<id>). No están lo terminado, lo inválido, la copia oculta de un plan repetido ni los ids viejos de
 * `alias` (content/curaduria/alias-agenda.json): no tienen ficha y el sitio los redirige con 301 a la que se ve.
 * `agenda.ocultas`: id sin ficha → id de la ficha que se ve del mismo plan.
 * @param {any} raw
 * @param {any} curated
 * @param {any} [hoy]
 * @param {any} [alias]
 */
export function agendaDelSitio(raw, curated, hoy = todayInBuenosAires(), alias = {}) {
  const { eventos, redirecciones } = agendaConPagina(raw, curated, hoy, alias);
  return Object.assign(eventos, { ocultas: redirecciones });
}

/**
 * La agenda contra la que se juzga cada pieza: la que muestra el sitio hoy (content/events.json +
 * content/curated-events.json + content/curaduria/alias-agenda.json por agendaDelSitio). Antes se leían los JSON
 * crudos, con las copias ocultas y lo inválido: una pieza que linkeaba una copia oculta pasaba todos los controles y su
 * link no llevaba a ninguna ficha.
 * @param {any} [hoy]
 */
export function leerAgenda(hoy = todayInBuenosAires()) {
  const read = (/** @type {any} */ f, /** @type {any} */ vacio = []) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : vacio);
  const ev = read('content/events.json');
  return agendaDelSitio(Array.isArray(ev) ? ev : (ev.events ?? []), read('content/curated-events.json'), hoy, read('content/curaduria/alias-agenda.json', {}));
}

/** Si `id` no tiene ficha (copia oculta de un plan repetido o id viejo), el id de la ficha que el sitio muestra en su lugar; si no, null.
 * @param {any} id
 * @param {any} agenda
 */
export const copiaQueSeVe = (id, agenda) => (agenda?.ocultas && Object.hasOwn(agenda.ocultas, id) ? agenda.ocultas[id] : null);

/** Vigencia de toda la publicación: si UN evento no llega a las 4 h (o no está en la agenda), no sale en Threads.
 * @param {Post} post
 * @param {any} agenda
 * @param {any} nowMs
 * @param {any} hoy
 */
export function vigencia(post, agenda, nowMs, hoy) {
  const eventos = eventosDelPost(post, agenda);
  const dia = diaDelPlan(post, hoy);
  // `faltante`: validate.mjs y reemplazo.mjs lo cuentan aparte ("ya no está en la agenda"), sin repetirlo.
  const chequeos = eventos.map((e) => (e.faltante ? { id: e.id, faltante: true, ok: false, motivo: `"${e.id}" no está en la agenda (¿vencido?)` } : { id: e.id, ...chequeoHorario(e, nowMs, hoy, dia) }));
  return { ok: chequeos.every((c) => c.ok), eventos: eventos.length, chequeos };
}

// ---------- Repetidos ----------
/** Fechas especiales (/agenda/navidad, /agenda/ano-nuevo…), meses (/agenda/enero-2027), barrios (/barrios/<b>) y
 * /hoy/<barrio> son listas, no un plan: antes caían en la clave por URL y la página de Navidad frenó 5 turnos de
 * Threads del 23 y 24/12/2026 por «repetido» (orquestador, 25/12/2026).
 * @param {string} path
 */
const FECHAS_PATH = new Set(FECHAS.map((f) => `/agenda/${f.slug}`));
const MES_PATH = /^\/agenda\/(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)-\d{4}$/;
export function esListaFija(/** @type {string} */ path) {
  const p = path.replace(/\/$/, '');
  return FECHAS_PATH.has(p) || MES_PATH.test(p) || /^\/(barrios|hoy)\/[a-z0-9-]+$/.test(p);
}

/** Clave de repetido: la URL del plan; en páginas de lista (agenda de hoy, gratis…), el texto.
 * @param {Post} post
 * @param {any} text
 */
export function claveThreads(post, text) {
  const path = new URL(post.link).pathname;
  // La página va dentro de la clave (27/12/2026): «3 planes gratis que se terminan» a /agenda/fin-de-ano no es la misma
  // pieza que el mismo gancho a /agenda/navidad (el 26/12 y el 27/12 Threads frenó fin de año como «repetido» de Navidad).
  const pagina = path.replace(/\/$/, '') || '/';
  if (HUB.test(path) || esListaFija(path)) return `texto:${createHash('sha256').update(`${pagina}\n${text}`).digest('hex').slice(0, 16)}`;
  return `url:${path.replace(/\/$/, '')}`;
}
/**
 * @param {any} clave
 * @param {any} historial
 * @param {any} nowMs
 */
export function repetido(clave, historial, nowMs) {
  return historial.find((/** @type {any} */ h) => h.clave === clave && (clave.startsWith('texto:') || nowMs - Date.parse(h.at) < DIAS_SIN_REPETIR * 864e5)) ?? null;
}

// ---------- Payload y API ----------
/** Todo lo que se mandaría a Threads y por qué sale o no. No llama a ninguna API.
 * @param {Post} post
 * @param {Record<string, any>} opts
 */
export function prepararThreads(post, { stem, nowMs = Date.now(), hoy, agenda = leerAgenda(), historial = [], mode = thMode(), hayVideo = false, videoUrl } = {}) {
  const video = mode === 'video' && hayVideo;
  const text = threadsText(post, { tarjeta: !video });
  const problemas = threadsProblems(text, { tarjeta: !video });
  const vig = vigencia(post, agenda, nowMs, hoy);
  const clave = claveThreads(post, text);
  const rep = repetido(clave, historial, nowMs);
  const payload = video ? { media_type: 'VIDEO', video_url: videoUrl, text } : { media_type: 'TEXT', text, link_attachment: threadsLink(conDestino(post).link, stem) };
  const motivos = [...problemas.map((p) => `texto: ${p}`), ...vig.chequeos.filter((c) => !c.ok).map((c) => `4 h: ${c.motivo}`), ...(rep ? [`repetido: ya salió ${rep.stem} (${rep.at.slice(0, 10)})`] : [])];
  return { stem, sale: motivos.length === 0, motivos, payload, chars: text.length, clave, vigencia: vig };
}

/**
 * @param {any} path
 * @param {Record<string, any>} opts
 */
async function th(path, { method = 'GET', form = {}, token }) {
  const url = new URL(`${TH}${path}`);
  let body;
  if (method === 'GET') {
    for (const [k, v] of Object.entries(form)) url.searchParams.set(k, v);
    url.searchParams.set('access_token', token);
  } else body = new URLSearchParams({ ...form, access_token: token });
  const res = await fetch(url, { method, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(`Threads ${method} ${path} → ${motivoMeta(data.error, res.status)}`);
  return data;
}

/** Threads rechaza seguido el primer intento con "Invalid Link Attachment" (código 4279047) porque todavía no leyó la
 * tarjeta del link; el reintento de 15 min después siempre sale. Era la causa de casi todo el atraso de Threads (9 de 9
 * corridas en rojo del 11 al 14/12/2026, orquestador): ahora se reintenta en la misma corrida, a los 30 y a los 60 s.
 */
// RED-02 (17/12/2026): con 30 y 60 s no alcanzaba. El turno de las 08:00 (content/social/turnos/2026-12-17.json) intentó a
// las 07:59, falló con 4279047 tras los dos reintentos (~90 s) y salió recién en la corrida de T+12, cuando la tarjeta del
// link (URL única por pieza con utm_content, nunca vista) ya estaba leída. Se espera hasta ~7,5 min en total (30+60+90+120+150 s):
// Threads sale entre T y T+9, dentro de los ±10 min, en la misma corrida que las otras redes.
export const ESPERAS_LINK_MS = [30000, 60000, 90000, 120000, 150000];
/** @param {string} msg */
export const esLinkInvalido = (msg) => /Invalid Link Attachment|4279047/i.test(msg);

// RED-02 (22/12/2026): en los turnos del 19, 20 y 21/12 el mismo 4279047 llegó al PUBLICAR el contenedor, no al crearlo: no
// se reintentaba y Threads salía en la corrida siguiente (+12 a +16 min; 79 % en hora en la semana). Ahora también se espera
// y se arma otro contenedor. Las esperas se comparten entre crear y publicar, así el total no pasa de ESPERAS_LINK_MS.
/** @param {Record<string, any>} payload @param {unknown} e @param {{ n: number }} usadas @param {(ms: number) => Promise<any>} sleep */
async function esperarTarjeta(payload, e, usadas, sleep) {
  const msg = e instanceof Error ? e.message : String(e);
  if (!payload.link_attachment || !esLinkInvalido(msg) || usadas.n >= ESPERAS_LINK_MS.length) return false;
  await sleep(ESPERAS_LINK_MS[usadas.n++]);
  return true;
}

/** @param {string} uid @param {Record<string, any>} payload @param {string | undefined} token @param {(ms: number) => Promise<any>} sleep @param {{ n: number }} usadas */
async function crearContenedor(uid, payload, token, sleep, usadas) {
  for (;;) {
    try {
      const { id } = await th(`/${uid}/threads`, { method: 'POST', form: payload, token });
      return id;
    } catch (e) {
      if (!(await esperarTarjeta(payload, e, usadas, sleep))) throw e;
    }
  }
}

// RED-02 (17/12/2026, turno de las 12:30): el contenedor se creó tras las esperas del link, pero al publicarlo Threads
// respondió "Media Not Found" (subcódigo 4279009) y la pieza salió recién en la corrida de T+12 (+14 min). Si el
// contenedor se pierde o vence, se arma uno nuevo en la misma corrida (hasta 2 veces). Con ese error no se publicó
// nada, así que no hay riesgo de duplicar.
export const CONTENEDORES_NUEVOS = 2;
/** @param {string} msg */
export const esContenedorPerdido = (msg) => /Media Not Found|4279009|cannot be found|EXPIRED/i.test(msg);

/** @param {string} uid @param {any} prep @param {string | undefined} token @param {(ms: number) => Promise<any>} sleep @param {{ n: number }} usadas */
async function armarYPublicar(uid, prep, token, sleep, usadas) {
  const creation = await crearContenedor(uid, prep.payload, token, sleep, usadas);
  for (let i = 0; ; i++) {
    const { status, error_message } = await th(`/${creation}`, { form: { fields: 'status,error_message' }, token });
    if (status === 'FINISHED') break;
    if (status === 'ERROR' || status === 'EXPIRED') throw new Error(`Threads rechazó el contenedor (${status}${error_message ? `: ${error_message}` : ''})`);
    if (i >= 30) throw new Error('Threads no terminó de procesar a tiempo');
    await sleep(prep.payload.media_type === 'VIDEO' ? 10000 : 3000);
  }
  const { id } = await th(`/${uid}/threads_publish`, { method: 'POST', form: { creation_id: creation }, token });
  return id;
}

/** Publica: contenedor → espera a que termine (texto: segundos; video: hasta ~5 min) → threads_publish → permalink.
 * @param {any} prep
 * @param {Record<string, any>} opts
 */
export async function publicarThreads(prep, { env = process.env, sleep = (/** @type {any} */ ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const token = env.THREADS_ACCESS_TOKEN;
  const uid = TH_CUENTA;
  let id;
  const usadas = { n: 0 };
  for (let perdidos = 0; ; ) {
    try {
      id = await armarYPublicar(uid, prep, token, sleep, usadas);
      break;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (esContenedorPerdido(msg) && perdidos < CONTENEDORES_NUEVOS) perdidos++;
      else if (!(await esperarTarjeta(prep.payload, e, usadas, sleep))) throw e;
    }
  }
  const { permalink } = await th(`/${id}`, { form: { fields: 'permalink' }, token }).catch(() => ({}));
  return conTextoFinal({ id, permalink: permalink ?? null, mode: prep.payload.media_type === 'VIDEO' ? 'video' : 'text', clave: prep.clave, at: new Date().toISOString() }, prep.payload.text, prep.payload.link_attachment);
}

/**
 * El token largo de Threads dura 60 días; se renueva cada 7 (tiene que tener más de 24 h y no estar vencido).
 * Devuelve el token nuevo (redes.yml lo guarda en GitHub Secrets con GH_SECRETS_TOKEN) o null si no tocaba.
 * @param {any} state
 * @param {any} [env]
 */
export async function thRefreshIfOld(state, env = process.env) {
  const last = state.threadsTokenRefreshedAt ? Date.parse(state.threadsTokenRefreshedAt) : 0;
  if (Date.now() - last < 7 * 864e5) return null;
  const url = `https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=${encodeURIComponent(env.THREADS_ACCESS_TOKEN)}`;
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error('No se pudo renovar el token de Threads');
  state.threadsTokenRefreshedAt = new Date().toISOString();
  state.threadsTokenExpiresAt = new Date(Date.now() + (data.expires_in ?? 5184000) * 1000).toISOString();
  return data.access_token;
}

export const leerHistorial = () => (existsSync(HISTORIAL) ? JSON.parse(readFileSync(HISTORIAL, 'utf8')) : []);
/**
 * @param {any} entry
 */
export function anotarHistorial(entry) {
  const h = leerHistorial();
  h.push(entry);
  // 90 días alcanzan para los repetidos; el archivo no crece sin fin.
  const corte = Date.now() - 90 * 864e5;
  mkdirSync('content/social', { recursive: true });
  writeFileSync(HISTORIAL, JSON.stringify(h.filter((/** @type {any} */ x) => Date.parse(x.at) >= corte), null, 2) + '\n');
}

/** Vista de la prueba: el payload exacto, sin el token.
 * @param {any} prep
 * @param {any} now
 */
export function mostrarPrueba(prep, now) {
  const v = prep.vigencia;
  return [
    `── Threads · ${prep.stem} · ${prep.sale ? 'SALE' : 'NO SALE'} (${now.date} ${now.time} ART)`,
    `POST ${TH}/me/threads`,
    JSON.stringify(prep.payload, null, 2),
    `Caracteres: ${prep.chars}/${MAX_CHARS} · clave de repetido: ${prep.clave}`,
    `Regla de 4 h: ${v.eventos ? v.chequeos.map((/** @type {any} */ c) => (c.ok ? `ok "${c.id}" ${c.que} en ${c.faltan} min (${c.dia})` : `✗ ${c.motivo}`)).join(' | ') : 'sin eventos con fecha (lugar o guía siempre disponible)'}`,
    ...(prep.motivos.length ? [`Motivos: ${prep.motivos.join(' · ')}`] : []),
  ].join('\n');
}

if (process.argv[1]?.endsWith('threads.mjs')) {
  const args = process.argv.slice(2).filter((a) => a !== 'dry-run');
  const i = args.indexOf('--ahora');
  const ahora = i >= 0 ? args.splice(i, 2)[1] : null;
  const nowMs = ahora ? baEpoch(ahora.slice(0, 10), ahora.slice(11, 16)) : Date.now();
  const now = { date: fechaBA(nowMs), time: horaBA(nowMs) };
  const stems = args.length ? args : readdirSync('content/social/cola').filter((f) => f.startsWith(now.date)).map((f) => f.slice(0, -5)).sort();
  const agenda = leerAgenda();
  const historial = leerHistorial();
  for (const stem of stems) {
    const post = JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8'));
    const prep = prepararThreads(post, { stem, nowMs, hoy: now.date, agenda, historial, hayVideo: existsSync(`public/redes/v/${stem}.mp4`), videoUrl: `${SITE}/redes/v/${stem}.mp4` });
    console.log(`${mostrarPrueba(prep, now)}\n`);
  }
  console.log(`Credenciales: ${thReady() ? 'cargadas' : 'sin THREADS_ACCESS_TOKEN (en el robot se saltea limpio)'} · modo ${thMode()} · prueba: no se llamó a ninguna API.`);
}

// ---------- Comentarios (respuestas a nuestros posts) ----------
/**
 * Comentarios de los posts de los últimos `dias` (permiso threads_read_replies). Sin nombres de usuario: no guardamos
 * datos personales. `respondidos` = ids que ya contestamos (de respuestas.json).
 * @param {Record<string, any>} opts
 */
export async function thSync({ historial = leerHistorial(), respondidos = new Set(), dias = 14, env = process.env } = {}) {
  const token = env.THREADS_ACCESS_TOKEN;
  const corte = Date.now() - dias * 864e5;
  const posts = [];
  for (const h of historial.filter((/** @type {any} */ x) => x.id && Date.parse(x.at) >= corte)) {
    try {
      const { data = [] } = await th(`/${h.id}/replies`, { form: { fields: 'id,text,timestamp,is_reply_owned_by_me' }, token });
      const ajenos = data.filter((/** @type {any} */ r) => !r.is_reply_owned_by_me && r.text);
      posts.push({ id: h.id, stem: h.stem, commentList: ajenos.map((/** @type {any} */ r) => ({ id: r.id, text: r.text, timestamp: r.timestamp, answered: respondidos.has(r.id) })) });
    } catch (e) {
      posts.push({ id: h.id, stem: h.stem, error: String(e.message).slice(0, 120) });
    }
  }
  // Seguidores de la cuenta (dueño 18/12/2026): mismo token; si falta el permiso de insights, queda sin dato.
  /** @type {Record<string, any>} */ let account = {};
  try {
    const { data = [] } = await th(`/${TH_CUENTA}/threads_insights`, { form: { metric: 'followers_count' }, token });
    const v = data.find((/** @type {any} */ x) => x.name === 'followers_count');
    const f = v?.total_value?.value ?? v?.values?.[0]?.value;
    if (Number.isFinite(f)) account = { followers_count: f };
  } catch {
    /* sin permiso o sin dato */
  }
  return { fetchedAt: new Date().toISOString(), account, posts };
}

/** Responde un comentario (permiso threads_manage_replies): contenedor de texto con reply_to_id → publicar.
 * @param {any} commentId
 * @param {any} text
 * @param {Record<string, any>} opts
 */
export async function thResponder(commentId, text, { env = process.env, sleep = (/** @type {any} */ ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const token = env.THREADS_ACCESS_TOKEN;
  const { id: creation } = await th(`/${TH_CUENTA}/threads`, { method: 'POST', form: { media_type: 'TEXT', text, reply_to_id: commentId }, token });
  await sleep(3000);
  const { id } = await th(`/${TH_CUENTA}/threads_publish`, { method: 'POST', form: { creation_id: creation }, token });
  return id;
}

/** Borra un post propio (DELETE /{threads-media-id}; permiso threads_delete). Solo por pedido del dueño (borrar.json).
 * @param {any} id
 * @param {any} [env]
 */
export async function thBorrar(id, env = process.env) {
  const url = new URL(`${TH}/${encodeURIComponent(id)}`);
  url.searchParams.set('access_token', env.THREADS_ACCESS_TOKEN);
  const res = await fetch(url, { method: 'DELETE' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error || data.success === false) throw new Error(`Threads DELETE /${id} → ${motivoMeta(data.error, res.status)}`);
  return data;
}
