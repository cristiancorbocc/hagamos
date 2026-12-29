// Nada repetido en el mes (dueño, 13/12/2026: "nada repetido en el mes"). Los datos de diciembre mostraron los mismos
// parques una y otra vez (Rosedal, Barrancas de Belgrano, Parque Saavedra, Parque Sarmiento) y 0 compartidos en 60
// piezas. Desde SIN_REPETIR_DESDE, en todas las redes (la pieza de la cola es la misma en las 5):
//   a) un lugar (id de src/places o nombre de la parada) no vuelve antes de DIAS_LUGAR días;
//   b) un tema o categoría (parques, pizzerías, bares notables, heladerías…) sale como mucho una vez cada DIAS_TEMA
//      días (y, por a, nunca con las mismas paradas dentro del mes);
//   c) historia o "ayer y hoy": hasta HISTORIA_POR_SEMANA por semana de lunes a domingo (dueño, 13/12/2026; antes "una
//      cada dos semanas"), y nunca con un lugar repetido (lo cubre a).
// Se compara contra todo lo anterior de la cola (lo publicado y lo planificado antes en el calendario). Lo frena
// validate.mjs (y con eso las reservas que no sirven) y reemplazo.mjs cambia en el mismo horario la pieza que lo rompa.
//   node scripts/social/sin-repetir.mjs AAAA-MM-DD   → qué lugares y temas no se pueden usar ese día y qué rompe
import { lugaresDelSitio } from './anti-turista.mjs';
import { colaOrdenada } from './formatos-editoriales.mjs';

export const SIN_REPETIR_DESDE = '2026-12-14';
export const DIAS_LUGAR = 30;
export const DIAS_TEMA = 7;
export const HISTORIA_POR_SEMANA = 2;
const HISTORY_PILLAR = 'Lugar con historia';

/** Tipo de lugar (src/places/places.ts → kind) → tema (mismo slug que /lugares/tipo/<slug> cuando existe). */
/** @type {Record<string, string>} */
export const TEMA_DE_TIPO = {
  Parque: 'parques',
  'Parque temático': 'parques',
  Pizzería: 'pizzerias',
  'Bar notable': 'bares-notables',
  'Café y bar': 'bares-notables',
  Heladería: 'heladerias',
  Museo: 'museos',
  Bodegón: 'bodegones',
  Coctelería: 'coctelerias',
  'Café de especialidad': 'cafes-de-especialidad',
  Parrilla: 'parrillas',
  Milonga: 'milongas',
  Teatro: 'teatros',
  'Feria y mercado': 'ferias-y-mercados',
  Cervecería: 'cervecerias',
  'Música en vivo': 'musica-en-vivo',
  Paseo: 'paseos',
  Juegos: 'juegos-y-escape-rooms',
};

/** @param {any} s */
export const norm = (s = '') =>
  String(s)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/^\s*(\d{1,2}[:.]\d{2}\s*·\s*|\d+[.)]\s*)/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** @type {{ porId: Map<string, any>, porNombre: Map<string, any> } | null} */
let sitioCache = null;
/** { porId, porNombre } de los lugares del sitio.
 * @param {any[] | null} [lugares]
 * @returns {{ porId: Map<string, any>, porNombre: Map<string, any> }}
 */
export function sitio(lugares = null) {
  if (!lugares && sitioCache) return sitioCache;
  const xs = lugares ?? lugaresDelSitio();
  const s = { porId: new Map(xs.map((l) => [l.id, l])), porNombre: new Map(xs.map((l) => [norm(l.name), l])) };
  if (!lugares) sitioCache = s;
  return s;
}

/** ¿Es una pieza de historia o "ayer y hoy"? @param {any} post */
export const esHistoria = (post) =>
  post?.molde === 'historia-detras' || post?.formatoEditorial === 'historia' || post?.formatoEditorial === 'ayer-y-hoy' || post?.pillar === HISTORY_PILLAR || /ayer y hoy/i.test(post?.voz?.bloques?.[0] ?? '');

/**
 * Lugares de una pieza: claves estables (el id del sitio si se conoce; si no, "nombre:<nombre>"). Salen de las paradas
 * del video (remotion) y de las placas de ítem. Una placa sin id cuenta solo si su título es un lugar del sitio o si la
 * pieza es de historia (los títulos son lugares); así "Dónde y cuándo" no se toma por un lugar.
 * @param {any} post
 * @param {any} [s]
 */
export function lugaresDePieza(post, s = sitio()) {
  const claves = new Set();
  /** @param {string | undefined} id @param {string | undefined} nombre @param {boolean} seguro */
  const sumar = (id, nombre, seguro) => {
    if (id && s.porId.has(id)) return claves.add(id);
    const l = s.porNombre.get(norm(nombre));
    if (l) return claves.add(l.id);
    if (id) return claves.add(id);
    if (seguro && norm(nombre)) claves.add(`nombre:${norm(nombre)}`);
  };
  for (const p of post?.remotion?.paradas ?? []) sumar(p.lugar, p.nombre, true);
  for (const x of post?.slides ?? []) if (x.kind === 'item' || (!x.kind && x.title)) sumar(x.lugar, x.title, esHistoria(post));
  return claves;
}

