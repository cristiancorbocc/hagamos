// Post-build: escribe en dist/ el HTML pre-renderizado de cada página pública, más
// sitemap.xml, robots.txt, llms.txt y _headers. Uso: `node scripts/prerender.mjs` (lo corre `npm run build`).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const server = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const pages = server.seoPages(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS);
for (const page of pages) {
  const html = server.renderDocument(template, page, server.renderPage(page.path));
  const target = join(dist, page.file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
}

// Atajos cortos (/hoy, /finde, /gratis): la misma página, con canonical a la ruta de la agenda (no compiten entre sí).
for (const [alias, target] of Object.entries(server.LANDING_ALIASES)) {
  writeFileSync(join(dist, `${alias.slice(1)}.html`), readFileSync(join(dist, `${target.slice(1)}.html`)));
}

const today = new Date().toISOString().slice(0, 10);

// Vista previa de /agenda/este-finde con los planes gratis del finde (se regenera en cada build).
// Si algo falla al dibujarla, va la imagen general: el sitio se publica igual.
mkdirSync(join(dist, 'og'), { recursive: true });
try {
  const { ogFindePng } = await import('./og-finde.mjs');
  writeFileSync(join(dist, 'og', 'este-finde.png'), ogFindePng(server.findeOg(server.CURRENT_EVENTS, server.todayInBuenosAires())));
} catch (error) {
  console.warn(`og-finde: no se pudo dibujar (${error.message}); va la imagen general`);
  writeFileSync(join(dist, 'og', 'este-finde.png'), readFileSync(join(dist, 'og.png')));
}
writeFileSync(join(dist, 'sitemap.xml'), server.sitemapXml(pages, today));
writeFileSync(join(dist, 'robots.txt'), server.robotsTxt());
writeFileSync(join(dist, 'llms.txt'), server.llmsTxt(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS));
writeFileSync(join(dist, '_headers'), server.headersFile());
mkdirSync(join(dist, '.well-known'), { recursive: true });
writeFileSync(join(dist, '.well-known', 'security.txt'), server.securityTxt());

// Guías en Markdown para modelos de lenguaje: /blog/<slug>.md y /llms-full.txt.
const markdown = server.markdownFiles(server.AVAILABLE_MISSIONS);
for (const [path, text] of Object.entries(markdown)) writeFileSync(join(dist, path), text);

// Calendario para suscribirse: planes gratis del próximo finde (.ics).
const [feedPath, feed] = server.weekendFeedFile();
writeFileSync(join(dist, feedPath.slice(1)), feed);

// Datos abiertos para agentes e IA (/api/*.json).
const openData = server.openDataFiles(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS, today);
for (const [path, data] of Object.entries(openData)) {
  const target = join(dist, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(data, null, 1)}
`);
}

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: ${pages.length} páginas + sitemap.xml, robots.txt, llms.txt, _headers, ${Object.keys(markdown).length} archivos Markdown y ${Object.keys(openData).length} archivos de datos`);
