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

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(dist, 'sitemap.xml'), server.sitemapXml(pages, today));
writeFileSync(join(dist, 'robots.txt'), server.robotsTxt());
writeFileSync(join(dist, 'llms.txt'), server.llmsTxt(server.AVAILABLE_MISSIONS, server.CURRENT_EVENTS));
writeFileSync(join(dist, '_headers'), server.headersFile());

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: ${pages.length} páginas + sitemap.xml, robots.txt, llms.txt, _headers`);
