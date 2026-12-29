// Control previo de los moldes (27/12/2026). Entre el 24 y el 29/12 el robot frenó videos todos los días por cosas que ya
// se veían en el texto de la pieza: un cartel espera una palabra que la voz no dice, una toma pide una foto que no está,
// un plan ya salió, los días salen en desorden o el guion pasa el tope. Se sabía recién después de armar, y el arreglo
// llegaba a las corridas. Esto lee la pieza y contesta en un segundo, sin red, sin voz y sin armar nada.
//
//   node scripts/social/revisar-piezas.mjs [AAAA-MM-DD | <stem>]   → sin nada: lo que falta armar de hoy en adelante
//
// Lo corren plan-dia.mjs --control (antes de cada push de la rutina) y cobertura.mjs (principio y cierre de la rutina).
// No va en validate.mjs a propósito: ahí una pieza mala frenaría la cola del día entero (DECISIONS.md, 22/12/2026).
// Lo que no puede ver: una foto que el servidor niega o que pesa de más, y una bajada que se corta.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { aireDePregunta, controlarRepetidos, controlarRotacion, limpia } from '../../remotion/moldes/herramientas/auto-pieza.mjs';
import { problemasDeRondas } from '../../remotion/moldes/herramientas/barrio-de.mjs';
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';
import { eventosDeAgenda, problemasDeGratis } from './gratis-con-fecha.mjs';
import { NOMBRES_CORTE, maximoDe, problemasDeCortes } from './video-por-red.mjs';

const PIEZAS = 'remotion/moldes/auto/piezas';
const SALIDA = 'remotion/moldes/auto/salida';

/* ---------- Duración ---------- */
// Medido con 134 armados reales del 24 al 29/12/2026 (largo del audio contra el guion): error típico 0,6 s, 9 de cada 10
// dentro de 1,3 s. Letras, cifras y pausas de puntuación, a la velocidad de la voz, más lo que suma cada parte. El 29/12 se
// corrigieron «A o B» y «números», que con la voz nueva salen más largos.
const POR_LETRA = 0.0557, POR_CIFRA = 0.3415, POR_PAUSA = 0.506, POR_PARTE = 1.1412;
/** @type {Record<string, number>} */
const DE_MOLDE = { numeros: -0.5, barrio: 2.14, gratis: -1.89, rincon: -0.47, guia: -0.81, duelo: 0.6, mito: 2.22 };
/** Segundos que va a durar el video de una versión. @param {any} p pieza con el corte ya aplicado */
export function duracionProbable(p) {
  const textos = [...(p.segmentos ?? []).map((/** @type {any} */ s) => s.texto), p.cierre].filter(Boolean);
  const t = textos.join(' ');
  const cuenta = (/** @type {RegExp} */ r) => (t.match(r) ?? []).length;
  const rate = 1 + (Number.parseFloat(p.rate ?? '18') || 0) / 100;
  // Desde el 30/12 la pregunta que cierra una parte deja 0,7 s de suspenso en vez de 0,35 (dueño, 27/12/2026).
  const suspenso = textos.slice(0, -1).filter((x) => aireDePregunta(p.stem, x)).length * 0.35;
  return suspenso + (POR_LETRA * cuenta(/\S/g) + POR_CIFRA * cuenta(/\d/g) + POR_PAUSA * cuenta(/[,.:;?]/g)) / rate + POR_PARTE * textos.length + (DE_MOLDE[p.componente] ?? 0);
}

/* ---------- Palabras y fotos ---------- */
const palabras = (/** @type {any} */ t) => String(t ?? '').split(/\s+/).map(limpia).filter(Boolean);

