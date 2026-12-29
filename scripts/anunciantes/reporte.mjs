// Reporte de rendimiento para un anunciante (dueño, 20/12/2026). Docs: docs/PUBLICIDAD_REPORTES.md.
//
//   node scripts/anunciantes/reporte.mjs <anuncianteId> [--desde AAAA-MM-DD] [--hasta AAAA-MM-DD] [--demo] [--borrador] [--onepager]
//   --onepager (o "formato": "onepager" en el anunciantes.json privado): una página con espacios, vistas, clics y CTR,
//   sin SEO/GEO ni análisis (dueño, 20/12/2026: el envío semanal a Boardbuster).
//
// Trae los números de GA4 (solo personas, mismo filtro que el resto de los reportes), arma el HTML para el cuerpo del mail
// y el PDF, y los deja FUERA del repo (es público): C:\Users\ACER\HAGAMOS_privado\publicidad\reportes\<id>-<hasta>.*
// (o PUBLICIDAD_PRIVADO/reportes). Nunca manda nada: el .txt trae asunto y destinatario para crear el borrador de Gmail.
// Credenciales: GA_PROPERTY_ID y GA_SA_KEY, del entorno o de un .env.local (se busca hacia arriba desde la carpeta actual).
// --demo usa datos de juguete (sin red).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { accessToken, gaReport, gscQuery } from '../lib/ga.mjs';
import { SOLO_PERSONAS } from '../lib/ga-limpio.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { ANUNCIANTES, anunciantePorId } from '../../src/monetizacion/anunciantes.ts';
import {
  asuntoReporte, completarDias, diasEntre, esFecha, logoSvg, mtdDesde, periodoPorDefecto, renderHtml, renderOnePager, rutasARegex, semanasHasta, sumarDias, tramosDeRutas,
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

const VISIBLES_DESDE = '2026-12-21';
const hoy = fechaBA();
const privadoDir = process.env.PUBLICIDAD_PRIVADO || join(homedir(), 'HAGAMOS_privado', 'publicidad');
let privados = {};
try { privados = JSON.parse(readFileSync(join(privadoDir, 'anunciantes.json'), 'utf8'))[anunciante.id] ?? {}; } catch { /* sin archivo privado: el .txt dice que falta el destinatario */ }
const onepager = flag('onepager') || privados.formato === 'onepager';
// One-pager semanal: los 7 días que terminan ayer (el lunes, de lunes a domingo).
const semanaDesde = sumarDias(hoy, -7);
const porDefecto = onepager ? { desde: semanaDesde < anunciante.inicio ? anunciante.inicio : semanaDesde, hasta: sumarDias(hoy, -1) } : periodoPorDefecto(anunciante, hoy);
const desde = opt('desde') ?? porDefecto.desde;
const hasta = opt('hasta') ?? porDefecto.hasta;
if (!esFecha(desde) || !esFecha(hasta) || desde > hasta) {
  console.log('Fechas inválidas: usá AAAA-MM-DD y que --desde no sea posterior a --hasta.');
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
async function datosGA() {
  cargarEnvLocal();
  const property = process.env.GA_PROPERTY_ID?.trim();
  const key = process.env.GA_SA_KEY?.trim();
  if (!property || !key) {
    console.log('Faltan GA_PROPERTY_ID y GA_SA_KEY (entorno o .env.local). Probá con --demo para ver el formato.');
    process.exit(2);
  }
  const token = await accessToken(key);
  const rango = [{ startDate: desde, endDate: hasta }];
  // Cada ubicación cuenta desde el día en que se puso la tarjeta (tramosDeRutas), nunca las visitas de antes.
  const filtroRutas = (a, b) => {
    const ruta = (rutas) => ({ filter: { fieldName: 'pagePath', stringFilter: { matchType: 'FULL_REGEXP', value: rutasARegex(rutas) } } });
    const tramos = tramosDeRutas(anunciante, a, b);
    if (tramos.length === 1) return ruta(tramos[0].rutas);
    return { orGroup: { expressions: tramos.map((t) => ({ andGroup: { expressions: [
      ruta(t.rutas),
      { filter: { fieldName: 'date', inListFilter: { values: completarDias(t.desde, t.hasta, []).map((d) => d.fecha.replaceAll('-', '')) } } },
    ] } })) } };
  };
  const enRutas = filtroRutas(desde, hasta);
  const conLimpio = (...extra) => ({ andGroup: { expressions: [...SOLO_PERSONAS.andGroup.expressions, ...extra] } });
  const clic = [
    { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: anunciante.clic.evento } } },
    ...(anunciante.clic.contentType ? [{ filter: { fieldName: 'customEvent:content_type', stringFilter: { matchType: 'EXACT', value: anunciante.clic.contentType } } }] : []),
  ];
  const ga = (body) => gaReport(token, property, { dateRanges: rango, ...body });
  const [vistasDia, personas, clicsDia, canales, dispositivos, vistasRuta, clicsLabel, visiblesLabel] = await Promise.all([
    ga({ dimensions: [{ name: 'date' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }], dimensionFilter: conLimpio(enRutas), limit: 400 }),
    ga({ metrics: [{ name: 'activeUsers' }], dimensionFilter: conLimpio(enRutas) }),
    ga({ dimensions: [{ name: 'date' }], metrics: [{ name: 'eventCount' }], dimensionFilter: conLimpio(...clic), limit: 400 }),
    ga({ dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], dimensionFilter: conLimpio(enRutas), limit: 20 }),
    ga({ dimensions: [{ name: 'deviceCategory' }], metrics: [{ name: 'activeUsers' }], dimensionFilter: conLimpio(enRutas), limit: 10 }),
    ga({ dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }], dimensionFilter: conLimpio(enRutas), limit: 200 }),
    ga({ dimensions: [{ name: 'customEvent:label' }], metrics: [{ name: 'eventCount' }], dimensionFilter: conLimpio(...clic), limit: 20 }),
    // Vistas reales de la tarjeta (anuncio_visible, ≥50 % 1 s), medidas desde el 20/12/2026 por ubicación.
    ga({ dimensions: [{ name: 'customEvent:label' }], metrics: [{ name: 'eventCount' }], limit: 20, dimensionFilter: conLimpio(
      { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'anuncio_visible' } } },
      { filter: { fieldName: 'customEvent:item_id', stringFilter: { matchType: 'EXACT', value: anunciante.marca } } },
    ) }),
  ]);
  // Las vistas visibles valen si cubren todo el período (la medición arrancó la noche del 20/12/2026).
  const vistasTipo = desde >= VISIBLES_DESDE ? 'visibles' : 'paginas';
  // Por ubicación: vistas de sus rutas y clics con su label (los clics sin label son de antes del 20/12: Juegos).
  const porUbicacion = (anunciante.ubicaciones ?? []).map((u, i) => {
    const re = new RegExp(rutasARegex(u.rutas));
    const vistas = vistasTipo === 'visibles'
      ? visiblesLabel.filter((r) => r['customEvent:label'] === u.id).reduce((sum, r) => sum + r.eventCount, 0)
      : vistasRuta.filter((r) => re.test(r.pagePath)).reduce((sum, r) => sum + r.screenPageViews, 0);
    const clicsU = clicsLabel
      .filter((r) => r['customEvent:label'] === u.id || (i === 0 && (!r['customEvent:label'] || r['customEvent:label'] === '(not set)')))
      .reduce((sum, r) => sum + r.eventCount, 0);
    return { nombre: u.nombre, ruta: u.rutas[0].replace('/*', ''), desde: u.desde, vistas, clics: clicsU };
  });
  const f = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  const clics = new Map(clicsDia.map((r) => [f(r.date), r.eventCount]));
  const porDia = completarDias(desde, hasta, vistasDia.map((r) => ({ fecha: f(r.date), vistas: r.screenPageViews, personas: r.activeUsers, clics: clics.get(f(r.date)) ?? 0 })));
  // Clics de días sin vistas (raro) no se pierden.
  for (const [fecha, n] of clics) {
    const d = porDia.find((x) => x.fecha === fecha);
    if (d && d.clics === 0) d.clics = n;
  }
  // One-pager: acumulado del mes y visitas semanales a las páginas con la tarjeta.
  let mtd;
  let semanas;
  if (onepager) {
    const mDesde = mtdDesde(anunciante.inicio, hasta);
    const mTipo = mDesde >= VISIBLES_DESDE ? 'visibles' : 'paginas';
    const gaR = (a, b, body) => gaReport(token, property, { dateRanges: [{ startDate: a, endDate: b }], ...body });
    const visibleFiltro = conLimpio(
      { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'anuncio_visible' } } },
      { filter: { fieldName: 'customEvent:item_id', stringFilter: { matchType: 'EXACT', value: anunciante.marca } } },
    );
    const sem = semanasHasta(anunciante.inicio, hasta);
    const [mV, mC, diarias] = await Promise.all([
      mTipo === 'visibles'
        ? gaR(mDesde, hasta, { metrics: [{ name: 'eventCount' }], dimensionFilter: visibleFiltro })
        : gaR(mDesde, hasta, { metrics: [{ name: 'screenPageViews' }], dimensionFilter: conLimpio(filtroRutas(mDesde, hasta)) }),
      gaR(mDesde, hasta, { metrics: [{ name: 'eventCount' }], dimensionFilter: conLimpio(...clic) }),
      gaR(sem[0]?.desde ?? desde, hasta, { dimensions: [{ name: 'date' }], metrics: [{ name: 'screenPageViews' }], dimensionFilter: conLimpio(filtroRutas(sem[0]?.desde ?? desde, hasta)), limit: 400 }),
    ]);
    mtd = { desde: mDesde, hasta, vistasTipo: mTipo, vistas: (mTipo === 'visibles' ? mV[0]?.eventCount : mV[0]?.screenPageViews) ?? 0, clics: mC[0]?.eventCount ?? 0 };
    const porFecha = new Map(diarias.map((r) => [f(r.date), r.screenPageViews]));
    semanas = sem.map((w) => {
      let v = 0;
      for (let x = w.desde; x <= w.hasta; x = sumarDias(x, 1)) v += porFecha.get(x) ?? 0;
      return { ...w, vistas: v };
    });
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
    desde, hasta, porDia, enGoogle, vistasTipo, mtd, semanas,
    personas: personas[0]?.activeUsers ?? 0,
    canales: canales.map((r) => ({ nombre: r.sessionDefaultChannelGroup, sesiones: r.sessions })),
    dispositivos: dispositivos.map((r) => ({ nombre: r.deviceCategory, personas: r.activeUsers })),
    porUbicacion,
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
    porUbicacion: (anunciante.ubicaciones ?? []).map((u, i) => ({ nombre: u.nombre, ruta: u.rutas[0].replace('/*', ''), vistas: [14, 8, 6][i] ?? 3, clics: [1, 0, 1][i] ?? 0 })),
    enGoogle: (anunciante.guias ?? []).map((g) => ({ ...g, impresiones: 120, clics: 4, posicion: 14.3 })),
    mtd: { desde: mtdDesde(anunciante.inicio, hasta), hasta, vistas: 61, clics: 3, vistasTipo: 'paginas' },
    semanas: semanasHasta(anunciante.inicio, hasta).map((w, i) => ({ ...w, vistas: [9, 14, 22, 28][i] ?? 12 })),
  };
}


