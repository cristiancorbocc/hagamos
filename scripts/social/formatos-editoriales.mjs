// Motor editorial evolutivo de redes (dueño, 06/12/2026): 70 % explotación / 20 % iteración / 10 % exploración.
// Los formatos viven en un registro vivo, content/social/formatos_activos.json (estado ALWAYS_ON, TESTING o ARCHIVED,
// pruebas_realizadas y score_promedio). analyze-learnings.mjs actualiza pruebas y score; evolve-formats.mjs (lunes)
// gradúa o archiva los que están a prueba y pide formatos nuevos. Skill: .claude/skills/chehagamos-creative-director.
// Cada publicación lleva "formatoEditorial" (id del registro) y "motor": { modo, iteracion? }.
//
// Reglas que controla validate.mjs desde EDITORIAL_DESDE: formato existente en el registro con lo que exige, nunca el
// mismo formato en dos turnos seguidos y, desde EVOLUTIVO_DESDE, el modo del motor. La rotación fija de 6 formatos
// (todos por día, nunca el mismo turno de ayer) quedó reemplazada el 06/12 y no se aplica a ninguna pieza.
//
//   node scripts/social/formatos-editoriales.mjs 2026-12-08 [--turnos 8]   → grilla 70/20/10 + aprendizajes + fotos libres
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { familiaDeFormato, perfilVisual } from './feed-armonia.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/** Desde esta fecha los formatos, la voz editorial y el bloqueo visual de 45 días son obligatorios. */
export const EDITORIAL_DESDE = '2026-12-08';
/**
 * Desde esta fecha manda el motor evolutivo (la cola armada hasta el 07/12 no se toca ni se regenera: la próxima
 * tanda que arme el pipeline es la del 08/12).
 */
export const EVOLUTIVO_DESDE = '2026-12-08';

export const REGISTRO = 'content/social/formatos_activos.json';
export const ESTADOS = ['ALWAYS_ON', 'TESTING', 'ARCHIVED'];
/** Plantillas que existen hoy (Remotion o carrusel de placas): un formato nuevo solo puede usar una de estas. */
export const PLANTILLAS = ['lista', 'versus', 'foco', 'ruta', 'placas'];
export const MODOS = ['explotacion', 'iteracion', 'exploracion'];
export const REPARTO = { explotacion: 0.7, iteracion: 0.2, exploracion: 0.1 };
export const PARAMETROS_ITERACION = ['barrio', 'horario', 'gancho'];
export const PALANCAS = ['brecha de curiosidad', 'contraste', 'aversión a la pérdida'];
/**
 * Variedad (dueño, 08/12/2026): "no quiero que todo el contenido se haga de la misma manera; por lo menos entre 10 y 12
 * variantes". Desde VARIEDAD_DESDE ningún formato sale más de MAX_POR_DIA veces en un día (validate.mjs lo frena) y la
 * grilla apunta a MIN_FORMATOS_SEMANA formatos distintos en 7 días (la exploración elige primero el menos usado).
 */
// Dueño, 08/12: "desde la próxima publicación": rige para los turnos del 08/12 desde las 15:30 (la grilla, por día).
export const VARIEDAD_DESDE = '2026-12-08';
export const MAX_POR_DIA = 2;
export const MIN_FORMATOS_SEMANA = 10;
/** Formatos que pueden salir 2 veces el mismo día (el resto, una): con 8 turnos quedan 6 formatos distintos o más. */
export const MAX_DOBLES_DIA = 2;
/** Pruebas medidas (48 h con datos) que necesita un formato TESTING antes de que el lunes lo gradúe o lo archive. */
export const PRUEBAS_PARA_DECIDIR = 3;

/**
 * @param {any} [file]
 */
export function leerRegistro(file = REGISTRO) {
  return JSON.parse(readFileSync(file, 'utf8'));
}
/**
 * @param {any} reg
 * @param {any} [file]
 */
export function guardarRegistro(reg, file = REGISTRO) {
  writeFileSync(file, `${JSON.stringify(reg, null, 2)}
`);
}
/**
 * @param {any} reg
 */
const porId = (reg) => Object.fromEntries(reg.formatos.map((/** @type {any} */ f) => [f.id, f]));
/** Renders aceptados de un formato: los explícitos o el de su plantilla.
 * @param {any} f
 */
