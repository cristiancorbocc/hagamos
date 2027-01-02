// Control de calidad antes de publicar o responder en redes. Si algo falla, no sale.
// Lo que depende de la agenda del día (que el evento citado siga, regla de 4 h, solo web) se controla acá y lo resuelve
// reemplazo.mjs en el turno. src/social/cola.test.ts controla la forma (links, fotos y fuentes del sitio) con
// validatePost(p, { sinAgenda: true }): el robot de la agenda cambia los datos todos los días y eso no puede romper el
// check de todo el repo (auditoría 09/12/2026, CUR-01/ING-01/AUT-07/RED-17).

import { existsSync, readdirSync as leerDir, readFileSync } from 'node:fs';
import { avisosBuenasPracticas } from './buenas-practicas.mjs';
import { formatoErrors } from './formatPlan.mjs';
import { trackById } from './musica.mjs';
import { vozProblems } from './voz.mjs';
import { formatoCreativoProblems } from './formatos-creativos.mjs';
import { estructuraProblems } from './variedad.mjs';
import { EDITORIAL_DESDE, formatoEditorialProblems, motorProblems, rotacionProblems, variedadDiaProblems } from './formatos-editoriales.mjs';
import { selloHumanoProblems } from './sello-humano.mjs';
import { soloWebProblems, vigencia7Problems } from './vigencia7.mjs';
import { postalesProblems } from './anti-turista.mjs';
import { GOLPE_DESDE, vozRespiradaProblems } from './voz.mjs';
import { vozElegidaProblems } from './voz-evolutiva.mjs';
import { vozEditorialProblems } from './voz-editorial.mjs';
import { factualProblems, vozVsPlacaProblems } from './guion-verificado.mjs';
import { puestosProblems } from './puestos.mjs';
import { repetidosProblems, todosLosUsos } from './visual-history.mjs';
import { sinRepetirProblems } from './sin-repetir.mjs';
import { baEpoch, copiaQueSeVe, leerAgenda, threadsProblems, threadsText, vigencia } from './threads.mjs';
import { xLinkMode, xProblems, xText } from './x.mjs';
import { calendarioProblems } from './contexto-temporal.mjs';
import { FEED_DESDE, guardiaArmonia, hiloProblems, portadaProblems } from './feed-armonia.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { avisoComercialHorizontal, problemasDeCortes } from './video-por-red.mjs';
import { problemasDeTextosConBarrio } from './nombre-barrio.mjs';
import { problemasDeAlcohol } from './sin-alcohol.mjs';
import { motivoDiaProblems, motivoPiezaProblems } from './motivo-fecha.mjs';

const APP = /\bapps?\b/i; // somos un sitio web, nunca “app”
// Turnos (hora de Buenos Aires); coinciden con las corridas del robot (redes.yml). Hasta el 03/12/2026 eran 10:00, 12:30,
// 19:30 y 22:00; el 04/12 a la mañana, 08:00, 12:30, 17:30 y 21:30.
// Desde el 04/12/2026 (a partir de la corrida de las 12:30), 8 por día × 4 redes (dueño, /social-8x4).
export const SLOTS = ['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00'];
export const OLD_SLOTS = ['10:00', '12:30', '19:30', '22:00'];
/**
 * Instagram, solo reels (dueño, 13/12/2026): los carruseles tuvieron de 5 a 8 de alcance contra ~70 de los reels. Desde
 * esta fecha instagram.format es "reel" y, si una pieza vieja llega como carrusel, publish.mjs la saca como reel (el
 * video existe igual: va a YouTube) en lugar de frenarla.
 */
export const SOLO_REELS_DESDE = '2026-12-14';
/** La pieza con Instagram en reel desde SOLO_REELS_DESDE (no toca la original). @param {any} post */
export const soloReels = (post) =>
  post?.instagram && (post.date ?? '') >= SOLO_REELS_DESDE && post.instagram.format !== 'reel' ? { ...post, instagram: { ...post.instagram, format: 'reel' } } : post;
/**
 * Cuántas por día (dueño, 04/12/2026: "8 publicaciones durante las primeras cuatro semanas, 6 las siguientes 4 semanas y
 * luego always on 4 posteos por día en las 4 redes"). Los turnos que salen son un subconjunto de SLOTS: el robot corre
 * en los 8 igual y, si no hay pieza, no publica nada.
 * Dueño, 09/12/2026 (después de la auditoría): "Podemos bajar a 6 piezas por día a partir de mañana". Las 6 arrancan
 * el 10/12/2026 en lugar del 02/01/2027 (salen los turnos de 10:30 y 17:30).
 * Dueño, 13/12/2026: "4 por día ya" (estaba previsto para el 30/01/2027). Los 4 turnos salen de los datos
 * (content/social/datos/informe.md, alcance de IG por horario): 08:00 (93), 15:30 (65), 22:00 (54) y 18:30 (47); salen
 * 12:30 (38) y 20:30 (29). Arranca hoy mismo: el 13/12 ya no sale la de las 20:30.
 * Dueño, 13/12/2026 (tarde, con los 6 moldes nuevos aprobados): "volvamos a los 6 videos por día … de acá a fin de año. Y a
 * partir de enero podemos bajar a 4". Del 14/12 al 31/12 vuelven los 6 turnos (08:00, 12:30, 15:30, 18:30, 20:30, 22:00);
 * desde el 01/01/2027, los 4 de mejor alcance.
 * Dueño, 29/12/2026: «en enero ibamos a empezar por 4 publicaciones por día en redes sociales pero vamos a mantener las 6
 * hasta febrero». Los 6 turnos siguen hasta el 31/01/2027 inclusive; los 4 arrancan el 01/02/2027.
 */