/** Carteles y fotos de los moldes por partes (mismas marcas que resuelve armarSegmentos). @param {any} p */
function marcasDeSegmentos(p) {
  const e = new Set();
  const partes = new Map((p.segmentos ?? []).map((/** @type {any} */ s) => [s.k, s.texto]));
  const ver = (/** @type {any} */ v) => {
    if (Array.isArray(v)) return v.forEach(ver);
    if (v && typeof v === 'object') return Object.values(v).forEach(ver);
    if (typeof v !== 'string' || !v.startsWith('@') || ['@desde', '@marca', '@fin2'].includes(v)) return;
    const foto = /^@(?:foto|credito):(.+)$/.exec(v);
    if (foto) { if (!p.fotos?.[foto[1]]) e.add(`una toma pide la foto «${foto[1]}» y no está en "fotos"`); return; }
    const r = /^@([\w-]+)(?:\.(?:voz|fin))?(?::([^#+]+?)(?:#(\d+))?)?(?:[+-][\d.]+)?$/.exec(v);
    if (!r) { e.add(`marca que el robot no entiende: ${v}`); return; }
    const [, k, palabra, n] = r;
    if (!partes.has(k)) { e.add(`no hay parte «${k}» (${v})`); return; }
    if (!palabra) return;
    const w = palabras(partes.get(k)), x = limpia(palabra), veces = Number(n) || 1;
    if (w.filter((y) => y === x).length < veces && w.filter((y) => y.includes(x)).length < veces)
      e.add(`un cartel espera «${palabra}»${veces > 1 ? ` ${veces} veces` : ''} en la parte «${k}» y la voz dice: «${partes.get(k)}»`);
  };
  ver(p.corte); ver(p.drop);
  return [...e];
}

/** Carteles, fotos y orden de los días de «Gratis y bueno» (mismo orden de búsqueda que armarDias). @param {any} p */
function marcasDeDias(p) {
  /** @type {string[]} */
  const e = [], orden = [];
  const w = p.segmentos.flatMap((/** @type {any} */ s) => palabras(s.texto));
  const gancho = palabras(p.segmentos[0]?.texto).length;
  const buscar = (/** @type {string} */ q, desde = 0, donde = '') => {
    const x = limpia(q);
    let i = w.findIndex((/** @type {string} */ y, /** @type {number} */ j) => j >= desde && y === x);
    if (i < 0) i = w.findIndex((/** @type {string} */ y, /** @type {number} */ j) => j >= desde && y.includes(x));
    if (i < 0) e.push(`un cartel espera «${q}»${donde} y la voz no lo dice`);
    return i;
  };
  for (const q of [...(p.gancho?.en ?? []), p.gancho?.enSello].filter(Boolean)) buscar(q);
  const dias = (p.anclas?.dias ?? []).map((/** @type {string} */ d) => buscar(d));
  if (dias.every((/** @type {number} */ i) => i >= 0)) {
    const malos = p.anclas.dias.filter((/** @type {string} */ _, /** @type {number} */ i) => dias[i] < gancho || (i > 0 && dias[i] <= dias[i - 1]));
    if (malos.length) orden.push(`el gancho ya nombra ${malos.map((/** @type {string} */ d) => `«${d}»`).join(', ')}: la placa de ese día aparece antes de tiempo (el gancho no dice los días)`);
    else {
      const tres = buscar(p.anclas.tres, dias.at(-1), ' después del último día');
      const gratis = tres < 0 ? -1 : buscar(p.anclas.gratis, tres, ` después de «${p.anclas.tres}»`);
      if (gratis >= 0) buscar(p.anclas.guarda, gratis, ' al final');
      (p.dias ?? []).forEach((/** @type {any} */ d, /** @type {number} */ i) => (d.claves ?? []).forEach((/** @type {string} */ c) => buscar(c, dias[i], ` desde ${d.dia ?? `el día ${i + 1}`}`)));
    }
  }
  for (const f of new Set((p.dias ?? []).flatMap((/** @type {any} */ d) => (d.planos ?? []).map((/** @type {any} */ x) => x.foto)))) if (!p.fotos?.[f]) e.push(`una toma pide la foto «${f}» y no está en "fotos"`);
  return { e, orden };
}

/* ---------- Pieza ---------- */
/** @type {(f: () => void) => string[]} */
const mensaje = (f) => { try { f(); return []; } catch (/** @type {any} */ err) { return [String(err.message).replace(/\s*\n\s*/g, ' ')]; } };

/**
 * Problemas de una pieza: `frena` (el robot no la arma, o sale mal) y `justo` (puede pasarse del tope por poco).
 * `versiones`: las que faltan armar; en las ya armadas solo se mira el orden de los días, que el robot no frena.
 * @param {any} pieza @param {{ versiones?: string[], cola?: boolean, eventos?: any }} [o]
 */
export function revisarPieza(pieza, { versiones = ['principal', ...NOMBRES_CORTE], cola = true, eventos } = {}) {
  /** @type {string[]} */
  const frena = [], justo = [];
  if (versiones.includes('principal')) {
    const deTodo = [...problemasDeCortes(pieza.stem, pieza, conCorte), ...problemasDeGratis(pieza, eventos ?? eventosDeAgenda()), ...(pieza.componente === 'barrio' ? problemasDeRondas(pieza.corte?.items) : [])];
    if (cola && !/^reserva-/.test(pieza.stem)) deTodo.push(...mensaje(() => controlarRepetidos(pieza)), ...mensaje(() => controlarRotacion(pieza)));
    frena.push(...deTodo);
  }
  for (const v of ['principal', ...NOMBRES_CORTE]) {
    if (v !== 'principal' && !pieza.cortes?.[v]) continue;
    let p = pieza;
    if (v !== 'principal') { const mal = mensaje(() => { p = conCorte(pieza, v); }); if (mal.length) { frena.push(...mal); continue; } }
    const { e, orden } = (p.tipo ?? 'dias') === 'segmentos' ? { e: marcasDeSegmentos(p), orden: [] } : marcasDeDias(p);
    frena.push(...(versiones.includes(v) ? [...e, ...orden] : orden).map((x) => `${v}: ${x}`));
    if (!versiones.includes(v)) continue;
    const s = duracionProbable(p), max = maximoDe(v);
    if (s > max + 0.5) frena.push(`${v}: va a durar unos ${s.toFixed(0)} s y el tope es ${max} s: acortá el guion sin romper el relato`);
    else if (s > max - 1) justo.push(`${v}: va a durar unos ${s.toFixed(0)} s, muy cerca del tope de ${max} s: conviene sacarle unas palabras`);
  }
  return { frena: [...new Set(frena)], justo };
}

/** Versiones de una pieza que todavía no tienen video. @param {string} stem @param {any} pieza @param {(r: string) => boolean} [hay] */
export const versionesSinVideo = (stem, pieza, hay = existsSync) =>
  ['principal', ...NOMBRES_CORTE.filter((c) => pieza.cortes?.[c])].filter((v) => {
    const f = `${SALIDA}/${stem}${v === 'principal' ? '' : `.${v}`}.mp4`;
    return !hay(f) && !hay(`${f}.nube.json`);
  });

/** Revisa las piezas del repo que cumplan `cual(stem)`. @param {(stem: string) => boolean} cual */
export function revisarPiezas(cual) {
  const eventos = eventosDeAgenda();
  return (existsSync(PIEZAS) ? readdirSync(PIEZAS) : [])
    .filter((f) => f.endsWith('.json') && cual(f.slice(0, -5)))
    .sort()
    .map((f) => {
      const stem = f.slice(0, -5);
      try {
        const pieza = JSON.parse(readFileSync(`${PIEZAS}/${f}`, 'utf8'));
        const versiones = versionesSinVideo(stem, pieza);
        return { stem, versiones, ...revisarPieza(pieza, { versiones, eventos }) };
      } catch (/** @type {any} */ err) {
        return { stem, versiones: [], frena: [`no se pudo leer la pieza: ${err.message}`], justo: [] };
      }
    });
}

/** Piezas del día de hoy (Buenos Aires) en adelante. @param {number} [ahora] */
export const desdeHoy = (ahora = Date.now()) => {
  const hoy = new Date(ahora - 3 * 3600e3).toISOString().slice(0, 10);
  return (/** @type {string} */ stem) => /^\d{4}-\d{2}-\d{2}/.test(stem) && stem.slice(0, 10) >= hoy;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const que = process.argv[2];
  const xs = revisarPiezas(que ? (s) => s === que || (/^\d{4}-\d{2}-\d{2}$/.test(que) && s.slice(0, 10) === que) : desdeHoy());
  for (const x of xs) {
    console.log(`${x.frena.length ? '✗' : '✓'} ${x.stem}${x.versiones.length ? '' : ' (ya armada)'}`);
    for (const m of x.frena) console.log(`  - ${m}`);
    for (const m of x.justo) console.log(`  ⚠ ${m}`);
  }
  if (!xs.length) console.log('No hay piezas para revisar.');
  process.exit(xs.some((x) => x.frena.length) ? 1 : 0);
}
