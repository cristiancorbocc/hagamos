// Evaluador determinístico del registro único de experimentos (content/experimentos.json), hallazgo LOOP-05 (12/12/2026).
// Sin IA ni APIs: lee los archivos de datos que el repo ya produce (content/analytics/latest.json, tablero, ciclo
// semanal), compara con el umbral y PROPONE el estado. Nunca escribe el registro: la decisión la escribe una persona
// o la rutina que cierra el experimento. Sin dato: "sin datos" y qué falta.
import { decidir, medir } from './ciclo.mjs';
import { atribuir } from '../social/por-pieza.mjs';

const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const fmt = (x) => (num(x) == null ? 'sin dato' : x.toLocaleString('es-AR', { maximumFractionDigits: 1 }));
const dmy = (d) => (d ? `${d.slice(8)}/${d.slice(5, 7)}` : '–');
export const sumarDias = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

const AREAS = ['seo', 'redes', 'producto', 'agenda', 'medicion'];
const ESTADOS = ['abierto', 'gano', 'perdio', 'sin_datos'];
const METRICAS = ['ciclo', 'gsc_checks', 'ga4_evento', 'social_pieza_pct', 'manual'];

/** Revisa que el registro tenga lo mínimo: devuelve la lista de problemas (vacía = bien). */
export function validarRegistro(reg, ciclo = { pruebas: [] }) {
  const errores = [];
  const ids = new Set();
  for (const e of reg?.experimentos ?? []) {
    const id = e.id ?? '(sin id)';
    if (!e.id || ids.has(e.id)) errores.push(`${id}: id vacío o repetido`);
    ids.add(e.id);
    if (!AREAS.includes(e.area)) errores.push(`${id}: área inválida (${e.area})`);
    if (!ESTADOS.includes(e.estado)) errores.push(`${id}: estado inválido (${e.estado})`);
    if (!METRICAS.includes(e.metrica?.tipo)) errores.push(`${id}: métrica inválida`);
    if (e.metrica?.tipo === 'ciclo') {
      if (!ciclo.pruebas.some((p) => p.id === e.ciclo)) errores.push(`${id}: el ciclo ${e.ciclo} no existe en context/ciclo-semanal.json`);
      continue;
    }
    if (!e.hipotesis) errores.push(`${id}: falta la hipótesis`);
    if (!e.fuente) errores.push(`${id}: falta la fuente del dato`);
    if (!e.umbral?.texto) errores.push(`${id}: falta el umbral`);
    if (!e.linea_base || !('valor' in e.linea_base) || !e.linea_base.nota) errores.push(`${id}: falta la línea base (valor o null con nota)`);
    if (!e.lectura || !/^\d{4}-\d{2}-\d{2}$/.test(e.lectura)) errores.push(`${id}: falta la fecha de lectura`);
    if (e.estado !== 'abierto' && !e.decision) errores.push(`${id}: cerrado sin decisión escrita`);
  }
  return errores;
}

/** Trae al experimento lo que vive en el ciclo semanal (una sola fuente para P1 a P5). */
export function resolver(e, ciclo) {
  if (e.metrica?.tipo !== 'ciclo') return e;
  const p = ciclo.pruebas.find((x) => x.id === e.ciclo);
  if (!p) return { ...e, titulo: e.titulo ?? e.ciclo, faltaCiclo: true };
  const u = p.umbral ?? {};
  const estado = { abierta: 'abierto', sin_arrancar: 'abierto', se_queda: 'gano', descartada: 'perdio' }[p.estado] ?? 'abierto';
  return {
    ...e,
    titulo: e.titulo ?? p.hipotesis,
    hipotesis: p.hipotesis,
    inicio: p.aplicada ?? null,
    lectura: p.cierre ?? null,
    linea_base: { valor: p.base ?? null, nota: p.base == null ? 'sin línea base' : 'del ciclo semanal' },
    umbral: { texto: `${u.dir === 'baja' ? '≤' : '≥'} ${fmt(u.valor)}${u.unidad ? ` ${u.unidad}` : ''}${u.impresionesMin ? ` con impresiones ≥ ${u.impresionesMin}` : ''}` },
    estado,
    decision: p.ultimoResultado ?? null,
    sinArrancar: p.estado === 'sin_arrancar',
    _prueba: p,
  };
}

const pasa = (op, v, ref) => (op === '<=' ? v <= ref : v >= ref);

