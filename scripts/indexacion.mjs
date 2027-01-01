// ¿Alguna página clave dejó de aparecer en Google? (auditoría SEO/AEO 22/12/2026, SA-02)
// Lee de Search Console las impresiones y clics POR DÍA de ~30 páginas clave y cuándo las leyó Google por última vez
// (API de inspección de URLs), y escribe content/analytics/indexacion.json. Lo corre "Analytics diario" y lo muestra el
// parte del orquestador. Solo lee: no pide indexaciones. Secreto: GA_SA_KEY; sin él no hace nada.
import { mkdirSync, writeFileSync } from 'node:fs';
import { accessToken, gscQuery } from './lib/ga.mjs';
import { VERDE, evaluarPagina, paginasClave, rutasFijas, sumar } from './lib/indexacion.mjs';
import { fechasCercanas } from '../src/events/fechas.ts';
import { fechaBA } from '../src/lib/fechaBA.ts';

const KEY_JSON = process.env.GA_SA_KEY?.trim();
if (!KEY_JSON) {
  console.log('::notice::Falta GA_SA_KEY: no se midió la indexación.');
  process.exit(0);
}
const SITIO = 'https://www.chehagamos.com';
const PROPIEDAD = 'sc-domain:chehagamos.com';
const hoy = fechaBA();
const token = await accessToken(KEY_JSON);
const rango = { startDate: sumar(hoy, -30), endDate: hoy };

// El último día que Search Console ya publicó (tarda 2 o 3): sin esto, los días sin datos parecerían un corte.
const porDia = await gscQuery(token, { ...rango, dimensions: ['date'], rowLimit: 60 });
const hasta = porDia.map((r) => r.keys[0]).sort().at(-1);
if (!hasta) throw new Error('Search Console no devolvió ningún día');

const top = await gscQuery(token, { ...rango, dimensions: ['page'], rowLimit: 60 });
const fechas = fechasCercanas(hoy, undefined, true).map((x) => `/agenda/${x.fecha.slug}`);
const porClics = top.filter((r) => r.clicks > 0 && r.keys[0].startsWith(`${SITIO}/`)).map((r) => r.keys[0].slice(SITIO.length));
const claves = paginasClave({ fechas, hoy, porClics });
const fijas = new Set([...rutasFijas(hoy), ...fechas]);

let errorInspeccion = null;
async function inspeccionar(ruta) {
  const res = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ inspectionUrl: SITIO + ruta, siteUrl: PROPIEDAD, languageCode: 'es' }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`inspección: ${res.status}`);
  const r = (await res.json()).inspectionResult?.indexStatusResult;
  return r ? { veredicto: r.verdict, cobertura: r.coverageState, ultimoRastreo: r.lastCrawlTime ?? null, canonica: r.googleCanonical ?? null } : null;
}
async function medir(ruta) {
  const filas = await gscQuery(token, {
    ...rango,
    dimensions: ['date'],
    dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: SITIO + ruta }] }],
    rowLimit: 60,
  });
  const inspeccion = await inspeccionar(ruta).catch((e) => ((errorInspeccion = e.message), null));
  // Sin red o con error, null: se evalúa como antes (no se esconde nada).
  const http = await fetch(SITIO + ruta, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(15_000) }).then((r) => r.status, () => null);
  const dias = Object.fromEntries(filas.map((r) => [r.keys[0], r.impressions]));
  return {
    ...evaluarPagina({ ruta, dias, inspeccion, esFecha: fechas.includes(ruta), esFija: fijas.has(ruta), http }, { hasta, hoy }),
    clics: filas.reduce((s, r) => s + r.clicks, 0),
    dias,
    inspeccion,
  };
}
// De a 5 a la vez: unos 15 segundos en total y lejos del cupo de Google (2.000 inspecciones por día).
const paginas = [];
for (let i = 0; i < claves.length; i += 5) paginas.push(...(await Promise.all(claves.slice(i, i + 5).map(medir))));

const sinInspeccion = paginas.every((p) => !p.inspeccion);
if (errorInspeccion) console.log(`::warning::Inspección de URLs con errores: ${errorInspeccion}`);
mkdirSync('content/analytics', { recursive: true });
writeFileSync('content/analytics/indexacion.json', `${JSON.stringify({ generado: new Date().toISOString(), hasta, ...(sinInspeccion ? { sinInspeccion: true } : {}), paginas }, null, 1)}\n`);
for (const p of paginas.filter((x) => x.estado !== VERDE)) console.log(`${p.estado} ${p.ruta}: ${p.motivos.join('; ')}`);
console.log(`Indexación: ${paginas.length} páginas clave, datos hasta ${hasta}.`);
