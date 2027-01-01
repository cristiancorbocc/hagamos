// Reporte de rendimiento para un anunciante (dueño, 20/12/2026). Docs: docs/PUBLICIDAD_REPORTES.md.
//
//   node scripts/anunciantes/reporte.mjs <anuncianteId> [--desde AAAA-MM-DD] [--hasta AAAA-MM-DD] [--demo] [--borrador] [--onepager]
//   --onepager (o "formato": "onepager" en el anunciantes.json privado): una página con espacios, vistas, clics y CTR,
//   sin SEO/GEO ni análisis (dueño, 20/12/2026: el envío semanal a Boardbuster). Sus números salen de la medición que deja
//   scripts/anunciantes/medir.mjs y pasan un control (dueño, 29/12/2026): si algo no cierra NO deja ningún archivo para
//   mandar, escribe <base>-FRENADO.txt con el motivo y sale con código 3.
//
// Trae los números de GA4 (solo personas, mismo filtro que el resto de los reportes), arma el HTML para el cuerpo del mail
// y el PDF, y los deja FUERA del repo (es público): C:\Users\ACER\HAGAMOS_privado\publicidad\reportes\<id>-<hasta>.*
// (o PUBLICIDAD_PRIVADO/reportes). Nunca manda nada: el .txt trae asunto y destinatario para crear el borrador de Gmail.
// Credenciales: GA_PROPERTY_ID y GA_SA_KEY, del entorno o de un .env.local (se busca hacia arriba desde la carpeta actual).
// --demo usa datos de juguete (sin red).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { accessToken, gaReport, gscQuery } from '../lib/ga.mjs';
import { SOLO_PERSONAS } from '../lib/ga-limpio.mjs';
import { CARPETA_MEDICION, filtroClics, filtroVistas, medir } from './medir.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { ANUNCIANTES, anunciantePorId } from '../../src/monetizacion/anunciantes.ts';
import { VISTAS_DESDE, armarOnePager, inicioMedicion, problemasDeMedicion, problemasDeSegundaLectura, problemasDelHtml } from '../../src/monetizacion/controlReporte.ts';
import {
  asuntoReporte, completarDias, diasEntre, esFecha, logoSvg, mtdDesde, periodoPorDefecto, renderHtml, renderOnePager, rutasARegex, semanasHasta, sumarDias,
} from '../../src/monetizacion/reporteAnunciante.ts';

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => {
  const i = args.indexOf(`--${n}`);
  return i > -1 ? args[i + 1] : undefined;
};
const id = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && ['desde', 'hasta', 'datos'].includes(args[i - 1].slice(2))));
const anunciante = id ? anunciantePorId(id) : undefined;
if (!anunciante) {
  console.log(`Uso: node scripts/anunciantes/reporte.mjs <anuncianteId> [--desde AAAA-MM-DD] [--hasta AAAA-MM-DD] [--demo] [--borrador]\nAnunciantes: ${ANUNCIANTES.map((a) => a.id).join(', ')}`);
  process.exit(1);
}

const hoy = fechaBA();
const privadoDir = process.env.PUBLICIDAD_PRIVADO || join(homedir(), 'HAGAMOS_privado', 'publicidad');
let privados = {};
try { privados = JSON.parse(readFileSync(join(privadoDir, 'anunciantes.json'), 'utf8'))[anunciante.id] ?? {}; } catch { /* sin archivo privado: el .txt dice que falta el destinatario */ }
const onepager = flag('onepager') || privados.formato === 'onepager';
// One-pager semanal: los 7 días que terminan ayer (el lunes, de lunes a domingo).
const semanaDesde = sumarDias(hoy, -7);
const medidoDesde = inicioMedicion(anunciante);
const porDefecto = onepager ? { desde: semanaDesde < medidoDesde ? medidoDesde : semanaDesde, hasta: sumarDias(hoy, -1) } : periodoPorDefecto(anunciante, hoy);
const desde = opt('desde') ?? porDefecto.desde;
const hasta = opt('hasta') ?? porDefecto.hasta;
if (!esFecha(desde) || !esFecha(hasta) || desde > hasta) {
  console.log('Fechas inválidas: usá AAAA-MM-DD y que --desde no sea posterior a --hasta.');
  process.exit(1);
}
if (onepager && desde < medidoDesde) {
  console.log(`El one-pager cuenta vistas de la tarjeta, que se miden desde el ${medidoDesde}: usá --desde ${medidoDesde} o posterior.`);
  process.exit(1);
}
if (opt('datos') && !onepager) {
  console.log('--datos es la segunda lectura del one-pager: usalo con --onepager.');
  process.exit(1);
}
if (hasta >= hoy && !flag('demo')) console.log(`::warning::El período llega a hoy (${hoy}): GA4 tarda en completar el día; mejor terminar ayer.`);

