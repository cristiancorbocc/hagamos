// Versión visual del reporte diario, para el mail (dueño, 01/01/2027: «una visual más C-Level, con gráficos»).
// Gmail no muestra SVG ni estilos externos: los gráficos son tablas con color, sin imágenes ni archivos adjuntos.
// Función pura: recibe los mismos datos que armarReporte, más `dias` (sesiones de los últimos 14 días).

const C = { papel: '#f6f5f2', blanco: '#ffffff', tinta: '#121212', gris: '#5b5b5f', borde: '#e4e2dd', antes: '#96928a', marca: '#ff4a1c', pista: '#ebe9e4', bien: '#1b7f4b', mal: '#b3261e', malFondo: '#fce8e6' };
const LETRA = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

const num = (n) => Math.round(n).toLocaleString('es-AR');
const pct1 = (n) => n.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const cuantos = (n, uno, varios) => `${num(n)} ${Math.round(n) === 1 ? uno : varios}`;
const fecha = (iso, o) => new Date(`${iso}T12:00:00-03:00`).toLocaleDateString('es-AR', { ...o, timeZone: 'America/Argentina/Buenos_Aires' });
const mesDe = (iso) => fecha(iso, { month: 'long' });

/** Variación en % (null si antes era 0). */
const cambio = (a, p) => (p ? Math.round(((a - p) / p) * 100) : null);

/** Variación con flecha y color. Con `menosEsMejor` (posición en Google) se invierte el color, no la flecha. */
function delta(a, p, menosEsMejor = false) {
  const c = cambio(a, p);
  if (c === null) return `<span style="color:${C.gris}">${a ? 'nuevo' : 'sin cambios'}</span>`;
  if (c === 0) return `<span style="color:${C.gris}">= igual</span>`;
  const bien = menosEsMejor ? c < 0 : c > 0;
  return `<span style="color:${bien ? C.bien : C.mal};font-weight:600;white-space:nowrap">${c > 0 ? '▲ +' : '▼ '}${num(c)} %</span>`;
}

