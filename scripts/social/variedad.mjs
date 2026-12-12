// Variedad de los videos de Remotion (dueño, 04/12/2026: "no quiero que salgan todos iguales"; antes: "otra vez las
// mismas fotos con los mismos lugares con preguntas similares. No estás siendo creativo").
//
// Una publicación con bloque "remotion" (el guion del video, sin la música: la elige el robot) tiene que:
// - cambiar paleta, título y transición respecto del video anterior (la plantilla, no tres veces seguidas), y no repetir la combinación de los
//   últimos 6;
// - no repetir lugares de los últimos 7 días, fotos de los últimos 21 ni el arranque del gancho de los últimos 14;
//   un gancho entero no se repite nunca.
// La música ya no se repite en 7 días (musica.mjs).
//
//   node scripts/social/variedad.mjs 2026-12-06-3   → look sugerido, lo que no se puede usar y los problemas
//   node scripts/social/variedad.mjs --todo          → revisa toda la cola
import { conFotoReal } from './anti-turista.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { aptas } from './banco-pexels.mjs';

export const PLANTILLAS = ['lista', 'versus', 'foco', 'ruta'];
// Solo colores de la marca (dueño, 04/12/2026).
export const PALETAS = ['naranja', 'noche', 'papel', 'sol'];
export const TITULOS = ['bloque', 'contorno', 'sticker'];
export const TRANSICIONES = ['flash', 'barrido', 'zoom'];
// Lenguajes de edición (remotion/src/ediciones.tsx). Dueño, 11/12/2026: collage y giro 3D rotan con la clásica para
// medir cuál engancha más; las persianas no le gustaron y quedan fuera. Sin edicion en el guion = clásica.
export const EDICIONES = ['clasica', 'collage', 'giro3d'];
export const DIAS = { lugar: 7, foto: 45, gancho: 14 }; // fotos: 45 días desde el 06/12/2026 (visual-history.mjs)
export const COMBOS_SIN_REPETIR = 6;

const APP = /\bapps?\b/i;
const PRECIO = /\$|\bpesos\b|\busd\b|\bgratis\s*\d/i;
const COLA = 'content/social/cola';

/**
 * @param {any} [s]
 */
export const norm = (s = '') =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim();

/**
 * @param {any} g
 */
export const ganchoDe = (g) => norm([...(g.gancho?.lineas ?? []), ...(g.gancho?.remate ?? [])].join(' '));
/** Las tres primeras palabras: "4 planes que", "pov llegas a"...
 * @param {any} g
 */
export const aperturaDe = (g) => ganchoDe(g).split(' ').slice(0, 3).join(' ');
/**
 * @param {any} g
 */
export const lugaresDe = (g) => (g.paradas ?? []).map((/** @type {any} */ p) => norm(p.nombre));
/**
 * @param {any} g
 */
export const fotosDe = (g) => [...(g.gancho?.fotos ?? []), ...(g.paradas ?? []).flatMap((/** @type {any} */ p) => p.fotos)].map((f) => f.id);
/**
 * @param {any} g
 */
export const comboDe = (g) => [g.plantilla ?? 'lista', g.look?.paleta, g.look?.titulo, g.look?.transicion].join('/');

/**
 * @param {any} a
 * @param {any} b
 */
const dias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

/** Videos de Remotion de la cola, en orden de publicación: { stem, date, clave, g }.
 * @param {any} [dir]
 */