// ---- credenciales ----
function cargarEnvLocal() {
  for (let dir = resolve(process.cwd()); ; dir = dirname(dir)) {
    const f = join(dir, '.env.local');
    if (existsSync(f)) {
      for (const linea of readFileSync(f, 'utf8').split(/\r?\n/)) {
        const m = /^\s*(GA_PROPERTY_ID|GA_SA_KEY)\s*=\s*(.*)\s*$/.exec(linea);
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
      }
      return;
    }
    if (dirname(dir) === dir) return;
  }
}

// ---- datos ----
function credenciales() {
  cargarEnvLocal();
  const property = process.env.GA_PROPERTY_ID?.trim();
  const key = process.env.GA_SA_KEY?.trim();
  return property && key ? { property, key } : null;
}

/** Reporte largo (sin --onepager): visitas a las páginas donde está la pieza, personas y canales. */
async function datosGA() {
  const cred = credenciales();
  if (!cred) {
    console.log('Faltan GA_PROPERTY_ID y GA_SA_KEY (entorno o .env.local). Probá con --demo para ver el formato.');
    process.exit(2);
  }
  const { property } = cred;
  const token = await accessToken(cred.key);
  const rango = [{ startDate: desde, endDate: hasta }];
  const enRutas = { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'FULL_REGEXP', value: rutasARegex(anunciante.rutas) } } };
  const conLimpio = (...extra) => ({ andGroup: { expressions: [...SOLO_PERSONAS.andGroup.expressions, ...extra] } });
  const ga = (body) => gaReport(token, property, { dateRanges: rango, ...body });
  const [vistasDia, personas, clicsDia, canales, dispositivos] = await Promise.all([
    ga({ dimensions: [{ name: 'date' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }], dimensionFilter: conLimpio(enRutas), limit: 400 }),
    ga({ metrics: [{ name: 'activeUsers' }], dimensionFilter: conLimpio(enRutas) }),
    ga({ dimensions: [{ name: 'date' }], metrics: [{ name: 'eventCount' }], dimensionFilter: filtroClics(anunciante), limit: 400 }),
    ga({ dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], dimensionFilter: conLimpio(enRutas), limit: 20 }),
    ga({ dimensions: [{ name: 'deviceCategory' }], metrics: [{ name: 'activeUsers' }], dimensionFilter: conLimpio(enRutas), limit: 10 }),
  ]);
  const f = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  const clics = new Map(clicsDia.map((r) => [f(r.date), r.eventCount]));
  const porDia = completarDias(desde, hasta, vistasDia.map((r) => ({ fecha: f(r.date), vistas: r.screenPageViews, personas: r.activeUsers, clics: clics.get(f(r.date)) ?? 0 })));
  // Clics de días sin vistas (raro) no se pierden.
  for (const [fecha, n] of clics) {
    const d = porDia.find((x) => x.fecha === fecha);
    if (d && d.clics === 0) d.clics = n;
  }
  // Guías del rubro en Google (Search Console). Si falla, el reporte sale igual sin esa parte.
  const enGoogle = [];
  for (const g of anunciante.guias ?? []) {
    try {
      const filas = await gscQuery(token, {
        startDate: desde, endDate: hasta, dimensions: ['page'], rowLimit: 5,
        dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'contains', expression: g.ruta }] }],
      });
      const r = filas;
      const impresiones = r.reduce((s, x) => s + (x.impressions ?? 0), 0);
      const clicsG = r.reduce((s, x) => s + (x.clicks ?? 0), 0);
      const posicion = impresiones ? r.reduce((s, x) => s + (x.position ?? 0) * (x.impressions ?? 0), 0) / impresiones : null;
      enGoogle.push({ titulo: g.titulo, ruta: g.ruta, busqueda: g.busqueda, impresiones, clics: clicsG, posicion });
    } catch (e) {
      console.log(`Search Console no respondió para ${g.ruta}: ${e.message.slice(0, 120)}`);
    }
  }
  return {
    desde, hasta, porDia, enGoogle,
    personas: personas[0]?.activeUsers ?? 0,
    canales: canales.map((r) => ({ nombre: r.sessionDefaultChannelGroup, sesiones: r.sessions })),
    dispositivos: dispositivos.map((r) => ({ nombre: r.deviceCategory, personas: r.activeUsers })),
  };
}