/**
 * Temas de una pieza: el /lugares/tipo/<slug> al que lleva y el tipo de lugar que domina (dos o más paradas del mismo
 * tipo y al menos la mitad de las paradas).
 * @param {any} post
 * @param {any} [s]
 */
export function temasDePieza(post, s = sitio()) {
  const temas = new Set();
  const tipo = String(post?.link ?? '').match(/\/lugares\/tipo\/([a-z0-9-]+)/);
  if (tipo) temas.add(tipo[1]);
  const lugares = [...lugaresDePieza(post, s)];
  const cuenta = new Map();
  for (const id of lugares) {
    const t = TEMA_DE_TIPO[s.porId.get(id)?.kind];
    if (t) cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
  }
  // Domina si es más de la mitad de las paradas; una pieza de un solo lugar (zoom, foco) también es de su tema.
  for (const [t, n] of cuenta) if (n * 2 > lugares.length) temas.add(t);
  if (esHistoria(post)) temas.add('historia');
  return temas;
}

/** @param {string} a @param {string} b */
const dias = (a, b) => Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 864e5);

/** Lunes de la semana de una fecha (AAAA-MM-DD). @param {string} fecha */
export const lunesDe = (fecha) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
};

/**
 * Lo que la pieza repite de las anteriores de la cola (antes en el calendario, dentro de la ventana).
 * @param {any} post
 * @param {string} stem
 * @param {Array<{ stem: string, post: any }>} [cola]
 * @param {any} [s]
 */
export function sinRepetirProblems(post, stem, cola = colaOrdenada(), s = sitio()) {
  if (!post || post.borrado || (post.date ?? '') < SIN_REPETIR_DESDE || !post.publishAt) return [];
  const clave = `${post.date} ${post.publishAt}`;
  const previas = cola.filter((x) => x.stem !== stem && !x.post.borrado && `${x.post.date} ${x.post.publishAt}` < clave && dias(post.date, x.post.date) < DIAS_LUGAR);
  const e = [];
  const lugares = lugaresDePieza(post, s);
  const temas = [...temasDePieza(post, s)].filter((t) => t !== 'historia');
  // Se informa la vez más reciente de cada lugar y de cada tema (previas va en orden de calendario).
  const ultimoLugar = new Map();
  const ultimoTema = new Map();
  for (const x of previas) {
    const otros = lugaresDePieza(x.post, s);
    for (const l of lugares) if (otros.has(l)) ultimoLugar.set(l, x);
    if (dias(post.date, x.post.date) < DIAS_TEMA) {
      const ts = temasDePieza(x.post, s);
      for (const t of temas) if (ts.has(t)) ultimoTema.set(t, x);
    }
  }
  for (const [l, x] of ultimoLugar) e.push(`"${l.replace(/^nombre:/, '')}" ya salió en ${x.stem} (${x.post.date}): un lugar no se repite en ${DIAS_LUGAR} días en ninguna red (dueño, 13/12/2026)`);
  for (const [t, x] of ultimoTema) e.push(`el tema "${t}" ya salió en ${x.stem} (${x.post.date}): un tema sale como mucho una vez por semana (dueño, 13/12/2026)`);
  if (esHistoria(post)) {
    const lunes = lunesDe(post.date);
    const semana = previas.filter((x) => x.post.date >= lunes && esHistoria(x.post));
    if (semana.length >= HISTORIA_POR_SEMANA) e.push(`ya hay ${semana.length} piezas de historia o "ayer y hoy" en la semana del ${lunes} (${semana.map((x) => x.stem).join(', ')}): hasta ${HISTORIA_POR_SEMANA} por semana (dueño, 13/12/2026)`);
  }
  return [...new Set(e)];
}

/** Lo que no se puede usar en una fecha: lugares (30 días) y temas (7 días) de lo anterior de la cola.
 * @param {string} fecha
 * @param {Array<{ stem: string, post: any }>} [cola]
 * @param {any} [s]
 */
export function bloqueados(fecha, cola = colaOrdenada(), s = sitio()) {
  const antes = cola.filter((x) => x.post.date < fecha);
  const lugares = new Set(antes.filter((x) => dias(fecha, x.post.date) < DIAS_LUGAR).flatMap((x) => [...lugaresDePieza(x.post, s)]));
  const temas = new Set(antes.filter((x) => dias(fecha, x.post.date) < DIAS_TEMA).flatMap((x) => [...temasDePieza(x.post, s)]));
  const historias = antes.filter((x) => x.post.date >= lunesDe(fecha) && esHistoria(x.post)).length;
  return { lugares: [...lugares].sort(), temas: [...temas].sort(), historiasEnLaSemana: historias };
}

if (process.argv[1]?.endsWith('sin-repetir.mjs')) {
  const fecha = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '')) throw new Error('Uso: node scripts/social/sin-repetir.mjs AAAA-MM-DD');
  const cola = colaOrdenada();
  console.log(JSON.stringify(bloqueados(fecha, cola), null, 1));
  let mal = 0;
  for (const x of cola.filter((y) => y.post.date === fecha)) {
    const p = sinRepetirProblems(x.post, x.stem, cola);
    if (p.length) mal++;
    console.log(p.length ? `✗ ${x.stem} (${x.post.publishAt})\n  - ${p.join('\n  - ')}` : `✓ ${x.stem} (${x.post.publishAt})`);
  }
  process.exit(mal ? 1 : 0);
}
