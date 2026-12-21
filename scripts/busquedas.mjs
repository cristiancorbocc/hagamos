// Qué busca la gente en el sitio (dueño, 21/12/2026: "el buscador lo quiero como una fuente de insights").
// Lee de GA4 los eventos site_search y no_results de los últimos 7 días (solo personas) y escribe
// content/analytics/busquedas.md y busquedas.json. Lo corre "Analytics diario" después del reporte de GA4.
// Privacidad: solo se muestran los textos que buscaron 3 personas o más (ver src/search/insights.ts).
// Secretos: GA_PROPERTY_ID y GA_SA_KEY. Sin secretos no hace nada.
import { mkdirSync, writeFileSync } from 'node:fs';
import { accessToken, gaReport } from './lib/ga.mjs';
import { SOLO_PERSONAS } from './lib/ga-limpio.mjs';
import { armarReporteBusquedas } from '../src/search/insights.ts';

const PROPERTY = process.env.GA_PROPERTY_ID?.trim();
const KEY_JSON = process.env.GA_SA_KEY?.trim();
if (!PROPERTY || !KEY_JSON) {
  console.log('::notice::Faltan GA_PROPERTY_ID o GA_SA_KEY: no se armó el reporte de búsquedas.');
  process.exit(0);
}

const token = await accessToken(KEY_JSON);
const RANGO = [{ startDate: '7daysAgo', endDate: 'yesterday' }];
const BUSQUEDAS = { filter: { fieldName: 'eventName', inListFilter: { values: ['site_search', 'no_results'] } } };
const FILTRO = { andGroup: { expressions: [SOLO_PERSONAS, BUSQUEDAS] } };
const ga = (body) => gaReport(token, PROPERTY, { dateRanges: RANGO, dimensionFilter: FILTRO, limit: 500, ...body });
const porDimension = async (dim) =>
  (await ga({ dimensions: [{ name: 'eventName' }, { name: dim }], metrics: [{ name: 'eventCount' }] })).map((r) => ({
    eventName: r.eventName,
    valor: r[dim],
    busquedas: r.eventCount,
  }));

const [terminos, tipos, barrios, cuando] = await Promise.all([
  ga({ dimensions: [{ name: 'eventName' }, { name: 'customEvent:label' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }] }).then((rows) =>
    rows.map((r) => ({ eventName: r.eventName, termino: r['customEvent:label'], busquedas: r.eventCount, personas: r.totalUsers })),
  ),
  porDimension('customEvent:tipo'),
  porDimension('customEvent:where'),
  porDimension('customEvent:when'),
]);

const dia = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const { markdown, resumen } = armarReporteBusquedas({ desde: dia(7), hasta: dia(1), terminos, tipos, barrios, cuando, idiomas: [] });
mkdirSync('content/analytics', { recursive: true });
writeFileSync('content/analytics/busquedas.md', markdown);
writeFileSync('content/analytics/busquedas.json', `${JSON.stringify(resumen, null, 2)}\n`);
console.log(`Búsquedas: ${resumen.total} en 7 días, ${resumen.sinResultado} sin resultado.`);
