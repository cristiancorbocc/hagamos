// Armonía de feed y coherencia de perfil (dueño, 06/12/2026: "el perfil completo es nuestra vidriera editorial").
// Cada pieza deja de ser una isla: su portada pertenece a una de tres familias visuales y la secuencia del perfil las
// alterna, y las piezas de un mismo día forman un hilo narrativo (series con nombre, bitácora en Threads).
//
// Familias (grilla 3×N: en cualquier fila de 3 del perfil de IG, TikTok o YouTube hay una de cada):
//   A · Foto limpia        foto o video a sangre con portada editorial sutil   (densidad baja,  encuadre foto-plena)
//   B · Placa tipográfica  curaduría de marca sobre la paleta base           (densidad alta,  encuadre tipográfico)
//   C · Plan de contraste  escapada, agenda o duelo: foto partida + bloque noche (densidad media, encuadre dividido)
//
// Guardia de armonía (validate.mjs --armonizar, render.mjs antes de dibujar): si la pieza repite familia, densidad o
// encuadre con la anterior, o layout (variante) o color dominante con alguna de las 2 anteriores, se re-estiliza la
// portada (y, si son placas, su "estilo"): nunca se frena una pieza por esto. La secuencia queda en
// content/social/feed_secuencia.json (planificadas y publicadas), así la armonía sigue entre días distintos.
//
//   node scripts/social/feed-armonia.mjs [AAAA-MM-DD]   → secuencia del feed alrededor de esa fecha y quiebres
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { contextoTemporal, serieDelTurno } from './contexto-temporal.mjs';
import { estaPodada } from './podar-medios.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/** Desde esta fecha la guardia completa "portada" e "hilo" en cada pieza (la cola ya armada no se toca). */
export const FEED_DESDE = '2026-12-07'; // dueño 07/12: "movelo a hoy" (era el 08/12)
export const SECUENCIA = 'content/social/feed_secuencia.json';
const COLA = 'content/social/cola';
const QUEUE = /^(\d{4}-\d{2}-\d{2})(-[2-9])?\.json$/;
/** Entradas que se guardan (8 por día → una semana larga de perfil). */
export const GUARDAR = 72;

export const FAMILIAS = {
  A: { id: 'A', nombre: 'Foto limpia', que: 'foto o video limpio con portada editorial sutil', densidad: 'baja', encuadre: 'foto-plena' },
  B: { id: 'B', nombre: 'Placa tipográfica', que: 'placa tipográfica / curaduría de marca sobre la paleta base', densidad: 'alta', encuadre: 'tipografico' },
  C: { id: 'C', nombre: 'Plan de contraste', que: 'escapada, agenda o duelo: foto partida y bloque noche', densidad: 'media', encuadre: 'dividido' },
};
/**
 * Variantes de portada (layout + color dominante). "estilo" = el tema de render.mjs que le corresponde a un carrusel de
 * placas, así la primera placa (la que se ve en la grilla) es de la misma familia que la portada del video.
 */
export const VARIANTES = {
  'foto-velo': { familia: 'A', dominante: 'foto', estilo: 'foto' },
  'tipo-papel': { familia: 'B', dominante: 'papel', estilo: 'papel' },
  'tipo-naranja': { familia: 'B', dominante: 'naranja', estilo: 'naranja' },
  'contraste-noche': { familia: 'C', dominante: 'noche', estilo: 'noche' },
};
const ESTILO_A_VARIANTE = { foto: 'foto-velo', papel: 'tipo-papel', naranja: 'tipo-naranja', noche: 'contraste-noche' };
/** Qué se compara y contra cuántas publicaciones anteriores (pedido: "las últimas 2"). */
export const REGLAS = [
  { campo: 'familia', ventana: 1, que: 'familia visual' },
  { campo: 'densidad', ventana: 1, que: 'densidad tipográfica' },
  { campo: 'encuadre', ventana: 2, que: 'encuadre' },
  { campo: 'variante', ventana: 2, que: 'layout de portada' },
  { campo: 'dominante', ventana: 2, que: 'color dominante' },
];
export const MAX_PALABRAS_GANCHO = 6;

/**
 * Caricaturas (dueño, 29/12/2026: "que se vea lindo el feed, no como portadas aisladas"). Las dibuja una persona o Claude,
 * no el robot: la pieza lleva "portada": { "caricatura": { "fondo", "encuadre" } } y su portada.jpg ya hecha. Paleta
 * cerrada de seis fondos, en tres grupos. Reglas y dibujo: docs/REDES_PORTADAS.md.
 */