export function historial(dir = COLA) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}(-\d)?\.json$/.test(f))
    .map((f) => ({ stem: f.slice(0, -5), post: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
    .filter((x) => x.post.remotion)
    .map(({ stem, post }) => ({ stem, date: post.date, clave: `${post.date} ${post.publishAt}`, g: post.remotion }))
    .sort((a, b) => a.clave.localeCompare(b.clave));
}

/** Los videos publicados antes de esta publicación, el más reciente primero.
 * @param {Post} post
 * @param {any} [hist]
 */
export const anteriores = (post, hist = historial()) => hist.filter((/** @type {any} */ h) => h.clave < `${post.date} ${post.publishAt}`).reverse();

/** Número estable a partir de un texto (desempata sin azar).
 * @param {any} s
 */
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * Look para el próximo video: distinto del anterior en paleta, título y transición, sin repetir combinación reciente y
 * prefiriendo lo que menos se usó. `previos` = videos anteriores, el más reciente primero.
 * @param {any} plantilla
 * @param {any} [previos]
 * @param {any} [semilla]
 */
export function elegirLook(plantilla, previos = [], semilla = '') {
  const ult = previos.slice(0, 8).map((/** @type {any} */ h) => ({ plantilla: h.g.plantilla ?? 'lista', ...h.g.look }));
  const combos = new Set(previos.slice(0, COMBOS_SIN_REPETIR).map((/** @type {any} */ h) => comboDe(h.g)));
  let mejor = null;
  for (const paleta of PALETAS)
    for (const titulo of TITULOS)
      for (const transicion of TRANSICIONES) {
        const look = { paleta, titulo, transicion };
        let p = 0;
        if (ult[0]) p += (ult[0].paleta === paleta) * 100 + (ult[0].titulo === titulo) * 100 + (ult[0].transicion === transicion) * 100;
        if (ult[1]) p += (ult[1].paleta === paleta) * 30;
        if (combos.has(comboDe({ plantilla, look }))) p += 500;
        p += ult.filter((/** @type {any} */ u) => u.paleta === paleta).length * 4 + ult.filter((/** @type {any} */ u) => u.titulo === titulo).length * 3 + ult.filter((/** @type {any} */ u) => u.transicion === transicion).length * 3;
        p += (hash(`${semilla}${paleta}${titulo}${transicion}`) % 100) / 1000;
        if (!mejor || p < mejor.p) mejor = { p, look };
      }
  return { ...mejor.look, edicion: elegirEdicion(previos, semilla) };
}

/** Edición para el próximo video: distinta de la anterior y la que menos salió en los últimos 9 (partes iguales).
 * @param {any} [previos]
 * @param {any} [semilla]
 */
export function elegirEdicion(previos = [], semilla = '') {
  const ult = previos.slice(0, 9).map((/** @type {any} */ h) => h.g.look?.edicion ?? 'clasica');
  return EDICIONES.filter((e) => e !== ult[0]).sort((a, b) => ult.filter((/** @type {any} */ u) => u === a).length - ult.filter((/** @type {any} */ u) => u === b).length || (hash(`${semilla}${a}`) % 97) - (hash(`${semilla}${b}`) % 97))[0];
}

/** Plantilla que menos se usó últimamente y que no es la del video anterior.
 * @param {any} [previos]
 */
export function sugerirPlantilla(previos = []) {
  const ult = previos.slice(0, 6).map((/** @type {any} */ h) => h.g.plantilla ?? 'lista');
  return PLANTILLAS.filter((p) => !(p === ult[0] && p === ult[1])).sort((a, b) => ult.filter((/** @type {any} */ u) => u === a).length - ult.filter((/** @type {any} */ u) => u === b).length)[0];
}

/** Errores de forma del guion (vale para la cola y para remotion/guiones/).
 * @param {any} g
 * @param {Record<string, any>} opts
 */
export function estructuraProblems(g, { pexels = aptas(), post = null } = {}) {
  const e = [];
  const plantilla = g.plantilla ?? 'lista';
  if (!PLANTILLAS.includes(plantilla)) e.push(`remotion.plantilla: ${PLANTILLAS.join(', ')}`);
  if (g.look) {
    if (!PALETAS.includes(g.look.paleta)) e.push(`remotion.look.paleta: ${PALETAS.join(', ')}`);
    if (!TITULOS.includes(g.look.titulo)) e.push(`remotion.look.titulo: ${TITULOS.join(', ')}`);
    if (!TRANSICIONES.includes(g.look.transicion)) e.push(`remotion.look.transicion: ${TRANSICIONES.join(', ')}`);
    if (g.look.edicion !== undefined && !EDICIONES.includes(g.look.edicion)) e.push(`remotion.look.edicion: ${EDICIONES.join(', ')}`);
  } else e.push('falta remotion.look (pedilo con node scripts/social/variedad.mjs <fecha-turno>)');
  const paradas = g.paradas ?? [];
  if (plantilla === 'lista' && (paradas.length < 3 || paradas.length > 5)) e.push('lista: entre 3 y 5 paradas');
  if (plantilla === 'versus') {
    if (paradas.length !== 2) e.push('versus: exactamente 2 paradas');
    if (!g.duelo?.pregunta) e.push('versus: falta duelo.pregunta');
  }
  // Con formato editorial (06/12/2026) una parada puede ir sin fotos: sale la tarjeta editorial (capa gráfica).
  const grafica = Boolean(g.formato);
  if (plantilla === 'ruta' && paradas.length !== 3) e.push('ruta: exactamente 3 paradas');
  if (plantilla === 'foco') {
    if (paradas.length !== 1) e.push('foco: una sola parada');
    const nf = paradas[0]?.fotos.length ?? 0;
    if (nf < 4 && !(grafica && nf === 0)) e.push('foco: 4 fotos del lugar (o ninguna, con formato editorial: capa gráfica)');
    if ((g.datos ?? []).length !== 3) e.push('foco: 3 datos');
    for (const d of g.datos ?? []) if (d.length > 60) e.push(`foco: dato de más de 60 caracteres ("${d}")`);
  }
  if (!g.gancho?.etiqueta || !(g.gancho?.lineas ?? []).length) e.push('gancho: etiqueta y lineas');
  for (const l of g.gancho?.lineas ?? []) if (l.length > 24) e.push(`gancho: renglón de más de 24 caracteres ("${l}")`);
  for (const l of g.gancho?.remate ?? []) if (l.length > 22) e.push(`gancho: remate de más de 22 caracteres ("${l}")`);
  if (g.cierre?.sitio !== 'chehagamos.com') e.push('cierre.sitio: chehagamos.com');
  for (const l of g.cierre?.lineas ?? []) if (l.length > 18) e.push(`cierre: renglón de más de 18 caracteres ("${l}")`);
  const ids = new Set(pexels.map((/** @type {any} */ m) => m.id));
  // Dueño, 06/12/2026: la foto real del lugar (Wikimedia Commons, no ilustrativa) también vale en el video, solo en
  // su propia parada ("id" = "lugar") y con el crédito de Commons en una placa (sale en el texto de cada red).
  const reales = conFotoReal();
  let commons = false;
  const vistas = new Set();
  for (const [i, p] of paradas.entries()) {
    if (!p.nombre || p.nombre.length > 26) e.push(`parada ${i + 1}: nombre entre 1 y 26 caracteres (si es largo, sale en dos renglones)`);
    if (!p.barrio) e.push(`parada ${i + 1}: falta barrio`);
    if ((p.antes ?? '').length > 38) e.push(`parada ${i + 1}: "antes" de más de 38 caracteres`);
    if ((p.porque ?? '').length > 70) e.push(`parada ${i + 1}: "porque" de más de 70 caracteres`);
    if ((p.evitar ?? '').length > 42) e.push(`parada ${i + 1}: "evitar" de más de 42 caracteres`);
    if (p.hora !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.hora)) e.push(`parada ${i + 1}: hora HH:MM`);
    if (p.lugar !== undefined && !/^[a-z0-9-]+$/.test(p.lugar)) e.push(`parada ${i + 1}: lugar es el id de src/places`);
    // Sin foto: en listas y rutas, o en cualquier plantilla con formato editorial (tarjeta editorial). Nunca una foto
    // de otro lugar como si fuera este.
    if (!(p.fotos ?? []).length && !['lista', 'ruta'].includes(plantilla) && !grafica) e.push(`parada ${i + 1}: sin fotos (solo listas, rutas o piezas con formato editorial)`);
  }
  if (!grafica && paradas.some((/** @type {any} */ p) => !(p.fotos ?? []).length) && !(g.gancho?.fotos ?? []).length) e.push('si hay paradas sin foto, el gancho lleva gancho.fotos (escenas de la ciudad del banco)');
  for (const [i, p] of [...paradas, { fotos: g.gancho?.fotos ?? [] }].entries()) {
    for (const f of p.fotos ?? []) {
      const real = reales.has(f.id) && f.id === p.lugar;
      if (real) commons = true;
      if (!ids.has(f.id) && !real) e.push(`parada ${i + 1}: ${f.id} no está apta en el banco de Pexels (content/social/banco/pexels.json) ni es la foto real de su lugar`);
      if (vistas.has(f.id)) e.push(`parada ${i + 1}: ${f.id} repetida en el mismo video`);
      vistas.add(f.id);
      if (!/^\d{1,3}% \d{1,3}%$/.test(f.foco ?? '')) e.push(`parada ${i + 1}: foco "x% y%" en ${f.id}`);
    }
  }
  if (commons && post && !(post.slides ?? []).some((/** @type {any} */ s) => /commons/i.test(s.credit ?? ''))) e.push('fotos de Wikimedia Commons en el video: sumá su crédito en las placas ("credit": "Foto: Autor / Wikimedia Commons (licencia)")');
  const textos = [g.gancho?.etiqueta, ...(g.gancho?.lineas ?? []), ...(g.gancho?.remate ?? []), ...paradas.flatMap((/** @type {any} */ p) => [p.antes, p.nombre, p.barrio, p.porque, p.evitar]), ...(g.datos ?? []), g.duelo?.pregunta, ...(g.cierre?.lineas ?? [])].filter(Boolean);
  for (const t of textos) {
    if (APP.test(t)) e.push(`dice "app": "${t}"`);
    if (PRECIO.test(t)) e.push(`sin precios en redes: "${t}"`);
  }
  return e;
}

/** Lo que este video repite de los anteriores (el más reciente primero).
 * @param {Post} post
 * @param {any} previos
 */
export function variedadProblems(post, previos) {
  const g = post.remotion;
  const e = [];
  const ant = previos[0]?.g;
  if (ant) {
    // Una plantilla puede repetirse una vez seguida (las listas son el formato fuerte), nunca tres veces.
    const p = g.plantilla ?? 'lista';
    if (previos[1] && p === (ant.plantilla ?? 'lista') && p === (previos[1].g.plantilla ?? 'lista')) e.push(`la plantilla "${p}" ya salió en los dos videos anteriores (${previos[1].stem} y ${previos[0].stem})`);
    for (const k of ['paleta', 'titulo', 'transicion']) if (g.look?.[k] && g.look[k] === ant.look?.[k]) e.push(`${k} "${g.look[k]}" igual al video anterior (${previos[0].stem})`);
    if (norm((g.cierre?.lineas ?? []).join(' ')) === norm((ant.cierre?.lineas ?? []).join(' '))) e.push(`el cierre es el mismo del video anterior (${previos[0].stem})`);
  }
  if (previos.slice(0, COMBOS_SIN_REPETIR).some((/** @type {any} */ h) => comboDe(h.g) === comboDe(g))) e.push(`la combinación ${comboDe(g)} ya salió en los últimos ${COMBOS_SIN_REPETIR} videos`);
  const lugares = new Set(lugaresDe(g));
  const fotos = new Set(fotosDe(g));
  const gancho = ganchoDe(g);
  const apertura = aperturaDe(g);
  for (const h of previos) {
    const d = dias(post.date, h.date);
    for (const l of lugaresDe(h.g)) if (d < DIAS.lugar && lugares.has(l)) e.push(`"${l}" ya salió el ${h.date} (${h.stem}): un lugar no vuelve antes de ${DIAS.lugar} días`);
    for (const f of fotosDe(h.g)) if (d < DIAS.foto && fotos.has(f)) e.push(`la foto ${f} ya salió el ${h.date} (${h.stem}): no vuelve antes de ${DIAS.foto} días`);
    if (d < DIAS.gancho && aperturaDe(h.g) === apertura) e.push(`el gancho arranca igual que el del ${h.date} ("${apertura}…"): cambiá el arranque`);
    if (ganchoDe(h.g) === gancho) e.push(`el gancho es el mismo del ${h.date} (${h.stem})`);
  }
  return [...new Set(e)];
}

/** Todo lo que impide armar el video de una publicación con bloque remotion.
 * @param {Post} post
 * @param {any} [hist]
 */
export const remotionProblems = (post, hist = historial()) => [...estructuraProblems(post.remotion, { post }), ...variedadProblems(post, anteriores(post, hist))];

if (process.argv[1]?.endsWith('variedad.mjs')) {
  const hist = historial();
  if (process.argv[2] === '--todo') {
    let mal = 0;
    for (const h of hist) {
      const post = JSON.parse(readFileSync(`${COLA}/${h.stem}.json`, 'utf8'));
      const p = remotionProblems(post, hist);
      if (p.length) {
        mal++;
        console.log(`${h.stem}:\n  - ${p.join('\n  - ')}`);
      }
    }
    console.log(mal ? `${mal} con problemas` : `ok: ${hist.length} videos variados`);
    process.exit(mal ? 1 : 0);
  }
  const stem = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}(-\d)?$/.test(stem ?? '')) throw new Error('Uso: node scripts/social/variedad.mjs AAAA-MM-DD[-N] | --todo');
  const file = `${COLA}/${stem}.json`;
  const post = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  const ref = post ?? { date: stem.slice(0, 10), publishAt: '99:99' };
  const previos = anteriores(ref, hist);
  const plantilla = post?.remotion?.plantilla ?? sugerirPlantilla(previos);
  const cerca = (/** @type {any} */ n) => previos.filter((/** @type {any} */ h) => dias(ref.date, h.date) < n);
  console.log(JSON.stringify({
    plantillaSugerida: plantilla,
    lookSugerido: elegirLook(plantilla, previos, stem),
    anterior: previos[0] ? { stem: previos[0].stem, combo: comboDe(previos[0].g), cierre: previos[0].g.cierre?.lineas } : null,
    noUsarLugares: [...new Set(cerca(DIAS.lugar).flatMap((/** @type {any} */ h) => lugaresDe(h.g)))],
    noUsarFotos: [...new Set(cerca(DIAS.foto).flatMap((/** @type {any} */ h) => fotosDe(h.g)))],
    noArrancarCon: [...new Set(cerca(DIAS.gancho).map((/** @type {any} */ h) => aperturaDe(h.g)))],
    problemas: post?.remotion ? remotionProblems(post, hist) : [],
  }, null, 2));
}
