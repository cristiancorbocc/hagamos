// Qué busca la gente en el sitio (dueño, 21/12/2026: "el buscador lo quiero como una fuente de insights").
// Lee de GA4 los eventos site_search y no_results de los últimos 28 días (solo personas) y escribe
// content/analytics/busquedas.md y busquedas.json. Lo corre "Analytics diario" después del reporte de GA4.
// Privacidad: solo se muestran los textos que buscaron 3 personas o más. Significancia: nada se usa para guías ni
// páginas hasta que buscaron 400 personas, y solo las filas con señal firme (ver src/search/insights.ts).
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
const RANGO = [{ startDate: '28daysAgo', endDate: 'yesterday' }];
const BUSQUEDAS = { filter: { fieldName: 'eventName', inListFilter: { values: ['site_search', 'no_results'] } } };
const FILTRO = { andGroup: { expressions: [SOLO_PERSONAS, BUSQUEDAS] } };
const ga = (body) => gaReport(token, PROPERTY, { dateRanges: RANGO, dimensionFilter: FILTRO, limit: 500, ...body });
const porDimension = async (dim) =>
  (await ga({ dimensions: [{ name: 'eventName' }, { name: dim }], metrics: [{ name: 'eventCount' }] })).map((r) => ({
    eventName: r.eventName,
    valor: r[dim],
    busquedas: r.eventCount,
  }));

const [terminos, tipos, barrios, cuando, base, combinaciones] = await Promise.all([
  ga({ dimensions: [{ name: 'eventName' }, { name: 'customEvent:label' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }] }).then((rows) =>
    rows.map((r) => ({ eventName: r.eventName, termino: r['customEvent:label'], busquedas: r.eventCount, personas: r.totalUsers })),
  ),
  porDimension('customEvent:tipo'),
  porDimension('customEvent:where'),
  porDimension('customEvent:when'),
  ga({ metrics: [{ name: 'totalUsers' }] }),
  ga({ dimensions: [{ name: 'eventName' }, { name: 'customEvent:tipo' }, { name: 'customEvent:where' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }] }).then((rows) =>
    rows.map((r) => ({ eventName: r.eventName, tipo: r['customEvent:tipo'], barrio: r['customEvent:where'], busquedas: r.eventCount, personas: r.totalUsers })),
  ),
]);

const dia = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const personasQueBuscaron = base[0]?.totalUsers ?? 0;
const { markdown, resumen } = armarReporteBusquedas({ desde: dia(28), hasta: dia(1), terminos, tipos, barrios, cuando, idiomas: [], personasQueBuscaron, combinaciones });
mkdirSync('content/analytics', { recursive: true });
writeFileSync('content/analytics/busquedas.md', markdown);
writeFileSync('content/analytics/busquedas.json', `${JSON.stringify(resumen, null, 2)}\n`);
console.log(`Búsquedas: ${resumen.total} en 28 días, ${resumen.sinResultado} sin resultado; ${personasQueBuscaron} personas (muestra ${resumen.muestraLista ? 'lista' : 'chica'}).`);