export const FONDOS = { naranja: 'fuerte', sol: 'fuerte', papel: 'claro', rosa: 'claro', agua: 'frio', petroleo: 'frio' };
export const ENCUADRES = ['uno', 'dos', 'manos'];
/** Vecinas en una grilla de tres por fila, contando publicaciones hacia atrás: 1 al lado, 3 arriba o abajo, 2 y 4 en diagonal. */
const VECINAS = 4;
const PEGADAS = [1, 3];
export const esCaricatura = (/** @type {any} */ post) => Boolean(post?.portada?.caricatura);
const grupoDeFondo = (/** @type {any} */ f) => /** @type {Record<string, string>} */ (FONDOS)[f] ?? f;

const grupoValido = (/** @type {any} */ f) => Object.hasOwn(FONDOS, f ?? '');

/** Qué se repite en la grilla si esta caricatura sale después de `prev` (la más nueva primero). Mira distancias, no
 * posiciones: si un día sale una de menos o en otro orden, la cuenta se hace igual con lo que salió.
 * @param {any} perfil
 * @param {any} prev
 */
export function grillaProblems(perfil, prev) {
  const out = [];
  for (const [i, p] of prev.slice(0, VECINAS).entries()) {
    const pegada = PEGADAS.includes(i + 1);
    if (p.dominante === perfil.dominante) out.push({ stem: p.stem, que: `fondo ${perfil.dominante}`, peso: 10 });
    else if (pegada && grupoDeFondo(p.dominante) === grupoDeFondo(perfil.dominante)) out.push({ stem: p.stem, que: `grupo de color ${grupoDeFondo(perfil.dominante)}`, peso: 1 });
    if (pegada && p.encuadre === perfil.encuadre) out.push({ stem: p.stem, que: `encuadre ${perfil.encuadre}`, peso: 1 });
  }
  return out;
}

/** El fondo que mejor le queda a la próxima caricatura; si empatan, el que hace más que no sale.
 * @param {any} encuadre
 * @param {any} prev
 */
export function elegirFondo(encuadre, prev) {
  const hace = (/** @type {any} */ f) => {
    const i = prev.findIndex((/** @type {any} */ p) => p.dominante === f);
    return i < 0 ? 99 : i;
  };
  const costo = (/** @type {any} */ f) => grillaProblems({ dominante: f, encuadre }, prev).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.peso, 0);
  return Object.keys(FONDOS).sort((a, b) => costo(a) - costo(b) || hace(b) - hace(a))[0];
}

/** Familia que le sale natural a un formato del registro (campo familia_visual o, si falta, por plantilla).
 * @param {any} f
 */
export const familiaDeFormato = (f) => (f?.familia_visual && FAMILIAS[f.familia_visual] ? f.familia_visual : f?.plantilla_remotion === 'versus' ? 'C' : f?.plantilla_remotion === 'placas' ? 'B' : 'A');

/**
 * @param {Post} post
 */
const esCarrusel = (post) => !post.remotion && (post.formato ?? 'placas') === 'placas';

/** Ruta del sitio de una foto de Remotion ("ateneo" → /lugares/ateneo.webp o /fotos/ateneo.webp), si existe.
 * @param {any} id
 * @param {any} [root]
 */
function rutaDeFoto(id, root = 'public') {
  if (!id) return null;
  if (id.startsWith('/')) return existsSync(`${root}${id}`) ? id : null;
  for (const r of [`/lugares/${id}.webp`, `/fotos/${id}.webp`, `/fotos/pool/${id}.webp`, `/fotos/libres/${id}.jpg`]) if (existsSync(`${root}${r}`)) return r;
  return null;
}

/** La foto de la portada: la de la placa de tapa (carrusel) o la primera del video. null = no hay foto local.
 * @param {Post} post
 * @param {any} [root]
 */
export function fotoDePortada(post, root = 'public') {
  if (esCarrusel(post)) return rutaDeFoto(post.slides?.[0]?.photo, root);
  const g = post.remotion;
  const ids = [post.slides?.[0]?.photo, ...(g?.gancho?.fotos ?? []).map((/** @type {any} */ f) => f.id), ...(g?.paradas ?? []).flatMap((/** @type {any} */ p) => (p.fotos ?? []).map((/** @type {any} */ f) => f.id)), ...(post.slides ?? []).map((/** @type {any} */ s) => s.photo)];
  for (const id of ids) {
    const r = rutaDeFoto(id, root);
    if (r) return r;
  }
  return null;
}

/** Familia que pide el contenido, antes de mirar la secuencia.
 * @param {Post} post
 * @param {any} [root]
 */
export function familiaNatural(post, root = 'public') {
  if (FAMILIAS[post.portada?.familia]) return post.portada.familia;
  if (esCarrusel(post)) return VARIANTES[ESTILO_A_VARIANTE[post.estilo ?? 'naranja']]?.familia ?? 'B';
  if (post.remotion?.plantilla === 'versus' || /\/(escapadas|agenda)\b/.test(post.link ?? '') || /agenda|escapada/i.test(post.pillar ?? '')) return 'C';
  return fotoDePortada(post, root) ? 'A' : 'B';
}