function filasGsc(chk, gsc) {
  const ms = [chk.match].flat().map((m) => String(m).toLowerCase());
  // `seguidas` (orquestador, 20/12/2026): las filas de las páginas y búsquedas de los experimentos abiertos que quedan
  // fuera del top 200 de `pages`/`queries` (el corte estaba en ~32 impresiones y 12 experimentos quedaban "sin datos").
  if (chk.tipo === 'pagina') {
    return [...(gsc.pages ?? []), ...(gsc.seguidas?.pages ?? [])].filter((f) => ms.some((m) => String(f.page).replace(/\/+$/, '').toLowerCase().endsWith(m)));
  }
  return [...(gsc.queries ?? []), ...(gsc.seguidas?.queries ?? [])].filter((f) => ms.some((m) => String(f.query).toLowerCase().includes(m)));
}

/**
 * Filas de Search Console que miden los experimentos abiertos y no entran en el top que se guarda (`yaGuardadas`).
 * Lo usa `scripts/ga-report.mjs`: pide hasta 5000 filas, guarda el top 200 como siempre y suma estas en
 * `searchConsole.seguidas`, así el registro no queda ciego con las páginas de pocas impresiones.
 */
export function seguimientoGsc(registro, { pages = [], queries = [] }, yaGuardadas = { pages: [], queries: [] }) {
  const checks = (registro?.experimentos ?? [])
    .filter((e) => e.estado === 'abierto' && e.metrica?.tipo === 'gsc_checks')
    .flatMap((e) => e.metrica.checks ?? []);
  const tiene = (lista, f) => lista.includes(f);
  const pick = (tipo, filas, guardadas) =>
    filas.filter((f) => !tiene(guardadas, f) && checks.some((c) => (c.tipo === 'pagina') === (tipo === 'pagina') && filasGsc(c, tipo === 'pagina' ? { pages: [f] } : { queries: [f] }).length));
  return { pages: pick('pagina', pages, yaGuardadas.pages ?? []), queries: pick('consultas', queries, yaGuardadas.queries ?? []) };
}

/** Junta varias filas de Search Console en un solo número (suma clics e impresiones, posición ponderada). */
function juntar(filas) {
  const impressions = filas.reduce((a, f) => a + (num(f.impressions) ?? 0), 0);
  const clicks = filas.reduce((a, f) => a + (num(f.clicks) ?? 0), 0);
  const position = impressions ? filas.reduce((a, f) => a + (num(f.position) ?? 0) * (num(f.impressions) ?? 0), 0) / impressions : null;
  return { impressions, clicks, position, ctr: impressions ? (clicks / impressions) * 100 : null };
}

/**
 * Lee el dato de un experimento y propone: 'gano' | 'perdio' | 'sin_datos' | 'repite'.
 * Devuelve { propuesta, dato, falta }: `dato` es lo medido (texto corto), `falta` lo que no se encontró.
 */