/** Datos de juguete: se ven los 3 números y todo el diseño, nunca se mandan. */
function datosDemo() {
  const dias = diasEntre(desde, hasta);
  const porDia = Array.from({ length: dias }, (_, i) => {
    const v = [3, 0, 7, 12, 5, 18, 9, 0, 4, 22, 14][i % 11];
    return { fecha: sumarDias(desde, i), vistas: v, personas: Math.ceil(v * 0.8), clics: v > 10 ? 1 : 0 };
  });
  return {
    desde, hasta, porDia, personas: Math.max(1, Math.round(porDia.reduce((s, x) => s + x.vistas, 0) * 0.7)),
    canales: [{ nombre: 'Direct', sesiones: 21 }, { nombre: 'Organic Search', sesiones: 14 }, { nombre: 'Social', sesiones: 9 }],
    dispositivos: [{ nombre: 'mobile', personas: 31 }, { nombre: 'desktop', personas: 12 }],
    enGoogle: (anunciante.guias ?? []).map((g) => ({ ...g, impresiones: 120, clics: 4, posicion: 14.3 })),
  };
}

/** Medición de juguete para --demo: pasa por el mismo control que la real. */
function medicionDemo() {
  const lugares = anunciante.ubicaciones ?? [];
  const filas = [];
  for (let f = medidoDesde, i = 0; f <= hasta; f = sumarDias(f, 1), i++)
    lugares.forEach((u, j) => {
      const vistas = [3, 0, 7, 12, 5, 18, 9, 0, 4, 22, 14][(i + 2 * j) % 11];
      if (!u.desde || f >= u.desde) filas.push({ fecha: f, ubicacion: u.id, vistas, clics: vistas > 10 ? 1 : 0 });
    });
  const junto = (xs) => xs.reduce((s, x) => ({ vistas: s.vistas + x.vistas, clics: s.clics + x.clics }), { vistas: 0, clics: 0 });
  const porDia = [...new Set(filas.map((x) => x.fecha))].map((fecha) => ({ fecha, ...junto(filas.filter((x) => x.fecha === fecha)) }));
  return { anunciante: anunciante.id, generado: sumarDias(hasta, 1), desde: medidoDesde, hasta, filas, porDia, total: junto(filas) };
}

/**
 * La medición real: directo de Analytics si está la clave; si no (la compu del dueño no la tiene, vive solo en GitHub),
 * la que dejó «Analytics diario» en main. Se baja de GitHub porque la copia de la compu puede ser vieja.
 */
async function traerMedicion() {
  const cred = credenciales();
  if (cred) {
    const token = await accessToken(cred.key);
    return medir(anunciante, (body) => gaReport(token, cred.property, body), hoy);
  }
  const ruta = `${CARPETA_MEDICION}/${anunciante.id}.json`;
  const leidas = [];
  try {
    const res = await fetch(`https://raw.githubusercontent.com/cristiancorbocc/hagamos/main/${ruta}`, { signal: AbortSignal.timeout(15000) });
    if (res.ok) leidas.push(await res.json());
  } catch { /* sin red: queda la copia local, y si es vieja el control la frena */ }
  try { leidas.push(JSON.parse(readFileSync(ruta, 'utf8'))); } catch { /* sin copia local */ }
  return leidas.sort((x, y) => String(y.generado).localeCompare(String(x.generado)))[0] ?? null;
}

/**
 * `--plan` dice qué consultar con el conector de Analytics; `--datos <archivo.json>` trae lo que volvió:
 * { "ubicaciones": { "<id>": { "vistas": n, "clics": n } } }. Es la SEGUNDA LECTURA de la semana: se compara con la
 * medición y, si no da igual, el reporte se frena. No se usa para escribir ningún número (el mes y las semanas salen de
 * la medición: si el archivo los trae, se ignoran). `periodo.vistas`, `mtd` y `semanas` siguen en el plan porque la tarea de
 * los lunes de la compu del dueño (`che-hagamos-reporte-boardbuster`) los lee con esos nombres.
 */
