// Voz evolutiva (dueño, 06/12/2026, al aprobar la plantilla de video): "me encantó el cierre, no quiero que sea
// siempre el mismo; la idea es que vayas aprendiendo lo que funciona e iterándolo, humanizando mucho más la voz".
// Registro vivo content/social/voz_registro.json con cierres y perfiles de voz (prosodia + variación frase a frase),
// con el mismo ciclo que los formatos: ALWAYS_ON (lo que funciona) / TESTING (variantes a medir) / ARCHIVED.
// - Elección por pieza (elegirVoz): cierre 60 % explotación (ALWAYS_ON ponderado por score) y 40 % prueba, nunca el
//   mismo cierre que la pieza anterior; perfil 70 % explotación y 30 % prueba. Reproducible por nombre de pieza.
// - La pieza guarda lo elegido en "voz": { "cierre": "<id>", "perfil": "<id>" } (lo pone el guionista con la grilla;
//   si falta, video.mjs lo elige igual). analyze-learnings.mjs mide cada cierre y perfil; evolve-formats.mjs gradúa
//   (+15 % sobre el promedio con 3 pruebas o más) o archiva (−30 % con 5 o más) los lunes, y solo con 6 piezas con
//   datos reales o más (auditoría LOOP-01, 09/12/2026); antes, solo informa.
//   node scripts/social/voz-evolutiva.mjs [AAAA-MM-DD]   → cierre y perfil de cada turno del día
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const REGISTRO_VOZ = 'content/social/voz_registro.json';
export const REPARTO_CIERRE = { explotacion: 0.6, prueba: 0.4 };
export const REPARTO_PERFIL = { explotacion: 0.7, prueba: 0.3 };
/** Quién habla (dueño, 07/12/2026): "Siempre Elena primero 70%, luego 30% rotando con otras voces". */
export const REPARTO_LOCUTOR = { fija: 0.7, prueba: 0.3 };
export const MOTORES_VOZ = ['edge', 'chatterbox'];
export const GRADUA = 1.15;
export const ARCHIVA = 0.7;
export const PRUEBAS_GRADUAR = 3;
export const PRUEBAS_ARCHIVAR = 5;
/**
 * Datos reales antes de decidir (auditoría LOOP-01, 09/12/2026). El índice de impacto da 0 en toda la cuenta: no hay
 * guardados ni compartidos y las redes no dan la retención por API. Graduar o archivar con eso es decidir a ciegas
 * (archivaba cualquier formato en prueba al llegar a 3). Hasta que un formato, cierre, perfil o voz junte
 * MIN_PIEZAS_CON_DATOS piezas con datos reales, el lunes solo informa qué haría; no cambia ningún estado.
 * Lo usan este archivo y evolve-formats.mjs.
 */
export const MIN_PIEZAS_CON_DATOS = 6;
/** ¿La observación trae datos reales de impacto? Retención medida o alguna interacción que sume al índice.
 * @param {any} o
 */
export const conDatosReales = (o) => o?.retencion != null || (o?.guardados ?? 0) + (o?.compartidos ?? 0) + (o?.comentarios ?? 0) > 0;

/**
 * @param {any} [file]
 */
export const leerRegistroVoz = (file = REGISTRO_VOZ) => JSON.parse(readFileSync(file, 'utf8'));
/**
 * @param {any} reg
 * @param {any} [file]
 */
export const guardarRegistroVoz = (reg, file = REGISTRO_VOZ) => writeFileSync(file, `${JSON.stringify(reg, null, 2)}\n`);

/** Azar reproducible (FNV + mulberry32): la misma pieza siempre sale igual.
 * @param {any} semilla
 */