const FRANJA = { mañana: 'a la mañana', tarde: 'a la tarde', noche: 'a la noche', madrugada: 'de madrugada' };
/** "Barrio · momento": la del guion si existe; si no, barrio y día (lo único que se sabe seguro).
 * @param {Post} post
 */
export function etiquetaPortada(post) {
  const propia = post.portada?.etiqueta ?? post.remotion?.gancho?.etiqueta;
  if (propia) return propia.toUpperCase();
  const barrio = post.barrio ?? post.remotion?.paradas?.[0]?.barrio ?? 'Buenos Aires';
  const c = post.contexto;
  const dia = c?.es_feriado ? 'feriado' : (c?.dia_semana ?? '');
  const momento = c?.franja && post.portada?.conFranja ? `${dia} ${FRANJA[c.franja] ?? ''}`.trim() : dia;
  return (momento ? `${barrio} · ${momento}` : barrio).toUpperCase();
}

/** Gancho corto: el de la portada, o la primera frase del gancho del guion o de la placa de tapa (hasta 8 palabras).
 * @param {Post} post
 */
export function ganchoPortada(post) {
  if (post.portada?.gancho) return post.portada.gancho;
  const g = post.remotion?.gancho;
  const base = (g?.lineas?.length ? g.lineas.join(' ') : (post.slides?.find((/** @type {any} */ s) => s.kind === 'cover')?.title ?? post.pillar ?? '')).trim();
  const palabras = (/** @type {any} */ t) => t.split(/\s+/).filter(Boolean).length;
  if (palabras(base) <= 6) return base;
  // Corta en ? ! o en . : después de una palabra de 3 letras o más ("Manuel B. Gonnet" o "Av. Corrientes" no cortan).
  const primera = base.split(/(?<=[?!]|[\p{L}]{3}[.:])\s+/u)[0];
  return palabras(primera) <= 8 ? primera.replace(/[.:]$/, '') : base;
}

/**
 * Huella de lo que dibuja la portada (auditoría RED-31, 09/12/2026: la portada de las 10:30 salió con el texto anterior
 * de la pieza): estilo, etiqueta, gancho, serie y foto. portada.mjs la guarda en public/redes/p/<pieza>/portada.json.
 * @param {Post} post
 * @param {any} [root]
 */
export const huellaPortada = (post, root = 'public') =>
  createHash('sha256')
    .update(JSON.stringify(esCaricatura(post) ? ['caricatura', post.portada.caricatura.fondo, post.portada.caricatura.encuadre] : [perfilVisual(post, root).variante, etiquetaPortada(post), ganchoPortada(post), post.hilo?.nombre ?? null, fotoDePortada(post, root)]))
    .digest('hex')
    .slice(0, 16);
/**
 * @param {any} stem
 * @param {any} [root]
 */
export const archivoHuellaPortada = (stem, root = 'public') => `${root}/redes/p/${stem}/portada.json`;

/**
 * ¿La portada se dibujó con otros datos que los que tiene hoy la pieza? Solo con huella: las dibujadas antes del
 * 09/12/2026 no la tienen y se dan por buenas (se redibujan igual si cambia la guardia o se redibujan las placas).
 * @param {Post} post
 * @param {any} stem
 * @param {any} [root]
 */
export function portadaVieja(post, stem, root = 'public') {
  try {
    const h = JSON.parse(readFileSync(archivoHuellaPortada(stem, root), 'utf8')).huella;
    return Boolean(h) && h !== huellaPortada(post, root);
  } catch {
    return false;
  }
}

/** Perfil visual de una pieza: familia, variante, dominante, densidad y encuadre.
 * @param {Post} post
 * @param {any} [root]
 */
export function perfilVisual(post, root = 'public') {
  if (esCaricatura(post)) return { familia: 'D', variante: 'caricatura', dominante: post.portada.caricatura.fondo, densidad: 'media', encuadre: post.portada.caricatura.encuadre };
  let variante = VARIANTES[post.portada?.variante] ? post.portada.variante : null;
  if (!variante && esCarrusel(post)) variante = ESTILO_A_VARIANTE[post.estilo ?? 'naranja'];
  if (!variante) {
    const f = familiaNatural(post, root);
    variante = f === 'A' ? 'foto-velo' : f === 'C' ? 'contraste-noche' : 'tipo-naranja';
  }
  const v = VARIANTES[variante];
  const fam = FAMILIAS[v.familia];
  return { familia: v.familia, variante, dominante: v.dominante, densidad: fam.densidad, encuadre: fam.encuadre };
}

// ---------- Secuencia del feed ----------
/**
 * @param {any} [file]
 */
export function leerSecuencia(file = SECUENCIA) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { entradas: [] };
}

/**
 * @param {any} [dir]
 */
function colaCompleta(dir = COLA) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => QUEUE.test(f))
    .map((f) => ({ stem: f.slice(0, -5), post: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }));
}