export const CADENCIA = [
  { desde: '2026-12-04', turnos: SLOTS },
  { desde: '2026-12-10', turnos: ['08:00', '12:30', '15:30', '18:30', '20:30', '22:00'] },
  // El 13/12 ya habían salido las de las 08:00 y las 12:30: ese día quedan 5 (sale la de las 20:30).
  { desde: '2026-12-13', turnos: ['08:00', '12:30', '15:30', '18:30', '22:00'] },
  { desde: '2026-12-14', turnos: ['08:00', '12:30', '15:30', '18:30', '20:30', '22:00'] },
  { desde: '2027-02-01', turnos: ['08:00', '15:30', '18:30', '22:00'] },
];
/**
 * @param {any} [date]
 */
export const slotsFor = (date = '') => (date < '2026-12-04' ? OLD_SLOTS : CADENCIA.filter((c) => date >= c.desde).at(-1).turnos);
/** Archivo de cada turno (se mantienen los nombres que ya existían para no romper la cola): <fecha><sufijo>.json. */
export const SLOT_STEM = { '08:00': '-3', '10:30': '-5', '12:30': '', '15:30': '-6', '17:30': '-2', '18:30': '-7', '20:30': '-8', '22:00': '-4' };
/** El turno de un archivo de la cola ('2026-12-04-6' → '15:30').
 * @param {any} stem
 */
export const slotOfStem = (stem) => Object.entries(SLOT_STEM).find(([, s]) => stem.slice(10) === s)?.[0] ?? null;
const HASHTAG = /#[\p{L}\p{N}_]+/gu;
export const HISTORY_PILLAR = 'Lugar con historia';
/** Desde esta fecha: cada dato con foto, todo en video (también a YouTube) y el cierre lleva al sitio. */
export const NIVEL_PRO = '2026-12-04';
/**
 * Cero créditos visibles (dueño, 04/12/2026), con la verdad primero: Pixabay casi no tiene Buenos Aires (al buscar
 * "obelisco" o "puerto madero" devuelve Dubái, Japón o Río). Por eso:
 * - Escena genérica (lluvia, bar, música en la calle, fuego, picnic, café): foto del banco sin créditos
 *   (public/fotos/libres/), solo si está marcada "apto" en content/social/banco/libre.json (alguien la miró).
 * - Lugar concreto de Buenos Aires: la foto del sitio (/lugares/…), con su crédito chico, hasta que haya una propia o
 *   sin atribución de ESE lugar. Nunca una toma de otra ciudad presentada como Buenos Aires.
 */
const BANCO = 'content/social/banco/libre.json';
let aptas;
/**
 * @param {any} foto
 */
export function fotoLibreApta(foto) {
  aptas ??= new Set(existsSync(BANCO) ? JSON.parse(readFileSync(BANCO, 'utf8')).medios.filter((/** @type {any} */ m) => m.apto).map((/** @type {any} */ m) => m.foto) : []);
  return aptas.has(foto);
}
export const LIBRE = /^\/fotos\/libres\/[a-z0-9-]+\.jpg$/;
/** Adjetivos de folleto: en una historia, el valor lo cuentan los hechos. */
const MARKETING = /imperdible|incre[ií]ble|m[aá]gic[oa]|espectacular|inolvidable|no te lo pod[eé]s perder|[uú]nic[oa] en el mundo|joya|experiencia [uú]nica|sumergite|vibrante/i;

/** Archivos de la cola: <fecha>.json (la publicación principal) y <fecha>-2.json (la segunda del día, por ejemplo solo TikTok). */
export const QUEUE_FILE = /^(\d{4}-\d{2}-\d{2})(-[2-9])?\.json$/;
/** Publicaciones en cola para una fecha → nombres sin .json, en orden.
 * @param {any} files
 * @param {any} date
 */
export function queueStems(files, date) {
  return files.map((/** @type {any} */ f) => f.match(QUEUE_FILE)).filter((/** @type {any} */ m) => m && m[1] === date).map((/** @type {any} */ m) => m[0].slice(0, -5)).sort();
}

export const REGLA_4H_DESDE = '2026-12-08';
let agendaCache = null;
const hoyBA = () => fechaBA();

/**
 * Id de un evento de la agenda en un link /agenda/<id>: el prefijo de su fuente (cur- agenda curada, tba- datos abiertos
 * de la Ciudad, ct- Complejo Teatral, pl- Palacio Libertad). Así /agenda/hoy, /agenda/gratis o /agenda/diciembre-2026
 * (páginas de lista) no cuentan como eventos. Una fuente nueva suma su prefijo acá: cola.test.ts lo exige para todo
 * link de la cola que el sitio lee como evento.
 */
export const ID_EVENTO = /^(?:cur|tba|ct|pl)-[a-z0-9][a-z0-9-]*$/;

/**
 * Ids de la agenda que cita una pieza: sources "content/events.json#<id>" o "content/curated-events.json#<id>",
 * threads.evento y links a chehagamos.com/agenda/<id> en cualquier texto (link, captions, títulos, descripciones).
 * @param {Post} post
 */
