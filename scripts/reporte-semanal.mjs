// Reporte semanal para el dueño (pedido del 05/12/2026): los últimos 7 días (los lunes, de lunes a domingo) contra los
// 7 anteriores. Sesiones, día por día, acciones clave (guardar, compartir por WhatsApp, pantalla de inicio), canales,
// páginas de entrada, meta del mes, SEO y GEO. Solo cuenta personas (sin pruebas ni robots: scripts/lib/ga-limpio.mjs).
// Uso: GA_PROPERTY_ID=… GA_SA_KEY='{…}' node scripts/reporte-semanal.mjs [salida.md]
// Deja también salida.md.html, la versión con gráficos que va en el mail (dueño, 01/01/2027; scripts/lib/reporte-html.mjs).
// Sin secretos no hace nada. La clave nunca se imprime.
import { writeFileSync } from 'node:fs';
import { accessToken, gaReport, gscQuery } from './lib/ga.mjs';
import { SOLO_PERSONAS } from './lib/ga-limpio.mjs';
import { finDeMes, metaConGa, metaDelMes } from './lib/goal.mjs';
import { armarReporteSemanal, rangoSemana } from './lib/reporte-formato.mjs';
import { armarHtmlSemanal } from './lib/reporte-html.mjs';
import { fechaBA } from '../src/lib/fechaBA.ts';

const PROPERTY = process.env.GA_PROPERTY_ID?.trim();
const KEY_JSON = process.env.GA_SA_KEY?.trim();
const OUT = process.argv[2] ?? 'reporte-semanal.md';
if (!PROPERTY || !KEY_JSON) {
  console.log('::notice::Faltan GA_PROPERTY_ID o GA_SA_KEY: no se armó el reporte.');
  process.exit(0);
}

// Fechas según Buenos Aires (la propiedad de GA está en esa zona horaria).
const hoyBA = fechaBA();
const DIA = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const hoyMs = Date.parse(`${hoyBA}T12:00:00Z`);
const mesMeta = new Date(hoyMs - 86400000).toISOString().slice(0, 7);
// Los 7 días que terminan ayer. Los lunes (corrida automática) es la semana de lunes a domingo.
const ultimo = hoyMs - DIA;
const desde = iso(ultimo - 6 * DIA);
const hasta = iso(ultimo);
const desdePrev = iso(ultimo - 13 * DIA);
const hastaPrev = iso(ultimo - 7 * DIA);

const token = await accessToken(KEY_JSON);
const RANGOS = [
  { name: 'semana', startDate: desde, endDate: hasta },
  { name: 'previa', startDate: desdePrev, endDate: hastaPrev },
];
// Solo personas, con el mismo filtro que la meta del mes (dueño 08/12; auditoría MED-02): scripts/lib/ga-limpio.mjs.
const HOST = SOLO_PERSONAS;
const y = (...exprs) => ({ andGroup: { expressions: [HOST, ...exprs] } });
const ga = (body) => gaReport(token, PROPERTY, body);
const porRango = (rows, metric) => Object.fromEntries(RANGOS.map((r) => [r.name, rows.filter((x) => x.dateRange === r.name).reduce((s, x) => s + x[metric], 0)]));
const par = (m) => ({ actual: m.semana ?? 0, previo: m.previa ?? 0 });

const IA = 'chatgpt|openai|perplexity|gemini|bard|copilot|claude';
const [totales, porDia, eventos, canales, paginas, organicas, ia, mes] = await Promise.all([
  ga({ dateRanges: RANGOS, dimensionFilter: HOST, metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }, { name: 'totalUsers' }] }),
  ga({ dateRanges: [{ startDate: desdePrev, endDate: hasta }], dimensions: [{ name: 'date' }], metrics: [{ name: 'sessions' }], dimensionFilter: HOST }),
  ga({
    dateRanges: RANGOS,
    dimensions: [{ name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: y({ filter: { fieldName: 'eventName', inListFilter: { values: ['guardar', 'save_plan', 'compartir_whatsapp', 'agregar_pantalla_inicio', 'install_app'] } } }),
  }),
  ga({ dateRanges: RANGOS, dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], dimensionFilter: HOST }),
  ga({
    dateRanges: [RANGOS[0]],
    dimensions: [{ name: 'landingPage' }],
    metrics: [{ name: 'sessions' }],
    dimensionFilter: HOST,
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 5,
  }),
  ga({
    dateRanges: RANGOS,
    dimensions: [{ name: 'sessionSource' }],
    metrics: [{ name: 'sessions' }],
    dimensionFilter: y({ filter: { fieldName: 'sessionMedium', stringFilter: { matchType: 'EXACT', value: 'organic' } } }),
  }),
  ga({
    dateRanges: RANGOS,
    dimensions: [{ name: 'sessionSource' }],
    metrics: [{ name: 'sessions' }],
    dimensionFilter: y({ filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'PARTIAL_REGEXP', value: IA, caseSensitive: false } } }),
  }),
  ga({ dateRanges: [{ startDate: `${mesMeta}-01`, endDate: 'yesterday' }], dimensionFilter: HOST, metrics: [{ name: 'sessions' }] }),
]);

