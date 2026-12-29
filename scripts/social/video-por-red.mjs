// Buenas prácticas de video por red como código (dueño, 20/12/2026). Los datos viven en video-por-red.json (fuente única);
// acá solo se leen y se hacen los controles: tope de duración de cada corte y «pieza nueva sin cortes».
//   - estimarDuracion(pieza, red): segundos aproximados del guion de un corte (palabras + pausas), para el control previo.
//   - problemasDeCortes(stem, pieza): errores que frenan una pieza NUEVA (fecha ≥ cortesDesde) sin cortes o con un corte largo.
//   - avisoComercialHorizontal(stem, post): aviso si una pieza comercial nueva no trae su 16:9 de YouTube.
import { problemasDeDetalles } from './detalles.mjs';
import { problemasDeSalida } from './salida.mjs';
import { problemasDeBarrioEnNombre } from './nombre-barrio.mjs';
import { problemasDeCielo } from './pronostico.mjs';
import { lugaresDelSitio } from './anti-turista.mjs';
import { readFileSync } from 'node:fs';

export const VIDEO_POR_RED = JSON.parse(readFileSync(new URL('./video-por-red.json', import.meta.url), 'utf8'));
export const REDES_VIDEO = Object.keys(VIDEO_POR_RED.redes);
export const CORTES_DESDE = VIDEO_POR_RED.cortesDesde;
export const NOMBRES_CORTE = ['tiktok', 'youtube'];

/** La ficha de una red por el nombre del corte ('tiktok' | 'youtube' | 'principal'). */
/** @param {string} [corte] */
export const redDelCorte = (corte) => (corte === 'principal' || !corte ? VIDEO_POR_RED.redes.instagram_facebook : VIDEO_POR_RED.redes[corte]);
/** Tope de duración (s) de un corte. @param {string} corte */
export const maximoDe = (corte) => redDelCorte(corte).duracion.maximoS;
/** Velocidad de voz de un corte según la ficha de su red. @param {string} corte */
export const rateDe = (corte) => redDelCorte(corte).voz.rate;

/** Palabras por segundo de la voz a velocidad normal (estimación nuestra; el control real mide el audio armado). */
const PALABRAS_POR_S = 2.6;
const PAUSA_S = 0.45; // pausa entre bloques
const porcentaje = (rate = '+0%') => 1 + (Number.parseFloat(String(rate).replace('%', '')) || 0) / 100;

/** Textos del guion de una pieza (ya con el corte aplicado, si lo tiene). */
/** @param {any} p */
const textosDe = (p) => [...(p.segmentos ?? []).map((/** @type {any} */ s) => s.texto), p.cierre].filter(Boolean);

/**
 * Segundos aproximados de la voz de la pieza (una pieza con el corte aplicado: `conCorte`). Es una estimación para el
 * control previo (a favor de frenar lo claramente largo); el tope definitivo lo mide auto-pieza.mjs con el audio armado.
 */
/** @param {any} pieza */
export function estimarDuracion(pieza) {
  const textos = textosDe(pieza);
  const palabras = textos.reduce((/** @type {number} */ s, /** @type {any} */ t) => s + String(t).trim().split(/\s+/).filter(Boolean).length, 0);
  return palabras / (PALABRAS_POR_S * porcentaje(pieza.rate)) + PAUSA_S * Math.max(0, textos.length - 1);
}

/** ¿La pieza es nueva para la regla de cortes? (stem con fecha AAAA-MM-DD ≥ cortesDesde; las reservas no tienen fecha.) */
/** @param {string} [stem] */
export const esPiezaNueva = (stem = '') => /^\d{4}-\d{2}-\d{2}/.test(stem) && stem.slice(0, 10) >= CORTES_DESDE;