export const rendersDe = (f) => f.render ?? [f.plantilla_remotion === 'placas' ? 'placas' : `remotion:${f.plantilla_remotion}`];

/** Compatibilidad: mapa id → formato (con pieza, gancho, que) para radar y scripts viejos. */
export const FORMATOS_EDITORIALES = existsSync(REGISTRO) ? Object.fromEntries(leerRegistro().formatos.map((/** @type {any} */ f) => [f.id, { ...f, que: f.hipotesis }])) : {};
export const ORDEN = Object.keys(FORMATOS_EDITORIALES);
export const GASTOS = ['gratis', 'bajo', 'medio', 'alto'];
/** Desde esta fecha el micro-itinerario no lleva nivel de gasto: solo "gratis" con fuente (dueño, 13/12/2026). */
export const SOLO_GRATIS_DESDE = '2026-12-14';
export const CLIMAS = ['lluvia', 'calor', 'frio', 'lindo'];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const TURNOS = ['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00'];
const TURNOS_N = { 8: TURNOS, 6: ['08:00', '12:30', '15:30', '18:30', '20:30', '22:00'], 4: ['08:00', '12:30', '18:30', '20:30'] };

/** Con qué se dibuja la publicación: "remotion:<plantilla>" o el formato de placas.
 * @param {Post} post
 */
export const renderDe = (post) => (post.remotion ? `remotion:${post.remotion.plantilla ?? 'lista'}` : (post.formato ?? 'placas'));

/**
 * @param {any} t
 * @param {any} n
 */
const largo = (t, n) => typeof t === 'string' && t.trim().length > 0 && t.length <= n;

/** Lo que exige el formato a la pieza (además de validatePost): requisitos del registro + reglas propias de los 6 de base.
 * @param {Post} post
 * @param {any} [reg]
 */
