// Voz evolutiva (dueño, 06/12/2026, al aprobar la plantilla de video): "me encantó el cierre, no quiero que sea
// siempre el mismo; la idea es que vayas aprendiendo lo que funciona e iterándolo, humanizando mucho más la voz".
// Registro vivo content/social/voz_registro.json con cierres y perfiles de voz (prosodia + variación frase a frase),
// con el mismo ciclo que los formatos: ALWAYS_ON (lo que funciona) / TESTING (variantes a medir) / ARCHIVED.
// - Elección por pieza (elegirVoz): cierre 60 % explotación (ALWAYS_ON ponderado por score) y 40 % prueba, nunca el
//   mismo cierre que la pieza anterior; perfil 70 % explotación y 30 % prueba. Reproducible por nombre de pieza.
// - La pieza guarda lo elegido en "voz": { "cierre": "<id>", "perfil": "<id>" } (lo pone el guionista con la grilla;
//   si falta, video.mjs lo elige igual). analyze-learnings.mjs mide cada cierre y perfil; evolve-formats.mjs gradúa
//   (+15 % sobre el promedio con 3 pruebas o más) o archiva (−30 % con 5 o más) los lunes.
//   node scripts/social/voz-evolutiva.mjs [AAAA-MM-DD]   → cierre y perfil de cada turno del día
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export const REGISTRO_VOZ = 'content/social/voz_registro.json';
export const REPARTO_CIERRE = { explotacion: 0.6, prueba: 0.4 };
export const REPARTO_PERFIL = { explotacion: 0.7, prueba: 0.3 };
export const GRADUA = 1.15;
export const ARCHIVA = 0.7;
export const PRUEBAS_GRADUAR = 3;
export const PRUEBAS_ARCHIVAR = 5;

export const leerRegistroVoz = (file = REGISTRO_VOZ) => JSON.parse(readFileSync(file, 'utf8'));
export const guardarRegistroVoz = (reg, file = REGISTRO_VOZ) => writeFileSync(file, `${JSON.stringify(reg, null, 2)}\n`);

/** Azar reproducible (FNV + mulberry32): la misma pieza siempre sale igual. */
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

function elegir(lista, reparto, rnd, evitar = null) {
  const vivos = lista.filter((x) => x.estado !== 'ARCHIVED');
  const fijos = vivos.filter((x) => x.estado === 'ALWAYS_ON' && x.id !== evitar);
  const prueba = vivos.filter((x) => x.estado === 'TESTING' && x.id !== evitar);
  const r = rnd();
  let pool = r < reparto.explotacion ? fijos : prueba;
  if (!pool.length) pool = fijos.length ? fijos : prueba;
  if (!pool.length) pool = vivos;
  // Explotación: ponderado por score (sin dato vale 1); prueba: parejo, con más chance para las menos probadas.
  const peso = (x) => (x.estado === 'ALWAYS_ON' ? Math.max(1, x.score_promedio ?? 1) : 1 / (1 + (x.pruebas_realizadas ?? 0)));
  const total = pool.reduce((s, x) => s + peso(x), 0);
  let k = rnd() * total;
  for (const x of pool) if ((k -= peso(x)) <= 0) return x;
  return pool.at(-1);
}

/** Cierre y perfil de una pieza. `anterior`: id del cierre de la pieza anterior (no se repite seguido). */
export function elegirVoz(stem, { reg = leerRegistroVoz(), anterior = null } = {}) {
  const rnd = azarVoz(`voz/${stem}`);
  const cierre = elegir(reg.cierres, REPARTO_CIERRE, rnd, anterior);
  const perfil = elegir(reg.perfiles, REPARTO_PERFIL, rnd);
  return { cierre: cierre.id, perfil: perfil.id };
}

/** Turno anterior del día (por ORDEN_TURNOS de voz.mjs) o null si es el primero. stem: AAAA-MM-DD[-N]. */
export function turnoAnterior(stem, orden) {
  const m = String(stem).match(/^(\d{4}-\d\d-\d\d)(-\d+)?$/);
  if (!m) return null;
  const k = orden.indexOf(m[2] ?? '');
  return k > 0 ? `${m[1]}${orden[k - 1]}` : null;
}

/**
 * Cierre y perfil de una pieza: lo que pide la pieza ("voz": { "cierre", "perfil" }) o, si falta, lo que elige el
 * registro sin repetir el cierre del turno anterior. `leerPieza(stem)` devuelve la pieza de otro turno (o null).
 */
export function vozDePieza(post, stem, { reg = leerRegistroVoz(), orden = [], leerPieza = () => null } = {}) {
  const prev = turnoAnterior(stem, orden);
  const pp = prev ? leerPieza(prev) : null;
  const anterior = pp?.voz?.cierre ?? (prev ? elegirVoz(prev, { reg }).cierre : null);
  const auto = elegirVoz(stem, { reg, anterior });
  const cierre = cierrePorId(post?.voz?.cierre ?? auto.cierre, reg);
  const perfil = perfilPorId(post?.voz?.perfil ?? auto.perfil, reg);
  return { cierre, perfil };
}

export const cierrePorId =(id, reg = leerRegistroVoz()) => reg.cierres.find((c) => c.id === id) ?? reg.cierres.find((c) => c.estado === 'ALWAYS_ON') ?? reg.cierres[0];
export const perfilPorId = (id, reg = leerRegistroVoz()) => reg.perfiles.find((p) => p.id === id) ?? reg.perfiles.find((p) => p.estado === 'ALWAYS_ON') ?? reg.perfiles[0];