export function idsDeAgenda(post) {
  const ids = new Set();
  const texto = JSON.stringify(post ?? {});
  for (const m of texto.matchAll(/events\.json#([\w-]+)/g)) ids.add(m[1]);
  for (const m of texto.matchAll(/chehagamos\.com\/agenda\/([a-z0-9-]+)(?![a-z0-9-]|\/[a-z0-9])/g)) if (ID_EVENTO.test(m[1])) ids.add(m[1]);
  for (const id of [post?.threads?.evento ?? []].flat()) if (id) ids.add(String(id));
  return [...ids];
}

/**
 * Ids que cita la pieza y que no están en la agenda que muestra el sitio (leerAgenda): lo terminado, lo que sacó el
 * Quality Gate, la copia oculta de un plan repetido y los ids viejos (content/curaduria/alias-agenda.json), que no
 * tienen ficha propia.
 * @param {Post} post
 * @param {any} [agenda]
 */
export function faltantesEnAgenda(post, agenda = []) {
  const hay = new Set(agenda.map((/** @type {any} */ ev) => ev?.id));
  return idsDeAgenda(post).filter((id) => !hay.has(id));
}

/**
 * Pieza que todavía no salió y cita un evento que ya no está en la agenda (el Quality Gate saca a diario lo terminado,
 * con fuente caída o a más de 4 h), la copia oculta de un plan repetido (dueño, 09/12/2026: el sitio muestra la copia
 * que dura más; la otra no tiene ficha) o un id viejo del mismo plan (el sitio lo redirige a la ficha que se ve). La
 * frena la validación del turno y, al arrancar el turno, reemplazo.mjs la
 * cambia por una reserva en el mismo horario (dueño, 07/12/2026: "Siempre hay que mantener la hora de publicación").
 * @param {Post} post
 * @param {any} [agenda]
 */
export function agendaFaltanteProblems(post, agenda = []) {
  const reemplazo = 'en su turno, reemplazo.mjs cambia la pieza por una reserva en el mismo horario';
  return faltantesEnAgenda(post, agenda).map((id) => {
    const visible = copiaQueSeVe(id, agenda);
    return visible
      ? `agenda: "${id}" no tiene ficha propia (copia repetida o id viejo; el sitio lo redirige a "${visible}"): citá y linkeá /agenda/${visible}; si no, ${reemplazo}`
      : `agenda: "${id}" ya no está en la agenda (el Quality Gate saca lo terminado, con fuente caída o a más de 4 h): ${reemplazo}`;
  });
}

/**
 * ctx (todo opcional):
 * - agenda: la agenda a usar (por defecto, la que muestra el sitio hoy: leerAgenda de threads.mjs).
 * - sinAgenda: true → solo la forma, sin nada que dependa de la agenda del día (regla de 4 h, eventos que ya no están,
 *   solo web, eventos sin funciones): lo usa cola.test.ts, que no puede romperse cuando el robot de la agenda saca un
 *   evento citado por una pieza pendiente. Eso lo resuelven esta validación en el turno y reemplazo.mjs.
 * - hoy: AAAA-MM-DD de Buenos Aires (por defecto, hoy): desde qué fecha una pieza todavía no salió.
 * - stem, cola, colaCompleta, usos, registro, calendario: ver cada control.
 */
/**
 * Pieza hecha afuera del robot y aprobada por el dueño (11/12/2026, video de presentación con Albus: «Habilitar robot
 * solo para casos similares a este»). Se marca con "piezaDelDueno": { "aprobada": "AAAA-MM-DD", "que": "…" }. El video
 * y los textos son los que aprobó el dueño, así que no pasa por las reglas editoriales del robot (turno fijo,
 * experimento, contexto, formato, motor, voz, gancho, sello humano, Short obligatorio). Sigue controlando fecha, link,
 * fuentes, "app", la regla de 4 h y Threads; y calidad.mjs le sigue exigiendo el sello del video medido con ffprobe.
 * @param {any} p
 */
/**
 * Solo moldes (dueño, 14/12/2026: «no quiero más formatos viejos»): desde el 16/12/2026 sale únicamente lo que tiene su
 * video hecho afuera y aprobado (molde de docs/REDES_MOLDES.md o pieza del dueño). Una pieza de formato viejo (la que
 * escribía la rutina en los turnos sin molde, o una reserva) no sale: el turno queda vacío antes que salir con formato viejo.
 */
export const SOLO_MOLDES_DESDE = '2026-12-16';
/** @param {any} p */
export const esFormatoViejo = (p) => (p?.date ?? '') >= SOLO_MOLDES_DESDE && !esPiezaDelDueno(p);
export const FORMATO_VIEJO = `formato viejo: desde el ${SOLO_MOLDES_DESDE} solo salen moldes con su video hecho ("molde" + "piezaDelDueno", docs/REDES_MOLDES.md); el turno sin molde queda vacío (dueño, 14/12/2026)`;
/** @param {any} p */
export const esPiezaDelDueno = (p) => /^\d{4}-\d{2}-\d{2}$/.test(p?.piezaDelDueno?.aprobada ?? '') && Boolean(p.piezaDelDueno.que);

/**
 * @param {any} p
 * @param {Record<string, any>} opts
 */
function validarPiezaDelDueno(p, { sinAgenda, agendaDelDia, hoy }) {
  // Dueño 15/12/2026 (juego ¿De qué barrio es?): estas frases no vuelven; las reemplazan «¿Qué tanta cultura porteña
  // tenés?» y «Mandáselo a quien va a errar en todas» (docs/REDES_MOLDES.md, formato 5).
  const e = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date ?? '')) e.push('date con formato AAAA-MM-DD');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.publishAt ?? '')) e.push('publishAt con formato HH:MM');
  if (!/^https:\/\/www\.chehagamos\.com\//.test(p.link ?? '')) e.push('link debe ir a https://www.chehagamos.com/…');
  if (!Array.isArray(p.sources) || p.sources.length === 0) e.push('faltan sources (de dónde sale cada dato)');
  if (p.music !== undefined && p.music !== 'ninguna' && !trackById(p.music)) e.push(`music "${p.music}" no está en content/social/musica/catalogo.json`);
  const textos = [p.instagram?.caption, p.facebook?.text, p.tiktok?.caption, p.tiktok?.title, p.youtube?.title, p.youtube?.description, p.threads?.text];
  for (const t of textos) if (t && APP.test(t)) e.push(`dice “app”: “${t.slice(0, 50)}”`);
  if ((p.date ?? '') >= hoy && (p.date ?? '') >= '2026-12-16') for (const t of textos) for (const x of frasesVedadas(t)) e.push(`frase vedada por el dueño: “${x}”`);
  if (!sinAgenda && (p.date ?? '') >= hoy) e.push(...agendaFaltanteProblems(p, agendaDelDia()));
  if (!sinAgenda && (p.date ?? '') >= hoy && /^\d{2}:\d{2}$/.test(p.publishAt ?? '') && /^https:\/\//.test(p.link ?? '')) {
    const vig = vigencia(p, agendaDelDia(), baEpoch(p.date, p.publishAt), p.date);
    for (const c of vig.chequeos.filter((x) => !x.ok && !x.faltante)) e.push(`regla de 4 h: ${c.motivo}`);
  }
  if (p.threads && !p.threads.skip && /^https:\/\/www\.chehagamos\.com\//.test(p.link ?? '')) e.push(...threadsProblems(threadsText(p)).map((x) => `threads: ${x}`));
  return e;
}

const FRASES_VEDADAS = [/si sos porteñ[oa],? (las|la) sac[aá]s/i, /¿?cu[aá]ntas sacaste\??/i, /al que se cree m[aá]s porteñ[oa]/i];
/** Frases que el dueño sacó de las piezas (15/12/2026). @param {string} t */
export const frasesVedadas = (t) => FRASES_VEDADAS.map((r) => String(t ?? '').match(r)?.[0]).filter(Boolean);

/**
 * La misma pieza no sale dos veces a la vista en Instagram (puntualidad.mjs lo marca en rojo; 13/12/2026: el reel de
 * presentación de 2026-12-11-9 volvió en 2026-12-12-5 porque las piezas del dueño no pasan por los demás controles).
 * Compara la primera línea del texto de Instagram con los registros de content/social/publicado/ de los últimos 14 días.
 * Un repost a propósito se declara en la pieza: "piezaDelDueno": { …, "repite": true }.
 * @param {any} p @param {string} [stem] @param {{ stem: string, linea: string, at: string }[]} [previos]
 */
export function repostIgProblems(p, stem = '', previos = leerPublicadosIg()) {
  const linea = (/** @type {string} */ t) => String(t ?? '').split('\n')[0].trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 80);
  const mia = linea(p.instagram?.caption ?? '');
  if (!mia || p.instagram?.skip || p.piezaDelDueno?.repite === true) return [];
  const otro = previos.find((x) => x.stem < stem && x.linea === mia);
  return otro ? [`Instagram: la primera línea del texto ya salió a la vista en ${otro.stem} (${otro.at.slice(0, 10)}): sería la misma pieza dos veces; cambiá el gancho o, si el dueño pidió el repost, marcá "piezaDelDueno": { "repite": true }`] : [];
}

