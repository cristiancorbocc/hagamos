// Arma el texto del reporte diario (Markdown para un aviso de GitHub). Función pura: los números llegan armados desde
// scripts/reporte-diario.mjs, así se puede probar sin conectarse a Google.

const num = (n) => Math.round(n).toLocaleString('es-AR');
const plural = (n, uno, varios) => `${num(n)} ${Math.round(n) === 1 ? uno : varios}`;
const pct1 = (n) => n.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "+25 % (40 vs 32)"; si antes era 0, "nuevo". */
export function variacion(actual, previo) {
  if (!previo) return actual ? `nuevo (${num(actual)} vs 0)` : 'sin cambios (0 vs 0)';
  const pct = Math.round(((actual - previo) / previo) * 100);
  const flecha = pct > 0 ? '▲' : pct < 0 ? '▼' : '=';
  return `${flecha} ${pct > 0 ? '+' : ''}${pct} % (${num(actual)} vs ${num(previo)})`;
}

const fechaLarga = (iso) =>
  new Date(`${iso}T12:00:00-03:00`).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Argentina/Buenos_Aires' });

export const EVENTOS = [
  ['guardar', 'Guardar un plan'],
  ['compartir_whatsapp', 'Compartir por WhatsApp'],
  ['agregar_pantalla_inicio', 'Agregar a la pantalla de inicio'],
];

/**
 * @param {object} d
 * @param {string} d.fecha  día reportado (ayer), AAAA-MM-DD
 * @param {{actual: object, previo: object}} d.dia     { sesiones, comprometidas, usuarios }
 * @param {{actual: object, previo: object}} d.semana
 * @param {{dia: object, semana: object}} d.eventos      { guardar: {actual, previo}, ... }
 * @param {{canal: string, actual: number, previo: number}[]} d.canales  últimos 7 días
 * @param {object} d.seo   { organicas: {dia, semana}, gsc: null | {rango, actual, previo, consultas} }
 * @param {object} d.geo   { ia: {actual, previo, fuentes}, bing: {actual, previo} }
 * @param {{mes: number, objetivo: number, diasRestantes: number} | null} d.meta
 * @param {{total: number, agenda: number, lugares: number, escapadas: number} | null} [d.planesNuevos]  del día del reporte
 * @param {{marca: string, dia: object, semana: object} | null} [d.patrocinio]  { clicks, personas, vistas: {actual, previo} }
 * @param {{nombre: string, dia: object, semana: object, donde: {id: string, clics: number}[]}[]} [d.partners]  clics por partner
 */