export function leer(e, { analytics = {}, tablero = null, maxRepeticiones = 1, piezas = null } = {}) {
  const m = e.metrica;
  if (m.tipo === 'ciclo') {
    if (e.faltaCiclo) return { propuesta: 'sin_datos', dato: null, falta: `la prueba ${e.ciclo} no está en context/ciclo-semanal.json` };
    if (e.sinArrancar) return { propuesta: 'sin_datos', dato: null, falta: e._prueba.arranca ?? 'todavía no arrancó' };
    const lectura = medir(e._prueba, { analytics, tablero });
    const v = decidir(e._prueba, lectura, { maxRepeticiones });
    const propuesta = { sin_dato: 'sin_datos', se_queda: 'gano', se_repite: 'repite', descartada: 'perdio' }[v];
    return v === 'sin_dato'
      ? { propuesta, dato: null, falta: lectura.detalle }
      : { propuesta, dato: `${fmt(lectura.valor)}${lectura.impresiones != null ? ` (impr. ${fmt(lectura.impresiones)})` : ''}`, falta: null };
  }
  if (m.tipo === 'prueba_redes') {
    const x = m.resultado;
    if (!x?.medidas) return { propuesta: 'sin_datos', dato: null, falta: 'todavía sin piezas medidas (content/social/plan.md)' };
    return { propuesta: 'repite', dato: `${x.aciertos} de ${x.medidas} piezas pasaron la meta`, falta: null };
  }
  if (m.tipo === 'manual') return { propuesta: 'sin_datos', dato: null, falta: `sin cálculo automático: ${m.fuente}` };

  // Un dato bajado antes del cambio no lo mide (misma regla que el ciclo semanal).
  const bajado = String(analytics.generatedAt ?? '').slice(0, 10);
  if (!bajado) return { propuesta: 'sin_datos', dato: null, falta: 'content/analytics/latest.json sin fecha' };
  if (e.inicio && bajado <= e.inicio) return { propuesta: 'sin_datos', dato: null, falta: `el dato de GA4 (${bajado}) es anterior o igual al cambio (${e.inicio})` };

  if (m.tipo === 'ga4_evento') {
    if (!Array.isArray(analytics.events)) return { propuesta: 'sin_datos', dato: null, falta: 'GA4 sin eventos' };
    const v = num(analytics.events.find((x) => x.eventName === m.evento)?.eventCount) ?? 0;
    return { propuesta: pasa(m.op, v, m.valor) ? 'gano' : 'perdio', dato: `${v} ${m.evento} (28 días)`, falta: null };
  }
  if (m.tipo === 'social_pieza_pct') {
    // Solo las visitas desde el arranque (antes, el link no podía traer la pieza). La pieza cuenta si viene en
    // utm_content o si por-pieza.mjs la reconoce por página y día: los links cortos /fb/ y /yt/ no llevan utm_content
    // por decisión del dueño (09/12/2026, «quedan horribles las utms»). Orquestador, 13/12/2026.
    const rows = (analytics.social?.rows ?? []).filter((r) => !e.inicio || !r.date || r.date >= e.inicio);
    const total = rows.reduce((a, r) => a + (num(r.sessions) ?? 0), 0);
    if (!total) return { propuesta: 'sin_datos', dato: null, falta: `latest.json → social.rows sin sesiones desde redes${e.inicio ? ` desde ${dmy(e.inicio)}` : ''}` };
    const con = Array.isArray(piezas)
      ? total - atribuir(rows, piezas).sinPieza.sesiones
      : rows.filter((r) => r.content).reduce((a, r) => a + (num(r.sessions) ?? 0), 0);
    const pct = (con / total) * 100;
    return { propuesta: pasa(m.op, pct, m.valor) ? 'gano' : 'perdio', dato: `${fmt(pct)} % de ${total} sesiones traen la pieza`, falta: null };
  }
  if (m.tipo === 'gsc_checks') {
    const gsc = analytics.searchConsole;
    if (!gsc) return { propuesta: 'sin_datos', dato: null, falta: 'latest.json sin Search Console' };
    const fin = String(gsc.range ?? '').slice(-10);
    if (e.inicio && !(fin > e.inicio)) return { propuesta: 'sin_datos', dato: null, falta: `el rango de Search Console (${gsc.range ?? 'sin dato'}) termina antes del cambio (${e.inicio})` };
    const partes = [];
    const faltan = [];
    let fallan = 0;
    let impr = 0;
    for (const c of m.checks) {
      const filas = filasGsc(c, gsc);
      const etiqueta = [c.match].flat().join(' | ');
      if (!filas.length) {
        faltan.push(`Search Console no trae ${etiqueta}`);
        continue;
      }
      const g = juntar(filas);
      impr += g.impressions;
      const v = g[c.campo];
      if (v == null || !pasa(c.op, v, c.valor)) fallan += 1;
      partes.push(`${etiqueta}: ${c.campo} ${fmt(v)} (meta ${c.op} ${fmt(c.valor)})`);
    }
    // Todas las comprobaciones tienen que pasar: si una con dato ya falla, el experimento no puede ganar aunque otra
    // página todavía no figure en Search Console (antes quedaba "sin datos" y se contaba como pendiente de leer).
    if (faltan.length && fallan > 0) return { propuesta: 'perdio', dato: partes.join('; '), falta: `ya no puede ganar; además ${faltan.join('; ')}` };
    if (faltan.length) return { propuesta: 'sin_datos', dato: partes.join('; ') || null, falta: faltan.join('; ') };
    if (m.impresionesMin && impr < m.impresionesMin) return { propuesta: 'sin_datos', dato: partes.join('; '), falta: `faltan impresiones: ${impr} de ${m.impresionesMin}` };
    return { propuesta: fallan ? 'perdio' : 'gano', dato: partes.join('; '), falta: null };
  }
  return { propuesta: 'sin_datos', dato: null, falta: `métrica desconocida (${m.tipo})` };
}