/**
 * Sin la clave de GA en la compu (vive solo en GitHub), la tarea de los lunes pide los números con el conector de
 * Analytics. `--plan` dice qué consultar; `--datos <archivo.json>` arma el one-pager con lo que volvió:
 * { "ubicaciones": { "<id>": { "vistas": n, "clics": n } }, "mtd": { "vistas": n, "clics": n }, "semanas": [n, …] }
 */
function planConsultas() {
  const vistasTipo = desde >= VISIBLES_DESDE ? 'visibles' : 'paginas';
  const mDesde = mtdDesde(anunciante.inicio, hasta);
  // Una ubicación cuenta desde que se puso la tarjeta: cada tramo se consulta con sus rutas y se suman.
  const tramos = (a, b) => tramosDeRutas(anunciante, a, b).map((t) => ({ desde: t.desde, hasta: t.hasta, regexRutas: rutasARegex(t.rutas) }));
  return {
    periodo: { desde, hasta, vistas: vistasTipo === 'visibles' ? 'evento anuncio_visible, item_id = ' + anunciante.marca + ', contado por customEvent:label' : 'screenPageViews de las rutas de cada ubicación' },
    ubicaciones: (anunciante.ubicaciones ?? []).map((u, i) => ({ id: u.id, nombre: u.nombre, desde: u.desde ?? anunciante.inicio, regexRutas: rutasARegex(u.rutas), clicsSinLabelCuentanAca: i === 0 })),
    clics: { evento: anunciante.clic.evento, contentType: anunciante.clic.contentType ?? null, porDimension: 'customEvent:label (id de la ubicación)' },
    mtd: { desde: mDesde, hasta, vistas: mDesde >= VISIBLES_DESDE ? 'anuncio_visible (item_id = marca)' : 'screenPageViews: sumar los tramos, cada uno con sus fechas y su regexRutas', tramos: tramos(mDesde, hasta) },
    semanas: semanasHasta(anunciante.inicio, hasta).map((w) => ({ ...w, vistas: 'screenPageViews: sumar los tramos, cada uno con sus fechas y su regexRutas', tramos: tramos(w.desde, w.hasta) })),
    filtroSoloPersonas: SOLO_PERSONAS,
  };
}
function datosDeArchivo(archivo) {
  const j = JSON.parse(readFileSync(archivo, 'utf8'));
  const n = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
  const plan = planConsultas();
  const vistasTipo = desde >= VISIBLES_DESDE ? 'visibles' : 'paginas';
  const porUbicacion = (anunciante.ubicaciones ?? []).map((u) => ({
    nombre: u.nombre, ruta: u.rutas[0].replace('/*', ''), desde: u.desde,
    vistas: n(j.ubicaciones?.[u.id]?.vistas), clics: n(j.ubicaciones?.[u.id]?.clics),
  }));
  return {
    desde, hasta, porDia: completarDias(desde, hasta, []), personas: 0, canales: [], dispositivos: [], vistasTipo, porUbicacion,
    mtd: { desde: plan.mtd.desde, hasta, vistas: n(j.mtd?.vistas), clics: n(j.mtd?.clics), vistasTipo: plan.mtd.desde >= VISIBLES_DESDE ? 'visibles' : 'paginas' },
    semanas: plan.semanas.map((w, i) => ({ desde: w.desde, hasta: w.hasta, vistas: n(j.semanas?.[i]) })),
  };
}
if (flag('plan')) {
  console.log(JSON.stringify(planConsultas(), null, 2));
  process.exit(0);
}

// ---- salida (fuera del repo) ----
const datos = flag('demo') ? datosDemo() : opt('datos') ? datosDeArchivo(opt('datos')) : await datosGA();

const carpeta = join(privadoDir, 'reportes');
mkdirSync(carpeta, { recursive: true });

const base = join(carpeta, `${anunciante.id}-${hasta}${onepager ? '-semanal' : ''}${flag('demo') ? '-demo' : ''}`);
const logoPng = join(carpeta, 'logo-che-hagamos.png');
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
    await pg.pdf({ path: `${base}.pdf`, format: 'A4', printBackground: true, scale: 0.9, margin: { top: '10mm', bottom: '10mm', left: '8mm', right: '8mm' } });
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
if (flag('borrador')) console.log('  --borrador: en este repo no hay una vía propia para crear borradores de Gmail; quedó el .txt con asunto y destinatario para crearlo con el conector de Gmail.');