const sinTildes = (t) => String(t ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const RATE = /^[+-]\d{1,2}%$/;
const PITCH = /^[+-]\d{1,2}Hz$/;

/** Un cierre nuevo es válido si termina en la web, es corto, va en dos renglones y no es folleto. */
export function cierreProblems(c) {
  const e = [];
  if (!/^[a-z0-9-]+$/.test(c?.id ?? '')) e.push('cierre: id en minúsculas con guiones');
  const t = String(c?.texto ?? '').replace(/\*/g, '');
  if (!/chehagamos punto com\.?$/i.test(t.trim())) e.push(`cierre ${c?.id}: tiene que terminar en "chehagamos punto com."`);
  const n = t.trim().split(/\s+/).length;
  if (n > 12) e.push(`cierre ${c?.id}: ${n} palabras (máximo 12)`);
  if (!Array.isArray(c?.lineas) || c.lineas.length !== 2 || c.lineas.some((l) => !l || l.length > 20)) e.push(`cierre ${c?.id}: "lineas" son 2 renglones de hasta 20 letras para la placa final`);
  if (/(?<![\p{L}])app(?![\p{L}])/iu.test(t) || /[!¡]/.test(t)) e.push(`cierre ${c?.id}: sin "app" ni exclamaciones`);
  if (/imperdible|planazo|seguinos/.test(sinTildes(t))) e.push(`cierre ${c?.id}: tono de folleto`);
  return e;
}

/** Un perfil es válido si su prosodia es moderada (que no suene a dibujito ni a robot). */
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

export function registroVozProblems(reg) {
  const e = [];
  const ids = (xs) => xs.map((x) => x.id);
  for (const [k, xs] of [['cierres', reg.cierres], ['perfiles', reg.perfiles]]) {
    if (!Array.isArray(xs) || !xs.length) e.push(`${k}: vacío`);
    else if (new Set(ids(xs)).size !== xs.length) e.push(`${k}: ids repetidos`);
    else if (!xs.some((x) => x.estado === 'ALWAYS_ON')) e.push(`${k}: tiene que haber al menos uno ALWAYS_ON`);
  }
  for (const c of reg.cierres ?? []) e.push(...cierreProblems(c));
  for (const p of reg.perfiles ?? []) e.push(...perfilProblems(p));
  return e;
}

/** La pieza pide un cierre o perfil que existe y no está archivado (lo usa validate.mjs). */
export function vozElegidaProblems(voz, reg = existsSync(REGISTRO_VOZ) ? leerRegistroVoz() : null) {
  if (!voz || !reg) return [];
  const e = [];
  for (const [k, lista] of [['cierre', reg.cierres], ['perfil', reg.perfiles]]) {
    if (voz[k] === undefined) continue;
    const x = lista.find((y) => y.id === voz[k]);
    if (!x) e.push(`voz.${k} "${voz[k]}" no está en ${REGISTRO_VOZ} (${lista.filter((y) => y.estado !== 'ARCHIVED').map((y) => y.id).join(', ')})`);
    else if (x.estado === 'ARCHIVED') e.push(`voz.${k} "${voz[k]}" está archivado: ${x.motivo_archivo ?? 'no funcionó'}`);
  }
  return e;
}

/** Pruebas y score de cada cierre y perfil, desde las observaciones de analyze-learnings (no cambia estados). */
export function actualizarRegistroVoz(reg, obs, hoy) {
  for (const [lista, dim] of [[reg.cierres, 'cierre'], [reg.perfiles, 'perfil']]) {
    for (const x of lista) {
      const xs = obs.filter((o) => o.dims[dim] === x.id);
      x.pruebas_realizadas = xs.length;
      if (xs.length) x.score_promedio = Math.round((xs.reduce((a, o) => a + o.indice, 0) / xs.length) * 100) / 100;
    }
  }
  reg.actualizado = hoy;
  return reg;
}

/**
 * Lunes: TESTING con 3+ pruebas y score ≥ promedio × 1,15 → ALWAYS_ON; con 5+ pruebas y score ≤ promedio × 0,7 →
 * ARCHIVED con motivo. Nunca se archiva el último ALWAYS_ON. Devuelve los cambios (texto).
 */
export function evolucionarVoz(reg, promedio, hoy) {
  const cambios = [];
  for (const [nombre, lista] of [['cierre', reg.cierres], ['perfil', reg.perfiles]]) {
    for (const x of lista.filter((y) => y.estado === 'TESTING')) {
      const s = x.score_promedio ?? 0;
      if (promedio > 0 && (x.pruebas_realizadas ?? 0) >= PRUEBAS_GRADUAR && s >= promedio * GRADUA) {
        x.estado = 'ALWAYS_ON';
        x.historial = [...(x.historial ?? []), `${hoy}: graduado (score ${s} vs promedio ${promedio})`];
        cambios.push(`${nombre} ${x.id}: TESTING → ALWAYS_ON (score ${s}, promedio ${promedio})`);
      } else if (promedio > 0 && (x.pruebas_realizadas ?? 0) >= PRUEBAS_ARCHIVAR && s <= promedio * ARCHIVA) {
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
  const date = process.argv[2] ?? new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const { ORDEN_TURNOS } = await import('./voz.mjs');
  console.log(`# Voz de cada turno ${date} (cierre 60/40, perfil 70/30; poné "voz": { "cierre", "perfil" } en la pieza)\n`);
  let anterior = null;
  for (const s of ORDEN_TURNOS) {
    const v = elegirVoz(`${date}${s}`, { reg, anterior });
    anterior = v.cierre;
    console.log(`- ${date}${s}: cierre ${v.cierre} ("${cierrePorId(v.cierre, reg).texto.replace(/\*/g, '')}") · perfil ${v.perfil}`);
  }
}