export function armarReporte(d) {
  const l = [];
  l.push(`Reporte del **${fechaLarga(d.fecha)}** (${d.fecha}). Solo visitas reales de www.chehagamos.com: sin las pruebas automáticas.`);
  l.push('');
  l.push('## Sesiones');
  l.push('| | Ayer vs anteayer | Últimos 7 días vs 7 anteriores |');
  l.push('|---|---|---|');
  l.push(`| Sesiones | ${variacion(d.dia.actual.sesiones, d.dia.previo.sesiones)} | ${variacion(d.semana.actual.sesiones, d.semana.previo.sesiones)} |`);
  l.push(`| Sesiones con interacción | ${variacion(d.dia.actual.comprometidas, d.dia.previo.comprometidas)} | ${variacion(d.semana.actual.comprometidas, d.semana.previo.comprometidas)} |`);
  l.push(`| Personas | ${variacion(d.dia.actual.usuarios, d.dia.previo.usuarios)} | ${variacion(d.semana.actual.usuarios, d.semana.previo.usuarios)} |`);
  if (d.meta) {
    const falta = Math.max(0, d.meta.objetivo - d.meta.mes);
    const porDia = d.meta.diasRestantes > 0 ? Math.ceil(falta / d.meta.diasRestantes) : falta;
    l.push('');
    l.push(`**Meta del mes:** ${num(d.meta.mes)} de ${num(d.meta.objetivo)} sesiones (${pct1((d.meta.mes / d.meta.objetivo) * 100)} %). Para llegar hacen falta ${num(porDia)} por día.`);
  }
  // Planes nuevos del día del reporte (dueño, 15/12/2026), de lib/planes-nuevos.mjs.
  if (d.planesNuevos) {
    const p = d.planesNuevos;
    l.push('');
    l.push(`**Planes nuevos en la guía:** ${num(p.total)} (agenda ${num(p.agenda)} · lugares ${num(p.lugares)} · escapadas ${num(p.escapadas)}).`);
  }
  l.push('');
  l.push('## Acciones clave');
  l.push('| Evento | Ayer vs anteayer | Últimos 7 días vs 7 anteriores |');
  l.push('|---|---|---|');
  for (const [id, nombre] of EVENTOS) {
    const dia = d.eventos.dia[id] ?? { actual: 0, previo: 0 };
    const sem = d.eventos.semana[id] ?? { actual: 0, previo: 0 };
    l.push(`| ${nombre} | ${variacion(dia.actual, dia.previo)} | ${variacion(sem.actual, sem.previo)} |`);
  }
  // Patrocinio de /juegos (dueño, 16/12/2026): clicks en la tarjeta, personas y porcentaje sobre las visitas a la página. «Vistas» queda
  // para la tarjeta en pantalla, que es lo que recibe el anunciante (29/12/2026).
  if (d.patrocinio) {
    const p = d.patrocinio;
    const tasa = (x) => (x.vistas.actual ? `${pct1((x.clicks.actual / x.vistas.actual) * 100)} %` : '—');
    l.push('');
    l.push(`## Patrocinio en /juegos (${p.marca})`);
    l.push('| | Ayer vs anteayer | Últimos 7 días vs 7 anteriores |');
    l.push('|---|---|---|');
    l.push(`| Clicks en la tarjeta | ${variacion(p.dia.clicks.actual, p.dia.clicks.previo)} | ${variacion(p.semana.clicks.actual, p.semana.clicks.previo)} |`);
    l.push(`| Personas que tocaron | ${variacion(p.dia.personas.actual, p.dia.personas.previo)} | ${variacion(p.semana.personas.actual, p.semana.personas.previo)} |`);
    l.push(`| Visitas a /juegos | ${variacion(p.dia.vistas.actual, p.dia.vistas.previo)} | ${variacion(p.semana.vistas.actual, p.semana.vistas.previo)} |`);
    l.push(`| Clicks cada 100 visitas | ${tasa(p.dia)} | ${tasa(p.semana)} |`);
    // Control del reporte que recibe el anunciante: los lunes dice siempre cómo dio; otro día, solo si algo no cierra.
    const c = d.controlAnunciante;
    if (c?.problemas?.length) {
      l.push('');
      l.push(`**❌ El reporte de ${p.marca} está frenado: los números no cierran.** No sale hasta que se arregle.`);
      for (const x of c.problemas) l.push(`- ${x}`);
    } else if (c?.lunes) {
      l.push('');
      l.push(`**✅ Reporte de ${p.marca} (${c.semana}):** los números cierran entre sí y con Analytics.`);
    }
  }
  // Clics por partner (dueño, 28/12/2026: «que midamos el clic en cada uno de los partners»). Con cero también se ve.
  if (d.partners?.length) {
    l.push('');
    l.push('## Clics en partners');
    l.push('| Partner | Ayer vs anteayer | Últimos 7 días vs 7 anteriores | Dónde tocaron (7 días) |');
    l.push('|---|---|---|---|');
    for (const p of d.partners) {
      const donde = p.donde.map((x) => `${x.id} (${num(x.clics)})`).join(', ') || '—';
      l.push(`| ${p.nombre} | ${variacion(p.dia.actual, p.dia.previo)} | ${variacion(p.semana.actual, p.semana.previo)} | ${donde} |`);
    }
  }
  if (d.canales.length) {
    l.push('');
    l.push('## De dónde vienen (7 días)');
    l.push('| Canal | Sesiones vs 7 anteriores |');
    l.push('|---|---|');
    for (const c of d.canales) l.push(`| ${c.canal} | ${variacion(c.actual, c.previo)} |`);
  }
  l.push('');
  l.push('## SEO (Google)');
  l.push(`- Visitas desde Google: ayer ${variacion(d.seo.organicas.dia.actual, d.seo.organicas.dia.previo)}; 7 días ${variacion(d.seo.organicas.semana.actual, d.seo.organicas.semana.previo)}.`);
  if (d.seo.gsc) {
    const g = d.seo.gsc;
    l.push(`- Search Console (${g.rango}, llega con 2 o 3 días de atraso): clics ${variacion(g.actual.clics, g.previo.clics)}; apariciones ${variacion(g.actual.impresiones, g.previo.impresiones)}; posición promedio ${pct1(g.actual.posicion)} (antes ${g.previo.posicion ? pct1(g.previo.posicion) : '—'}; más bajo es mejor).`);
    if (g.consultas.length) {
      l.push('- Búsquedas donde más aparecemos:');
      for (const q of g.consultas) l.push(`  - "${q.query}": ${plural(q.impresiones, 'aparición', 'apariciones')}, posición ${pct1(q.posicion)}, ${plural(q.clics, 'clic', 'clics')}`);
    }
  } else {
    l.push('- Search Console no respondió hoy.');
  }
  l.push('');
  l.push('## GEO (inteligencias artificiales)');
  l.push(`- Visitas desde ChatGPT, Perplexity, Gemini, Copilot y Claude (7 días): ${variacion(d.geo.ia.actual, d.geo.ia.previo)}.`);
  if (d.geo.ia.fuentes.length) l.push(`  - ${d.geo.ia.fuentes.map((f) => `${f.fuente}: ${num(f.sesiones)}`).join(' · ')}`);
  l.push(`- Visitas desde Bing, el buscador que usan ChatGPT y Copilot (7 días): ${variacion(d.geo.bing.actual, d.geo.bing.previo)}.`);
  l.push('- Las citas en las respuestas de Copilot se ven en Bing Webmaster Tools → AI Performance (no tiene acceso automático).');
  l.push('');
  l.push('_Lo arma solo `scripts/reporte-diario.mjs` todos los días a las 8 de Buenos Aires._');
  return l.join('\n');
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const diaMes = (iso) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
const nombreDia = (iso) => DIAS[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const fechaCorta = (iso) => `${nombreDia(iso).slice(0, 3)} ${diaMes(iso)}`;

/** "del lunes 30/11 al domingo 6/12". */
export const rangoSemana = (desde, hasta) => `del ${nombreDia(desde)} ${diaMes(desde)} al ${nombreDia(hasta)} ${diaMes(hasta)}`;

/**
 * Reporte semanal: 7 días contra los 7 anteriores (los lunes, de lunes a domingo).
 * @param {object} d
 * @param {string} d.desde  primer día, AAAA-MM-DD
 * @param {string} d.hasta  último día, AAAA-MM-DD
 * @param {{actual: object, previo: object}} d.semana   { sesiones, comprometidas, usuarios }
 * @param {{fecha: string, actual: number, previo: number}[]} d.dias  cada día contra el mismo día de la semana anterior
 * @param {object} d.eventos   { guardar: {actual, previo}, ... }
 * @param {{canal: string, actual: number, previo: number}[]} d.canales
 * @param {{pagina: string, sesiones: number}[]} d.paginas  páginas de entrada más usadas
 * @param {object} d.seo   { organicas: {actual, previo}, gsc: null | {rango, actual, previo, consultas} }
 * @param {object} d.geo   { ia: {actual, previo, fuentes}, bing: {actual, previo} }
 * @param {{mes: number, objetivo: number, diasRestantes: number} | null} d.meta
 */
export function armarReporteSemanal(d) {
  const l = [];
  const fila = (nombre, a, p) => `| ${nombre} | ${variacion(a, p)} |`;
  l.push(`Semana **${rangoSemana(d.desde, d.hasta)}** contra los 7 días anteriores. Solo visitas reales de www.chehagamos.com: sin las pruebas automáticas.`);
  l.push('');
  l.push('## Sesiones');
  l.push('| | Estos 7 días vs los 7 anteriores |');
  l.push('|---|---|');
  l.push(fila('Sesiones', d.semana.actual.sesiones, d.semana.previo.sesiones));
  l.push(fila('Sesiones con interacción', d.semana.actual.comprometidas, d.semana.previo.comprometidas));
  l.push(fila('Personas', d.semana.actual.usuarios, d.semana.previo.usuarios));
  if (d.meta) {
    const falta = Math.max(0, d.meta.objetivo - d.meta.mes);
    const porDia = d.meta.diasRestantes > 0 ? Math.ceil(falta / d.meta.diasRestantes) : falta;
    l.push('');
    l.push(`**Meta del mes:** ${num(d.meta.mes)} de ${num(d.meta.objetivo)} sesiones (${pct1((d.meta.mes / d.meta.objetivo) * 100)} %). Para llegar hacen falta ${num(porDia)} por día.`);
  }
  l.push('');
  l.push('## Día por día');
  l.push('| Día | Sesiones vs el mismo día de la semana anterior |');
  l.push('|---|---|');
  for (const x of d.dias) l.push(fila(fechaCorta(x.fecha), x.actual, x.previo));
  const mejor = [...d.dias].sort((a, b) => b.actual - a.actual)[0];
  if (mejor?.actual) l.push('', `El mejor día fue el ${fechaLarga(mejor.fecha)}, con ${plural(mejor.actual, 'sesión', 'sesiones')}.`);
  l.push('');
  l.push('## Acciones clave');
  l.push('| Evento | Estos 7 días vs los 7 anteriores |');
  l.push('|---|---|');
  for (const [id, nombre] of EVENTOS) {
    const e = d.eventos[id] ?? { actual: 0, previo: 0 };
    l.push(fila(nombre, e.actual, e.previo));
  }
  if (d.canales.length) {
    l.push('');
    l.push('## De dónde vienen');
    l.push('| Canal | Estos 7 días vs los 7 anteriores |');
    l.push('|---|---|');
    for (const c of d.canales) l.push(fila(c.canal, c.actual, c.previo));
  }
  if (d.paginas.length) {
    l.push('');
    l.push('## Por dónde entran');
    for (const p of d.paginas) l.push(`- ${p.pagina}: ${plural(p.sesiones, 'sesión', 'sesiones')}`);
  }
  l.push('');
  l.push('## SEO (Google)');
  l.push(`- Visitas desde Google: ${variacion(d.seo.organicas.actual, d.seo.organicas.previo)}.`);
  if (d.seo.gsc) {
    const g = d.seo.gsc;
    l.push(`- Search Console (${g.rango}, llega con 2 o 3 días de atraso): clics ${variacion(g.actual.clics, g.previo.clics)}; apariciones ${variacion(g.actual.impresiones, g.previo.impresiones)}; posición promedio ${pct1(g.actual.posicion)} (antes ${g.previo.posicion ? pct1(g.previo.posicion) : '—'}; más bajo es mejor).`);
    if (g.consultas.length) {
      l.push('- Búsquedas donde más aparecemos:');
      for (const q of g.consultas) l.push(`  - "${q.query}": ${plural(q.impresiones, 'aparición', 'apariciones')}, posición ${pct1(q.posicion)}, ${plural(q.clics, 'clic', 'clics')}`);
    }
  } else {
    l.push('- Search Console no respondió hoy.');
  }
  l.push('');
  l.push('## GEO (inteligencias artificiales)');
  l.push(`- Visitas desde ChatGPT, Perplexity, Gemini, Copilot y Claude: ${variacion(d.geo.ia.actual, d.geo.ia.previo)}.`);
  if (d.geo.ia.fuentes.length) l.push(`  - ${d.geo.ia.fuentes.map((f) => `${f.fuente}: ${num(f.sesiones)}`).join(' · ')}`);
  l.push(`- Visitas desde Bing, el buscador que usan ChatGPT y Copilot: ${variacion(d.geo.bing.actual, d.geo.bing.previo)}.`);
  l.push('- Las citas en las respuestas de Copilot se ven en Bing Webmaster Tools → AI Performance (no tiene acceso automático).');
  l.push('');
  l.push('_Lo arma solo `scripts/reporte-semanal.mjs` todos los lunes a las 8:30 de Buenos Aires._');
  return l.join('\n');
}