/**
 * @param {any} e
 */
const clave = (e) => `${e.date} ${e.publishAt} ${e.stem}`;

/** Pieza que no entra en la grilla del perfil: la del dueño que va solo a Threads con su video (15/12/2026, el
 * comercial horizontal para fijar). No cuenta en la secuencia ni pide portada: si contara, re-estilizaría las portadas
 * de las piezas ya programadas del día. */
export const fueraDelPerfil = (/** @type {any} */ post) => Boolean(post?.piezaDelDueno && post.threads?.video === true && !post.instagram && !post.tiktok);

/**
 * La secuencia del perfil: lo publicado (tal cual salió, del archivo) + lo planificado en la cola, sin lo borrado,
 * en orden de salida. Cada entrada: { stem, date, publishAt, familia, variante, dominante, densidad, encuadre, estado }.
 * @param {Record<string, any>} opts
 */
export function secuenciaFeed({ file = SECUENCIA, cola = colaCompleta(), root = 'public' } = {}) {
  const borrados = new Set(cola.filter((/** @type {any} */ x) => x.post.borrado).map((/** @type {any} */ x) => x.stem));
  const m = new Map();
  for (const { stem, post } of cola) if (!post.borrado && !fueraDelPerfil(post) && post.date && post.publishAt) m.set(stem, { stem, date: post.date, publishAt: post.publishAt, ...perfilVisual(post, root), barrio: post.barrio ?? null, estado: 'planificada' });
  for (const e of leerSecuencia(file).entradas ?? []) if (!borrados.has(e.stem) && (e.estado === 'publicada' || !m.has(e.stem))) m.set(e.stem, e);
  return [...m.values()].sort((a, b) => clave(a).localeCompare(clave(b)));
}

/** Las `n` publicaciones anteriores a la pieza (más reciente primero).
 * @param {Post} post
 * @param {any} stem
 * @param {any} secuencia
 * @param {any} [n]
 */
export function previas(post, stem, secuencia, n = 2) {
  const k = `${post.date} ${post.publishAt} ${stem}`;
  return secuencia.filter((/** @type {any} */ e) => e.stem !== stem && clave(e) < k).slice(-n).reverse();
}

/** Hace cuántas publicaciones salió una variante (99 = no está entre las recientes; recientes: la más nueva primero).
 * @param {any} usadas
 * @param {any} v
 */
const hace = (usadas, v) => (usadas.includes(v) ? usadas.indexOf(v) : 99);

/** Qué rompe la pieza (con este perfil) contra las anteriores. [] = armónica.
 * @param {any} perfil
 * @param {any} prev
 */
export function armoniaProblems(perfil, prev) {
  if (perfil.familia === 'D') return grillaProblems(perfil, prev).map((x) => `repite con ${x.stem} ${x.que}: la grilla del perfil se ve repetida`);
  return prev
    .map((/** @type {any} */ p, /** @type {any} */ i) => ({ p, campos: REGLAS.filter((r) => i < r.ventana && p[r.campo] && p[r.campo] === perfil[r.campo]).map((r) => `${r.que} (${perfil[r.campo]})`) }))
    .filter((/** @type {any} */ x) => x.campos.length)
    .map((/** @type {any} */ x) => `repite con ${x.p.stem} ${x.campos.join(', ')}: la grilla del perfil se ve repetida`);
}

/**
 * Elige la variante de portada que respeta la secuencia: primero las de la familia natural, después las otras; dentro
 * de la familia B alterna papel y naranja. Una portada A necesita foto local. Si nada cumple todo, la de menos quiebres.
 * @param {Post} post
 * @param {any} prev
 * @param {any} [root]
 * @param {Record<string, any>} opts
 */
export function elegirVariante(post, prev, root = 'public', { sinFoto = false, recientes = prev } = {}) {
  const hayFoto = !sinFoto && Boolean(fotoDePortada(post, root));
  const natural = !hayFoto && familiaNatural(post, root) === 'A' ? 'B' : familiaNatural(post, root);
  const orden = [natural, ...['A', 'B', 'C'].filter((f) => f !== natural)];
  // Dentro de una familia, primero la variante que hace más que no sale (papel y naranja se turnan en B).
  const usadas = recientes.map((/** @type {any} */ p) => p.variante);
  const candidatas = orden.flatMap((f) =>
    Object.entries(VARIANTES)
      .filter(([, v]) => v.familia === f && (f !== 'A' || hayFoto))
      .map(([id]) => id)
      .sort((a, b) => hace(usadas, b) - hace(usadas, a)),
  );
  let mejor = null;
  for (const variante of candidatas) {
    const v = VARIANTES[variante];
    const perfil = { familia: v.familia, variante, dominante: v.dominante, densidad: FAMILIAS[v.familia].densidad, encuadre: FAMILIAS[v.familia].encuadre };
    const q = armoniaProblems(perfil, prev).length;
    if (!mejor || q < mejor.q) mejor = { variante, perfil, q };
    if (!q) break;
  }
  return mejor;
}