/** @returns {{ stem: string, linea: string, at: string }[]} */
export function leerPublicadosIg(dir = 'content/social/publicado', dias = 14) {
  if (!existsSync(dir)) return [];
  const desde = Date.now() - dias * 864e5;
  const out = [];
  for (const f of leerDir(dir).filter((x) => x.endsWith('.json'))) {
    try {
      const ig = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).instagram;
      if (ig?.id && ig.texto_final && Date.parse(ig.at) >= desde) out.push({ stem: f.replace(/\.json$/, ''), linea: String(ig.texto_final).split('\n')[0].trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 80), at: ig.at });
    } catch { /* registro ilegible: se ignora */ }
  }
  return out;
}

/**
 * @param {any} p
 * @param {any} [ctx]
 */
export function validatePost(p, ctx = {}) {
  const e = [];
  const sinAgenda = ctx.sinAgenda === true;
  const agendaDelDia = () => (sinAgenda ? [] : (ctx.agenda ?? (agendaCache ??= leerAgenda())));
  const hoy = ctx.hoy ?? hoyBA();
  const repost = repostIgProblems(p, ctx.stem ?? '', ctx.publicadosIg);
  // Regla de oro (dueño, 02/01/2027): nada de alcohol en ninguna red. Ninguna pieza se salva, tampoco las aprobadas.
  const alcohol = (p.date ?? '') >= hoy ? problemasDeAlcohol(p, ctx.stem ?? '') : [];
  if (esPiezaDelDueno(p)) return [...validarPiezaDelDueno(p, { sinAgenda, agendaDelDia, hoy }), ...alcohol, ...repost];
  e.push(...alcohol);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date ?? '')) e.push('date con formato AAAA-MM-DD');
  // Excepción puntual pedida por el dueño: horario fuera de turno, marcado en la publicación con horarioDelDueno.
  const ownerSlot = p.horarioDelDueno === true && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.publishAt ?? '');
  const slots = slotsFor(p.date);
  if (!slots.includes(p.publishAt) && !ownerSlot) e.push(`publishAt debe ser ${slots.join(', ')} (hora de Buenos Aires)`);
  if (!p.pillar) e.push('falta pillar');
  // Desde el 03/12/2026 cada publicación es un experimento: qué se espera y qué única cosa cambia (docs/REDES_PLAYBOOK.md §8).
  if ((p.date ?? '') >= '2026-12-03' && (!p.experimento?.hipotesis || !p.experimento?.cambio)) e.push('falta experimento: { hipotesis, cambio }');
  // Desde el 03/12/2026 las cuatro del día van también a Instagram (pedido del dueño).
  if ((p.date ?? '') >= '2026-12-03' && !p.instagram) e.push('falta el bloque instagram: las cuatro del día van a Instagram, TikTok y YouTube');
  if (!/^https:\/\/www\.chehagamos\.com\//.test(p.link ?? '')) e.push('link debe ir a https://www.chehagamos.com/…');
  if (!Array.isArray(p.sources) || p.sources.length === 0) e.push('faltan sources (de dónde sale cada dato)');
  // La música la elige el robot (ninguna repetida en 7 días); "music" solo para pedir un tema del catálogo o "ninguna".
  if (p.music !== undefined && p.music !== 'ninguna' && !trackById(p.music)) e.push(`music "${p.music}" no está en content/social/musica/catalogo.json (mejor no ponerla: la elige el robot)`);
  // Director creativo (04/12/2026): voz en off porteña opcional, efectos y formato creativo F01–F20.
  e.push(...vozProblems(p.voz), ...formatoCreativoProblems(p));
  if (p.sfx !== undefined && typeof p.sfx !== 'boolean') e.push('sfx: true o false');
  // Evento que ya no está en la agenda (auditoría 09/12/2026): solo piezas de hoy en adelante (lo viejo ya salió).
  if (!sinAgenda && (p.date ?? '') >= hoy) e.push(...agendaFaltanteProblems(p, agendaDelDia()));
  // Regla de 4 h (dueño, 06/12/2026) al armar la cola: cada evento de la pieza tiene que empezar 4 h o más después de
  // su turno (hora de Buenos Aires). Solo piezas de hoy en adelante (lo viejo ya salió) y desde la tanda del 08/12. Un
  // evento que ya no está en la agenda lo cuenta el control de arriba.
  if (!sinAgenda && (p.date ?? '') >= REGLA_4H_DESDE && (p.date ?? '') >= hoy && /^\d{2}:\d{2}$/.test(p.publishAt ?? '') && /^https:\/\//.test(p.link ?? '')) {
    const vig = vigencia(p, agendaDelDia(), baEpoch(p.date, p.publishAt), p.date);
    for (const c of vig.chequeos.filter((x) => !x.ok && !x.faltante)) e.push(`regla de 4 h: ${c.motivo} (elegí eventos que empiecen 4 h después del turno o pasá la pieza a un turno más temprano)`);
  }
  // Threads (06/12/2026): texto propio opcional ("threads": { text | gancho | cierre | evento | skip }); si no, se arma solo.
  if (p.threads && !p.threads.skip && /^https:\/\/www\.chehagamos\.com\//.test(p.link ?? '')) e.push(...threadsProblems(threadsText(p)).map((x) => `threads: ${x}`));
  // X (07/12/2026): texto propio opcional ("x": { text | gancho | cierre | skip }); si no, se arma solo.
  if (p.x && !p.x.skip && /^https:\/\/www\.chehagamos\.com\//.test(p.link ?? '')) e.push(...xProblems(xText(p, xLinkMode()), xLinkMode()).map((x) => `x: ${x}`));
  // Solo web (dueño, 08/12/2026): las actividades con redes: false no salen en ninguna red.
  e.push(...soloWebProblems(p, { agenda: agendaDelDia() }));
  // Contexto calendario y realidad porteña (dueño, 06/12/2026): nada de after office un domingo ni feriado, ni "mañana
  // se labura" en víspera de feriado, lugares que abran el feriado y nada al aire libre con lluvia a esa hora. Revisa
  // placas, video, voz y los copys de las cinco redes (Threads incluido, aunque lo arme el robot).
  if (/^\d{4}-\d{2}-\d{2}$/.test(p.date ?? '')) {
    let extraTexto = '';
    try {
      extraTexto = [p.threads?.skip ? '' : threadsText(p), p.x?.skip ? '' : xText(p)].filter(Boolean).join('\n\n');
    } catch {
      extraTexto = '';
    }
    e.push(...calendarioProblems(p, { ...(ctx.calendario ?? {}), extraTexto }));
    // Vigencia de 7 días (dueño, 08/12/2026): la pieza le sirve a quien la vea una semana después.
    // Con sinAgenda quedan solo los controles de texto (agenda vacía: ningún evento se juzga por sus funciones).
    e.push(...vigencia7Problems(p, { agenda: agendaDelDia() }));
  }
  // Video de Remotion (dueño, 04/12/2026): el guion va en "remotion"; la variedad entre días la revisa video.mjs.
  if (p.remotion) {
    e.push(...estructuraProblems(p.remotion, { post: p }).map((x) => `remotion: ${x}`));
    if (p.remotion.musica) e.push('remotion: sin "musica" (la elige el robot, sin repetir en 7 días)');
    if (p.tiktok?.format === 'photo') e.push('remotion: es un video; tiktok.format va en video');
  }
  const slides = p.slides ?? [];
  // Historia (pedido del dueño, 02/12/2026): contada desde la realidad, sin marketing, y con fuentes que cualquiera pueda abrir.
  if (p.pillar === HISTORY_PILLAR) {
    if (!(p.sources ?? []).some((/** @type {any} */ s) => /^https:\/\//.test(s))) e.push('historia: falta al menos una fuente web (https://…) para los datos');
    const texts = [...slides.flatMap((/** @type {any} */ s) => [s.title, s.subtitle, ...(s.lines ?? [])]), p.instagram?.caption, p.tiktok?.caption];
    for (const t of texts) if (t && MARKETING.test(t)) e.push(`historia: sin marketing (“${t.match(MARKETING)[0]}”)`);
  }
  if (slides.length < 2 || slides.length > 10) e.push('entre 2 y 10 placas');
  for (const [i, s] of slides.entries()) {
    if (!['cover', 'item', 'closing'].includes(s.kind)) e.push(`placa ${i + 1}: kind inválido`);
    if (s.kind !== 'closing' && !s.title) e.push(`placa ${i + 1}: falta title`);
    if (s.title && s.title.length > 70) e.push(`placa ${i + 1}: title de más de 70 caracteres`);
    const libre = LIBRE.test(s.photo ?? '');
    if (s.photo && !libre && !/^\/(lugares|fotos\/pool)\/[a-z0-9-]+\.webp$/.test(s.photo)) e.push(`placa ${i + 1}: la foto tiene que ser del sitio o del banco sin créditos`);
    if (libre && !fotoLibreApta(s.photo)) e.push(`placa ${i + 1}: ${s.photo} no está marcada "apto" en ${BANCO} (mirala antes: que muestre lo que dice la placa)`);
    if (s.photo && !libre && !s.credit) e.push(`placa ${i + 1}: foto sin crédito`);
    if (libre && s.credit) e.push(`placa ${i + 1}: las fotos del banco sin créditos no llevan crédito en pantalla`);
    for (const t of [s.title, s.subtitle, ...(s.lines ?? [])]) if (t && APP.test(t)) e.push(`placa ${i + 1}: dice “app”`);
  }
  // El video se publica en TikTok sin texto y se mira sin sonido: arranca con el gancho y termina con el cierre.
  const isVideo = p.instagram?.format === 'reel' || p.tiktok?.format === 'video';
  if (isVideo && (slides[0]?.kind !== 'cover' || slides.at(-1)?.kind !== 'closing')) e.push('el video empieza con una placa cover (gancho) y termina con closing');
  // Nivel profesional (dueño, 03/12/2026: “no hay placas, queda desprolijo”; “YouTube no implementó el material”).
  if ((p.date ?? '') >= NIVEL_PRO) {
    // Desde EDITORIAL_DESDE, una placa sin foto libre usa la capa gráfica de la marca (grafico: true), nunca una foto repetida.
    for (const [i, s] of slides.entries()) if (s.kind === 'item' && !s.photo && !((p.date ?? '') >= EDITORIAL_DESDE && s.grafico === true)) e.push(`placa ${i + 1}: cada placa de un plan o un dato lleva su foto o, desde ${EDITORIAL_DESDE}, grafico: true (capa gráfica)`);
    if (!isVideo) e.push('cada publicación sale también en video (reel en Instagram o video en TikTok): así llega a YouTube');
    // Dueño, 03/12/2026: "todo tiene que ser subido a las 4 redes"; si son placas, van en video a las redes de video.
    if (!p.tiktok) e.push('falta el bloque tiktok: cada publicación va a las cuatro redes');
    // Carrusel de fotos en TikTok (dueño, 04/12/2026: "los carruseles con información generan más interacciones"):
    // solo para placas, y el video igual se arma (reel en Instagram) para Instagram, Facebook y YouTube.
    else if (p.tiktok.format === 'photo') {
      if ((p.formato ?? 'placas') !== 'placas') e.push('el carrusel de TikTok (tiktok.format photo) es para placas; los otros formatos son video');
      if (p.instagram?.format !== 'reel') e.push('carrusel en TikTok: Instagram va en reel, así el mismo video llega a Facebook y YouTube');
      if (slides.length < 3) e.push('carrusel en TikTok: al menos 3 placas');
    } else if (p.tiktok.format !== 'video') e.push('tiktok.format: video o photo (carrusel)');
    if (p.youtube?.skip) e.push('youtube.skip no va más: cada publicación sale también como Short');
    if (p.facebook?.skip) e.push('facebook.skip no va más: cada publicación sale también en Facebook');
    // Ninguna foto se repite en la misma publicación, portada incluida (04/12/2026: la prueba A/B encontró la portada
    // con la misma foto que la última placa; el control de formatos solo miraba las placas de planes).
    const fotos = slides.map((/** @type {any} */ s) => s.photo).filter(Boolean);
    if (new Set(fotos).size !== fotos.length) e.push('no repitas una foto en la misma publicación (tampoco la de la portada)');
    const close = slides.find((/** @type {any} */ s) => s.kind === 'closing');
    if (close && (close.title || close.subtitle) && !/chehagamos\.com/.test(`${close.title ?? ''} ${close.subtitle ?? ''}`)) e.push('el cierre lleva al sitio: nombrá chehagamos.com en el título o el subtítulo');
  }
  const ig = p.instagram;
  if (!ig && !p.tiktok) e.push('la publicación tiene que ir al menos a Instagram o a TikTok');
  if (ig && !ig.caption) e.push('falta instagram.caption');
  if (ig?.caption) {
    if (ig.caption.length > 2200) e.push('caption de Instagram de más de 2200 caracteres');
    if ((ig.caption.match(HASHTAG) ?? []).length > 5) e.push('más de 5 hashtags en Instagram');
    if (APP.test(ig.caption)) e.push('la caption de Instagram dice “app”');
    if (!/chehagamos\.com/.test(ig.caption)) e.push('la caption de Instagram no nombra chehagamos.com');
  }
  if (ig?.alt && ig.alt.length !== slides.length) e.push('un texto alternativo por placa');
  if (ig?.format && !['carousel', 'reel'].includes(ig.format)) e.push('instagram.format: carousel o reel');
  if (ig && (p.date ?? '') >= SOLO_REELS_DESDE && ig.format !== 'reel') e.push('Instagram solo reels desde el 14/12/2026 (dueño: los carruseles tuvieron 5 a 8 de alcance): instagram.format "reel"');
  if (p.estilo && !['naranja', 'noche', 'papel', 'foto'].includes(p.estilo)) e.push('estilo: naranja, noche, papel o foto');
  if (p.tiktok?.format && !['photo', 'video'].includes(p.tiktok.format)) e.push('tiktok.format: photo o video');
  e.push(...formatoErrors(p));
  if (p.tiktok?.format === 'video' && p.tiktok.caption?.length > 2200) e.push('en video, la caption de TikTok va hasta 2200 caracteres');
  if (p.tiktok) {
    if (!p.tiktok.title || p.tiktok.title.length > 90) e.push('tiktok.title entre 1 y 90 caracteres');
    if (!p.tiktok.caption || p.tiktok.caption.length > 4000) e.push('tiktok.caption entre 1 y 4000 caracteres');
    if (APP.test(`${p.tiktok.title} ${p.tiktok.caption}`)) e.push('TikTok dice “app”');
    if ((p.tiktok.caption?.match(HASHTAG) ?? []).length > 5) e.push('más de 5 hashtags en TikTok');
  }
  // Armonía de feed (dueño, 06/12/2026): la secuencia la arregla la guardia (re-estiliza la portada, no frena); acá solo
  // se frena una "portada" mal armada y un copy que retoma "lo de más temprano" cuando eso no existe (verdad primero).
  if ((p.date ?? '') >= FEED_DESDE) {
    e.push(...portadaProblems(p));
    e.push(...hiloProblems(p, ctx.stem ?? `${p.date}${SLOT_STEM[p.publishAt] ?? ''}`, ctx.colaCompleta));
  }
  // Nivel editorial (dueño, 06/12/2026): formatos del registro vivo (motor 70/20/10), manual de voz y ningún visual
  // repetido en 45 días.
  if ((p.date ?? '') >= EDITORIAL_DESDE) e.push(...editorialProblems(p, ctx));
  e.push(...repost);
  return e;
}

/** Partes del video de Remotion sin el cierre (gancho + paradas, A/B/duelo o datos): una por bloque de voz.
 * @param {any} g
 */
export function partesConVoz(g) {
  if (!g) return null;
  if (g.plantilla === 'versus') return 4;
  if (g.plantilla === 'foco') return 1 + (g.datos ?? []).length;
  return 1 + (g.paradas ?? []).length;
}

/**
 * Ningún video sin voz en off (dueño, 07/12/2026): hasta el 07/12 ningún reel publicado la llevaba porque la cola no
 * escribía "voz". Desde GOLPE_DESDE toda pieza de video (Remotion o reel) trae voz.bloques con golpe + promesa.
 */
/**
 * "evitar" es lo que hay que esquivar (se dibuja "Evitá" + tachado). Dueño, 07/12/2026: en la pieza de las 15:30 decía
 * "Llevá mate y una lona" tachado mientras la voz lo recomendaba. Un consejo ("Llevá…", "Confirmá…") va en "porque".
 */
const CONSEJO = /^(llev[aá]|confirm[aá]|reserv[aá]|and[aá]|ped[ií]|lleg[aá]|prob[aá]|mir[aá]|combin[aá]|busc[aá]|arranc[aá]|segu[ií]|cerr[aá]|ven[ií]|sum[aá]|eleg[ií]|traé|tra[eé]|us[aá]|aprovech[aá])(?=[\s,.:;]|$)/i;
/**
 * @param {any} p
 */
export function evitarProblems(p) {
  if ((p.date ?? '') < GOLPE_DESDE) return [];
  const xs = [...(p.remotion?.paradas ?? []).map((/** @type {any} */ x) => [x.nombre, x.evitar]), ...(p.slides ?? []).map((/** @type {any} */ x) => [x.title, x.evitar])];
  return xs.filter(([, ev]) => ev && CONSEJO.test(String(ev).trim())).map(([n, ev]) => `"${n}": evitar "${ev}" es un consejo y en pantalla sale tachado ("Evitá ~${ev}~"), lo contrario de lo que dice la voz. Escribí qué esquivar ("Ir sin reserva") o pasalo a "porque"`);
}

/** Placas con voz: un bloque para la portada y uno por placa de ítem (el cierre lo suma el robot).
 * @param {any} slides
 */
export const partesConVozPlacas = (slides) => slides.filter((/** @type {any} */ x) => x.kind !== 'closing').length;

/**
 * @param {any} p
 */
export function vozObligatoriaProblems(p) {
  if ((p.date ?? '') < GOLPE_DESDE || p.borrado) return [];
  // Dueño, 07/12/2026: también el video de TikTok que sale de un carrusel de placas lleva locución.
  // Y el carrusel que va a YouTube (sale como video del carrusel, dueño 07/12/2026 noche).
  const esVideo = Boolean(p.remotion) || p.instagram?.format === 'reel' || p.tiktok?.format === 'video' || Boolean(p.youtube && !p.youtube.skip);
  return esVideo && !p.voz ? ['video sin voz en off: poné "voz": { "bloques": [golpe + promesa, una oración por parada] } (estándar aprobado; el cierre lo suma el robot)'] : [];
}

/** Formato editorial, modo del motor, orden, voz y repetición visual. `ctx.stem` = nombre en la cola; ctx.cola / ctx.usos para tests.
 * @param {any} p
 * @param {any} [ctx]
 */
export function editorialProblems(p, ctx = {}) {
  const stem = ctx.stem ?? `${p.date}${SLOT_STEM[p.publishAt] ?? ''}`;
  return [
    ...formatoEditorialProblems(p, ctx.registro),
    ...motorProblems(p),
    ...postalesProblems(p),
    ...vozObligatoriaProblems(p),
    ...evitarProblems(p),
    ...(p.remotion ? vozRespiradaProblems(p, partesConVoz(p.remotion)) : p.voz && p.slides ? vozRespiradaProblems(p, partesConVozPlacas(p.slides)) : []),
    ...vozElegidaProblems(p.voz),
    ...factualProblems(p),
    ...vozVsPlacaProblems(p),
    // Dueño, 12/12/2026: la voz y el número de cada placa dicen el mismo puesto (pizzerías: voz 3→1, placas 01→03).
    ...puestosProblems(p),
    // Dueño, 06/12/2026: en el video ninguna parada sin foto (nada de tarjeta vacía con el número): cambiá el lugar
    // por otro con foto real (node scripts/social/anti-turista.mjs --lugares <fecha>).
    ...(p.remotion?.paradas ?? []).filter((/** @type {any} */ x) => !x.fotos?.length).map((/** @type {any} */ x) => `parada "${x.nombre}" sin foto: en el video cada parada lleva foto real; cambiá el lugar por otro con foto (anti-turista.mjs --lugares)`),
    ...vozEditorialProblems(p),
    ...rotacionProblems(p, stem, ctx.cola),
    ...variedadDiaProblems(p, stem, ctx.cola),
    ...selloHumanoProblems(p, stem, ctx.cola),
    ...repetidosProblems(p, stem, ctx.usos ?? todosLosUsos()),
    // Dueño, 13/12/2026: "nada repetido en el mes" (lugar 30 días, tema 1 por semana, historia hasta 2 por semana).
    ...sinRepetirProblems(p, stem, ctx.cola),
  ];
}

/**
 * @param {any} r
 */
export function validateReply(r) {
  const e = [];
  if (!['instagram', 'facebook', 'youtube', 'threads'].includes(r.platform)) e.push('se responde por API en Instagram, Facebook, YouTube y Threads (TikTok y Pinterest no lo permiten)');
  if (!r.commentId) e.push('falta commentId');
  if (!r.text || r.text.length > 300) e.push('respuesta entre 1 y 300 caracteres');
  if (APP.test(r.text ?? '')) e.push('dice “app”');
  const links = (r.text ?? '').match(/https?:\/\/\S+/g) ?? [];
  if (links.some((/** @type {any} */ l) => !l.startsWith('https://www.chehagamos.com'))) e.push('solo links a chehagamos.com');
  if (/@\w/.test(r.text ?? '')) e.push('sin menciones a usuarios');
  return e;
}

/**
 * Título de YouTube ya usado por otra pieza (15/12/2026: el comercial horizontal tenía el mismo título que el Short
 * vertical de la noche anterior, sin "#Shorts"; publish.mjs no sube dos videos con el mismo título y lo iba a omitir).
 * `publicados`: { stem: registro } de content/social/publicado. Compara sin "#Shorts", mayúsculas ni signos.
 * @param {any} p
 * @param {string} stem
 * @param {Record<string, any>} publicados
 */
export function tituloYoutubeRepetido(p, stem, publicados) {
  const n = (/** @type {any} */ t = '') => String(t).replace(/#shorts/gi, '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();
  const t = n(p?.youtube?.title);
  if (!t || p.youtube?.skip) return [];
  const otro = Object.entries(publicados).find(([s, r]) => s !== stem && n(r?.youtube?.titulo) === t);
  return otro ? [`YouTube: el título ya lo usó ${otro[0]} y el robot no sube dos videos con el mismo título: cambialo`] : [];
}

// node scripts/social/validate.mjs <AAAA-MM-DD> [--armonizar]
//   valida la cola del día; con --armonizar, antes pasa la guardia de armonía de feed y guarda lo que re-estilizó
//   (después hay que volver a correr render.mjs de esa pieza para redibujar placas y portada).
if (process.argv[1]?.endsWith('validate.mjs')) {
  const { readdirSync, writeFileSync } = await import('node:fs');
  // Video aprobado (dueño, 14/12/2026): la validación del día también mira que cada pieza del dueño tenga su video exacto.
  const { problemasDeVideo } = await import('./huella-video.mjs');
  const { problemasDeArchivo } = await import('./mp4-sano.mjs');
  const { conCorte } = await import('../../remotion/moldes/herramientas/cortes.mjs');
  // Cortes por red (dueño 20/12/2026): una pieza nueva sin cortes de TikTok y YouTube, o con uno más largo que el máximo de su red, no pasa.
  const cortesProblems = (/** @type {string} */ stem) => (existsSync(`remotion/moldes/auto/piezas/${stem}.json`) ? problemasDeCortes(stem, JSON.parse(readFileSync(`remotion/moldes/auto/piezas/${stem}.json`, 'utf8')), conCorte) : []);
  const fecha = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '')) throw new Error('Uso: node scripts/social/validate.mjs <AAAA-MM-DD> [--armonizar]');
  const dir = 'content/social/cola';
  const stems = queueStems(readdirSync(dir), fecha).sort((/** @type {any} */ a, /** @type {any} */ b) => (JSON.parse(readFileSync(`${dir}/${a}.json`, 'utf8')).publishAt ?? '').localeCompare(JSON.parse(readFileSync(`${dir}/${b}.json`, 'utf8')).publishAt ?? ''));
  // Lo que ya salió (para no repetir un título de YouTube): las piezas ya publicadas no se comparan contra sí mismas.
  const pubDir = 'content/social/publicado';
  /** @type {Record<string, any>} */ const publicados = {};
  for (const f of existsSync(pubDir) ? readdirSync(pubDir).filter((x) => x.endsWith('.json')) : []) {
    try {
      publicados[f.slice(0, -5)] = JSON.parse(readFileSync(`${pubDir}/${f}`, 'utf8'));
    } catch {
      /* registro ilegible: lo repara registro.mjs */
    }
  }
  let mal = 0;
  for (const stem of stems) {
    let post = JSON.parse(readFileSync(`${dir}/${stem}.json`, 'utf8'));
    if (post.borrado) continue;
    if (process.argv.includes('--armonizar')) {
      const g = guardiaArmonia(post, stem);
      if (g.cambios.length) {
        writeFileSync(`${dir}/${stem}.json`, `${JSON.stringify(g.post, null, 2)}\n`);
        console.log(`~ ${stem}: guardia de armonía: ${g.cambios.join(' · ')} (redibujar: node scripts/social/render.mjs ${stem})`);
      }
      post = g.post;
    }
    const e = esFormatoViejo(post) ? [FORMATO_VIEJO] : [...validatePost(post, { stem }), ...problemasDeVideo(stem, post), ...problemasDeArchivo(stem), ...cortesProblems(stem), ...problemasDeTextosConBarrio(post), ...tituloYoutubeRepetido(post, stem, publicados)];
    if (e.length) mal++;
    console.log(e.length ? [`✗ ${stem}`, ...e.map((x) => `  - ${x}`)].join('\n') : `✓ ${stem}`);
    // Buenas prácticas de cada red (08/12/2026): avisos para corregir al producir; no frenan la publicación.
    for (const a of avisosBuenasPracticas(post)) console.log(`  ⚠ ${a}`);
    // Motivo para entrar (M-1912, 19/12/2026): aviso, no frena la publicación (un turno vacío es peor que un cierre flojo).
    // Lo aplica solo `motivo-fecha.mjs --aplicar` en moldes-auto.yml.
    for (const a of avisoComercialHorizontal(stem, post)) console.log(`  ⚠ ${a}`);
    for (const a of motivoPiezaProblems(post)) console.log(`  ⚠ ${a}`);
  }
  // Del día entero: al menos 2 piezas a la página de la fecha especial (M-1912).
  const delDia = motivoDiaProblems(stems.map((/** @type {any} */ s) => JSON.parse(readFileSync(`${dir}/${s}.json`, 'utf8'))), fecha);
  for (const x of delDia) console.log(`⚠ ${x}`);
  process.exit(mal ? 1 : 0);
}
