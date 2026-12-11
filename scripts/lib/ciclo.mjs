// Cierre automático de las pruebas del ciclo semanal (Loop de aprendizaje 5 → 7, 11/12/2026).
// Fuente de verdad: context/ciclo-semanal.json. Cada lunes, scripts/semanal.mjs llama a cerrarVencidas():
// lee el número de la prueba (tablero, Search Console o eventos de GA4), decide y deja el resultado con el dato.
// Nunca inventa: sin dato, la prueba queda abierta ("sin dato, se mira el lunes siguiente"). No aplica reglas solo:
// las anota como pendientes de aplicar en el doc o la skill que corresponda.
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const fmt = (x) => (num(x) == null ? 'sin dato' : x.toLocaleString('es-AR', { maximumFractionDigits: 1 }));
const dmy = (d) => `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
export const sumarDias = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Lee el número de la prueba. Devuelve { valor, impresiones?, detalle } o { valor: null, detalle } si falta. */
export function medir(p, { analytics = {}, tablero = null } = {}) {
  const m = p.metrica ?? {};
  // Un dato anterior al cambio no lo mide: GA4 tiene que haberse bajado después de aplicarlo y, en Search
  // Console, el rango tiene que terminar después.
  if (p.aplicada && m.tipo !== 'manual') {
    const bajado = String(analytics.generatedAt ?? '').slice(0, 10);
    if (!bajado || bajado <= p.aplicada) return { valor: null, detalle: `el dato de GA4 (${bajado || 'sin fecha'}) es anterior o igual a cuando se aplicó (${p.aplicada})` };
    const finGsc = String(analytics.searchConsole?.range ?? '').slice(-10);
    if (m.tipo === 'gsc_pagina' && !(finGsc > p.aplicada)) return { valor: null, detalle: `el rango de Search Console (${analytics.searchConsole?.range ?? 'sin dato'}) termina antes de que se aplicara (${p.aplicada})` };
  }
  if (m.tipo === 'tablero') {
    const x = tablero?.numeros?.find((k) => k.id === m.numero);
    return { valor: num(x?.actual), detalle: `${m.numero} (${x?.nombre ?? 'sin dato'})` };
  }
  if (m.tipo === 'gsc_pagina') {
    const fila = analytics.searchConsole?.pages?.find((f) => String(f.page).replace(/\/+$/, '').endsWith(m.ruta));
    if (!fila) return { valor: null, detalle: `Search Console no trae ${m.ruta}` };
    return { valor: num(fila.position), impresiones: num(fila.impressions), detalle: `Search Console ${analytics.searchConsole?.range ?? ''}`.trim() };
  }
  if (m.tipo === 'evento_ga4') {
    const e = analytics.events?.find((x) => x.eventName === m.evento);
    if (!Array.isArray(analytics.events)) return { valor: null, detalle: 'GA4 sin eventos' };
    return { valor: num(e?.eventCount) ?? 0, detalle: `GA4 ${m.evento}, últimos 28 días` };
  }
  return { valor: null, detalle: m.fuente ?? 'métrica manual: todavía sin cálculo automático' };
}

/** Veredicto: 'sin_dato' | 'se_queda' | 'se_repite' | 'descartada'. */
export function decidir(p, lectura, { maxRepeticiones = 1 } = {}) {
  const { valor, impresiones } = lectura;
  if (valor == null) return 'sin_dato';
  const u = p.umbral;
  const baja = u.dir === 'baja';
  const pasa = baja ? valor <= u.valor : valor >= u.valor;
  const okImpr = u.impresionesMin == null || (impresiones != null && impresiones >= u.impresionesMin);
  if (pasa && okImpr) return 'se_queda';
  const reps = p.repeticiones ?? 0;
  if (reps >= maxRepeticiones) return 'descartada';
  if (u.descarteBajo != null) return valor >= u.descarteBajo ? 'se_repite' : 'descartada';
  const base = num(p.base) ?? (baja ? null : 0);
  if (base == null) return 'descartada';
  const mejoro = baja ? valor < base : valor > base;
  return mejoro ? 'se_repite' : 'descartada';
}

const VERBO = { se_queda: 'SE QUEDA', se_repite: 'SE REPITE una semana más', descartada: 'SE DESCARTA' };
const operador = (u) => `${u.dir === 'baja' ? '≤' : '≥'} ${fmt(u.valor)}${u.impresionesMin ? ` con impresiones ≥ ${u.impresionesMin}` : ''}`;

/** Texto del resultado con el dato (una línea, sin "·" para no romper el formato de ciclo-semanal.md). */
export function textoResultado(p, lectura, veredicto, hoy) {
  const d = dmy(hoy);
  if (veredicto === 'sin_dato') return `pendiente (${d}: sin dato, se mira el lunes siguiente; ${lectura.detalle})`;
  const dato = `${fmt(lectura.valor)}${lectura.impresiones != null ? ` (impresiones ${fmt(lectura.impresiones)})` : ''}`;
  return `${VERBO[veredicto]} (${d}): dato ${dato} contra línea base ${fmt(p.base)} y umbral ${operador(p.umbral)}; fuente: ${lectura.detalle}`;
}

/**
 * Cierra las pruebas vencidas (cierre <= hoy, estado abierta). No toca el disco: devuelve las pruebas nuevas y los
 * cierres para que quien llama escriba md, learnings y pendientes.
 */
export function cerrarVencidas({ config, analytics, tablero, hoy }) {
  const cierres = [];
  const pruebas = config.pruebas.map((p) => {
    if (p.estado !== 'abierta' || !p.cierre || p.cierre > hoy) return p;
    const lectura = medir(p, { analytics, tablero });
    const veredicto = decidir(p, lectura, { maxRepeticiones: config.maxRepeticiones ?? 1 });
    const resultado = textoResultado(p, lectura, veredicto, hoy);
    const nueva = { ...p, ultimoResultado: resultado };
    if (veredicto === 'se_repite') {
      nueva.repeticiones = (p.repeticiones ?? 0) + 1;
      nueva.cierre = sumarDias(hoy, 7);
    } else if (veredicto === 'se_queda' || veredicto === 'descartada') {
      nueva.estado = veredicto;
      nueva.cerradaEl = hoy;
    } else {
      nueva.sinDatoDesde = p.sinDatoDesde ?? hoy;
      nueva.cierre = sumarDias(hoy, 7);
    }
    cierres.push({ id: p.id, numero: p.numero, veredicto, resultado, lectura, cierreNuevo: nueva.cierre, regla: veredicto === 'se_queda' ? p.reglaSiSeQueda : null });
    return nueva;
  });
  return { config: { ...config, pruebas }, cierres };
}

/** Reescribe la línea `- P<n> · … · cierre: X · resultado: Y` de context/ciclo-semanal.md con el cierre. */
export function aplicarEnMd(md, cierre) {
  const re = new RegExp(`^(- ${cierre.id} · .*?· cierre: )(\\d{4}-\\d{2}-\\d{2})( · resultado: ).*$`, 'm');
  if (!re.test(md)) return md;
  return md.replace(re, (_, a, cierreViejo, b) => `${a}${cierre.cierreNuevo ?? cierreViejo}${b}${cierre.resultado}`);
}

/** Línea para content/learnings-log.md. */
export const lineaLearnings = (c, hoy) => `- ${dmy(hoy)} · ciclo semanal (${c.id}${c.numero ? `, ${c.numero}` : ''}): ${c.resultado}`;

/** Anota la regla de una prueba que se queda, como pendiente de aplicar, en el doc o skill indicado (idempotente). */
export function anotarPendiente(contenido, cierre, hoy) {
  const marca = `[PENDIENTE DE APLICAR · ${cierre.id}]`;
  if (contenido.includes(marca)) return contenido;
  const linea = `- ${marca} ${dmy(hoy)}: ${cierre.regla.texto} (la aplica una sesión; la anotó scripts/semanal.mjs)`;
  return `${contenido.replace(/\s*$/, '')}\n\n${linea}\n`;
}

const IDEA = {
  N1: 'sumar el canal que más crece (Google o redes) con una sola variable y medir la semana',
  N2: 'mejorar posición o título de una página con impresiones y poca posición (content/seo/prioridades.md)',
  N3: 'cambiar una sola cosa del cierre o del destino del link en una red y mirar por-pieza.mjs',
  N4: 'sumar respuesta directa y datos citables a una página que las IAs ya mencionan (content/seo/citas-ias.md)',
  N5: 'cambiar el lugar o el texto del botón de compartir o guardar en una página con mucho tráfico',
};

/** Una propuesta por cada número del tablero por debajo de su meta y sin prueba abierta. No arranca nada. */
export function proponer(tablero, config) {
  const abiertas = new Set((config?.pruebas ?? []).filter((p) => p.estado === 'abierta').map((p) => p.numero));
  return (tablero?.numeros ?? [])
    .filter((x) => num(x.actual) != null && num(x.meta) != null && x.actual < x.meta && !abiertas.has(x.id))
    .map((x) => ({
      numero: x.id,
      texto: `${x.id} (${x.nombre}) está en ${fmt(x.actual)} de ${fmt(x.meta)} y no tiene prueba abierta. Propuesta de prueba: ${IDEA[x.id] ?? 'una sola variable con umbral'}; cierre a 2 semanas. Para arrancarla, sumala a context/ciclo-semanal.json y .md.`,
    }));
}

export function cierresMarkdown(cierres, propuestas) {
  return [
    ...cierres.map((c) => `- ${c.id}${c.numero ? ` (${c.numero})` : ''}: ${c.resultado}${c.regla ? ` Regla anotada como pendiente de aplicar en ${c.regla.archivo}.` : ''}`),
    ...propuestas.map((p) => `- Propuesta ${p.texto}`),
  ].join('\n');
}