/**
 * Plan de portadas de un día (lo usa seleccionar.mjs antes de escribir): por turno, la familia y la variante que
 * respetan la secuencia, partiendo de la familia natural de su formato. items: [{ hora, familia }] en orden.
 * Supone foto disponible (la guardia corrige al dibujar si la pieza no la tiene).
 * @param {any} fecha
 * @param {any} items
 * @param {any} [secuencia]
 */
export function planPortadas(fecha, items, secuencia = secuenciaFeed()) {
  const sec = secuencia.filter((/** @type {any} */ e) => `${e.date} ${e.publishAt}` < `${fecha} ${items[0]?.hora ?? '00:00'}`);
  return items.map((/** @type {any} */ it, /** @type {any} */ i) => {
    const post = { date: fecha, publishAt: it.hora, portada: { familia: it.familia }, slides: [{ kind: 'cover', photo: '/__plan__' }] };
    const prev = sec.slice(-2).reverse();
    const mejor = elegirVarianteConFoto(post, prev, sec.slice(-6).reverse());
    const entrada = { stem: `plan-${i}`, date: fecha, publishAt: it.hora, ...mejor.perfil };
    sec.push(entrada);
    return { hora: it.hora, familia: mejor.perfil.familia, variante: mejor.variante, natural: it.familia, cambio: mejor.perfil.familia !== it.familia };
  });
}

/** elegirVariante suponiendo que hay foto (para planificar).
 * @param {Post} post
 * @param {any} prev
 * @param {any} [recientes]
 */
function elegirVarianteConFoto(post, prev, recientes = prev) {
  const natural = post.portada.familia;
  const orden = [natural, ...['A', 'B', 'C'].filter((f) => f !== natural)];
  const usadas = recientes.map((/** @type {any} */ p) => p.variante);
  let mejor = null;
  for (const f of orden)
    for (const variante of Object.keys(VARIANTES).filter((id) => VARIANTES[id].familia === f).sort((a, b) => hace(usadas, b) - hace(usadas, a))) {
      const v = VARIANTES[variante];
      const perfil = { familia: v.familia, variante, dominante: v.dominante, densidad: FAMILIAS[v.familia].densidad, encuadre: FAMILIAS[v.familia].encuadre };
      const q = armoniaProblems(perfil, prev).length;
      if (!mejor || q < mejor.q) mejor = { variante, perfil, q };
      if (!q) return mejor;
    }
  return mejor;
}

/** Plan del hilo de un día: serie por turno y su posición (abre, sigue, cierra) con el turno ancla. items: [{ hora, formato, serie }].
 * @param {any} items
 */
export function planHilo(items) {
  return items.map((/** @type {any} */ it) => {
    const mismos = items.filter((/** @type {any} */ x) => x.serie === it.serie);
    const i = mismos.indexOf(it);
    const rol = i === 0 ? 'abre' : i === mismos.length - 1 ? 'cierra' : 'sigue';
    const ancla = i > 0 ? (rol === 'cierra' ? mismos[0] : mismos[i - 1]) : null;
    return { hora: it.hora, serie: it.serie, nombre: SERIES[it.serie], posicion: i + 1, total: mismos.length, rol, anclaTurno: ancla?.hora ?? null };
  });
}

// ---------- Hilo narrativo ----------
/** Series identificables (nombre visible en Threads y en la etiqueta de la portada). */
export const SERIES = { 'finde-en-caba': 'Finde en CABA', 'radar-de-barrio': 'Radar de Barrio', 'sin-auto': 'Sin Auto' };

/** Serie de una pieza: la ruta a pie es "Sin Auto"; si no, la del turno (finde/feriado o día hábil).
 * @param {Post} post
 */
export function serieDe(post) {
  if (post.formatoEditorial === 'micro-itinerario' || post.remotion?.plantilla === 'ruta') return 'sin-auto';
  return serieDelTurno(contextoTemporal({ fecha: post.date, hora: post.publishAt }));
}

/**
 * @param {Post} post
 */
const barrioDe = (post) => post.barrio ?? post.remotion?.paradas?.[0]?.barrio ?? null;

/**
 * Hilo del día de una pieza, sacado de la cola (siempre verdadero): serie, posición entre las piezas de esa serie ese
 * día, rol (abre, sigue, cierra) y el ancla (la primera de la serie, con su barrio) para retomarla.
 * @param {Post} post
 * @param {any} stem
 * @param {any} [cola]
 */