export function azarVoz(semilla) {
  let h = 2166136261;
  for (const c of String(semilla)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  let a = h;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @param {any} lista
 * @param {any} reparto
 * @param {any} rnd
 * @param {any} [evitar]
 */
function elegir(lista, reparto, rnd, evitar = null) {
  const vivos = lista.filter((/** @type {any} */ x) => x.estado !== 'ARCHIVED');
  const fijos = vivos.filter((/** @type {any} */ x) => x.estado === 'ALWAYS_ON' && x.id !== evitar);
  const prueba = vivos.filter((/** @type {any} */ x) => x.estado === 'TESTING' && x.id !== evitar);
  const r = rnd();
  let pool = r < reparto.explotacion ? fijos : prueba;
  if (!pool.length) pool = fijos.length ? fijos : prueba;
  if (!pool.length) pool = vivos;
  // Explotación: ponderado por score (sin dato vale 1); prueba: parejo, con más chance para las menos probadas.
  const peso = (/** @type {any} */ x) => (x.estado === 'ALWAYS_ON' ? Math.max(1, x.score_promedio ?? 1) : 1 / (1 + (x.pruebas_realizadas ?? 0)));
  const total = pool.reduce((/** @type {any} */ s, /** @type {any} */ x) => s + peso(x), 0);
  let k = rnd() * total;
  for (const x of pool) if ((k -= peso(x)) <= 0) return x;
  return pool.at(-1);
}

/** Cierre y perfil de una pieza. `anterior`: id del cierre de la pieza anterior (no se repite seguido).
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
export function elegirVoz(stem, { reg = leerRegistroVoz(), anterior = null } = {}) {
  const rnd = azarVoz(`voz/${stem}`);
  const cierre = elegir(reg.cierres, REPARTO_CIERRE, rnd, anterior);
  const perfil = elegir(reg.perfiles, REPARTO_PERFIL, rnd);
  return { cierre: cierre.id, perfil: perfil.id };
}

/**
 * Voz (locutor) de una pieza: la fija (Elena) en el 70 %; en el 30 % rota entre las demás vivas, con más chance para
 * las menos probadas (las graduadas pesan por score) y sin repetir la prueba del turno anterior.
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
export function elegirLocutor(stem, { reg = leerRegistroVoz(), anterior = null } = {}) {
  const vivas = (reg.voces ?? []).filter((/** @type {any} */ x) => x.estado !== 'ARCHIVED');
  const fija = vivas.find((/** @type {any} */ x) => x.fija) ?? vivas[0];
  if (!fija) return null;
  const rnd = azarVoz(`locutor/${stem}`);
  if (rnd() < REPARTO_LOCUTOR.fija) return fija;
  let otras = vivas.filter((/** @type {any} */ x) => x !== fija);
  if (otras.length > 1 && anterior) otras = otras.filter((/** @type {any} */ x) => x.id !== anterior);
  if (!otras.length) return fija;
  const peso = (/** @type {any} */ x) => (x.estado === 'ALWAYS_ON' ? Math.max(1, x.score_promedio ?? 1) : 1 / (1 + (x.pruebas_realizadas ?? 0)));
  let k = rnd() * otras.reduce((/** @type {any} */ a, /** @type {any} */ x) => a + peso(x), 0);
  for (const x of otras) if ((k -= peso(x)) <= 0) return x;
  return otras.at(-1);
}

/**
 * @param {any} id
 * @param {any} [reg]
 */
export const locutorPorId = (id, reg = leerRegistroVoz()) => (reg.voces ?? []).find((/** @type {any} */ x) => x.id === id) ?? null;

/** Turno anterior del día (por ORDEN_TURNOS de voz.mjs) o null si es el primero. stem: AAAA-MM-DD[-N].
 * @param {any} stem
 * @param {any} orden
 */
export function turnoAnterior(stem, orden) {
  const m = String(stem).match(/^(\d{4}-\d\d-\d\d)(-\d+)?$/);
  if (!m) return null;
  const k = orden.indexOf(m[2] ?? '');
  return k > 0 ? `${m[1]}${orden[k - 1]}` : null;
}

