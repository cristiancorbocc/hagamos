// Reporte diario para el dueño (pedido del 05/12/2026): sesiones de ayer vs anteayer y de los últimos 7 días vs los 7
// anteriores, las acciones clave (guardar, compartir por WhatsApp, agregar a la pantalla de inicio), SEO y GEO.
// Solo cuenta personas en www.chehagamos.com: sin pruebas, robots ni lectores de links (scripts/lib/ga-limpio.mjs).
// Uso: GA_PROPERTY_ID=… GA_SA_KEY='{…}' node scripts/reporte-diario.mjs [salida.md]
// Deja también salida.md.html, la versión con gráficos que va en el mail (dueño, 01/01/2027; scripts/lib/reporte-html.mjs).
// Sin secretos no hace nada. La clave nunca se imprime.
import { readFileSync, writeFileSync } from 'node:fs';
import { accessToken, gaReport, gscQuery } from './lib/ga.mjs';
import { SOLO_PERSONAS } from './lib/ga-limpio.mjs';
import { finDeMes, metaConGa, metaDelMes } from './lib/goal.mjs';
import { armarReporte } from './lib/reporte-formato.mjs';
import { armarHtml } from './lib/reporte-html.mjs';
import { planesNuevosDelDia } from './lib/planes-nuevos.mjs';
import { fechaBA } from '../src/lib/fechaBA.ts';
import { PATROCINIO_JUEGOS } from '../src/monetizacion/config.ts';
import { ANUNCIANTES } from '../src/monetizacion/anunciantes.ts';
import { inicioMedicion, problemasDeMedicion } from '../src/monetizacion/controlReporte.ts';
import { sumarDias } from '../src/monetizacion/reporteAnunciante.ts';

const PROPERTY = process.env.GA_PROPERTY_ID?.trim();
const KEY_JSON = process.env.GA_SA_KEY?.trim();
const OUT = process.argv[2] ?? 'reporte-diario.md';
if (!PROPERTY || !KEY_JSON) {
  console.log('::notice::Faltan GA_PROPERTY_ID o GA_SA_KEY: no se armó el reporte.');
  process.exit(0);
}

const token = await accessToken(KEY_JSON);
const RANGOS = [
  { name: 'ayer', startDate: 'yesterday', endDate: 'yesterday' },
  { name: 'anteayer', startDate: '2daysAgo', endDate: '2daysAgo' },
  { name: 'semana', startDate: '7daysAgo', endDate: 'yesterday' },
  { name: 'semanaPrevia', startDate: '14daysAgo', endDate: '8daysAgo' },
];
const SEMANAS = RANGOS.slice(2);
// Solo personas, con el mismo filtro que la meta del mes (dueño 08/12; auditoría MED-02): scripts/lib/ga-limpio.mjs.
const HOST = SOLO_PERSONAS;
const y = (...exprs) => ({ andGroup: { expressions: [HOST, ...exprs] } });
const ga = (body) => gaReport(token, PROPERTY, body);

const porRango = (rows, metric) => Object.fromEntries(RANGOS.map((r) => [r.name, rows.filter((x) => x.dateRange === r.name).reduce((s, x) => s + x[metric], 0)]));
const par = (m, a, p) => ({ actual: m[a] ?? 0, previo: m[p] ?? 0 });