export function hiloDe(post, stem, cola = colaCompleta()) {
  const serie = serieDe(post);
  const delDia = cola
    .filter((/** @type {any} */ x) => !x.post.borrado && x.post.date === post.date && x.post.publishAt)
    .map((/** @type {any} */ x) => (x.stem === stem ? { stem, post } : x))
    .concat(cola.some((/** @type {any} */ x) => x.stem === stem) ? [] : [{ stem, post }])
    .filter((/** @type {any} */ x) => serieDe(x.post) === serie)
    .sort((/** @type {any} */ a, /** @type {any} */ b) => a.post.publishAt.localeCompare(b.post.publishAt));
  const i = delDia.findIndex((/** @type {any} */ x) => x.stem === stem);
  const total = delDia.length;
  const rol = i === 0 ? 'abre' : i === total - 1 ? 'cierra' : 'sigue';
  // Bitácora encadenada: cada pieza retoma la anterior de su serie; la que cierra, la que abrió el día.
  const ancla = i > 0 ? (rol === 'cierra' ? delDia[0] : delDia[i - 1]) : null;
  const hilo = { serie, nombre: SERIES[serie], posicion: i + 1, total, rol };
  if (ancla && barrioDe(ancla.post)) hilo.ancla = { stem: ancla.stem, publishAt: ancla.post.publishAt, barrio: barrioDe(ancla.post) };
  return hilo;
}

/** Frase para retomar la línea del día (para el copy de IG/TikTok/YouTube y la bitácora de Threads).
 * @param {any} hilo
 */
export function retomaTexto(hilo) {
  if (!hilo?.ancla) return null;
  // Vigencia de 7 días (dueño, 08/12/2026): sin "hoy", así el copy se entiende aunque lo vean días después.
  return hilo.rol === 'cierra' ? `Para cerrar el plan que te pasamos antes en ${hilo.ancla.barrio}:` : `Antes pasamos por ${hilo.ancla.barrio}. Seguimos.`;
}

/** Encabezado de bitácora para Threads ("Finde en CABA · 3/5").
 * @param {any} hilo
 */
export const cabeceraHilo = (hilo) => (hilo?.nombre ? (hilo.total > 1 ? `${hilo.nombre} · ${hilo.posicion}/${hilo.total}` : hilo.nombre) : null);

/** Frases que prometen una continuidad: solo valen si el hilo tiene ancla y el barrio coincide. */
const RETOMA = /(te pasamos|te contamos|te mostramos) (hoy )?(temprano|m[aá]s temprano|a la ma[ñn]ana|antes)|lo de (hoy )?(temprano|m[aá]s temprano|esta ma[ñn]ana)|(?:m[aá]s temprano|antes) pasamos por/i;

/** Verdad del hilo: si el copy retoma algo de más temprano, tiene que existir y ser del barrio que dice.
 * @param {Post} post
 * @param {any} stem
 * @param {any} [cola]
 */
export function hiloProblems(post, stem, cola = colaCompleta()) {
  const textos = [post.instagram?.caption, post.tiktok?.caption, post.tiktok?.title, post.facebook?.text, post.youtube?.title, post.youtube?.description, post.threads?.text].filter(Boolean);
  const retoma = textos.find((t) => RETOMA.test(t));
  if (!retoma) return [];
  const hilo = hiloDe(post, stem, cola);
  if (!hilo.ancla) return [`hilo: el copy retoma algo "de más temprano" pero no hay pieza anterior de la serie ${hilo.nombre} hoy (o no tiene barrio): sacá la frase o usá retomaTexto()`];
  if (!retoma.includes(hilo.ancla.barrio)) return [`hilo: el copy retoma lo de más temprano pero no nombra ${hilo.ancla.barrio} (${hilo.ancla.stem}): retomá con el barrio real`];
  return [];
}

// ---------- Guardia ----------
/** Problemas de forma de "portada" (los de secuencia los arregla la guardia, no frenan).
 * @param {Post} post
 * @param {any} [root]
 */
export function portadaProblems(post, root = 'public') {
  const p = post.portada;
  if (!p) return [];
  const e = [];
  if (p.caricatura) {
    if (!grupoValido(p.caricatura.fondo)) e.push(`portada.caricatura.fondo: ${Object.keys(FONDOS).join(', ')}`);
    if (!ENCUADRES.includes(p.caricatura.encuadre)) e.push(`portada.caricatura.encuadre: ${ENCUADRES.join(', ')}`);
    return e;
  }
  if (!VARIANTES[p.variante]) e.push(`portada.variante: ${Object.keys(VARIANTES).join(', ')}`);
  else if (p.familia && p.familia !== VARIANTES[p.variante].familia) e.push(`portada: la variante ${p.variante} es de la familia ${VARIANTES[p.variante].familia}`);
  if (VARIANTES[p.variante]?.familia === 'A' && !fotoDePortada(post, root)) e.push('portada A (foto limpia) sin foto local: usá B o C');
  if (p.gancho && p.gancho.trim().split(/\s+/).length > MAX_PALABRAS_GANCHO) e.push(`portada.gancho: ${MAX_PALABRAS_GANCHO} palabras como máximo (en el primer segundo y medio no se lee más)`);
  if (p.etiqueta && p.etiqueta.length > 40) e.push('portada.etiqueta: barrio · momento, hasta 40 caracteres');
  return e;
}

