// Baja de Bing Webmaster las impresiones y clics por día, las búsquedas y las páginas de los últimos 28 días, y escribe
// content/analytics/bing.json (dueño, 23/12/2026). Lo corre "Analytics diario" y lo lee el analista SEO/GEO. Solo lee.
// Secreto: BING_WEBMASTER_API_KEY; sin él no hace nada. La clave viaja en la URL (así es la API de Bing): nunca
// imprimir la URL ni el error crudo. Las citas en Copilot no salen por esta API.
import { mkdirSync, writeFileSync } from 'node:fs';
import { agrupar, porDia, sitioDeBing } from './lib/bing.mjs';

const KEY = process.env.BING_WEBMASTER_API_KEY?.trim();
if (!KEY) {
  console.log('::notice::Falta BING_WEBMASTER_API_KEY: no se bajó el reporte de Bing.');
  process.exit(0);
}

async function pedir(metodo, parametros = {}) {
  const url = `https://ssl.bing.com/webmaster/api.svc/json/${metodo}?${new URLSearchParams({ ...parametros, apikey: KEY })}`;
  let res;
  try {
    res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
  } catch (e) {
    throw new Error(`Bing ${metodo}: sin respuesta (${e.name})`);
  }
  if (!res.ok) throw new Error(`Bing ${metodo}: ${res.status}`);
  const datos = (await res.json().catch(() => null))?.d;
  if (!Array.isArray(datos)) throw new Error(`Bing ${metodo}: respuesta inesperada`);
  return datos;
}

try {
  const siteUrl = sitioDeBing(await pedir('GetUserSites'));
  if (!siteUrl) throw new Error('la cuenta de la clave no tiene chehagamos.com verificado');
  const [trafico, busquedas, paginas] = await Promise.all(['GetRankAndTrafficStats', 'GetQueryStats', 'GetPageStats'].map((m) => pedir(m, { siteUrl })));
  const desde = new Date(Date.now() - 28 * 864e5).toISOString().slice(0, 10);
  const dias = porDia(trafico, desde);
  const total = (campo) => dias.reduce((s, d) => s + d[campo], 0);
  const reporte = {
    generado: new Date().toISOString(),
    desde,
    hasta: dias.at(-1)?.dia ?? null,
    impresiones: total('impresiones'),
    clics: total('clics'),
    dias,
    // Bing actualiza búsquedas y páginas una vez por semana; los días, más seguido.
    busquedas: agrupar(busquedas, desde),
    paginas: agrupar(paginas, desde),
  };
  mkdirSync('content/analytics', { recursive: true });
  writeFileSync('content/analytics/bing.json', `${JSON.stringify(reporte, null, 1)}\n`);
  console.log(`Bing: ${reporte.impresiones} impresiones y ${reporte.clics} clics desde ${desde}, datos hasta ${reporte.hasta}; ${reporte.busquedas.length} búsquedas y ${reporte.paginas.length} páginas.`);
} catch (e) {
  console.log(`::error::${e.message}`);
  process.exit(1);
}
