// Motor de Contexto Calendario y Realidad Porteña (dueño, 06/12/2026, después de publicar "5 bares para el after office
// del lunes" un domingo a la noche, víspera del lunes 7 no laborable y del martes 8 feriado: finde XL de 4 días).
// Antes de elegir tema, formato, lugares o escribir cualquier guion o copy (Instagram, Facebook, TikTok, YouTube y
// Threads) se calcula el contexto_temporal del turno en hora de Buenos Aires:
//   dia_semana, franja, es_feriado, vispera_feriado, finde_largo/finde_xl, dias_libres_restantes, manana_laborable,
//   after_office_ok, clima_caba (si el radar lo guardó) y mood_calendario + ángulo editorial sugerido.
// Calendario: content/feriados-ar.json (Ley 27.399; lo no decretado va con confirmado=false y se chequea con WebSearch).
// calendarioProblems() es el bloqueo duro que corre validate.mjs (y por lo tanto publish.mjs antes de cada turno):
// after office fuera de un día hábil, "mañana se labura" en víspera de feriado, "finde largo" inventado, lugares que
// no se sabe si abren el feriado y planes al aire libre con lluvia pronosticada a esa hora.
//   node scripts/social/contexto-temporal.mjs [AAAA-MM-DD] [HH:MM]   → contexto_temporal en JSON
import { existsSync, readFileSync } from 'node:fs';
import { fechaBA, horaBA } from '../../src/lib/fechaBA.ts';

export const FERIADOS_AR = 'content/feriados-ar.json';
export const TZ = 'America/Argentina/Buenos_Aires';
/** Los bloqueos duros rigen para lo que se publica desde el 07/12 (lo anterior ya salió; ctx.siempre los fuerza). */
export const CALENDARIO_DESDE = '2026-12-07';
/** Desde esta fecha cada pieza lleva "contexto" (lo que da seleccionar.mjs). */
export const CONTEXTO_DESDE = '2026-12-08';
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
/** Lugares públicos al aire libre que abren todos los días (feriados incluidos). */
export const ABIERTO_SIEMPRE = ['Parque', 'Paseo', 'Mirador'];
/** Lugares donde la lluvia arruina el plan. */
export const AIRE_LIBRE = ['Parque', 'Paseo', 'Mirador', 'Terraza', 'Feria y mercado'];
/** Probabilidad de lluvia (%) desde la que no se recomienda un plan al aire libre a esa hora. */
export const LLUVIA_BLOQUEA = 60;

let cacheFeriados = null;
/**
 * @param {any} [file]
 */
export function leerFeriados(file = FERIADOS_AR) {
  if (file === FERIADOS_AR && cacheFeriados) return cacheFeriados;
  const f = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { dias: [] };
  const mapa = Object.fromEntries((f.dias ?? []).map((/** @type {any} */ d) => [d.fecha, d]));
  if (file === FERIADOS_AR) cacheFeriados = mapa;
  return mapa;
}

/**
 * @param {any} fecha
 * @param {any} n
 */
