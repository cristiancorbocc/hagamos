// Auditoría técnica de SEO sobre dist/ (todas las páginas pre-renderizadas, sin red). Corre en `npm run check`.
// Errores (frenan el build): título, descripción, canonical, un solo h1, títulos duplicados, links internos rotos,
// sitemap con páginas que no existen o que no se indexan.
// Avisos (no frenan; los trabaja el analista SEO/GEO cada día): páginas huérfanas, contenido corto, descripciones
// duplicadas e imágenes sin alt.
// Uso: node scripts/check-seo.mjs [--reporte]   (--reporte escribe content/seo/auditoria.md)
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fechaBA } from '../src/lib/fechaBA.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://www.chehagamos.com';
const MAX_TITLE = 70;
const MAX_DESC = 160;
/** Excepciones explícitas a "sin …" (ruta + (título|descripción) → motivo). Vacía a propósito: hoy no hay ninguna. */
const CORTADOS_ACEPTADOS = {};
const MIN_DESC = 50;
const MIN_WORDS = 150;

const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) files.push(p);
  }
};
walk(dist);

const routeOf = (file) => {
  const r = `/${relative(dist, file).split(sep).join('/')}`.replace(/\.html$/, '');
  return r === '/index' ? '/' : r;
};
const known = new Map();
const exists = (route) => {
  if (route === '/') return true;
  if (!known.has(route)) known.set(route, existsSync(join(dist, `${route}.html`)) || existsSync(join(dist, route, 'index.html')) || existsSync(join(dist, route)));
  return known.get(route);
};

const pages = files.map((file) => {
  const html = readFileSync(file, 'utf8');
  const route = routeOf(file);
  const main = /<main[\s\S]*?<\/main>/.exec(html)?.[0] ?? html;
  return {
    route,
    title: decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '').trim(),
    description: decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '').trim(),
    canonical: /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1] ?? null,
    noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
    h1: (main.match(/<h1[\s>]/g) ?? []).length,
    words: text(main).split(' ').filter(Boolean).length,
    links: [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => decodeURIComponent(m[1]).replace(/(.)\/$/, '$1')),
    imgsNoAlt: (main.match(/<img(?![^>]*\balt=)[^>]*>/g) ?? []).length,
  };
});

const indexable = pages.filter((p) => !p.noindex && p.route !== '/404');
const errors = [];
const warnings = { huerfanas: [], cortas: [], descDuplicadas: [], sinAlt: [], cortados: [] };

for (const p of indexable) {
  const self = `${SITE}${p.route === '/' ? '/' : p.route}`;
  if (!p.title) errors.push(`${p.route}: sin <title>`);
  else if (p.title.length > MAX_TITLE) errors.push(`${p.route}: título de ${p.title.length} caracteres (máx. ${MAX_TITLE})`);
  if (!p.description) errors.push(`${p.route}: sin meta description`);
  else if (p.description.length > MAX_DESC || p.description.length < MIN_DESC) errors.push(`${p.route}: descripción de ${p.description.length} caracteres (${MIN_DESC} a ${MAX_DESC})`);
  // Los atajos (/hoy…) apuntan a su página de la agenda a propósito: canonical distinto pero existente.
  if (!p.canonical) errors.push(`${p.route}: sin canonical`);
  else if (p.canonical !== self && !exists(p.canonical.replace(SITE, '') || '/')) errors.push(`${p.route}: canonical a una página que no existe (${p.canonical})`);
  if (p.h1 !== 1) errors.push(`${p.route}: ${p.h1} h1 (tiene que haber uno)`);
  if (p.imgsNoAlt > 0) warnings.sinAlt.push(`${p.route} (${p.imgsNoAlt})`);
  // Cortado con "…": se lee a medias en Google; mejor un texto que entre entero.
  // Desde el 12/12/2026 es un error (no un aviso): si algo no se puede evitar, sumarlo a CORTADOS_ACEPTADOS con el motivo.
  if (/(…|\.\.\.)$/.test(p.title ?? '') && !CORTADOS_ACEPTADOS[`${p.route} (título)`]) errors.push(`${p.route}: título cortado con "…"`);
  if (/(…|\.\.\.)$/.test(p.description ?? '') && !CORTADOS_ACEPTADOS[`${p.route} (descripción)`]) errors.push(`${p.route}: descripción cortada con "…"`);
}