export function formatoEditorialProblems(post, reg = leerRegistro()) {
  const id = post.formatoEditorial;
  const ids = reg.formatos.map((/** @type {any} */ f) => f.id);
  if (!id) return [`falta formatoEditorial (${ids.join(', ')})`];
  const f = porId(reg)[id];
  if (!f) return [`formatoEditorial "${id}" no existe en ${REGISTRO} (${ids.join(', ')})`];
  const e = [];
  const r = renderDe(post);
  const renders = rendersDe(f);
  if (!renders.includes(r)) e.push(`${id} se dibuja con ${renders.join(' o ')}, no con ${r}`);
  const g = post.remotion;
  const paradas = g?.paradas ?? [];
  if (g && g.formato !== id) e.push(`remotion.formato tiene que ser "${id}" (igual a formatoEditorial: sale como etiqueta y habilita la capa gráfica)`);
  const items = (post.slides ?? []).filter((/** @type {any} */ s) => s.kind === 'item');
  const q = f.requisitos ?? {};
  if (q.barrio && !post.barrio) e.push(`${id}: falta "barrio" (el principal de la pieza)`);
  if (q.paradas && g) {
    const [min, max] = q.paradas;
    if (paradas.length < min || paradas.length > max) e.push(`${id}: ${min === max ? `exactamente ${min}` : `de ${min} a ${max}`} parada${max === 1 ? '' : 's'}`);
  }
  if (q.paradas && !g && post.formato === 'placas' && f.plantilla_remotion !== 'placas') {
    const [min, max] = q.paradas;
    if (items.length < min || items.length > max) e.push(`${id}: ${min === max ? `exactamente ${min}` : `de ${min} a ${max}`} opciones`);
  }
  if (q.items && (items.length < q.items[0] || items.length > q.items[1])) e.push(`${id}: de ${q.items[0]} a ${q.items[1]} paradas en el carrusel`);
  if (q.carrusel && post.instagram?.format !== 'carousel' && post.tiktok?.format !== 'photo') e.push(`${id}: es carrusel (instagram.format carousel o tiktok.format photo)`);
  if (q.datos && g && (g.datos ?? []).length !== q.datos) e.push(`${id}: ${q.datos} datos con contexto`);
  if (id === 'anti-plan') {
    const conEvitar = g ? paradas.filter((/** @type {any} */ p) => largo(p.evitar, 42)).length : items.filter((/** @type {any} */ s) => largo(s.evitar, 60) || (s.lines ?? []).some((/** @type {any} */ l) => /^(evit[aá]|ojo|no vayas|esquiv[aá])/i.test(l))).length;
    if (conEvitar < 1) e.push('anti-plan: al menos una parada con "evitar" (qué esquivar: fila, hora pico, combo turístico), hasta 42 caracteres');
  }
  if (id === 'micro-itinerario') {
    const horas = paradas.map((/** @type {any} */ p) => p.hora);
    if (!horas.every((/** @type {any} */ h) => HORA.test(h ?? ''))) e.push('micro-itinerario: cada parada con "hora" HH:MM (hora sugerida de la ruta, no el horario del lugar)');
    else if (horas.some((/** @type {any} */ h, /** @type {any} */ i) => i && h <= horas[i - 1])) e.push('micro-itinerario: las horas van en orden cronológico');
    // Solo GRATIS (dueño, 13/12/2026, CTR-19 opción A): desde SOLO_GRATIS_DESDE no hay nivel de gasto estimado; "gasto"
    // es opcional y vale únicamente "gratis", con la fuente que lo dice en "gratisFuente". Antes, el nivel era obligatorio.
    if ((post.date ?? '') >= SOLO_GRATIS_DESDE) {
      if (g?.gasto != null && g.gasto !== 'gratis') e.push(`micro-itinerario: sin nivel de gasto estimado ("${g.gasto}"): "gasto" va solo como "gratis" y cuando la fuente lo dice (dueño, 13/12/2026)`);
      else if (g?.gasto === 'gratis' && !/^https?:\/\//.test(g.gratisFuente ?? '')) e.push('micro-itinerario: "gasto": "gratis" necesita "gratisFuente" con el link de la fuente que lo dice');
    } else if (!GASTOS.includes(g?.gasto)) e.push(`micro-itinerario: "gasto" total estimado: ${GASTOS.join(', ')} (sin montos: regla de precios)`);
    if (new Set(paradas.map((/** @type {any} */ p) => p.barrio)).size > 1) e.push('micro-itinerario: las 3 paradas en el mismo barrio');
  }
  if (id === 'duelo' && g && !g.duelo?.pregunta) e.push('duelo: falta duelo.pregunta');
  if (id === 'clima' && (post.date ?? '') >= VARIEDAD_DESDE) {
    // Vigencia de 7 días (dueño, 08/12/2026): el clima va como condición ("si pasa los 30 °C"), no como el dato de hoy.
    if (!CLIMAS.includes(post.clima?.tipo)) e.push(`clima: falta "clima": { tipo: ${CLIMAS.join('|')} } (la condición de la pieza: "si llueve", "si pasa los 30 °C")`);
  } else if (id === 'clima') {
    const c = post.clima;
    if (!c || !CLIMAS.includes(c.tipo) || typeof c.temp !== 'number') e.push(`clima: falta "clima": { tipo: ${CLIMAS.join('|')}, temp: °C, fuente: "content/social/radar/<fecha>.md" } (dato real del radar)`);
    else if (!/^content\/social\/radar\/\d{4}-\d{2}-\d{2}\.md$/.test(c.fuente ?? '')) e.push('clima.fuente: el radar del día (content/social/radar/<fecha>.md)');
  }
  return e;
}

/** El modo del motor (desde EVOLUTIVO_DESDE): "motor": { "modo": explotacion|iteracion|exploracion, "iteracion"?: { parametro, valor } }.
 * @param {Post} post
 */
export function motorProblems(post) {
  if ((post.date ?? '') < EVOLUTIVO_DESDE) return [];
  const m = post.motor;
  if (!m || !MODOS.includes(m.modo)) return [`falta "motor": { "modo": ${MODOS.join(' | ')} } (lo da la grilla de formatos-editoriales.mjs)`];
  if (m.modo === 'iteracion') {
    const it = m.iteracion;
    if (!it || !PARAMETROS_ITERACION.includes(it.parametro) || !largo(it.valor, 120)) return [`iteración: "motor.iteracion": { parametro: ${PARAMETROS_ITERACION.join(' | ')}, valor: qué se cambió } (para poder medir la variante)`];
  }
  return [];
}

/** Publicaciones de la cola: { stem, post }, ordenadas por fecha y turno.
 * @param {any} [dir]
 */
export function colaOrdenada(dir = 'content/social/cola') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}(-[2-9])?\.json$/.test(f))
    .map((f) => ({ stem: f.slice(0, -5), post: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
    .filter((x) => !x.post.borrado)
    .sort((a, b) => `${a.post.date} ${a.post.publishAt}`.localeCompare(`${b.post.date} ${b.post.publishAt}`));
}

/** Única regla de orden que queda: nunca el mismo formato en dos turnos seguidos (también 22:00 → 08:00).
 * @param {Post} post
 * @param {any} stem
 * @param {any} [cola]
 */
export function rotacionProblems(post, stem, cola = colaOrdenada()) {
  const id = post.formatoEditorial;
  if (!id) return [];
  const clave = `${post.date} ${post.publishAt}`;
  // Una pieza de molde (sin formatoEditorial) también ocupa el turno: corta la racha (14/12/2026).
  const previo = cola.filter((/** @type {any} */ x) => `${x.post.date} ${x.post.publishAt}` < clave && x.stem !== stem && (x.post.formatoEditorial || x.post.molde)).at(-1);
  return previo && previo.post.formatoEditorial === id ? [`mismo formato editorial que el turno anterior (${previo.stem}: ${id})`] : [];
}

/** Variedad del día: el mismo formato no más de MAX_POR_DIA veces en una fecha (desde VARIEDAD_DESDE).
 * @param {Post} post
 * @param {any} stem
 * @param {any} [cola]
 */
export function variedadDiaProblems(post, stem, cola = colaOrdenada()) {
  const id = post.formatoEditorial;
  if (!id || (post.date ?? '') < VARIEDAD_DESDE) return [];
  const otros = cola.filter((/** @type {any} */ x) => x.post.date === post.date && x.stem !== stem && x.post.formatoEditorial === id);
  return otros.length >= MAX_POR_DIA ? [`variedad: "${id}" ya sale ${otros.length} veces el ${post.date} (${otros.map((/** @type {any} */ x) => x.stem).join(', ')}); tope ${MAX_POR_DIA} por día: elegí otro de los ${MIN_FORMATOS_SEMANA}+ formatos`] : [];
}

/** Formatos distintos usados en los 7 días que terminan en `date` (para el aviso de variedad semanal).
 * @param {any} date
 * @param {any} [cola]
 */
export function formatosSemana(date, cola = colaOrdenada()) {
  const desde = new Date(Date.parse(`${date}T12:00:00Z`) - 6 * 864e5).toISOString().slice(0, 10);
  return [...new Set(cola.filter((/** @type {any} */ x) => x.post.date >= desde && x.post.date <= date && x.post.formatoEditorial).map((/** @type {any} */ x) => x.post.formatoEditorial))];
}

/** Azar reproducible por fecha (la misma fecha da la misma grilla, en la rutina y en los tests).
 * @param {any} semilla
 */
export function azar(semilla) {
  let h = 1779033703 ^ semilla.length;
  for (const c of semilla) {
    h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @param {any} lista
 * @param {any} peso
 * @param {any} rnd
 */
function elegirPonderado(lista, peso, rnd) {
  const total = lista.reduce((/** @type {any} */ s, /** @type {any} */ x) => s + peso(x), 0);
  let r = rnd() * total;
  for (const x of lista) if ((r -= peso(x)) <= 0) return x;
  return lista.at(-1);
}

/**
 * Grilla 70/20/10 de un día. Por turno: 70 % explotación (ALWAYS_ON ponderado por score_promedio), 20 % iteración
 * (ALWAYS_ON con un parámetro cambiado: barrio, horario o gancho) y 10 % exploración (TESTING con menos de 3 pruebas,
 * contando las que ya están en la cola). Nunca el mismo formato en dos turnos seguidos.
 * @param {any} date
 * @param {any} [n]
 * @param {Record<string, any>} opts
 */
export function grillaEditorial(date, n = 8, { reg = leerRegistro(), cola = colaOrdenada() } = {}) {
  const turnos = TURNOS_N[n] ?? TURNOS;
  const rnd = azar(`${date}/${turnos.length}`);
  const fijos = reg.formatos.filter((/** @type {any} */ f) => f.estado === 'ALWAYS_ON');
  const prueba = reg.formatos.filter((/** @type {any} */ f) => f.estado === 'TESTING');
  const conScore = fijos.map((/** @type {any} */ f) => f.score_promedio).filter((/** @type {any} */ x) => typeof x === 'number' && x > 0);
  const piso = conScore.length ? Math.max(0.5, (conScore.reduce((/** @type {any} */ a, /** @type {any} */ b) => a + b, 0) / conScore.length) * 0.5) : 1;
  const peso = (/** @type {any} */ f) => Math.max(piso, f.score_promedio ?? 0);
  const otrosDias = cola.filter((/** @type {any} */ x) => x.post.date !== date && (x.post.date ?? '') >= EVOLUTIVO_DESDE);
  const usos = (/** @type {any} */ id) => otrosDias.filter((/** @type {any} */ x) => x.post.formatoEditorial === id).length;
  const asignados = {};
  let previo = cola.filter((/** @type {any} */ x) => `${x.post.date}` < date && x.post.formatoEditorial).at(-1)?.post.formatoEditorial ?? null;
  // Conciencia de secuencia de feed (dueño, 06/12/2026): un formato de la misma familia visual que el turno anterior
  // (A foto limpia, B placa tipográfica, C contraste) pesa un tercio, así la grilla del perfil alterna sola. La guardia
  // de feed-armonia.mjs re-estiliza la portada si igual se repite.
  // Se miran las 2 últimas (la guardia compara encuadre, layout y color con las 2 anteriores).
  const recientes = cola.filter((/** @type {any} */ x) => `${x.post.date}` < date).slice(-2).map((/** @type {any} */ x) => perfilVisual(x.post).familia);
  const castigo = (/** @type {any} */ f) => (recientes.includes(familiaDeFormato(f)) ? (recientes.at(-1) === familiaDeFormato(f) ? 1 / 4 : 1 / 2) : 1);
  const pesoSecuencia = (/** @type {any} */ f) => peso(f) * castigo(f);
  const grilla = [];
  // Variedad (08/12/2026): tope de MAX_POR_DIA por formato en el día (contando lo que ya está en la cola de esa fecha).
  const delDia = (/** @type {any} */ id) => cola.filter((/** @type {any} */ x) => x.post.date === date && x.post.formatoEditorial === id).length + (asignados[id] ?? 0);
  // Y como mucho MAX_DOBLES_DIA formatos repiten en el día: 8 turnos = 6 formatos distintos o más.
  const dobles = () => new Set([...cola.filter((/** @type {any} */ x) => x.post.date === date).map((/** @type {any} */ x) => x.post.formatoEditorial), ...Object.keys(asignados)].filter((id) => id && delDia(id) >= 2)).size;
  const cabe = (/** @type {any} */ f) => date < VARIEDAD_DESDE || (delDia(f.id) < MAX_POR_DIA && (delDia(f.id) === 0 || dobles() < MAX_DOBLES_DIA));
  const menosUsado = (/** @type {any} */ f) => castigo(f) / (1 + usos(f.id) + (asignados[f.id] ?? 0));
  // Un formato que ya salió hoy pesa un cuarto: el segundo uso queda para cuando no hay otro mejor.
  const pesoDia = (/** @type {any} */ f) => (date >= VARIEDAD_DESDE && delDia(f.id) ? pesoSecuencia(f) / 4 : pesoSecuencia(f));
  for (const hora of turnos) {
    const r = rnd();
    let modo = r < REPARTO.explotacion ? 'explotacion' : r < REPARTO.explotacion + REPARTO.iteracion ? 'iteracion' : 'exploracion';
    let candidatos = [];
    if (modo === 'exploracion') {
      // Desde VARIEDAD_DESDE un formato en prueba sigue saliendo después de sus 3 pruebas (hasta que el lunes lo gradúe o
      // lo archive): la variedad no espera. Se elige primero el menos usado.
      candidatos = prueba.filter((/** @type {any} */ f) => f.id !== previo && cabe(f) && (date >= VARIEDAD_DESDE || Math.max(f.pruebas_realizadas ?? 0, usos(f.id)) + (asignados[f.id] ?? 0) < PRUEBAS_PARA_DECIDIR));
      if (!candidatos.length) modo = 'explotacion';
    }
    if (modo !== 'exploracion') {
      candidatos = fijos.filter((/** @type {any} */ f) => f.id !== previo && cabe(f));
      if (!candidatos.length) {
        // Los fijos ya llegaron al tope del día: el turno pasa a probar un formato nuevo (más variedad, no menos).
        candidatos = prueba.filter((/** @type {any} */ f) => f.id !== previo && cabe(f));
        if (candidatos.length) modo = 'exploracion';
      }
    }
    if (!candidatos.length) candidatos = reg.formatos.filter((/** @type {any} */ f) => f.estado !== 'ARCHIVED' && f.id !== previo && cabe(f));
    if (!candidatos.length) candidatos = reg.formatos.filter((/** @type {any} */ f) => f.estado !== 'ARCHIVED' && f.id !== previo);
    const f = modo === 'exploracion' ? elegirPonderado(candidatos, menosUsado, rnd) : elegirPonderado(candidatos, pesoDia, rnd);
    const item = { hora, formato: f.id, modo, familia: familiaDeFormato(f) };
    if (modo === 'iteracion') {
      const parametro = PARAMETROS_ITERACION[Math.floor(rnd() * PARAMETROS_ITERACION.length)];
      const barrios = [...new Set(cola.filter((/** @type {any} */ x) => x.post.formatoEditorial === f.id && x.post.barrio).map((/** @type {any} */ x) => x.post.barrio))].slice(-3);
      const otras = PALANCAS.filter((p) => p !== f.gancho);
      const valor =
        parametro === 'gancho'
          ? `gancho con ${otras[Math.floor(rnd() * otras.length)]} en vez de ${f.gancho}`
          : parametro === 'barrio'
            ? `un barrio que este formato no usó${barrios.length ? ` (no ${barrios.join(', ')})` : ''}`
            : `el formato a las ${hora}, un turno donde no suele ir`;
      item.iteracion = { parametro, valor };
    }
    asignados[f.id] = (asignados[f.id] ?? 0) + 1;
    previo = f.id;
    recientes.push(item.familia);
    if (recientes.length > 2) recientes.shift();
    grilla.push(item);
  }
  return grilla;
}

/** Primeras líneas útiles de LEARNINGS.md (lo que el guionista tiene que tener en la cabeza).
 * @param {any} [file]
 * @param {any} [max]
 */
export function resumenAprendizajes(file = 'content/social/datos/LEARNINGS.md', max = 14) {
  if (!existsSync(file)) return ['(todavía no hay LEARNINGS.md: correr node scripts/social/analyze-learnings.mjs)'];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter((l) => /^[-|]/.test(l) && !/^\|[-\s|]+\|$/.test(l))
    .slice(0, max);
}

if (process.argv[1]?.endsWith('formatos-editoriales.mjs')) {
  const date = process.argv[2] ?? fechaBA();
  const i = process.argv.indexOf('--turnos');
  const n = i > 0 ? Number(process.argv[i + 1]) : 8;
  const reg = leerRegistro();
  const f = porId(reg);
  const { libresHoy } = await import('./visual-history.mjs');
  const lib = libresHoy(date);
  console.log(`# Grilla editorial ${date} (${n} turnos, motor 70/20/10)\n`);
  for (const p of grillaEditorial(date, n, { reg })) {
    const x = f[p.formato];
    const extra = p.iteracion ? ` · varía ${p.iteracion.parametro}: ${p.iteracion.valor}` : '';
    console.log(`- ${p.hora}  ${p.modo.padEnd(11)} ${p.formato.padEnd(16)} ${p.familia} ${x.estado.padEnd(9)} ${x.pieza ?? ''} · ${x.plantilla_remotion}. ${x.estructura_guion}${extra}`);
  }
  console.log('\nEn cada pieza: "formatoEditorial" y "motor": { "modo", "iteracion"? } tal cual la grilla.');
  console.log(`\n## Formatos (${REGISTRO})`);
  const semana = formatosSemana(date);
  console.log(`
## Variedad: ${semana.length} formatos distintos en los 7 días a ${date} (meta ${MIN_FORMATOS_SEMANA} o más; tope ${MAX_POR_DIA} por formato por día)`);
  for (const x of reg.formatos) console.log(`- ${x.id} · ${x.estado} · pruebas ${x.pruebas_realizadas} · score ${x.score_promedio ?? 'sin dato'}`);
  console.log(`\n## Fotos usables hoy (sin repetir en 45 días)\n- Pexels: ${lib.pexels.length} · banco libre: ${lib.libre.length}. Si no alcanza: capa gráfica (parada sin fotos / grafico: true).`);
  console.log(`\n## Leé antes de escribir (content/social/datos/LEARNINGS.md)\n${resumenAprendizajes().join('\n')}`);
}