function planConsultas() {
  const semanas = semanasHasta(medidoDesde, hasta);
  return {
    periodo: { desde, hasta, vistas: `evento anuncio_visible, item_id = ${anunciante.marca}, contado por customEvent:label` },
    vistas: { evento: 'anuncio_visible', filtro: filtroVistas(anunciante), metrica: 'eventCount', porDimension: 'customEvent:label (id de la ubicación)' },
    clics: { evento: anunciante.clic.evento, filtro: filtroClics(anunciante), metrica: 'eventCount', porDimension: 'customEvent:label (id de la ubicación)' },
    ubicaciones: (anunciante.ubicaciones ?? []).map((u, i) => ({ id: u.id, nombre: u.nombre, regexRutas: rutasARegex(u.rutas), clicsSinLabelCuentanAca: i === 0 })),
    mtd: { desde: mtdDesde(medidoDesde, hasta), hasta, vistas: 'anuncio_visible (item_id = marca); se ignora: sale de la medición', regexRutas: rutasARegex(anunciante.rutas) },
    semanas: semanas.map((w) => ({ ...w, vistas: 'se ignora: sale de la medición' })),
    filtroSoloPersonas: SOLO_PERSONAS,
    formato: { ubicaciones: Object.fromEntries((anunciante.ubicaciones ?? []).map((u) => [u.id, { vistas: 'número, 0 si no hay filas', clics: 'número, 0 si no hay filas' }])) },
    nota: `Contar solo vistas de la tarjeta (anuncio_visible), nunca visitas a las páginas. Hay dato desde el ${VISTAS_DESDE}.`,
  };
}
if (flag('plan')) {
  console.log(JSON.stringify(planConsultas(), null, 2));
  process.exit(0);
}

// ---- salida (fuera del repo) ----
const carpeta = join(privadoDir, 'reportes');
mkdirSync(carpeta, { recursive: true });

const base = join(carpeta, `${anunciante.id}-${hasta}${onepager ? '-semanal' : ''}${flag('demo') ? '-demo' : ''}`);
const logoPng = join(carpeta, 'logo-che-hagamos.png');

// ---- control (one-pager) ----
/** Algo no cierra: no queda ningún archivo que se pueda mandar, ni de una corrida anterior del mismo período. */
function frenar(problemas) {
  for (const x of ['.html', '-correo.html', '.pdf', '.txt', '.json']) rmSync(`${base}${x}`, { force: true });
  const texto = [`REPORTE FRENADO: NO ENVIAR. ${anunciante.marca}, del ${desde} al ${hasta}.`, 'Los números no cierran:', ...problemas.map((x) => `- ${x}`), '', 'Qué hacer: correr «Analytics diario» en GitHub (Actions), esperar que termine y armar el reporte una vez más. Si se frena de nuevo, avisarle al dueño con este motivo. No armarlo a mano ni cambiar números.'].join('\n');
  writeFileSync(`${base}-FRENADO.txt`, `${texto}\n`);
  console.log(`::error::${texto}`);
  process.exit(3);
}
/** Lo que se armó para la semana anterior, para decir si Analytics la corrigió después. */
function ajusteDeLaAnterior(d) {
  const previa = d.semanas?.at(-2);
  if (!previa) return undefined;
  try {
    const antes = JSON.parse(readFileSync(join(carpeta, `${anunciante.id}-${previa.hasta}-semanal.json`), 'utf8'));
    return antes.desde === previa.desde && antes.vistas !== previa.vistas ? { desde: previa.desde, hasta: previa.hasta, antes: antes.vistas, ahora: previa.vistas } : undefined;
  } catch { return undefined; }
}

let datos;
if (onepager) {
  let medicion = null;
  try { medicion = flag('demo') ? medicionDemo() : await traerMedicion(); } catch (e) { frenar([`Analytics no contestó (${String(e.message).slice(0, 120)})`]); }
  if (!medicion) frenar(['no está la medición de Analytics (la deja el robot «Analytics diario» a las 04:30)']);
  const problemas = problemasDeMedicion(medicion, anunciante, desde, hasta);
  if (problemas.length) frenar(problemas);
  datos = armarOnePager(medicion, anunciante, desde, hasta);
  if (opt('datos')) {
    let lectura;
    try { lectura = JSON.parse(readFileSync(opt('datos'), 'utf8')).ubicaciones; } catch { frenar(['no se pudo leer el archivo de la segunda lectura']); }
    const p = problemasDeSegundaLectura(datos, anunciante, lectura);
    if (p.length) frenar(p);
  }
  if (!flag('demo')) datos.ajuste = ajusteDeLaAnterior(datos);
  // El mail (cid:) y el PDF dibujan el gráfico distinto: se controlan los dos.
  const p = ['cid:logo', 'data:'].flatMap((logoSrc) => problemasDelHtml(renderOnePager(datos, anunciante, { logoSrc, generado: hoy }), medicion, datos));
  if (p.length) frenar(p);
  rmSync(`${base}-FRENADO.txt`, { force: true });
} else datos = flag('demo') ? datosDemo() : await datosGA();