// Títulos y descripciones únicos entre las páginas canónicas (los atajos comparten los de su página).
const canonicalPages = indexable.filter((p) => p.canonical === `${SITE}${p.route === '/' ? '/' : p.route}`);
const dup = (key) => {
  const seen = new Map();
  for (const p of canonicalPages) if (p[key]) seen.set(p[key], [...(seen.get(p[key]) ?? []), p.route]);
  return [...seen].filter(([, r]) => r.length > 1);
};
for (const [t, r] of dup('title')) errors.push(`título repetido "${t}": ${r.join(', ')}`);
for (const [, r] of dup('description')) warnings.descDuplicadas.push(r.join(', '));

// Links internos a páginas (sin extensión) que no existen.
const broken = new Map();
for (const p of pages) for (const l of p.links) if (!/\.[a-z0-9]{2,5}$/i.test(l) && !exists(l)) broken.set(l, [...(broken.get(l) ?? []), p.route]);
for (const [l, from] of broken) errors.push(`link roto a ${l} (desde ${from.slice(0, 3).join(', ')}${from.length > 3 ? '…' : ''})`);

// Sitemap: todo lo listado existe y se indexa.
// /sitemap.xml es un índice (SEO-02, 11/12/2026): se recorren todos los sitemap-<tipo>.xml y cada página va en uno solo.
const indice = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const archivosMapa = [...indice.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
if (!indice.includes('<sitemapindex') || archivosMapa.length === 0) errors.push('sitemap: /sitemap.xml no es un índice con archivos');
const sitemap = archivosMapa.map((a) => readFileSync(join(dist, a), 'utf8')).join('\n');
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '') || '/');
const byRoute = new Map(pages.map((p) => [p.route, p]));
for (const r of listed) {
  const p = byRoute.get(r);
  if (!p) errors.push(`sitemap: ${r} no tiene página`);
  else if (p.noindex) errors.push(`sitemap: ${r} está en noindex`);
}

// Avisos: huérfanas (nadie las enlaza) y contenido corto.
const inbound = new Map();
for (const p of pages) for (const l of new Set(p.links)) if (l !== p.route) inbound.set(l, (inbound.get(l) ?? 0) + 1);
for (const r of listed) if (r !== '/' && !inbound.get(r)) warnings.huerfanas.push(r);
for (const p of canonicalPages) if (p.words < MIN_WORDS && p.route !== '/404') warnings.cortas.push(`${p.route} (${p.words} palabras)`);

const summary = `${indexable.length} páginas indexables, ${listed.length} en el sitemap`;
const warnCount = Object.values(warnings).reduce((n, l) => n + l.length, 0);

if (process.argv.includes('--reporte')) {
  const today = fechaBA();
  const section = (title, list, why) => [`## ${title} (${list.length})`, '', why, '', ...(list.length ? list.slice(0, 60).map((x) => `- ${x}`) : ['- Ninguna.']), ...(list.length > 60 ? [`- … y ${list.length - 60} más`] : []), ''];
  writeFileSync(
    join(root, 'content', 'seo', 'auditoria.md'),
    [
      `# Auditoría técnica de SEO (${today})`,
      '',
      `Generada por \`node scripts/check-seo.mjs --reporte\` sobre el build. ${summary}. Errores: ${errors.length}. Avisos: ${warnCount}.`,
      'Los errores frenan `npm run check`; los avisos los trabaja el analista SEO/GEO (los más visitados primero).',
      '',
      ...section('Errores', errors, 'Frenan la publicación.'),
      ...section('Páginas huérfanas', warnings.huerfanas, 'Están en el sitemap pero ninguna otra página las enlaza: sumarles links desde su barrio, tipo, guía o agenda.'),
      ...section('Contenido corto', warnings.cortas, `Menos de ${MIN_WORDS} palabras en el contenido principal: sumar respuesta directa, datos o FAQ reales.`),
      ...section('Descripciones repetidas', warnings.descDuplicadas, 'Cada página necesita su propia descripción.'),
      ...section('Imágenes sin alt', warnings.sinAlt, 'Agregar texto alternativo (o alt="" si es decorativa).'),
      ...section('Títulos o descripciones cortados con "…"', warnings.cortados, 'Escribir un texto que entre entero (título ≤70, descripción ≤160) o sumar una versión más corta a la lista de títulos.'),
    ].join('\n'),
  );
}

if (errors.length > 0) {
  console.error(`FALLA seo: ${errors.length} errores (${summary})`);
  for (const e of errors.slice(0, 40)) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`ok seo: ${summary}; avisos: ${warnings.huerfanas.length} huérfanas, ${warnings.cortas.length} cortas, ${warnings.descDuplicadas.length} descripciones repetidas, ${warnings.sinAlt.length} con imágenes sin alt, ${warnings.cortados.length} textos cortados con "…"`);