/**
 * Cierre y perfil de una pieza: lo que pide la pieza ("voz": { "cierre", "perfil" }) o, si falta, lo que elige el
 * registro sin repetir el cierre del turno anterior. `leerPieza(stem)` devuelve la pieza de otro turno (o null).
 * @param {Post} post
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
export function vozDePieza(post, stem, { reg = leerRegistroVoz(), orden = [], leerPieza = () => null } = {}) {
  const prev = turnoAnterior(stem, orden);
  const pp = prev ? leerPieza(prev) : null;
  const anterior = pp?.voz?.cierre ?? (prev ? elegirVoz(prev, { reg }).cierre : null);
  const auto = elegirVoz(stem, { reg, anterior });
  const cierre = cierrePorId(post?.voz?.cierre ?? auto.cierre, reg);
  const perfil = perfilPorId(post?.voz?.perfil ?? auto.perfil, reg);
  // Voz: la que pide la pieza ("locutor", o "quien" de edge-tts) o la rotación 70/30.
  const pedida = post?.voz?.locutor ? locutorPorId(post.voz.locutor, reg) : post?.voz?.quien ? (reg.voces ?? []).find((/** @type {any} */ x) => x.motor === 'edge' && x.lider === post.voz.quien) : null;
  const locutor = pedida ?? elegirLocutor(stem, { reg, anterior: prev ? (pp?.voz?.locutor ?? elegirLocutor(prev, { reg })?.id ?? null) : null });
  return { cierre, perfil, locutor };
}

/**
 * @param {any} id
 * @param {any} [reg]
 */
export const cierrePorId =(id, reg = leerRegistroVoz()) => reg.cierres.find((/** @type {any} */ c) => c.id === id) ?? reg.cierres.find((/** @type {any} */ c) => c.estado === 'ALWAYS_ON') ?? reg.cierres[0];
/**
 * @param {any} id
 * @param {any} [reg]
 */
export const perfilPorId = (id, reg = leerRegistroVoz()) => reg.perfiles.find((/** @type {any} */ p) => p.id === id) ?? reg.perfiles.find((/** @type {any} */ p) => p.estado === 'ALWAYS_ON') ?? reg.perfiles[0];

/**
 * @param {any} t
 */