/**
 * Re-estiliza la pieza para que no rompa la secuencia y le completa "hilo". Devuelve { post, cambios } (no escribe).
 * En un carrusel de placas cambia también "estilo" (la primera placa es la portada de la grilla).
 * @param {Post} post
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
export function guardiaArmonia(post, stem, { secuencia = secuenciaFeed(), cola = colaCompleta(), root = 'public', sinFoto = false } = {}) {
  if ((post.date ?? '') < FEED_DESDE || post.borrado) return { post, cambios: [] };
  const out = structuredClone(post);
  const cambios = [];
  const prev = previas(out, stem, secuencia);
  const actual = perfilVisual(out, root);
  // sinFoto: la foto existe pero no aguanta 1080×1920 sin estirarse (portada.mjs lo descubre al dibujar).
  // Una caricatura ya está dibujada: la guardia no la cambia por otra (el orden se controla antes de dibujarla).
  const roto = esCaricatura(out) ? false : armoniaProblems(actual, prev).length > 0 || portadaProblems(out, root).some((x) => /sin foto local/.test(x)) || (sinFoto && actual.familia === 'A');
  if (!esCaricatura(out) && (roto || !out.portada?.variante)) {
    const elegida = roto ? elegirVariante(out, prev, root, { sinFoto, recientes: previas(out, stem, secuencia, 6) }) : { variante: actual.variante, perfil: actual };
    // Si ninguna variante evita la repetición, elegirVariante devuelve la misma: eso no es un cambio. Antes se anotaba
    // "portada X → X" y la portada quedaba pendiente y se redibujaba igual en cada turno (09/12/2026).
    if (roto && elegida.variante !== actual.variante) cambios.push(`portada ${actual.variante} → ${elegida.variante} (${armoniaProblems(actual, prev).join('; ') || 'sin foto para A'})`);
    out.portada = { ...(out.portada ?? {}), familia: elegida.perfil.familia, variante: elegida.variante };
    if (esCarrusel(out) && out.estilo !== VARIANTES[elegida.variante].estilo) {
      cambios.push(`estilo de placas ${out.estilo ?? 'naranja'} → ${VARIANTES[elegida.variante].estilo}`);
      out.estilo = VARIANTES[elegida.variante].estilo;
    }
  }
  const hilo = hiloDe(out, stem, cola);
  if (JSON.stringify(hilo) !== JSON.stringify(out.hilo)) {
    out.hilo = hilo;
    cambios.push(`hilo ${hilo.nombre} ${hilo.posicion}/${hilo.total} (${hilo.rol})`);
  }
  return { post: out, cambios };
}

/** Anota (o actualiza) una pieza en la secuencia persistida. estado: planificada | publicada.
 * @param {Post} post
 * @param {any} stem
 * @param {any} [estado]
 * @param {Record<string, any>} opts
 */
export function anotarSecuencia(post, stem, estado = 'planificada', { file = SECUENCIA, root = 'public', at = new Date().toISOString() } = {}) {
  const s = leerSecuencia(file);
  const previa = (s.entradas ?? []).find((/** @type {any} */ e) => e.stem === stem);
  if (previa?.estado === 'publicada' && estado !== 'publicada') return;
  const entrada = { stem, date: post.date, publishAt: post.publishAt, ...perfilVisual(post, root), barrio: post.barrio ?? null, serie: post.hilo?.serie ?? null, estado, at };
  const entradas = [...(s.entradas ?? []).filter((/** @type {any} */ e) => e.stem !== stem), entrada].sort((a, b) => clave(a).localeCompare(clave(b))).slice(-GUARDAR);
  writeFileSync(
    file,
    `${JSON.stringify({ _nota: 'Secuencia visual del perfil (familias A/B/C de portada). La escribe scripts/social/feed-armonia.mjs (guardia al dibujar) y publish.mjs (al publicar). Docs: docs/IDENTIDAD_PERFILES_REDES.md.', actualizado: at.slice(0, 10), entradas }, null, 1)}\n`,
  );
}

/** Quiebres de armonía en una secuencia (para el reporte semanal y la simulación).
 * @param {any} secuencia
 */
export function quiebres(secuencia) {
  const out = [];
  secuencia.forEach((/** @type {any} */ e, /** @type {any} */ i) => {
    const prev = secuencia.slice(Math.max(0, i - (e.familia === 'D' ? VECINAS : 2)), i).reverse();
    const q = armoniaProblems(e, prev);
    if (q.length) out.push({ stem: e.stem, problemas: q });
  });
  return out;
}