const html = (logoSrc) => (onepager ? renderOnePager : renderHtml)(datos, anunciante, { logoSrc, generado: hoy });

let chromium = null;
try { ({ chromium } = await import('playwright')); } catch { /* sin playwright: solo HTML */ }
let pdfOk = false;
let dataUri = '';
if (chromium) {
  try {
    const nav = await chromium.launch();
    const pg = await nav.newPage({ viewport: { width: 520, height: 120 }, deviceScaleFactor: 3 });
    await pg.setContent(`<body style="margin:0;background:#fff">${logoSvg(40)}</body>`);
    const png = await pg.locator('svg').screenshot({ type: 'png' });
    writeFileSync(logoPng, png);
    dataUri = `data:image/png;base64,${png.toString('base64')}`;
    writeFileSync(`${base}.html`, html(dataUri));
    await pg.setViewportSize({ width: 800, height: 1000 });
    await pg.setContent(html(dataUri), { waitUntil: 'load' });
    // El one-pager entra en una hoja A4 (1.045 px útiles de alto): se achica lo justo para no cortar una tabla al medio.
    const altoHoja = await pg.locator('body').evaluate((b) => b.scrollHeight);
    const escala = onepager ? Math.max(0.7, Math.min(0.9, Math.floor((1040 / altoHoja) * 1000) / 1000)) : 0.9;
    await pg.pdf({ path: `${base}.pdf`, format: 'A4', printBackground: true, scale: escala, margin: { top: '10mm', bottom: '10mm', left: '8mm', right: '8mm' } });
    pdfOk = true;
    await nav.close();
  } catch (e) {
    console.log(`::warning::Sin PDF (${String(e.message).split('\n')[0]}). Instalá Chromium con: npx playwright install chromium`);
  }
}
if (!dataUri) {
  const svg = logoSvg(40);
  writeFileSync(`${base}.html`, html(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`));
}
// Para el cuerpo del mail: el logo va como adjunto inline (cid:logo), no como data URI (Gmail lo bloquea).
writeFileSync(`${base}-correo.html`, html('cid:logo'));

if (onepager) writeFileSync(`${base}.json`, `${JSON.stringify({ desde, hasta, vistas: datos.semanas.at(-1).vistas, clics: datos.porUbicacion.reduce((s, u) => s + u.clics, 0) })}\n`);

const para = privados.contacto?.email ? `${privados.contacto.nombre ? `${privados.contacto.nombre} ` : ''}<${privados.contacto.email}>` : '(FALTA: cargarlo en anunciantes.json, carpeta privada)';
writeFileSync(
  `${base}.txt`,
  [
    flag('demo') ? 'DATOS DE JUGUETE: NO ENVIAR.' : 'BORRADOR: el dueño aprueba el primer envío de cada anunciante.',
    `Para: ${para}`,
    privados.cc?.length ? `Cc: ${privados.cc.join(', ')}` : 'Cc: (ninguno)',
    `Asunto: ${onepager ? `${anunciante.marca} en Che, hagamos · semana del ${datos.desde.slice(8)}/${datos.desde.slice(5, 7)} al ${datos.hasta.slice(8)}/${datos.hasta.slice(5, 7)}` : asuntoReporte(anunciante, datos)}`,
    `Cuerpo (HTML): ${base}-correo.html  (logo inline: ${logoPng} como cid:logo)`,
    `Adjunto: ${pdfOk ? `${base}.pdf` : '(sin PDF: falta Chromium)'}`,
    `Saludo sugerido: ${privados.saludo ?? 'Hola:'}`,
    '',
    'Cómo crear el borrador (Gmail de chehagamos@gmail.com): sesión de Claude con el conector de Gmail -> create_draft con el cuerpo HTML y el adjunto; o abrir el .html en el navegador, copiar todo y pegarlo en un mail nuevo.',
    'Este script NUNCA envía.',
  ].join('\n'),
);

console.log(`Reporte de ${anunciante.marca}: ${desde} al ${hasta}${flag('demo') ? ' (DEMO)' : ''}`);
console.log(`  ${base}.html\n  ${base}-correo.html\n  ${pdfOk ? `${base}.pdf` : '(sin PDF)'}\n  ${base}.txt`);
if (onepager) console.log('  Control: los números cierran entre sí y con Analytics.');
if (flag('borrador')) console.log('  --borrador: en este repo no hay una vía propia para crear borradores de Gmail; quedó el .txt con asunto y destinatario para crearlo con el conector de Gmail.');
