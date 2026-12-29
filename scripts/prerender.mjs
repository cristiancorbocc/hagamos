// @ts-check
// Post-build: escribe en dist/ el HTML pre-renderizado de cada página pública, más
// sitemap.xml, robots.txt, llms.txt y _headers. Uso: `node scripts/prerender.mjs` (lo corre `npm run build`).

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fechaBA } from '../src/lib/fechaBA.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const server = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');

// CSS propio de las páginas que se bajan aparte: va en el HTML pre-armado para que la primera pintura ya tenga su
// diseño (sin él, /escapadas se veía sin estilo y saltaba al llegar el CSS: CLS 0,1; medido el 06/12/2026).
const assets = readdirSync(join(dist, 'assets'));
const cssFiles = assets.filter((a) => a.endsWith('.css'));
/** @param {string} chunk */
const byName = (chunk) => cssFiles.find((a) => a.startsWith(chunk));
// MiSalida.css viaja en el trozo que Vite elija (hoy "resolve-"): se busca por un selector propio, no por el nombre.
/** @param {string} selector */
const bySelector = (selector) => cssFiles.find((a) => readFileSync(join(dist, 'assets', a), 'utf8').includes(selector));
const SALIDA_CSS = bySelector('.hoy-franja');
const FICHAS_CSS = bySelector('.cal-block');
const PAGE_CSS = [
  ['/escapadas', byName('EscapadasPage-')],
  // Nos queda bien a todos y Mis días (27/12/2026).
  ['/nos-queda-bien', byName('PlanificarPage-')],
  ['/mis-dias', byName('PlanificarPage-')],
  ['/en/my-days', byName('PlanificarPage-')],
  ['/mapa', byName('MapPage-')],
  ['/guardadas', byName('SavedPage-')],
  // /hoy/<barrio>, /salida-armada y /votar (07/12/2026: sin esto /hoy/palermo saltaba, CLS 0,27).
  ['/hoy/', SALIDA_CSS],
  ['/salida-armada', SALIDA_CSS],
  ['/votar', SALIDA_CSS],
  // Blog, páginas en inglés y test: su CSS salió de app.css (07/12/2026) y va en su HTML para no saltar.
  ['/blog', bySelector('.blog-toc')],
  ['/en', bySelector('.blog-toc')],
  // Qué hay esta semana en inglés (PRO-04, 10/12/2026): su lista compacta tiene CSS propio.
  ['/en/whats-on', byName('EnWhatsOnPage-')],
  // Escapadas en inglés (PRO-04, 10/12/2026): su lista compacta también.
  ['/en/day-trips', byName('EnDayTripsPage-')],
  ['/que-plan-va-con-vos', bySelector('.quiz-')],
  // Galería de la ficha de cada lugar (07/12/2026): su CSS va en el HTML para que la fila no salte al llegar.
  ['/lugares/', bySelector('.place-gallery-list')],
  // Tarjetas de la agenda y fichas (07/12/2026): fecha tipo calendario, "Empieza pronto", fichas a dos columnas.
  ['/agenda', FICHAS_CSS],
  // La noche del 31 por hora (SA-01, 23/12/2026).
  ['/agenda/fin-de-ano', bySelector('.por-hora')],
  // /agenda/hoy por horario (25/12/2026).
  ['/agenda/hoy', bySelector('.por-hora')],
  // Los 5 elegidos del finde (26/12/2026).
  ['/agenda/este-finde', bySelector('.elegidos')],
  // Y los del mes, en las páginas de mes que los tienen (26/12/2026).
  ...JSON.parse(readFileSync('content/agenda/elegidos.json', 'utf8')).meses.map(({ mes }) => [
    `/agenda/${new Date(`${mes}-15T12:00:00Z`).toLocaleDateString('es-AR', { month: 'long', timeZone: 'UTC' })}-${mes.slice(0, 4)}`,
    bySelector('.elegidos'),
  ]),
  // /lugares también (08/12/2026): sus tarjetas y la regla de "sin tarjetas sueltas" por zona viven ahí.
  ['/lugares', FICHAS_CSS],
  // Pestañas Lista y Mapa (UX-13, 23/12/2026).
  ['/mapa', FICHAS_CSS],
  // Pestañas de Ideas (07/12/2026): van en el HTML de cada página de Ideas para no saltar al llegar.
  ['/ideas', FICHAS_CSS],
  ['/familia', FICHAS_CSS],
  ['/que-plan-va-con-vos', FICHAS_CSS],
  // Armá tu salida (UX-08, 22/12/2026): sin su CSS en el HTML, el plan bajaba al llegar el diseño (CLS 0,16).
  ['/arma-tu-salida', FICHAS_CSS],
  ['/arma-tu-salida', SALIDA_CSS],
  ['/arma-tu-salida', byName('SalidaPage-')],
];
/** @param {string} html @param {string} path */
const withPageCss = (html, path) => {
  // Todas las hojas que le tocan a la ruta (una página puede llevar dos: la galería y las fichas).
  const css = [...new Set(PAGE_CSS.filter(([prefix, file]) => prefix && file && (path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`))).map(([, file]) => file))];
  return css.length > 0 ? html.replace('</head>', `${css.map((f) => `<link rel="stylesheet" crossorigin href="/assets/${f}">`).join('\n')}
</head>`) : html;
};

// Una ficha terminada que es la copia oculta de otra (content/curaduria/alias-agenda.json) no tiene página propia si la
// que se ve también la tiene: dos páginas iguales con el mismo título (13/12/2026).
const aliasAgenda = JSON.parse(readFileSync('content/curaduria/alias-agenda.json', 'utf8'));
const conFicha = new Set([...server.CURRENT_EVENTS, ...server.ENDED_EVENTS].map((e) => e.id));
const terminadas = server.ENDED_EVENTS.filter((e) => !(Object.hasOwn(aliasAgenda, e.id) && conFicha.has(aliasAgenda[e.id]?.destino)));
const pages = server.seoPages(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS, undefined, terminadas);
// Huella de lo que se lee en cada página del sitemap, para su fecha real de cambio (SEO-02, 10/12/2026).
const huellas = [];
for (const page of pages) {
  const html = withPageCss(server.renderDocument(template, page, server.renderPage(page.path)), page.path);
  const target = join(dist, page.file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
  if (page.listed) huellas.push({ ruta: page.path, huella: server.huellaDePagina(html) });
}

// Atajos cortos (/hoy, /finde, /gratis): la misma página, con canonical a la ruta de la agenda (no compiten entre sí).
for (const [alias, target] of Object.entries(server.LANDING_ALIASES)) {
  writeFileSync(join(dist, `${alias.slice(1)}.html`), readFileSync(join(dist, `${target.slice(1)}.html`)));
}

const today = fechaBA();

// Vista previa de /agenda/este-finde con los planes gratis del finde (se regenera en cada build).
// Si algo falla al dibujarla, va la imagen general: el sitio se publica igual.
mkdirSync(join(dist, 'og'), { recursive: true });
try {
  const { ogFindePng } = await import('./og-finde.mjs');
  writeFileSync(join(dist, 'og', 'este-finde.png'), ogFindePng(server.findeOg(server.CURRENT_EVENTS, server.todayInBuenosAires())));
} catch (error) {
  console.warn(`og-finde: no se pudo dibujar (${error instanceof Error ? error.message : error}); va la imagen general`);
  writeFileSync(join(dist, 'og', 'este-finde.png'), readFileSync(join(dist, 'og.png')));
}
// Vistas previas de /hoy/<barrio> (las salidas del día), /salida-armada y /votar. Si una falla, va la general.
{
  const { ogListaPng } = await import('./og-finde.mjs');
  for (const [path, data] of server.hoyOgFiles(server.CURRENT_EVENTS, server.todayInBuenosAires())) {
    try {
      writeFileSync(join(dist, path.slice(1)), ogListaPng(data));
    } catch (error) {
      console.warn(`og ${path}: no se pudo dibujar (${error instanceof Error ? error.message : error}); va la imagen general`);
      writeFileSync(join(dist, path.slice(1)), readFileSync(join(dist, 'og.png')));
    }
  }
}
// Fecha real de cambio (SEO-02, 10/12/2026): se compara con el manifiesto del sitio publicado. Lo igual conserva su
// fecha y lo nuevo o cambiado lleva la de hoy; la subida avisa a IndexNow solo eso (scripts/indexnow.mjs --dist).
// LASTMOD_ANTERIOR=<archivo> compara contra un manifiesto local; LASTMOD_SIN_RED=1 no lo busca en el sitio.
const anterior = await leerManifiestoAnterior();
const lastmod = server.calcularLastmod(huellas, anterior, today);
mkdirSync(join(dist, dirname(server.LASTMOD_PATH).slice(1)), { recursive: true });
writeFileSync(join(dist, server.LASTMOD_PATH.slice(1)), `${JSON.stringify(lastmod)}
`);
// /sitemap.xml es un índice y cada tipo va en su archivo (sitemap-agenda.xml, …): cobertura por tipo en Search Console.
const mapas = server.sitemapArchivos(pages, (/** @type {string} */ ruta) => lastmod.paginas[ruta]?.d ?? today);
writeFileSync(join(dist, 'sitemap.xml'), mapas.indice);
for (const [nombre, xml] of Object.entries(mapas.archivos)) writeFileSync(join(dist, nombre), xml);
console.log(lastmod.sinAnterior ? 'lastmod: sin manifiesto publicado para comparar; todas con la fecha de hoy' : `lastmod: ${lastmod.cambios.length} páginas nuevas o cambiadas y ${lastmod.salieron.length} que salieron del sitemap`);
writeFileSync(join(dist, 'robots.txt'), server.robotsTxt());
writeFileSync(join(dist, 'llms.txt'), server.llmsTxt(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS));
writeFileSync(join(dist, '_headers'), server.headersFile());
mkdirSync(join(dist, '.well-known'), { recursive: true });
writeFileSync(join(dist, '.well-known', 'security.txt'), server.securityTxt());

// Guías en Markdown para modelos de lenguaje: /blog/<slug>.md y /llms-full.txt.
const markdown = server.markdownFiles(server.AVAILABLE_MISSIONS);
for (const [path, text] of Object.entries(markdown)) writeFileSync(join(dist, path), text);

// Calendarios para suscribirse del próximo finde: gratis, elegidos, chicos y música (.ics).
for (const [path, feed] of Object.entries(server.weekendFeedFiles())) writeFileSync(join(dist, path.slice(1)), feed);

// Datos abiertos para agentes e IA (/api/*.json).
const openData = server.openDataFiles(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS, today);
for (const [path, data] of Object.entries(openData)) {
  const target = join(dist, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(data, null, 1)}
`);
}

// Ids sin ficha (dueño, 09/12/2026): copia oculta de un plan repetido o id viejo (content/curaduria/alias-agenda.json)
// → la ficha que se ve. functions/_middleware.ts la lee cuando una ficha /agenda/<id> no existe y, si el id está en la
// lista, redirige con 301 a la ficha que se ve.
const redirecciones = { ...server.AGENDA_REDIRECCIONES };
// Las copias terminadas que quedaron sin página (arriba) también redirigen a la que se ve.
for (const e of server.ENDED_EVENTS) if (!terminadas.includes(e)) redirecciones[e.id] ??= aliasAgenda[e.id].destino;
// Y los findes que ya pasaron van al que viene, en vez de dar 404 (22/12/2026).
for (const slug of server.findesPasados(today)) redirecciones[slug] ??= 'este-finde';
// Lo que tuvo ficha y ya no la tiene (tope, 45 días o salió de los datos) tampoco da 404 (23/12/2026).
const retiradas = ['retiradas', 'terminadas'].flatMap((n) => JSON.parse(readFileSync(`content/curaduria/${n}.json`, 'utf8')));
// Si el plan sigue con otra dirección (las que llevan el título, desde el 23/12), va a su ficha de hoy y no a "Este
// finde": el 29/12/2026 eran 26 planes vigentes, y Google perdía la página que ya conocía.
const conDireccion = [...conFicha, ...Object.keys(redirecciones)];
for (const r of retiradas) {
  const id = typeof r === 'string' ? r : r.id;
  if (conFicha.has(id) || Object.hasOwn(redirecciones, id)) continue;
  const hoy = server.direccionDeHoy(id, conDireccion);
  redirecciones[id] = hoy ? (redirecciones[hoy] ?? hoy) : 'este-finde';
}
// Lo que tiene página nunca redirige (29/12/2026): en la lista de retiradas había páginas de fecha, como fin-de-ano.
for (const { path } of pages) if (path.startsWith('/agenda/')) delete redirecciones[path.slice('/agenda/'.length)];
const redireccionesFile = join(dist, server.AGENDA_REDIRECCIONES_PATH.slice(1));
mkdirSync(dirname(redireccionesFile), { recursive: true });
writeFileSync(redireccionesFile, `${JSON.stringify(redirecciones, null, 1)}
`);

rmSync(ssrDir, { recursive: true, force: true });

async function leerManifiestoAnterior() {
  if (process.env.LASTMOD_ANTERIOR) return JSON.parse(readFileSync(process.env.LASTMOD_ANTERIOR, 'utf8'));
  if (process.env.LASTMOD_SIN_RED) return null;
  try {
    const res = await fetch(`https://www.chehagamos.com${server.LASTMOD_PATH}`, { signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
console.log(`prerender: ${pages.length} páginas + sitemap.xml, robots.txt, llms.txt, _headers, ${Object.keys(markdown).length} archivos Markdown, ${Object.keys(openData).length} archivos de datos y ${Object.keys(redirecciones).length} ids de la agenda que redirigen (copias repetidas e ids viejos)`);