/** Una fila del perfil en texto: A B C A …
 * @param {any} secuencia
 */
export const filaTexto = (secuencia) => secuencia.map((/** @type {any} */ e) => `${e.familia}`).join(' ');

/**
 * Piezas del día que el robot de redes (GitHub Actions) tiene que poner en regla antes de armar el video y publicar
 * (dueño, 07/12/2026: "sumalo"): sin portada oficial, o que la guardia re-estilizaría. No mira lo ya publicado ni lo
 * bajado. rehacerPlacas: carrusel cuyo estilo de placas cambia (hay que volver a dibujarlas con render.mjs).
 * No usa sharp: sirve para decidir si hace falta instalar dependencias.
 * @param {any} dia
 * @param {Record<string, any>} opts podada: (stem) → bool, por defecto el registro real de poda (los tests pasan otro).
 */
export function portadasPendientes(dia, { root = 'public', dir = COLA, publicados = 'content/social/publicado', secuencia, cola, podada = estaPodada } = {}) {
  if (!existsSync(dir) || dia < FEED_DESDE) return [];
  const stems = readdirSync(dir)
    .map((f) => f.match(/^(\d{4}-\d{2}-\d{2})(-\d)?\.json$/))
    .filter((m) => m && m[1] === dia)
    .map((m) => m[0].slice(0, -5))
    .sort();
  const out = [];
  for (const stem of stems) {
    if (existsSync(`${publicados}/${stem}.json`) || podada(stem)) continue;
    const post = JSON.parse(readFileSync(`${dir}/${stem}.json`, 'utf8'));
    if (post.borrado || fueraDelPerfil(post) || (post.date ?? '') < FEED_DESDE) continue;
    // El hilo no cuenta: publish.mjs lo recalcula al publicar. Solo portada y estilo de placas cambian lo que se ve.
    const cambios = guardiaArmonia(post, stem, { root, ...(secuencia ? { secuencia } : {}), ...(cola ? { cola } : {}) }).cambios.filter((c) => /^(portada|estilo de placas)/.test(c));
    const falta = !existsSync(`${root}/redes/p/${stem}/portada.jpg`);
    // Dibujada con otros datos que los que hoy tiene la pieza (auditoría RED-31: la de las 10:30 del 09/12 salió con el
    // texto anterior): se redibuja. Es un segundo y no toca el video del turno (ese se rearma sin apuro, video.mjs).
    const vieja = !falta && !cambios.length && portadaVieja(post, stem, root);
    if (!falta && !cambios.length && !vieja) continue;
    out.push({ stem, hora: post.publishAt ?? '', motivo: falta ? 'sin portada' : vieja ? 'portada vieja' : 'guardia', cambios, rehacerPlacas: cambios.some((c) => c.startsWith('estilo de placas')) });
  }
  // En orden de horario: así se arregla primero lo que sale antes (y lo que depende de eso, después).
  return out.sort((a, b) => a.hora.localeCompare(b.hora));
}

if (process.argv[1]?.endsWith('feed-armonia.mjs') && process.argv[2] === '--pendientes') {
  // node scripts/social/feed-armonia.mjs --pendientes hoy|AAAA-MM-DD → "si" o "no" (lo usa redes.yml).
  const arg = process.argv[3] ?? 'hoy';
  const dia = arg === 'hoy' ? fechaBA() : arg;
  console.log(portadasPendientes(dia).length ? 'si' : 'no');
} else if (process.argv[1]?.endsWith('feed-armonia.mjs') && process.argv[2] === '--fondo') {
  // node scripts/social/feed-armonia.mjs --fondo AAAA-MM-DD HH:MM uno|dos|manos → el fondo que le toca a esa caricatura.
  const [date, publishAt, encuadre] = process.argv.slice(3);
  if (!date || !publishAt || !ENCUADRES.includes(encuadre)) throw new Error(`Uso: --fondo AAAA-MM-DD HH:MM ${ENCUADRES.join('|')}`);
  console.log(elegirFondo(encuadre, previas({ date, publishAt }, '', secuenciaFeed(), 12)));
} else if (process.argv[1]?.endsWith('feed-armonia.mjs')) {
  const fecha = process.argv[2] ?? fechaBA();
  const desde = secuenciaFeed().filter((e) => e.date >= fecha);
  console.log(`# Secuencia del feed desde ${fecha} (${desde.length} piezas)\n`);
  for (const e of desde) console.log(`- ${e.date} ${e.publishAt} ${e.stem.padEnd(14)} ${e.familia} ${e.variante.padEnd(16)} ${e.dominante.padEnd(8)} ${e.estado}`);
  const q = quiebres(desde);
  console.log(`\n${q.length ? q.map((x) => `- ✗ ${x.stem}: ${x.problemas.join('; ')}`).join('\n') : '✓ sin quiebres de armonía'}`);
}
