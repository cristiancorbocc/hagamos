// El nombre no puede contestar la pregunta (dueño, 27/12 y 29/12/2026: «La Basílica de San José de Flores queda en Flores. Si vos
// preguntás por el barrio y el nombre lleva el barrio, no hace sentido»). El 27/12 el freno quedó solo en «¿De qué barrio es?» y el
// 29/12 volvió a pasar en «El barrio que no te contaron»: desde ahora rige en todos los moldes, en los tres guiones, en la pantalla
// y en los textos de cada red. Lo usan video-por-red.mjs (antes de armar y al validar) y validate.mjs (textos de la cola).
import { readFileSync } from 'node:fs';

/** @param {any} t */
const plano = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** Los 48 barrios oficiales (los mismos del mapa), sin acentos y con las formas en que se dicen. */
const BARRIOS = Object.keys(JSON.parse(readFileSync(new URL('../../remotion/moldes/datos/barrios-svg.json', import.meta.url), 'utf8')).barrios)
  .map(plano).flatMap((b) => (b === 'la boca' ? ['la boca', 'boca'] : b === 'villa gral mitre' ? [b, 'villa general mitre'] : b === 'paternal' ? ['la paternal', b] : [b]));

/** El barrio que dice un nombre, o null. @param {any} nombre */
export const barrioEnNombre = (nombre) => BARRIOS.find((b) => ` ${plano(nombre)} `.includes(` ${b} `)) ?? null;

/**
 * El barrio que la pregunta ya dice y la respuesta «revela» («¿La Basílica de Flores está en Roma? No. Está en Flores»), o null.
 * Solo mira respuestas de lugar («está en», «queda en», «es»): «¿Cuánto mide el monumento, en Palermo?» está bien.
 * @param {any} texto
 */
export function seContestaSola(texto) {
  for (const m of String(texto ?? '').matchAll(/¿([^?]*)\?([^¿]{0,60})/g)) {
    const pregunta = ` ${plano(m[1])} `, respuesta = ` ${plano(m[2])} `;
    const b = BARRIOS.find((x) => pregunta.includes(` ${x} `) && new RegExp(` (esta|queda|es)( en)?( el barrio de)? ${x} `).test(respuesta));
    if (b) return b;
  }
  return null;
}

const AVISO = 'la pregunta se contesta sola: elegí otro lugar, uno que no lleve un barrio en el nombre (dueño, 29/12/2026)';

/** Errores de la pieza: nombre, voz de cada versión y pantalla. @param {any} pieza @param {string[]} cortes @param {(p: any, c: string) => any} conCorte */
export function problemasDeBarrioEnNombre(pieza, cortes, conCorte) {
  /** @type {string[]} */
  const e = [];
  const b = pieza?.molde === 'barrio-que-no' || pieza?.componente === 'rincon' ? barrioEnNombre(pieza.nombre) : null;
  if (b) return [`«${pieza.nombre}» ya dice un barrio («${b}») y este molde revela el barrio; ${AVISO}`];
  for (const c of ['principal', ...cortes]) {
    const p = c === 'principal' ? pieza : conCorte(pieza, c);
    const voz = (p?.segmentos ?? []).map((/** @type {any} */ s) => s.texto).join(' ');
    const x = seContestaSola(voz);
    if (x) e.push(`${c}: la voz pregunta y contesta con el mismo barrio («${x}»); ${AVISO}`);
  }
  const g = pieza?.corte?.gancho;
  const y = Array.isArray(g?.pregunta) ? seContestaSola(`${g.pregunta.join(' ')} ${g.lugar ?? ''}`) : null;
  if (y) e.push(`pantalla: el cartel pregunta y contesta con el mismo barrio («${y}»); ${AVISO}`);
  return e;
}

/** Errores de los textos de la cola (títulos, descripciones y placas). @param {any} post */
export function problemasDeTextosConBarrio(post) {
  const cover = (post?.slides ?? []).find((/** @type {any} */ s) => s.kind === 'cover');
  /** @type {[string, any][]} */
  const textos = [['Instagram', post?.instagram?.caption], ['Facebook', post?.facebook?.text], ['TikTok', post?.tiktok?.title], ['TikTok', post?.tiktok?.caption], ['YouTube', post?.youtube?.title], ['YouTube', post?.youtube?.description], ['Threads', post?.threads?.text], ['portada', cover ? `${cover.title ?? ''} ${cover.subtitle ?? ''}` : '']];
  return textos.flatMap(([red, t]) => { const b = seContestaSola(t); return b ? [`${red}: pregunta y contesta con el mismo barrio («${b}»); ${AVISO}`] : []; });
}