// Dueño, 22/12/2026: el corte de TikTok de la Pirámide de Mayo arrancaba «¿Pasás por la Pirámide?» y no decía cuál. En los
// moldes de un solo lugar, la pieza lleva "nombre" (el completo) y la primera frase de cada versión lo dice entero.
export const NOMBRE_DESDE = '2026-12-26';
export const MOLDES_DE_UN_LUGAR = ['mito-o-verdad', 'ciudad-numeros', 'historia-detras'];
// Dueño, 27/12/2026: «¿Borges laburó acá?» no decía dónde. «El barrio que no te contaron» también nombra el lugar en la
// pregunta, en la voz y en la pantalla. Rige también para las reservas (no tienen fecha y salen después).
export const RINCON_NOMBRE_DESDE = '2026-12-27-7';
const plano = (/** @type {any} */ t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();

/** Errores si el gancho del principal o de un corte no dice el nombre completo del lugar. @param {string} stem @param {any} pieza @param {(p: any, c: string) => any} conCorte */
export function problemasDeNombre(stem, pieza, conCorte) {
  if (!pieza?.nombre) {
    const exige = (MOLDES_DE_UN_LUGAR.includes(pieza?.molde) && esPiezaNueva(stem) && stem.slice(0, 10) >= NOMBRE_DESDE)
      || (pieza?.molde === 'barrio-que-no' && (stem.startsWith('reserva-') || (esPiezaNueva(stem) && stem >= RINCON_NOMBRE_DESDE)));
    return exige ? ['falta "nombre": el nombre completo del lugar o tema (ej.: "Pirámide de Mayo"); el gancho de cada versión lo tiene que decir entero'] : [];
  }
  /** @type {string[]} */
  const e = [];
  for (const c of ['principal', ...NOMBRES_CORTE]) {
    if (c !== 'principal' && !pieza.cortes?.[c]) continue;
    const p = c === 'principal' ? pieza : conCorte(pieza, c);
    if (!` ${plano(p.segmentos?.[0]?.texto)} `.includes(` ${plano(pieza.nombre)} `)) e.push(`${c === 'principal' ? 'el principal' : `cortes.${c}`}: la primera frase no dice «${pieza.nombre}» entero («${p.segmentos?.[0]?.texto ?? ''}»)`);
  }
  if (pieza.molde === 'barrio-que-no') {
    const nombre = ` ${plano(pieza.nombre)} `;
    const cartel = (pieza.corte?.gancho?.pregunta ?? []).join(' ');
    if (!` ${plano(cartel)} `.includes(nombre)) e.push(`pantalla: la pregunta del gancho no dice «${pieza.nombre}» entero («${cartel}»)`);
    for (const c of ['principal', ...NOMBRES_CORTE]) {
      if (c !== 'principal' && !pieza.cortes?.[c]) continue;
      const texto = String((c === 'principal' ? pieza : conCorte(pieza, c)).segmentos?.[0]?.texto ?? '');
      if (!` ${plano(texto.split('?')[0])} `.includes(nombre)) e.push(`${c}: el nombre va en la pregunta, no en la respuesta («${texto}»)`);
    }
  }
  return e;
}

/**
 * Errores de los cortes de una pieza molde. `conCorte` se inyecta (cortes.mjs) para no importar en círculo.
 * Una pieza vieja (fecha < cortesDesde) sin cortes valida; una nueva sin `cortes.tiktok` y `cortes.youtube` no.
 * Un corte que se pasa del máximo de su red (según la estimación) se frena con un mensaje que dice cuánto sobra.
 */
/** @param {string} stem @param {any} pieza @param {(p: any, c: string) => any} conCorte */
export function problemasDeCortes(stem, pieza, conCorte) {
  /** @type {string[]} */
  const e = [];
  if (!pieza) return e;
  if (esPiezaNueva(stem)) {
    for (const c of NOMBRES_CORTE) if (!pieza.cortes?.[c]) e.push(`falta cortes.${c}: desde el ${CORTES_DESDE} toda pieza nueva lleva su corte de TikTok y de YouTube (remotion/moldes/auto/BRIEF_AGENTE.md, punto 9; scripts/social/video-por-red.json)`);
  }
  for (const c of NOMBRES_CORTE) {
    if (!pieza.cortes?.[c]) continue;
    try {
      const est = estimarDuracion(conCorte(pieza, c));
      const max = maximoDe(c);
      if (est > max * 1.1) e.push(`cortes.${c}: el guion dura ~${Math.round(est)} s y el máximo de ${c} es ${max} s (objetivo ${redDelCorte(c).duracion.objetivoS} s): acortá sin romper el relato (nombre, lugar y remate quedan) o acortá los textos`);
    } catch (/** @type {any} */ err) {
      e.push(`cortes.${c}: ${err.message}`);
    }
  }
  // Se avisa primero: si el lugar no sirve, no tiene sentido corregir lo demás.
  if (!e.length) e.push(...problemasDeBarrioEnNombre(pieza, NOMBRES_CORTE.filter((c) => pieza.cortes?.[c]), conCorte));
  if (e.length) return e;
  const salida = pieza.componente === 'salida' ? ['principal', ...NOMBRES_CORTE.filter((c) => pieza.cortes?.[c])].flatMap((c) => problemasDeSalida(c === 'principal' ? pieza : conCorte(pieza, c)).map((x) => `${c}: ${x}`)) : [];
  const cielo = pieza.componente === 'cielo' ? ['principal', ...NOMBRES_CORTE.filter((c) => pieza.cortes?.[c])].flatMap((c) => problemasDeCielo(c === 'principal' ? pieza : conCorte(pieza, c), lugaresDelSitio()).map((x) => `${c}: ${x}`)) : [];
  return [...salida, ...cielo, ...problemasDeNombre(stem, pieza, conCorte), ...problemasDeDetalles(stem, pieza, conCorte)];
}

/** Error claro para auto-pieza.mjs cuando el audio ya armado de un corte pasa el máximo de su red (nunca se publica uno largo). */
/** @param {string} corte @param {number} segundos */
export function errorDeDuracion(corte, segundos) {
  const max = maximoDe(corte);
  return segundos > max ? `el corte ${corte} dura ${segundos.toFixed(1)} s y el máximo de ${corte} es ${max} s (scripts/social/video-por-red.json): acortá sin romper el relato (nombre, lugar y remate quedan) del guion de cortes.${corte}` : null;
}

/**
 * Aviso (no frena): una pieza comercial nueva (molde «marca» o formato 14) tiene que salir también en 16:9 para YouTube
 * como video normal con su miniatura (dueño, 20/12/2026).
 */
/** @param {string} stem @param {any} post */
export function avisoComercialHorizontal(stem, post) {
  const comercial = post?.molde === 'marca' || post?.formato === 14 || post?.formato === '14' || post?.comercial === true;
  if (!comercial || !esPiezaNueva(stem)) return [];
  const y = post.youtube ?? {};
  if (y.formato === 'normal' && /\.mp4$/.test(y.video ?? '')) return [];
  return ['pieza comercial sin su 16:9 de YouTube: falta youtube.formato «normal» y youtube.video (video normal, no Short, con su miniatura; skill hagamos-video-comercial, docs/REDES_MOLDES.md)'];
}

const ZONAS = JSON.parse(readFileSync(new URL('./zonas-seguras.json', import.meta.url), 'utf8'));
/** Px de abajo que tapa la interfaz de la red de un corte (zonas-seguras.json): lo usan los subtítulos y el texto de Remotion. */
/** @param {string} corte */
export const zonaAbajoDe = (corte) => ZONAS.vertical.redes[redDelCorte(corte).zonaSegura]?.abajo ?? ZONAS.vertical.universal.abajo;