const tot = (metric) => par(porRango(totales, metric));
const ses = tot('sessions');
const comp = tot('engagedSessions');
const usu = tot('totalUsers');
const semana = {
  actual: { sesiones: ses.actual, comprometidas: comp.actual, usuarios: usu.actual },
  previo: { sesiones: ses.previo, comprometidas: comp.previo, usuarios: usu.previo },
};

const sesionesDe = Object.fromEntries(porDia.map((r) => [`${r.date.slice(0, 4)}-${r.date.slice(4, 6)}-${r.date.slice(6, 8)}`, r.sessions]));
const dias = Array.from({ length: 7 }, (_, i) => {
  const ms = Date.parse(`${desde}T12:00:00Z`) + i * DIA;
  return { fecha: iso(ms), actual: sesionesDe[iso(ms)] ?? 0, previo: sesionesDe[iso(ms - 7 * DIA)] ?? 0 };
});

// Guardar y pantalla de inicio: se toma el mayor entre el evento base y su versión "clave" (ver reporte-diario.mjs).
const ev = (nombre) => porRango(eventos.filter((e) => e.eventName === nombre), 'eventCount');
const maxDe = (a, b) => ({ semana: Math.max(a.semana, b.semana), previa: Math.max(a.previa, b.previa) });
const eventosSemana = {
  guardar: par(maxDe(ev('guardar'), ev('save_plan'))),
  compartir_whatsapp: par(ev('compartir_whatsapp')),
  agregar_pantalla_inicio: par(maxDe(ev('agregar_pantalla_inicio'), ev('install_app'))),
};

const nombresCanal = { Direct: 'Directo', 'Organic Social': 'Redes sociales', 'Organic Search': 'Buscadores', Referral: 'Otros sitios', Unassigned: 'Sin asignar', 'Organic Video': 'Video', Email: 'Email', 'AI Assistant': 'IA (ChatGPT y otras)' };
const listaCanales = [...new Set(canales.map((c) => c.sessionDefaultChannelGroup))]
  .map((c) => ({ canal: nombresCanal[c] ?? c, ...par(porRango(canales.filter((x) => x.sessionDefaultChannelGroup === c), 'sessions')) }))
  .sort((a, b) => b.actual - a.actual);

const listaPaginas = paginas.map((p) => ({ pagina: p.landingPage === '/' ? 'Inicio (/)' : p.landingPage, sesiones: p.sessions }));

const google = par(porRango(organicas.filter((o) => /google/i.test(o.sessionSource)), 'sessions'));
const bing = par(porRango(organicas.filter((o) => /bing/i.test(o.sessionSource)), 'sessions'));
const iaFuentes = [...new Set(ia.filter((x) => x.dateRange === 'semana').map((x) => x.sessionSource))].map((f) => ({
  fuente: f,
  sesiones: ia.filter((x) => x.dateRange === 'semana' && x.sessionSource === f).reduce((s, x) => s + x.sessions, 0),
}));

// Search Console llega con atraso: las dos últimas semanas de 7 días con datos (terminan hace 2 días).
const dia = (n) => iso(hoyMs - n * DIA);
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

const ayer = dia(1);
const finMes = finDeMes(mesMeta);
const diasRestantes = Math.max(0, Math.round((Date.parse(finMes) - Date.parse(ayer)) / DIA));
// Meta del mes del reporte (2.000 en diciembre; desde enero, el mes anterior + 20 %), con la misma regla y el mismo
// filtro de personas que ga-report.mjs (goal.mjs): así el reporte del día 1, que cierra el mes, también la muestra.
const objetivo = await metaConGa(mesMeta, async (startDate, endDate) =>
  (await ga({ dateRanges: [{ startDate, endDate }], dimensionFilter: HOST, metrics: [{ name: 'sessions' }] }))[0]?.sessions ?? 0,
).then((m) => m.sessions, () => metaDelMes(mesMeta).sessions);
const meta = objetivo ? { mes: mes[0]?.sessions ?? 0, objetivo, diasRestantes } : null;

const datos = {
  desde,
  hasta,
  semana,
  dias,
  eventos: eventosSemana,
  canales: listaCanales,
  paginas: listaPaginas,
  seo: { organicas: google, gsc },
  geo: { ia: { ...par(porRango(ia, 'sessions')), fuentes: iaFuentes }, bing },
  meta,
};
const md = armarReporteSemanal(datos);
writeFileSync(OUT, md);
writeFileSync(`${OUT}.html`, armarHtmlSemanal(datos));
writeFileSync(`${OUT}.titulo`, `📈 Reporte semanal · ${rangoSemana(desde, hasta)}`);
console.log(md);