const tabla = (filas, estilo = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${estilo}">${filas}</table>`;
const seccion = (titulo, nota, cuerpo) =>
  `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.blanco};border:1px solid ${C.borde};border-radius:12px"><tr><td style="padding:18px 18px 16px">` +
  (titulo ? `<div style="${LETRA}font-size:16px;font-weight:700;color:${C.tinta}">${titulo}</div>` : '') +
  (nota ? `<div style="${LETRA}font-size:13px;color:${C.gris};padding-top:2px">${nota}</div>` : '') +
  `${cuerpo}</td></tr></table></td></tr>`;

const indicador = (nombre, valor, pie, ancho) =>
  `<td width="${ancho}" valign="top" style="${LETRA}padding:12px 8px 0 0"><div style="font-size:13px;color:${C.gris}">${nombre}</div>` +
  `<div style="font-size:28px;line-height:34px;font-weight:700;color:${C.tinta}">${valor}</div><div style="font-size:13px;line-height:18px;color:${C.gris}">${pie}</div></td>`;

/** Columnas por día: la semana en color, la anterior en gris. Números solo en ayer y en el máximo. */
function columnas(dias) {
  const max = Math.max(1, ...dias.map((d) => d.sesiones)), ALTO = 110;
  const pico = dias.findIndex((d) => d.sesiones === max);
  const barras = dias.map((d, i) => {
    const h = d.sesiones ? Math.max(3, Math.round((d.sesiones / max) * ALTO)) : 1;
    const rotulo = i === dias.length - 1 || i === pico ? num(d.sesiones) : '&nbsp;';
    return `<td valign="bottom" align="center" style="padding:0 2px;${LETRA}font-size:12px;font-weight:700;color:${C.tinta}" title="${fecha(d.fecha, { weekday: 'long', day: 'numeric' })}: ${num(d.sesiones)}">${rotulo}<div style="height:${h}px;font-size:0;line-height:0;background:${i >= dias.length - 7 ? C.marca : C.antes};border-radius:4px 4px 0 0">&nbsp;</div></td>`;
  });
  const pies = dias.map((d, i) => `<td align="center" style="${LETRA}font-size:11px;line-height:14px;color:${i === dias.length - 1 ? C.tinta : C.gris};${i === dias.length - 1 ? 'font-weight:700;' : ''}padding-top:5px;border-top:1px solid ${C.borde}">${fecha(d.fecha, { weekday: 'narrow' })}<br>${Number(d.fecha.slice(8))}</td>`);
  return tabla(`<tr>${barras.join('')}</tr><tr>${pies.join('')}</tr>`, 'table-layout:fixed;margin-top:14px;');
}

const barra = (v, max, color, alto = 10) => {
  const w = v ? Math.max(1, Math.round((v / Math.max(1, max)) * 100)) : 0;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${w ? `<td width="${w}%" style="height:${alto}px;font-size:0;line-height:0;background:${color};border-radius:0 4px 4px 0">&nbsp;</td>` : ''}${w < 100 ? `<td style="font-size:0;line-height:0">&nbsp;</td>` : ''}</tr></table>`;
};

/** Barras horizontales. Con `previo`, una segunda barra fina en gris. */
function barras(filas) {
  const max = Math.max(...filas.flatMap((f) => [f.actual, f.previo ?? 0]));
  return tabla(filas.map((f) =>
    `<tr><td width="34%" style="${LETRA}font-size:14px;line-height:18px;color:${C.tinta};padding:9px 8px 0 0;word-break:break-word">${esc(f.nombre)}</td>` +
    `<td style="padding:9px 0 0">${barra(f.actual, max, C.marca)}${f.previo === undefined ? '' : `<div style="height:2px;font-size:0;line-height:0">&nbsp;</div>${barra(f.previo, max, C.antes, 4)}`}</td>` +
    `<td width="27%" align="right" style="${LETRA}font-size:14px;line-height:18px;color:${C.tinta};padding:9px 0 0 8px"><b>${num(f.actual)}</b>${f.pie ? `<br><span style="font-size:12px;color:${C.gris}">${f.pie}</span>` : ''}</td></tr>`).join(''), 'margin-top:4px;');
}

const IAS = [[/chatgpt|openai/i, 'ChatGPT'], [/perplexity/i, 'Perplexity'], [/gemini|bard/i, 'Gemini'], [/copilot/i, 'Copilot'], [/claude/i, 'Claude']];
/** chatgpt.com y openai son lo mismo: se suman. */
export function juntarIas(fuentes) {
  const m = new Map();
  for (const f of fuentes) { const n = IAS.find(([r]) => r.test(f.fuente))?.[1] ?? f.fuente; m.set(n, (m.get(n) ?? 0) + f.sesiones); }
  return [...m].map(([nombre, actual]) => ({ nombre, actual })).sort((a, b) => b.actual - a.actual);
}

/** Hasta tres frases con lo que más cambió. Todo sale de los números: sin causas supuestas. */
export function loImportante(d) {
  const r = [];
  const dias = d.dias ?? [], ayer = dias.at(-1)?.sesiones ?? 0;
  if (dias.length >= 14 && ayer > 0) {
    const puesto = dias.filter((x) => x.sesiones > ayer).length + 1;
    if (puesto <= 3) r.push(puesto === 1 ? 'Fue el mejor día de las últimas dos semanas.' : `Fue el ${puesto === 2 ? 'segundo' : 'tercer'} mejor día de las últimas dos semanas.`);
  }
  const total = d.canales.reduce((s, c) => s + c.actual, 0);
  const sube = [...d.canales].sort((a, b) => b.actual - b.previo - (a.actual - a.previo))[0];
  if (total && sube && sube.actual > sube.previo) r.push(`Lo que más creció en la semana es <b>${esc(sube.canal)}</b>: ${cuantos(sube.actual - sube.previo, 'sesión', 'sesiones')} más. Es el ${num((sube.actual / total) * 100)} % del total.`);
  const baja = [...d.canales].sort((a, b) => a.actual - a.previo - (b.actual - b.previo))[0];
  if (baja && baja.previo - baja.actual >= 5) r.push(`Ojo con <b>${esc(baja.canal)}</b>: ${cuantos(baja.previo - baja.actual, 'sesión', 'sesiones')} menos que la semana anterior.`);
  else {
    const g = d.eventos.semana.guardar;
    if (g && (g.actual || g.previo)) r.push(`${cuantos(g.actual, 'plan guardado', 'planes guardados')} en la semana, contra ${num(g.previo)} en la anterior.`);
  }
  return r.slice(0, 3);
}

// Piezas que comparten el reporte diario y el semanal.
const LEYENDA = `<span style="color:${C.marca}">■</span> últimos 7 días &nbsp; <span style="color:${C.antes}">■</span> 7 anteriores`;
const cabecera = (cuando, titular) =>
  `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.tinta};border-radius:12px"><tr><td style="${LETRA}padding:20px 18px"><div style="font-size:13px;color:#ffffff"><span style="color:${C.marca};font-weight:700">Che, hagamos</span> &nbsp;${esc(cuando)}</div><div style="font-size:24px;line-height:30px;font-weight:700;color:#ffffff;padding-top:6px">${titular}</div></td></tr></table></td></tr>`;
const frases = (claves) => (claves.length ? `<div style="${LETRA}font-size:14px;line-height:21px;color:${C.tinta};border-top:1px solid ${C.borde};margin-top:14px;padding-top:12px">${claves.map((x) => `<div style="padding-bottom:4px">${x}</div>`).join('')}</div>` : '');
function meta(m, iso) {
  const falta = Math.max(0, m.objetivo - m.mes), av = (m.mes / m.objetivo) * 100;
  const pie = !falta ? '¡Meta cumplida!' : m.diasRestantes > 0 ? `Faltan ${num(falta)}: ${num(Math.ceil(falta / m.diasRestantes))} por día en los ${cuantos(m.diasRestantes, 'día que queda', 'días que quedan')}.` : `El mes cerró: faltaron ${cuantos(falta, 'sesión', 'sesiones')} para la meta.`;
  return seccion(`Meta de ${mesDe(iso)}`, `<b style="color:${C.tinta}">${num(m.mes)}</b> de ${num(m.objetivo)} sesiones (${pct1(av)} %)`, `<div style="background:${C.pista};border-radius:4px;margin:12px 0 8px">${barra(Math.min(av, 100), 100, C.marca, 14)}</div><div style="${LETRA}font-size:14px;color:${C.tinta}">${pie}</div>`);
}
function canales(lista) {
  const vivos = lista.filter((x) => x.actual || x.previo);
  return vivos.length ? seccion('De dónde vienen', `Sesiones. ${LEYENDA}`, barras(vivos.map((x) => ({ nombre: x.canal, actual: x.actual, previo: x.previo, pie: `${delta(x.actual, x.previo)}` })))) : '';
}
function google(g, o) {
  return seccion('Google', `${cuantos(o.actual, 'visita', 'visitas')} desde Google en 7 días &nbsp;${delta(o.actual, o.previo)}`, g
    ? tabla(`<tr>${indicador('Clics', num(g.actual.clics), delta(g.actual.clics, g.previo.clics), '33%')}${indicador('Apariciones', num(g.actual.impresiones), delta(g.actual.impresiones, g.previo.impresiones), '34%')}${indicador('Posición media', pct1(g.actual.posicion), `antes: ${g.previo.posicion ? pct1(g.previo.posicion) : '—'}<br>más bajo es mejor`, '33%')}</tr>`) +
      (g.consultas.length ? `<div style="${LETRA}font-size:14px;font-weight:700;color:${C.tinta};padding-top:16px">Búsquedas donde más aparecemos</div>${barras(g.consultas.map((q) => ({ nombre: q.query, actual: q.impresiones, pie: `puesto ${pct1(q.posicion)}<br>${cuantos(q.clics, 'clic', 'clics')}` })))}` : '') +
      `<div style="${LETRA}font-size:12px;color:${C.gris};padding-top:12px">Search Console, ${esc(g.rango.replace(/\d{4}-(\d\d)-(\d\d)/g, '$2/$1'))}. Llega con 2 o 3 días de atraso.</div>`
    : `<div style="${LETRA}font-size:14px;color:${C.gris};padding-top:10px">Search Console no respondió hoy.</div>`);
}
function inteligencias(geo) {
  const ias = juntarIas(geo.ia.fuentes);
  return seccion('Inteligencias artificiales', `${cuantos(geo.ia.actual, 'visita', 'visitas')} en 7 días &nbsp;${delta(geo.ia.actual, geo.ia.previo)}`, (ias.length ? barras(ias) : '') + `<div style="${LETRA}font-size:13px;color:${C.gris};padding-top:12px">Desde Bing, el buscador que usan ChatGPT y Copilot: ${num(geo.bing.actual)} ${delta(geo.bing.actual, geo.bing.previo)}</div>`);
}
function pagina(titulo, filas, claves, pie) {
  return `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title></head><body style="margin:0;padding:0;background:${C.papel}"><div style="display:none;max-height:0;overflow:hidden">${claves[0]?.replace(/<[^>]+>/g, '') ?? ''}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.papel}"><tr><td align="center" style="padding:14px 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px">${filas.join('')}<tr><td style="${LETRA}font-size:12px;line-height:17px;color:${C.gris};padding:4px 6px 16px">Solo personas en www.chehagamos.com, sin pruebas ni robots. ${pie}</td></tr></table></td></tr></table></body></html>`;
}

export function armarHtml(d) {
  const a = d.dia.actual, p = d.dia.previo, s = d.semana.actual, sp = d.semana.previo;
  const tasa = (x) => (x.sesiones ? (x.comprometidas / x.sesiones) * 100 : 0);
  const filas = [];
  const dif = cambio(a.sesiones, p.sesiones);
  const titular = `${cuantos(a.sesiones, 'sesión', 'sesiones')} ayer${dif === null ? '' : dif === 0 ? ', igual que anteayer' : `, ${num(Math.abs(dif))} % ${dif > 0 ? 'más' : 'menos'} que anteayer`}`;

  filas.push(cabecera(fecha(d.fecha, { weekday: 'long', day: 'numeric', month: 'long' }), titular));

  const c = d.controlAnunciante, marca = d.patrocinio ? esc(d.patrocinio.marca) : '';
  if (d.patrocinio && c?.problemas?.length) filas.push(`<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.malFondo};border-radius:12px"><tr><td style="${LETRA}font-size:14px;line-height:20px;color:${C.mal};padding:14px 18px"><b>❌ El reporte de ${marca} está frenado: los números no cierran.</b><br>${c.problemas.map(esc).join('<br>')}</td></tr></table></td></tr>`);

  const claves = loImportante(d);
  filas.push(seccion('', '', tabla(`<tr>${indicador('Sesiones', num(a.sesiones), `${delta(a.sesiones, p.sesiones)}<br>promedio: ${num(s.sesiones / 7)}`, '34%')}${indicador('Personas', num(a.usuarios), `${delta(a.usuarios, p.usuarios)}<br>anteayer: ${num(p.usuarios)}`, '33%')}${indicador('Con interacción', `${num(tasa(a))} %`, `anteayer: ${num(tasa(p))} %<br>7 días: ${num(tasa(s))} %`, '33%')}</tr>`, 'margin-top:-12px;') +
    frases(claves)));

  if (d.meta?.objetivo) filas.push(meta(d.meta, d.fecha));

  if (d.dias?.length) filas.push(seccion('Sesiones por día', `${num(s.sesiones)} en 7 días, contra ${num(sp.sesiones)} &nbsp;${delta(s.sesiones, sp.sesiones)}<br>${LEYENDA}`, columnas(d.dias)));
  if (d.canales.length) filas.push(canales(d.canales));

  const e = d.eventos;
  const accion = (id, nombre) => { const x = e.semana[id] ?? { actual: 0, previo: 0 }; return indicador(nombre, num(x.actual), `${delta(x.actual, x.previo)}<br>ayer: ${num(e.dia[id]?.actual ?? 0)}`, '33%'); };
  filas.push(seccion('Qué hicieron', 'Últimos 7 días contra los 7 anteriores', tabla(`<tr>${accion('guardar', 'Guardaron un plan')}${accion('compartir_whatsapp', 'Compartieron por WhatsApp')}${accion('agregar_pantalla_inicio', 'Pantalla de inicio')}</tr>`)));

  filas.push(google(d.seo.gsc, d.seo.organicas.semana));

  filas.push(inteligencias(d.geo));

  const plata = [];
  if (d.patrocinio) {
    const x = d.patrocinio, t = x.semana.vistas.actual ? `${pct1((x.semana.clicks.actual / x.semana.vistas.actual) * 100)} cada 100 visitas` : '';
    plata.push([`${marca} en Juegos`, x.semana.clicks, x.dia.clicks.actual, t]);
  }
  for (const x of d.partners ?? []) plata.push([esc(x.nombre), x.semana, x.dia.actual, x.donde.map((y) => `${esc(y.id)} (${num(y.clics)})`).join(', ')]);
  if (plata.length) filas.push(seccion('Anunciantes y partners', 'Clics en 7 días', tabla(plata.map(([n, v, ayer, det]) => `<tr><td style="${LETRA}font-size:14px;line-height:18px;color:${C.tinta};padding:10px 8px 0 0">${n}${det ? `<br><span style="font-size:12px;color:${C.gris}">${det}</span>` : ''}</td><td align="right" valign="top" style="${LETRA}font-size:14px;line-height:18px;color:${C.tinta};padding:10px 0 0"><b>${num(v.actual)}</b> ${delta(v.actual, v.previo)}<br><span style="font-size:12px;color:${C.gris}">ayer: ${num(ayer)}</span></td></tr>`).join('')) +
    (d.patrocinio && c?.lunes && !c.problemas?.length ? `<div style="${LETRA}font-size:13px;color:${C.bien};padding-top:12px">✅ Reporte de ${marca} (${esc(c.semana)}): los números cierran.</div>` : '')));

  if (d.planesNuevos) { const n = d.planesNuevos; filas.push(seccion('Planes nuevos en la guía', '', tabla(`<tr>${indicador('Agenda', num(n.agenda), '&nbsp;', '33%')}${indicador('Lugares', num(n.lugares), '&nbsp;', '34%')}${indicador('Escapadas', num(n.escapadas), '&nbsp;', '33%')}</tr>`))); }

  return pagina('Reporte diario', filas, claves, 'Sale todos los días a las 8 de Buenos Aires.');
}

/** Cada día contra el mismo día de la semana anterior: dos columnas juntas, con el número de esta semana. */
function paresPorDia(dias) {
  const max = Math.max(1, ...dias.flatMap((d) => [d.actual, d.previo])), ALTO = 110;
  const col = (v, color, rotulo) => `<td width="50%" valign="bottom" align="center" style="padding:0 1px;${LETRA}font-size:12px;font-weight:700;color:${C.tinta}">${rotulo}<div style="height:${v ? Math.max(3, Math.round((v / max) * ALTO)) : 1}px;font-size:0;line-height:0;background:${color};border-radius:4px 4px 0 0">&nbsp;</div></td>`;
  const grupos = dias.map((d) => `<td valign="bottom" style="padding:0 3px" title="${fecha(d.fecha, { weekday: 'long', day: 'numeric' })}: ${num(d.actual)}, contra ${num(d.previo)}">${tabla(`<tr>${col(d.previo, C.antes, '&nbsp;')}${col(d.actual, C.marca, num(d.actual))}</tr>`, 'table-layout:fixed;')}</td>`);
  const pies = dias.map((d) => `<td align="center" style="${LETRA}font-size:12px;line-height:15px;color:${C.gris};padding-top:5px;border-top:1px solid ${C.borde}">${fecha(d.fecha, { weekday: 'short' })}<br>${Number(d.fecha.slice(8))}</td>`);
  return tabla(`<tr>${grupos.join('')}</tr><tr>${pies.join('')}</tr>`, 'table-layout:fixed;margin-top:14px;');
}

/** Reporte semanal (dueño, 01/01/2027: el mismo diseño que el diario). Recibe lo mismo que armarReporteSemanal. */
export function armarHtmlSemanal(d) {
  const s = d.semana.actual, p = d.semana.previo, filas = [];
  const tasa = (x) => (x.sesiones ? (x.comprometidas / x.sesiones) * 100 : 0);
  const dif = cambio(s.sesiones, p.sesiones);
  const corta = (iso) => fecha(iso, { day: 'numeric', month: 'long' });
  const titular = `${cuantos(s.sesiones, 'sesión', 'sesiones')} en la semana${dif === null ? '' : dif === 0 ? ', igual que la anterior' : `, ${num(Math.abs(dif))} % ${dif > 0 ? 'más' : 'menos'} que la anterior`}`;
  filas.push(cabecera(`${corta(d.desde)} al ${corta(d.hasta)}`, titular));

  const mejor = [...d.dias].sort((a, b) => b.actual - a.actual)[0];
  const claves = [
    ...(mejor?.actual ? [`El mejor día fue el <b>${fecha(mejor.fecha, { weekday: 'long', day: 'numeric' })}</b>, con ${cuantos(mejor.actual, 'sesión', 'sesiones')}.`] : []),
    ...loImportante({ canales: d.canales, eventos: { semana: d.eventos } }),
  ].slice(0, 3);
  filas.push(seccion('', '', tabla(`<tr>${indicador('Sesiones', num(s.sesiones), `${delta(s.sesiones, p.sesiones)}<br>por día: ${num(s.sesiones / 7)}`, '34%')}${indicador('Personas', num(s.usuarios), `${delta(s.usuarios, p.usuarios)}<br>antes: ${num(p.usuarios)}`, '33%')}${indicador('Con interacción', `${num(tasa(s))} %`, `antes: ${num(tasa(p))} %`, '33%')}</tr>`, 'margin-top:-12px;') + frases(claves)));

  if (d.meta?.objetivo) filas.push(meta(d.meta, d.hasta));
  filas.push(seccion('Día por día', `Contra el mismo día de la semana anterior<br><span style="color:${C.antes}">■</span> semana anterior &nbsp; <span style="color:${C.marca}">■</span> esta semana`, paresPorDia(d.dias)));
  if (d.canales.length) filas.push(canales(d.canales));
  if (d.paginas.length) filas.push(seccion('Por dónde entran', 'Páginas donde empezaron más sesiones', barras(d.paginas.map((x) => ({ nombre: x.pagina.startsWith('/') ? x.pagina.slice(1).replaceAll('/', ' / ') : x.pagina.replace(' (/)', ''), actual: x.sesiones })))));
  const accion = (id, nombre) => { const x = d.eventos[id] ?? { actual: 0, previo: 0 }; return indicador(nombre, num(x.actual), `${delta(x.actual, x.previo)}<br>antes: ${num(x.previo)}`, '33%'); };
  filas.push(seccion('Qué hicieron', 'Contra los 7 días anteriores', tabla(`<tr>${accion('guardar', 'Guardaron un plan')}${accion('compartir_whatsapp', 'Compartieron por WhatsApp')}${accion('agregar_pantalla_inicio', 'Pantalla de inicio')}</tr>`)));
  filas.push(google(d.seo.gsc, d.seo.organicas));
  filas.push(inteligencias(d.geo));
  return pagina('Reporte semanal', filas, claves, 'Sale todos los lunes a la mañana.');
}