// Ayer según Buenos Aires (la propiedad de GA está en esa zona horaria).
const hoyBA = fechaBA();
const ayer = new Date(Date.parse(`${hoyBA}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
const mesMeta = ayer.slice(0, 7);

const IA = 'chatgpt|openai|perplexity|gemini|bard|copilot|claude';
const [totales, eventos, canales, organicas, ia, mes, patroClicks, patroVistas, partnerClics, porDia] = await Promise.all([
  ga({ dateRanges: RANGOS, dimensionFilter: HOST, metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }, { name: 'totalUsers' }] }),
  ga({
    dateRanges: RANGOS,
    dimensions: [{ name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: y({ filter: { fieldName: 'eventName', inListFilter: { values: ['guardar', 'save_plan', 'compartir_whatsapp', 'agregar_pantalla_inicio', 'install_app'] } } }),
  }),
  ga({ dateRanges: SEMANAS, dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], dimensionFilter: HOST }),
  ga({
    dateRanges: RANGOS,
    dimensions: [{ name: 'sessionSource' }],
    metrics: [{ name: 'sessions' }],
    dimensionFilter: y({ filter: { fieldName: 'sessionMedium', stringFilter: { matchType: 'EXACT', value: 'organic' } } }),
  }),
  ga({
    dateRanges: SEMANAS,
    dimensions: [{ name: 'sessionSource' }],
    metrics: [{ name: 'sessions' }],
    dimensionFilter: y({ filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'PARTIAL_REGEXP', value: IA, caseSensitive: false } } }),
  }),
  ga({ dateRanges: [{ startDate: `${mesMeta}-01`, endDate: 'yesterday' }], dimensionFilter: HOST, metrics: [{ name: 'sessions' }] }),
  // Patrocinio de /juegos (dueño, 16/12/2026): clicks en la tarjeta (affiliate_click con content_type = patrocinio)
  // y vistas de /juegos, para el porcentaje de clicks.
  ga({
    dateRanges: RANGOS,
    metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
    dimensionFilter: y(
      { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'affiliate_click' } } },
      { filter: { fieldName: 'customEvent:content_type', stringFilter: { matchType: 'EXACT', value: 'patrocinio' } } },
    ),
  }),
  ga({
    dateRanges: RANGOS,
    metrics: [{ name: 'screenPageViews' }],
    dimensionFilter: y({ filter: { fieldName: 'pagePath', stringFilter: { matchType: 'FULL_REGEXP', value: '/juegos/?' } } }),
  }),
  // Clics por partner de afiliados y por ubicación (dueño, 28/12/2026).
  ga({
    dateRanges: RANGOS,
    dimensions: [{ name: 'customEvent:content_type' }, { name: 'customEvent:item_id' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: y({ filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'affiliate_click' } } }),
  }),
  // Sesiones de cada uno de los últimos 14 días, para el gráfico del mail.
  ga({ dateRanges: [{ startDate: '14daysAgo', endDate: 'yesterday' }], dimensions: [{ name: 'date' }], metrics: [{ name: 'sessions' }], dimensionFilter: HOST }),
]);

// Con un solo rango GA no agrega la dimensión dateRange: se completa a mano.
const tot = (metric) => porRango(totales, metric);
const ses = tot('sessions');
const comp = tot('engagedSessions');
const usu = tot('totalUsers');
const bloque = (a, p) => ({ actual: { sesiones: ses[a], comprometidas: comp[a], usuarios: usu[a] }, previo: { sesiones: ses[p], comprometidas: comp[p], usuarios: usu[p] } });

// Guardar y pantalla de inicio: el evento base (save_plan, install_app) existe desde antes que su versión "clave";
// se toma el mayor de los dos para que la comparación con días viejos sea justa.
const ev = (nombre) => porRango(eventos.filter((e) => e.eventName === nombre), 'eventCount');
const maxDe = (a, b) => Object.fromEntries(RANGOS.map((r) => [r.name, Math.max(a[r.name], b[r.name])]));
const conteo = { guardar: maxDe(ev('guardar'), ev('save_plan')), compartir_whatsapp: ev('compartir_whatsapp'), agregar_pantalla_inicio: maxDe(ev('agregar_pantalla_inicio'), ev('install_app')) };
const eventosPor = (a, p) => Object.fromEntries(Object.entries(conteo).map(([k, m]) => [k, par(m, a, p)]));

const nombresCanal = { Direct: 'Directo', 'Organic Social': 'Redes sociales', 'Organic Search': 'Buscadores', Referral: 'Otros sitios', Unassigned: 'Sin asignar', 'Organic Video': 'Video', Email: 'Email', 'AI Assistant': 'IA (ChatGPT y otras)' };
const listaCanales = [...new Set(canales.map((c) => c.sessionDefaultChannelGroup))]
  .map((c) => {
    const m = porRango(canales.filter((x) => x.sessionDefaultChannelGroup === c), 'sessions');
    return { canal: nombresCanal[c] ?? c, ...par(m, 'semana', 'semanaPrevia') };
  })
  .sort((a, b) => b.actual - a.actual);

const google = porRango(organicas.filter((o) => /google/i.test(o.sessionSource)), 'sessions');
const bing = porRango(organicas.filter((o) => /bing/i.test(o.sessionSource)), 'sessions');
const iaRango = porRango(ia, 'sessions');
const iaFuentes = [...new Set(ia.filter((x) => x.dateRange === 'semana').map((x) => x.sessionSource))].map((f) => ({
  fuente: f,
  sesiones: ia.filter((x) => x.dateRange === 'semana' && x.sessionSource === f).reduce((s, x) => s + x.sessions, 0),
}));

// Search Console: dos ventanas de 7 días que terminan hace 2 días (los datos llegan con atraso).
const dia = (n) => new Date(Date.parse(`${hoyBA}T12:00:00Z`) - n * 86400000).toISOString().slice(0, 10);
let gsc = null;
try {
  const [act, prev, consultas] = await Promise.all([
    gscQuery(token, { startDate: dia(8), endDate: dia(2) }),
    gscQuery(token, { startDate: dia(15), endDate: dia(9) }),
    gscQuery(token, { startDate: dia(8), endDate: dia(2), dimensions: ['query'], rowLimit: 250 }),
  ]);
  const resumen = (rows) => ({ clics: rows[0]?.clicks ?? 0, impresiones: rows[0]?.impressions ?? 0, posicion: rows[0]?.position ?? 0 });
  gsc = {
    rango: `${dia(8)} a ${dia(2)}`,
    actual: resumen(act),
    previo: resumen(prev),
    consultas: consultas
      .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
      .slice(0, 5)
      .map((r) => ({ query: r.keys[0], impresiones: r.impressions, posicion: r.position, clics: r.clicks })),
  };
} catch (e) {
  console.log(`::warning::Search Console no disponible: ${e.message}`);
}

const finMes = finDeMes(mesMeta);
const diasRestantes = Math.max(0, Math.round((Date.parse(finMes) - Date.parse(ayer)) / 86400000));
// Meta del mes del reporte (2.000 en diciembre; desde enero, el mes anterior + 20 %), con la misma regla y el mismo
// filtro de personas que ga-report.mjs (goal.mjs): así el reporte del día 1, que cierra el mes, también la muestra.
const objetivo = await metaConGa(mesMeta, async (startDate, endDate) =>
  (await ga({ dateRanges: [{ startDate, endDate }], dimensionFilter: HOST, metrics: [{ name: 'sessions' }] }))[0]?.sessions ?? 0,
).then((m) => m.sessions, () => metaDelMes(mesMeta).sessions);
const meta = objetivo ? { mes: mes[0]?.sessions ?? 0, objetivo, diasRestantes } : null;

const pc = porRango(patroClicks, 'eventCount');
const pp = porRango(patroClicks, 'totalUsers');
const pv = porRango(patroVistas, 'screenPageViews');
const patroPor = (a, p) => ({ clicks: par(pc, a, p), personas: par(pp, a, p), vistas: par(pv, a, p) });
const patrocinio = PATROCINIO_JUEGOS ? { marca: PATROCINIO_JUEGOS.marca, dia: patroPor('ayer', 'anteayer'), semana: patroPor('semana', 'semanaPrevia') } : null;

const partners = Object.entries({ civitatis: 'Civitatis', getyourguide: 'GetYourGuide' }).map(([tipo, nombre]) => {
  const filas = partnerClics.filter((x) => x['customEvent:content_type'] === tipo);
  const m = porRango(filas, 'eventCount');
  const donde = filas
    .filter((x) => x.dateRange === 'semana')
    .map((x) => ({ id: x['customEvent:item_id'], clics: x.eventCount }))
    .sort((a, b) => b.clics - a.clics)
    .slice(0, 5);
  return { nombre, dia: par(m, 'ayer', 'anteayer'), semana: par(m, 'semana', 'semanaPrevia'), donde };
});

// Control del reporte semanal al anunciante (dueño, 29/12/2026): a las 8, una hora antes de que salga, con la medición que
// dejó «Analytics diario». Si algo no cierra, el aviso de este reporte (que llega por mail) lo dice en «Patrocinio».
const controlAnunciante = (() => {
  const a = ANUNCIANTES.find((x) => x.marca === PATROCINIO_JUEGOS?.marca);
  if (!a) return null;
  const lunes = new Date(`${ayer}T12:00:00Z`).getUTCDay() === 0;
  const desde = [sumarDias(ayer, -6), inicioMedicion(a)].sort()[1];
  const semana = `del ${desde.slice(8)}/${desde.slice(5, 7)} al ${ayer.slice(8)}/${ayer.slice(5, 7)}`;
  try {
    return { lunes, semana, problemas: problemasDeMedicion(JSON.parse(readFileSync(`content/analytics/anunciantes/${a.id}.json`, 'utf8')), a, desde, ayer) };
  } catch {
    return { lunes, semana, problemas: lunes ? ['no está la medición de Analytics de esta mañana'] : [] };
  }
})();

// Los 14 días, con 0 en los que GA no devolvió nada.
const dias = Array.from({ length: 14 }, (_, i) => {
  const fecha = sumarDias(ayer, i - 13);
  return { fecha, sesiones: porDia.find((x) => x.date === fecha.replaceAll('-', ''))?.sessions ?? 0 };
});

const datos = {
  fecha: ayer,
  dia: bloque('ayer', 'anteayer'),
  semana: bloque('semana', 'semanaPrevia'),
  eventos: { dia: eventosPor('ayer', 'anteayer'), semana: eventosPor('semana', 'semanaPrevia') },
  canales: listaCanales,
  seo: { organicas: { dia: par(google, 'ayer', 'anteayer'), semana: par(google, 'semana', 'semanaPrevia') }, gsc },
  geo: { ia: { ...par(iaRango, 'semana', 'semanaPrevia'), fuentes: iaFuentes }, bing: par(bing, 'semana', 'semanaPrevia') },
  meta,
  planesNuevos: planesNuevosDelDia(ayer),
  patrocinio,
  controlAnunciante,
  partners,
  dias,
};
const md = armarReporte(datos);
writeFileSync(OUT, md);
writeFileSync(`${OUT}.html`, armarHtml(datos));
writeFileSync(`${OUT}.titulo`, `📊 Reporte diario · ${ayer}`);
console.log(md);