const sinTildes = (t) => String(t ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const RATE = /^[+-]\d{1,2}%$/;
const PITCH = /^[+-]\d{1,2}Hz$/;

/** Un cierre nuevo es válido si termina en la web, es corto, va en dos renglones y no es folleto.
 * @param {any} c
 */
export function cierreProblems(c) {
  const e = [];
  if (!/^[a-z0-9-]+$/.test(c?.id ?? '')) e.push('cierre: id en minúsculas con guiones');
  const t = String(c?.texto ?? '').replace(/\*/g, '');
  if (!/chehagamos punto com\.?$/i.test(t.trim())) e.push(`cierre ${c?.id}: tiene que terminar en "chehagamos punto com."`);
  const n = t.trim().split(/\s+/).length;
  if (n > 12) e.push(`cierre ${c?.id}: ${n} palabras (máximo 12)`);
  if (!Array.isArray(c?.lineas) || c.lineas.length !== 2 || c.lineas.some((/** @type {any} */ l) => !l || l.length > 20)) e.push(`cierre ${c?.id}: "lineas" son 2 renglones de hasta 20 letras para la placa final`);
  if (/(?<![\p{L}])app(?![\p{L}])/iu.test(t) || /[!¡]/.test(t)) e.push(`cierre ${c?.id}: sin "app" ni exclamaciones`);
  if (/imperdible|planazo|seguinos/.test(sinTildes(t))) e.push(`cierre ${c?.id}: tono de folleto`);
  return e;
}

/** Un perfil es válido si su prosodia es moderada (que no suene a dibujito ni a robot).
 * @param {any} p
 */
export function perfilProblems(p) {
  const e = [];
  for (const parte of ['gancho', 'parada', 'cierre']) {
    const x = p?.prosodia?.[parte];
    if (!x || !RATE.test(x.rate) || !PITCH.test(x.pitch) || !RATE.test(x.volume)) e.push(`perfil ${p?.id}: prosodia.${parte} con rate "+N%", pitch "+NHz" y volume "+N%"`);
    else if (Math.abs(parseInt(x.rate, 10)) > 15 || Math.abs(parseInt(x.pitch, 10)) > 10 || Math.abs(parseInt(x.volume, 10)) > 20) e.push(`perfil ${p?.id}: prosodia.${parte} fuera de rango (ritmo ±15 %, tono ±10 Hz, volumen ±20 %)`);
  }
  const v = p?.variacion ?? {};
  if (!(v.rate >= 0 && v.rate <= 4 && v.pitch >= 0 && v.pitch <= 3 && v.pausa >= 0 && v.pausa <= 0.1)) e.push(`perfil ${p?.id}: variacion (rate 0–4, pitch 0–3, pausa 0–0,1 s)`);
  return e;
}

/**
 * @param {any} reg
 */
export function registroVozProblems(reg) {
  const e = [];
  const ids = (/** @type {any} */ xs) => xs.map((/** @type {any} */ x) => x.id);
  for (const [k, xs] of [['cierres', reg.cierres], ['perfiles', reg.perfiles]]) {
    if (!Array.isArray(xs) || !xs.length) e.push(`${k}: vacío`);
    else if (new Set(ids(xs)).size !== xs.length) e.push(`${k}: ids repetidos`);
    else if (!xs.some((x) => x.estado === 'ALWAYS_ON')) e.push(`${k}: tiene que haber al menos uno ALWAYS_ON`);
  }
  if (reg.voces !== undefined) {
    const vs = Array.isArray(reg.voces) ? reg.voces : [];
    if (!vs.length) e.push('voces: vacío');
    if (new Set(vs.map((/** @type {any} */ x) => x.id)).size !== vs.length) e.push('voces: ids repetidos');
    if (vs.filter((/** @type {any} */ x) => x.fija).length !== 1) e.push('voces: tiene que haber exactamente una fija (Elena)');
    for (const v of vs) {
      if (!MOTORES_VOZ.includes(v.motor)) e.push(`voz ${v.id}: motor ${MOTORES_VOZ.join(' o ')}`);
      if (v.motor === 'edge' && !['elena', 'tomas'].includes(v.lider)) e.push(`voz ${v.id}: lider elena o tomas`);
      if (v.fija && (v.motor !== 'edge' || v.estado === 'ARCHIVED')) e.push(`voz ${v.id}: la fija es de edge-tts y no se archiva`);
      if (v.ref && !existsSync(v.ref)) e.push(`voz ${v.id}: no existe la referencia ${v.ref}`);
    }
  }
  for (const c of reg.cierres ?? []) e.push(...cierreProblems(c));
  for (const p of reg.perfiles ?? []) e.push(...perfilProblems(p));
  return e;
}

/** La pieza pide un cierre o perfil que existe y no está archivado (lo usa validate.mjs).
 * @param {any} voz
 * @param {any} [reg]
 */
export function vozElegidaProblems(voz, reg = existsSync(REGISTRO_VOZ) ? leerRegistroVoz() : null) {
  if (!voz || !reg) return [];
  const e = [];
  for (const [k, lista] of [['cierre', reg.cierres], ['perfil', reg.perfiles], ['locutor', reg.voces ?? []]]) {
    if (voz[k] === undefined) continue;
    const x = lista.find((/** @type {any} */ y) => y.id === voz[k]);
    if (!x) e.push(`voz.${k} "${voz[k]}" no está en ${REGISTRO_VOZ} (${lista.filter((/** @type {any} */ y) => y.estado !== 'ARCHIVED').map((/** @type {any} */ y) => y.id).join(', ')})`);
    else if (x.estado === 'ARCHIVED') e.push(`voz.${k} "${voz[k]}" está archivado: ${x.motivo_archivo ?? 'no funcionó'}`);
  }
  return e;
}

/** Pruebas y score de cada cierre y perfil, desde las observaciones de analyze-learnings (no cambia estados).
 * @param {any} reg
 * @param {any} obs
 * @param {any} hoy
 */
export function actualizarRegistroVoz(reg, obs, hoy) {
  for (const [lista, dim] of [[reg.cierres, 'cierre'], [reg.perfiles, 'perfil'], [reg.voces ?? [], 'locutor']]) {
    for (const x of lista) {
      const xs = obs.filter((/** @type {any} */ o) => o.dims[dim] === x.id);
      x.pruebas_realizadas = xs.length;
      x.piezas_con_datos = xs.filter(conDatosReales).length;
      if (xs.length) x.score_promedio = Math.round((xs.reduce((/** @type {any} */ a, /** @type {any} */ o) => a + o.indice, 0) / xs.length) * 100) / 100;
    }
  }
  reg.actualizado = hoy;
  return reg;
}

/**
 * Lunes: TESTING con 3+ pruebas y score ≥ promedio × 1,15 → ALWAYS_ON; con 5+ pruebas y score ≤ promedio × 0,7 →
 * ARCHIVED con motivo. Nunca se archiva el último ALWAYS_ON. Devuelve los cambios (texto).
 * Solo informe (LOOP-01): sin MIN_PIEZAS_CON_DATOS piezas con datos reales no cambia nada; lo que haría queda en
 * `informe` (texto).
 * @param {any} reg
 * @param {any} promedio
 * @param {any} hoy
 * @param {any} [informe]
 */
export function evolucionarVoz(reg, promedio, hoy, informe = []) {
  const cambios = [];
  for (const [nombre, lista] of [['cierre', reg.cierres], ['perfil', reg.perfiles], ['voz', reg.voces ?? []]]) {
    for (const x of lista.filter((/** @type {any} */ y) => y.estado === 'TESTING' && !y.fija)) {
      const s = x.score_promedio ?? 0;
      const gradua = promedio > 0 && (x.pruebas_realizadas ?? 0) >= PRUEBAS_GRADUAR && s >= promedio * GRADUA;
      const archiva = !gradua && promedio > 0 && (x.pruebas_realizadas ?? 0) >= PRUEBAS_ARCHIVAR && s <= promedio * ARCHIVA;
      const datos = x.piezas_con_datos ?? 0;
      if ((gradua || archiva) && datos < MIN_PIEZAS_CON_DATOS) {
        informe.push(`${nombre} ${x.id}: ${gradua ? 'pasaría a ALWAYS_ON' : 'se archivaría'} (score ${s}, promedio ${promedio}), pero tiene ${datos} de ${MIN_PIEZAS_CON_DATOS} piezas con datos reales: sigue en TESTING`);
        continue;
      }
      if (gradua) {
        x.estado = 'ALWAYS_ON';
        x.historial = [...(x.historial ?? []), `${hoy}: graduado (score ${s} vs promedio ${promedio})`];
        cambios.push(`${nombre} ${x.id}: TESTING → ALWAYS_ON (score ${s}, promedio ${promedio})`);
      } else if (archiva) {
        x.estado = 'ARCHIVED';
        x.motivo_archivo = `${hoy}: score ${s} contra promedio ${promedio} en ${x.pruebas_realizadas} piezas`;
        cambios.push(`${nombre} ${x.id}: TESTING → ARCHIVED (${x.motivo_archivo})`);
      }
    }
  }
  return cambios;
}

if (process.argv[1]?.endsWith('voz-evolutiva.mjs')) {
  const reg = leerRegistroVoz();
  const p = registroVozProblems(reg);
  if (p.length) {
    console.log(p.map((x) => `- ${x}`).join('\n'));
    process.exit(1);
  }
  const date = process.argv[2] ?? fechaBA();
  const { ORDEN_TURNOS } = await import('./voz.mjs');
  console.log(`# Voz de cada turno ${date} (cierre 60/40, perfil 70/30, voz Elena 70 % + 30 % rotando; poné "voz": { "cierre", "perfil", "locutor" } en la pieza)\n`);
  let anterior = null;
  let antLoc = null;
  for (const s of ORDEN_TURNOS) {
    const v = elegirVoz(`${date}${s}`, { reg, anterior });
    const loc = elegirLocutor(`${date}${s}`, { reg, anterior: antLoc });
    anterior = v.cierre;
    antLoc = loc?.id ?? null;
    console.log(`- ${date}${s}: voz ${loc?.id ?? 'elena'} · cierre ${v.cierre} ("${cierrePorId(v.cierre, reg).texto.replace(/\*/g, '')}") · perfil ${v.perfil}`);
  }
}