export const sumarDias = (fecha, n) => new Date(Date.parse(`${fecha}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/**
 * @param {any} fecha
 */
export const diaDeSemana = (fecha) => new Date(`${fecha}T12:00:00Z`).getUTCDay();

/** Fecha y hora de Buenos Aires para un instante (sin depender de la zona de la máquina: ART es UTC−3 fijo).
 * @param {number} [ms]
 */
export function ahoraBA(ms = Date.now()) {
  return { fecha: fechaBA(ms), hora: horaBA(ms) };
}

/** Un día: feriado (o no laborable), fin de semana y si es hábil.
 * @param {any} fecha
 * @param {any} [feriados]
 */
export function diaInfo(fecha, feriados = leerFeriados()) {
  const dow = diaDeSemana(fecha);
  const feriado = feriados[fecha] ?? null;
  const finde = dow === 0 || dow === 6;
  return { fecha, dia_semana: DIAS[dow], dow, feriado, es_feriado: Boolean(feriado), finde, laborable: !finde && !feriado };
}

/** Bloque de días no hábiles seguidos que contiene `fecha` (o null si `fecha` es hábil).
 * @param {any} fecha
 * @param {any} [feriados]
 */
export function bloqueLibre(fecha, feriados = leerFeriados()) {
  if (diaInfo(fecha, feriados).laborable) return null;
  let desde = fecha;
  let hasta = fecha;
  while (!diaInfo(sumarDias(desde, -1), feriados).laborable) desde = sumarDias(desde, -1);
  while (!diaInfo(sumarDias(hasta, 1), feriados).laborable) hasta = sumarDias(hasta, 1);
  const dias = Math.round((Date.parse(hasta) - Date.parse(desde)) / 864e5) + 1;
  return { desde, hasta, dias };
}

/**
 * @param {any} [hora]
 */
export function franjaDe(hora = '12:00') {
  const h = Number(String(hora).slice(0, 2));
  if (h < 6) return 'madrugada';
  if (h < 12) return 'mañana';
  if (h < 19) return 'tarde';
  return 'noche';
}

/**
 * @param {any} f
 */
const fechaLarga = (f) => `${DIAS[diaDeSemana(f)]} ${Number(f.slice(8))}/${Number(f.slice(5, 7))}`;

/**
 * contexto_temporal de un turno. `clima`: lo que guardó el radar para ese día ({ horas: [{ hora, lluvia, temp }] }) o
 * null. after_office_ok sigue la regla del dueño: solo lunes a viernes hábiles y si ni ese día ni el siguiente son
 * feriado.
 * @param {Record<string, any>} opts
 */
export function contextoTemporal({ fecha, hora = '12:00', feriados = leerFeriados(), clima = climaCaba(fecha) } = {}) {
  const hoy = diaInfo(fecha, feriados);
  const manana = diaInfo(sumarDias(fecha, 1), feriados);
  const pasado = diaInfo(sumarDias(fecha, 2), feriados);
  const bloqueHoy = bloqueLibre(fecha, feriados);
  const bloqueManana = hoy.laborable ? bloqueLibre(manana.fecha, feriados) : null;
  const bloque = bloqueHoy ?? bloqueManana;
  const finde_largo = Boolean(bloque && bloque.dias >= 3);
  const finde_xl = Boolean(bloque && bloque.dias >= 4);
  const dias_libres_restantes = bloqueHoy ? Math.round((Date.parse(bloqueHoy.hasta) - Date.parse(fecha)) / 864e5) : 0;
  const after_office_ok = hoy.laborable && !manana.es_feriado;
  const proximos = Array.from({ length: 8 }, (_, k) => diaInfo(sumarDias(fecha, k), feriados)).filter((d) => d.es_feriado);
  let mood_calendario;
  let angulo;
  if (bloqueHoy && finde_largo) {
    mood_calendario = finde_xl ? 'finde-xl' : 'finde-largo';
    const resto = Array.from({ length: dias_libres_restantes }, (_, k) => DIAS[diaDeSemana(sumarDias(fecha, k + 1))]);
    const lista = resto.length > 1 ? `${resto.slice(0, -1).join(', ')} y ${resto.at(-1)}` : resto.join('');
    angulo = dias_libres_restantes
      ? `Finde ${finde_xl ? 'XL' : 'largo'} (${fechaLarga(bloqueHoy.desde)} al ${fechaLarga(bloqueHoy.hasta)}): todavía quedan ${dias_libres_restantes} día${dias_libres_restantes > 1 ? 's' : ''} libre${dias_libres_restantes > 1 ? 's' : ''} (${lista}). Planes para exprimirlos en Baires o una escapada; ${hoy.finde ? 'esta noche tiene vibra de sábado' : 'hoy también es día libre'}.`
      : `Último día del finde ${finde_xl ? 'XL' : 'largo'}: mañana se vuelve a trabajar. Plan tranquilo, de día y cerca, para cerrar el finde sin trasnochar.`;
  } else if (hoy.laborable && finde_largo) {
    mood_calendario = 'arranca-finde-largo';
    angulo = `Hoy es el último día hábil: arranca un finde ${finde_xl ? 'XL' : 'largo'} de ${bloque.dias} días (${fechaLarga(bloque.desde)} al ${fechaLarga(bloque.hasta)}). Planes para la primera noche y escapadas para aprovecharlo.`;
  } else if (hoy.es_feriado && !hoy.finde) {
    mood_calendario = 'feriado';
    angulo = `Hoy es feriado (${hoy.feriado.nombre}) y mañana ${manana.laborable ? 'se trabaja' : 'también es libre'}: plan de día, chequeando que cada lugar abra el feriado.`;
  } else if (hoy.laborable && manana.es_feriado) {
    mood_calendario = 'vispera-feriado';
    angulo = `Mañana es feriado (${manana.feriado.nombre}): esta noche tiene vibra de viernes. Planes para salir hoy y para el día libre.`;
  } else if (hoy.dow === 6) {
    mood_calendario = 'sabado';
    angulo = 'Sábado: planes de día y la salida de la noche.';
  } else if (hoy.dow === 0) {
    mood_calendario = 'domingo';
    angulo = 'Domingo con lunes hábil: planes tranquilos de tarde, temprano a la noche y cerca, o anticipar la agenda de la semana.';
  } else if (hoy.dow === 5) {
    mood_calendario = 'viernes';
    angulo = 'Viernes hábil: salida después del trabajo y arranque del finde.';
  } else {
    mood_calendario = 'semana';
    angulo = 'Día hábil: planes cortos después del trabajo (desde las 18) o algo distinto para cortar la semana.';
  }
  const prohibido = [];
  prohibido.push('after office', 'alcohol (regla de oro)'); // dueño, 02/01/2027: nada de alcohol en redes, ningún día
  if (!manana.laborable) prohibido.push('"mañana se labura" / "arranca la semana"');
  if (!proximos.length) prohibido.push('"finde largo" / "feriado" (no hay uno en los próximos 7 días)');
  return {
    fecha,
    hora,
    franja: franjaDe(hora),
    dia_semana: hoy.dia_semana,
    es_feriado: hoy.es_feriado,
    feriado: hoy.feriado?.nombre ?? null,
    laborable: hoy.laborable,
    manana: { fecha: manana.fecha, dia_semana: manana.dia_semana, laborable: manana.laborable, feriado: manana.feriado?.nombre ?? null },
    pasado: { fecha: pasado.fecha, dia_semana: pasado.dia_semana, laborable: pasado.laborable, feriado: pasado.feriado?.nombre ?? null },
    vispera_feriado: manana.es_feriado,
    manana_laborable: manana.laborable,
    finde_largo,
    finde_xl,
    bloque_libre: bloque,
    dias_libres_restantes,
    after_office_ok,
    proximos_feriados: proximos.map((d) => ({ fecha: d.fecha, nombre: d.feriado.nombre, confirmado: d.feriado.confirmado !== false })),
    clima_caba: climaDeLaHora(clima, hora),
    mood_calendario,
    angulo,
    prohibido,
    serie: serieDelTurno({ laborable: hoy.laborable, hora, dia_semana: hoy.dia_semana, vispera_feriado: manana.es_feriado }),
  };
}

/**
 * Serie narrativa del turno (dueño, 06/12/2026: "que los contenidos se hablen entre sí"): día libre, viernes o víspera
 * de feriado desde las 17:30 → "finde-en-caba"; el resto de los días hábiles → "radar-de-barrio". Las rutas a pie
 * ("sin-auto") las marca el formato, no el calendario (scripts/social/feed-armonia.mjs).
 * @param {any} c
 */
export function serieDelTurno(c) {
  if (!c.laborable) return 'finde-en-caba';
  if ((c.hora ?? '12:00') >= '17:30' && (c.dia_semana === 'viernes' || c.vispera_feriado)) return 'finde-en-caba';
  return 'radar-de-barrio';
}

/** Clima que guardó el radar para ese día (content/social/radar/<fecha>.clima.json) o null.
 * @param {any} fecha
 * @param {any} [dir]
 */
export function climaCaba(fecha, dir = 'content/social/radar') {
  const f = `${dir}/${fecha}.clima.json`;
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
}

/** Clima a una hora ("HH:MM") del día: { hora, lluvia, temp, tormenta } o null si no hay pronóstico guardado.
 * @param {any} clima
 * @param {any} [hora]
 */
export function climaDeLaHora(clima, hora = '12:00') {
  if (!clima?.horas?.length) return null;
  const h = String(hora).slice(0, 2);
  const x = clima.horas.find((/** @type {any} */ y) => y.hora.slice(0, 2) === h);
  return x ? { ...x, resumen: clima.resumen ?? null } : null;
}

/** Tipo de cada lugar del sitio (src/places/places.ts) y su id por nombre normalizado (para placas sin "lugar"). */
let cacheTipos = null;
/**
 * @param {any} [file]
 */
export function tiposDeLugar(file = 'src/places/places.ts') {
  if (file === 'src/places/places.ts' && cacheTipos) return cacheTipos;
  const out = {};
  const nombres = {};
  const gratis = new Set();
  if (existsSync(file))
    for (const m of readFileSync(file, 'utf8').matchAll(/id: '([\w-]+)', name: '((?:[^'\\]|\\.)*)'([^\n]*?)kind: '([^']+)'([^\n]*)/g)) {
      out[m[1]] = m[4];
      nombres[normNombre(m[2])] = m[1];
      if (/free: true/.test(`${m[3]}${m[5]}`)) gratis.add(m[1]);
    }
  Object.defineProperty(out, 'porNombre', { value: nombres, enumerable: false });
  Object.defineProperty(out, 'gratis', { value: gratis, enumerable: false });
  if (file === 'src/places/places.ts') cacheTipos = out;
  return out;
}
/**
 * @param {any} t
 */
const normNombre = (t) =>
  String(t ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
/** Id del lugar de una parada o placa: "lugar" o, si falta, el nombre que coincide con una ficha del sitio.
 * @param {any} p
 * @param {any} [tipos]
 */
export function lugarDe(p, tipos = tiposDeLugar()) {
  if (p?.lugar) return p.lugar;
  const n = normNombre(p?.nombre ?? p?.title ?? '');
  if (!n) return null;
  const porNombre = tipos.porNombre ?? {};
  if (porNombre[n]) return porNombre[n];
  // "Ecoparque" ↔ "Ecoparque de Buenos Aires": el más largo que empieza igual (mínimo 6 letras).
  const k = Object.keys(porNombre)
    .filter((x) => x.length >= 6 && n.length >= 6 && (x.startsWith(n) || n.startsWith(x)))
    .sort((a, b) => b.length - a.length)[0];
  return k ? porNombre[k] : null;
}

const OMITIR = new Set(['photo', 'credit', 'id', 'foco', 'fuente', 'url', 'link', 'lugar', 'abreFeriado', 'fecha', 'fotos', 'coords', 'musica', 'look']);
/** Todo el texto que ve o escucha el público (placas, video, voz y los copys de las cinco redes).
 * @param {Post} post
 */
export function textosDe(post) {
  const out = [];
  const juntar = (/** @type {any} */ v, /** @type {any} */ k) => {
    if (OMITIR.has(k)) return;
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach((x) => juntar(x, k));
    else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) juntar(vv, kk);
  };
  for (const k of ['slides', 'remotion', 'voz', 'instagram', 'tiktok', 'youtube', 'facebook', 'threads', 'x']) juntar(post?.[k], k);
  return out.join('\n').replace(/\*/g, '');
}

/**
 * @param {any} t
 */
const minus = (t) => String(t).toLowerCase();
const RE_AFTER = /after[\s-]?office|afteroffice|despu[eé]s (?:del|de la) (?:laburo|oficina|trabajo)|salida de la oficina|al salir de la oficina/;
const RE_LABURA_MANANA = /ma[ñn]ana (?:se )?(?:labura|trabaja)|ma[ñn]ana hay que (?:laburar|trabajar|madrugar)|arranca la semana|vuelta a la (?:oficina|rutina)|lunes laboral|domingo de baj[oó]n|antes de volver al laburo|ma[ñn]ana es lunes/;
const RE_FINDE_LARGO = /finde (?:largo|xl|extra ?largo)|fin de semana (?:largo|extra ?largo)|\bpuente\b|\bferiados?\b/;
const RE_DIA = /(?:el|este|del|pr[oó]ximo|para el) (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b/g;
/**
 * @param {any} t
 */
const sinTilde = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** Días a los que apunta el texto: "mañana", "el lunes", "este viernes" (próxima ocurrencia, hoy incluido).
 * @param {any} texto
 * @param {any} fecha
 */
export function diasReferidos(texto, fecha) {
  const t = minus(texto);
  const out = new Set();
  // "mañana" = el día siguiente; "la/esta/cada mañana" = la franja (no cuenta).
  if (/(?<!(?:la|esta|cada|una|toda) )(?<![\p{L}])ma[ñn]ana(?![\p{L}])/u.test(t)) out.add(sumarDias(fecha, 1));
  for (const m of t.matchAll(RE_DIA)) {
    const objetivo = DIAS.findIndex((d) => sinTilde(d) === sinTilde(m[1]));
    const delta = (objetivo - diaDeSemana(fecha) + 7) % 7;
    out.add(sumarDias(fecha, delta));
  }
  return [...out];
}

/**
 * Bloqueos duros del contexto calendario y del clima (los corre validate.mjs: si algo choca, la pieza no sale y el
 * guionista la vuelve a escribir con el contexto del turno). ctx: { feriados, tipos, clima } para tests.
 * @param {Post} post
 * @param {any} [ctx]
 */
export function calendarioProblems(post, ctx = {}) {
  if (!post?.date || (post.date < CALENDARIO_DESDE && !ctx.siempre)) return [];
  const feriados = ctx.feriados ?? leerFeriados();
  const tipos = ctx.tipos ?? tiposDeLugar();
  const hora = post.publishAt ?? '12:00';
  const clima = ctx.clima !== undefined ? ctx.clima : climaCaba(post.date);
  const c = contextoTemporal({ fecha: post.date, hora, feriados, clima });
  // Threads arma su texto solo desde la pieza: validate.mjs lo pasa en ctx.extraTexto para revisarlo igual.
  const texto = `${textosDe(post)}\n${ctx.extraTexto ?? ''}`;
  const t = minus(texto);
  const e = [];
  // Los días que nombra la pieza salen de lo que ve el público (no de "Lunes largo" que es el lunes de hoy).
  const referidos = diasReferidos(texto, post.date);

  // 1. After office: solo lunes a viernes hábiles y si ni ese día ni el siguiente son feriado (el de la publicación y el que nombra).
  if (RE_AFTER.test(t)) {
    const dias = [post.date, ...referidos];
    const malo = dias.map((f) => contextoTemporal({ fecha: f, hora, feriados, clima: null })).find((x) => !x.after_office_ok);
    if (malo) e.push(`contexto: "after office" no va: el ${malo.dia_semana} ${malo.fecha} ${malo.laborable ? `es víspera de feriado (${malo.manana.feriado})` : malo.es_feriado ? `es feriado (${malo.feriado})` : 'es fin de semana'}. Ángulo del turno: ${c.angulo}`);
  }
  // 2. "Mañana se labura" cuando mañana es libre.
  if (RE_LABURA_MANANA.test(t) && !c.manana_laborable) e.push(`contexto: la pieza dice que mañana se trabaja, pero el ${c.manana.dia_semana} ${c.manana.fecha} es ${c.manana.feriado ? `feriado/no laborable (${c.manana.feriado})` : 'fin de semana'}. ${c.angulo}`);
  // 3. "Finde largo" o "feriado" inventados.
  if (RE_FINDE_LARGO.test(t) && !c.proximos_feriados.length && !c.finde_largo) e.push('contexto: menciona "finde largo", "puente" o "feriado" y no hay ninguno en los próximos 7 días (content/feriados-ar.json)');
  // 4. Feriado: cada lugar tiene que abrir. Parques, paseos y miradores sí; el resto con "abreFeriado": "<url de la fuente>".
  const fechasParadas = [...(post.remotion?.paradas ?? []), ...(post.slides ?? [])].map((p) => p.fecha).filter(Boolean);
  const diasPlan = [...new Set([post.date, post.contexto?.dia_plan, ...referidos, ...fechasParadas].filter(Boolean))].filter((f) => feriados[f]);
  if (diasPlan.length) {
    const paradas = [...(post.remotion?.paradas ?? []), ...(post.slides ?? []).filter((/** @type {any} */ s) => s.kind === 'item')].map((p) => ({ ...p, lugar: lugarDe(p, tipos) ?? p.lugar }));
    const vistos = new Set();
    for (const p of paradas) {
      // Toda parada es un lugar: con ficha (lugar) o sin ella (el nombre). Sin ficha también hay que confirmarlo.
      const clave = p.lugar ?? normNombre(p.nombre ?? p.title);
      if (!clave || vistos.has(clave)) continue;
      vistos.add(clave);
      const tipo = p.lugar ? tipos[p.lugar] : null;
      const abre = paradas.some((x) => (x.lugar ?? normNombre(x.nombre ?? x.title)) === clave && /^https:\/\//.test(x.abreFeriado ?? ''));
      // Abre siempre: espacio público al aire libre y gratis (un parque con entrada y días, como el Ecoparque, no).
      const siempre = ABIERTO_SIEMPRE.includes(tipo) && (tipos.gratis?.has(p.lugar) ?? false);
      // La parada puede decir para qué día es ("fecha"): entonces solo cuenta si ESE día es feriado.
      const susDias = p.fecha ? diasPlan.filter((f) => f === p.fecha) : diasPlan;
      if (susDias.length && !siempre && !abre) e.push(`contexto: ${p.nombre ?? p.title ?? p.lugar} (${tipo ?? 'sin tipo'}) — el ${susDias.map((f) => `${fechaLarga(f)} es ${feriados[f].nombre}`).join(' y el ')}: confirmá que abre ese día y poné "abreFeriado": "<url de la fuente>" en la parada, o cambiá el lugar`);
    }
  }
  // 5. Clima: nada al aire libre con lluvia pronosticada a la hora del plan.
  if (clima?.horas?.length) {
    for (const p of post.remotion?.paradas ?? []) {
      const afuera = AIRE_LIBRE.includes(tipos[p.lugar]) || /terraza|aire libre|picnic|al sol/.test(minus(`${p.antes ?? ''} ${p.porque ?? ''} ${p.nombre ?? ''}`));
      const x = climaDeLaHora(clima, p.hora ?? hora);
      if (afuera && x && (x.lluvia >= LLUVIA_BLOQUEA || x.tormenta)) e.push(`contexto: ${p.nombre} es al aire libre y para las ${p.hora ?? hora} el pronóstico de CABA da ${x.tormenta ? 'tormenta' : `${x.lluvia} % de lluvia`}: cambiá a un plan bajo techo`);
    }
  }
  // 6. Desde CONTEXTO_DESDE la pieza lleva el contexto del turno (prueba de que se escribió mirándolo).
  if (post.date >= CONTEXTO_DESDE) {
    if (!post.contexto?.mood_calendario) e.push(`contexto: falta "contexto" (corré node scripts/social/seleccionar.mjs ${post.date} y copiá el del turno ${hora})`);
    else if (post.contexto.mood_calendario !== c.mood_calendario) e.push(`contexto: "mood_calendario" dice ${post.contexto.mood_calendario} y el turno es ${c.mood_calendario} (${c.angulo})`);
  }
  return e;
}

/** Contexto en Markdown para el radar y los prompts del guionista.
 * @param {any} c
 */
export function contextoMd(c) {
  const si = (/** @type {any} */ b) => (b ? 'sí' : 'no');
  return [
    `- **${c.dia_semana} ${c.fecha}, ${c.hora} (${c.franja})** · mood: **${c.mood_calendario}**`,
    `- Feriado hoy: ${c.feriado ?? 'no'} · hábil: ${si(c.laborable)} · mañana (${c.manana.dia_semana}): ${c.manana.laborable ? 'hábil' : c.manana.feriado ?? 'fin de semana'} · pasado (${c.pasado.dia_semana}): ${c.pasado.laborable ? 'hábil' : c.pasado.feriado ?? 'fin de semana'}`,
    `- Finde largo: ${si(c.finde_largo)}${c.finde_xl ? ' (XL)' : ''}${c.bloque_libre ? ` · bloque libre ${c.bloque_libre.desde} a ${c.bloque_libre.hasta} (${c.bloque_libre.dias} días)` : ''} · días libres que quedan: ${c.dias_libres_restantes} · after office: ${c.after_office_ok ? 'sí' : 'NO'}`,
    `- Clima CABA a esa hora: ${c.clima_caba ? `${c.clima_caba.temp ?? '?'} °C, lluvia ${c.clima_caba.lluvia ?? '?'} %${c.clima_caba.tormenta ? ', tormenta' : ''}` : 'sin pronóstico guardado (correr radar.mjs)'}`,
    `- Ángulo: ${c.angulo}`,
    `- Serie del día: ${c.serie === 'finde-en-caba' ? 'Finde en CABA' : 'Radar de Barrio'} (rutas a pie: Sin Auto). Las piezas del día se retoman entre sí (hilo en feed-armonia.mjs).`,
    c.prohibido.length ? `- Prohibido hoy: ${c.prohibido.join('; ')}` : '- Sin conceptos prohibidos por calendario.',
  ].join('\n');
}

if (process.argv[1]?.endsWith('contexto-temporal.mjs')) {
  const ahora = ahoraBA();
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(process.argv[2] ?? '') ? process.argv[2] : ahora.fecha;
  const hora = /^\d{2}:\d{2}$/.test(process.argv[3] ?? '') ? process.argv[3] : ahora.hora;
  console.log(JSON.stringify(contextoTemporal({ fecha, hora }), null, 2));
}