/** Evalúa todo el registro. `esta_semana` = abiertos con lectura vencida o dentro de los próximos 7 días. */
export function evaluar({ registro, ciclo = { pruebas: [], maxRepeticiones: 1 }, analytics = {}, tablero = null, hoy, piezas = null }) {
  const hasta = sumarDias(hoy, 7);
  const filas = registro.experimentos.map((raw) => {
    const e = resolver(raw, ciclo);
    const abierto = e.estado === 'abierto';
    const vencido = abierto && !!e.lectura && e.lectura <= hoy;
    const estaSemana = abierto && !!e.lectura && e.lectura <= hasta;
    const lect = abierto ? leer(e, { analytics, tablero, maxRepeticiones: ciclo.maxRepeticiones ?? 1, piezas }) : { propuesta: e.estado, dato: null, falta: null };
    return { e, abierto, vencido, estaSemana, ...lect };
  });
  const leer_ = filas.filter((f) => f.estaSemana);
  const resumen = {
    total: filas.length,
    abiertos: filas.filter((f) => f.abierto).length,
    paraLeer: leer_.length,
    vencidos: filas.filter((f) => f.vencido).length,
    sinDatos: leer_.filter((f) => f.propuesta === 'sin_datos').length,
    sinLecturaFecha: filas.filter((f) => f.abierto && !f.e.lectura).length,
  };
  return { filas, resumen };
}

/** La línea de una frase para el resumen del lunes y el parte del orquestador. */
export function lineaResumen(r) {
  const { paraLeer, sinDatos, vencidos } = r.resumen;
  const base = `${paraLeer} ${paraLeer === 1 ? 'experimento para leer' : 'experimentos para leer'} esta semana, ${sinDatos} sin datos`;
  return vencidos ? `${base} (${vencidos} con la fecha ya vencida; detalle en content/experimentos.md)` : `${base} (detalle en content/experimentos.md)`;
}

const ETIQUETA = { gano: 'ganó', perdio: 'perdió', sin_datos: 'sin datos', repite: 'se repite', abierto: 'abierto' };

/** content/experimentos.md: corto, una tabla. */
export function reporteMarkdown(r, hoy) {
  const fila = (f) => {
    const cierre = f.abierto ? '' : ` (cerrado: ${f.e.estado === 'gano' ? 'ganó' : f.e.estado === 'perdio' ? 'perdió' : 'sin datos'})`;
    const que = (f.e.titulo ?? f.e.hipotesis ?? f.e.id).replace(/\|/g, '/').slice(0, 90);
    const dato = f.abierto ? (f.dato ?? f.falta ?? '').replace(/\|/g, '/').slice(0, 130) : (f.e.decision ?? '').replace(/\|/g, '/').slice(0, 130);
    return `| ${f.e.id} | ${f.e.area} | ${que}${cierre} | ${dmy(f.e.lectura)} | ${f.abierto ? ETIQUETA[f.propuesta] + (f.vencido || f.propuesta === 'sin_datos' ? '' : ' (adelanto, aún no vence)') : ETIQUETA[f.e.estado]} | ${dato} |`;
  };
  const cab = ['| Id | Área | Qué se prueba | Lectura | Propuesta | Dato o qué falta |', '|---|---|---|---|---|---|'];
  const orden = (a, b) => (a.e.lectura ?? '9999').localeCompare(b.e.lectura ?? '9999') || a.e.id.localeCompare(b.e.id);
  const semana = r.filas.filter((f) => f.estaSemana).sort(orden);
  const despues = r.filas.filter((f) => f.abierto && !f.estaSemana).sort(orden);
  const cerrados = r.filas.filter((f) => !f.abierto).sort(orden);
  return [
    `# Experimentos (${hoy})`,
    '',
    '> Lo escribe `node scripts/experimentos.mjs --reporte` desde `content/experimentos.json` (registro único). La propuesta es del evaluador:',
    '> la decisión escrita la deja quien cierra el experimento. Reglas: `.claude/agents/orquestador.md` y `daily-product-growth-engine`.',
    '',
    `**${lineaResumen(r)}.** Abiertos: ${r.resumen.abiertos} de ${r.resumen.total}.`,
    '',
    '## Para leer esta semana (o vencidos)',
    '',
    ...(semana.length ? [...cab, ...semana.map(fila)] : ['Ninguno.']),
    '',
    '## Abiertos más adelante',
    '',
    ...(despues.length ? [...cab, ...despues.map(fila)] : ['Ninguno.']),
    ...(cerrados.length ? ['', '## Cerrados', '', ...cab, ...cerrados.map(fila)] : []),
    '',
  ].join('\n');
}
