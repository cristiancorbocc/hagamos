// Control de datos estructurados (JSON-LD) en dist/, después del build.
// Los tipos de schema-dts (src/seo/meta.ts) frenan propiedades mal escritas al compilar; esto revisa lo que
// realmente sale en cada página con las reglas de Google Search Central para cada tipo, más reglas generales:
// - JSON válido y @context de schema.org;
// - sin valores vacíos ni null;
// - URLs absolutas a https (las nuestras, siempre a www.chehagamos.com);
// - fechas en formato ISO 8601;
// - propiedades obligatorias por tipo (Event, BreadcrumbList, FAQPage, ItemList, artículos, lugares, Organization).
// Uso: npm run build && npm run jsonld
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://www.chehagamos.com';
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));

const URL_KEYS = new Set(['url', 'item', 'image', 'logo', 'sameAs', 'contentUrl', 'thumbnailUrl', 'mainEntityOfPage']);
const DATE_KEYS = new Set(['startDate', 'endDate', 'datePublished', 'dateModified', 'validFrom']);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)?)?$/;

const types = (n) => [].concat(n?.['@type'] ?? []);
const has = (n, k) => n?.[k] !== undefined && n?.[k] !== '' && !(Array.isArray(n[k]) && n[k].length === 0);
const textOf = (v) => (typeof v === 'string' ? v : v?.name ?? v?.['@id'] ?? '');

/** Reglas por tipo: devuelven la lista de problemas del nodo. */
const RULES = {
  Event: (n) => [
    !has(n, 'name') && 'Event sin name',
    !has(n, 'startDate') && 'Event sin startDate',
    !has(n, 'location') && 'Event sin location',
    has(n, 'location') && types(n.location).includes('Place') && !has(n.location, 'address') && !has(n.location, 'geo') && 'Event: location (Place) sin address',
    has(n, 'location') && types(n.location).includes('Place') && !has(n.location, 'name') && 'Event: location (Place) sin name',
    has(n, 'endDate') && has(n, 'startDate') && String(n.endDate).slice(0, 10) < String(n.startDate).slice(0, 10) && 'Event: endDate antes de startDate',
  ],
  BreadcrumbList: (n) => {
    const items = [].concat(n.itemListElement ?? []);
    if (!items.length) return ['BreadcrumbList sin itemListElement'];
    return items.flatMap((it, i) => [
      it.position !== i + 1 && `BreadcrumbList: posición ${it.position} en el lugar ${i + 1}`,
      !has(it, 'name') && `BreadcrumbList: ítem ${i + 1} sin name`,
      i < items.length - 1 && !has(it, 'item') && `BreadcrumbList: ítem ${i + 1} sin item (solo el último puede no tenerlo)`,
    ]);
  },
  FAQPage: (n) => {
    const qs = [].concat(n.mainEntity ?? []);
    if (!qs.length) return ['FAQPage sin preguntas'];
    return qs.flatMap((q, i) => [
      !types(q).includes('Question') && `FAQPage: entrada ${i + 1} no es Question`,
      !has(q, 'name') && `FAQPage: pregunta ${i + 1} sin name`,
      !has(q?.acceptedAnswer, 'text') && `FAQPage: pregunta ${i + 1} sin acceptedAnswer.text`,
    ]);
  },
  ItemList: (n) => {
    const items = [].concat(n.itemListElement ?? []);
    if (!items.length) return ['ItemList vacío'];
    return [
      has(n, 'numberOfItems') && n.numberOfItems !== items.length && `ItemList: numberOfItems ${n.numberOfItems} pero hay ${items.length}`,
      ...items.flatMap((it, i) => [
        types(it).includes('ListItem') && it.position !== i + 1 && `ItemList: posición ${it.position} en el lugar ${i + 1}`,
        types(it).includes('ListItem') && !has(it, 'url') && !has(it, 'item') && `ItemList: ítem ${i + 1} sin url ni item`,
      ]),
    ];
  },
  BlogPosting: (n, nested) => articleRules(n, nested),
  Article: (n, nested) => articleRules(n, nested),
  TouristAttraction: (n) => [!has(n, 'name') && 'TouristAttraction sin name'],
  // Lugares por tipo (src/seo/placeType.ts): Google pide nombre y dirección para un negocio local.
  ...Object.fromEntries(
    ['Restaurant', 'BarOrPub', 'CafeOrCoffeeShop', 'IceCreamShop', 'Museum', 'Park', 'PerformingArtsTheater', 'MusicVenue', 'ComedyClub', 'NightClub', 'EntertainmentBusiness', 'AmusementPark', 'SportsActivityLocation', 'LocalBusiness'].map((t) => [
      t,
      (n, nested) => [!has(n, 'name') && `${t} sin name`, !nested && !has(n, 'address') && `${t} sin address`],
    ]),
  ),
  Place: (n) => [!has(n, 'name') && 'Place sin name'],
  Organization: (n) => [!has(n, 'name') && 'Organization sin name'],
  WebSite: (n) => [!has(n, 'name') && 'WebSite sin name', !has(n, 'url') && 'WebSite sin url'],
  Offer: (n) => [has(n, 'price') && !has(n, 'priceCurrency') && 'Offer con price y sin priceCurrency'],
  GeoCoordinates: (n) => [
    !(typeof n.latitude === 'number' && Math.abs(n.latitude) <= 90) && 'GeoCoordinates: latitude inválida',
    !(typeof n.longitude === 'number' && Math.abs(n.longitude) <= 180) && 'GeoCoordinates: longitude inválida',
  ],
};

/** Artículos: lo que Google pide para mostrarlos bien (en listas anidadas alcanza con headline y url). */
function articleRules(n, nested) {
  if (nested) return [!has(n, 'headline') && 'artículo sin headline'];
  return [
    !has(n, 'headline') && 'artículo sin headline',
    has(n, 'headline') && String(n.headline).length > 110 && `artículo: headline de ${String(n.headline).length} caracteres (máx. 110)`,
    !has(n, 'datePublished') && 'artículo sin datePublished',
    !has(n, 'image') && 'artículo sin image',
    !has(n, 'author') && 'artículo sin author',
    has(n, 'author') && !textOf(n.author) && 'artículo: author sin name',
  ];
}

/** Recorre el nodo: reglas generales en cada valor y reglas por tipo en cada objeto con @type. */
function check(node, path, nested, out) {
  if (Array.isArray(node)) return node.forEach((v, i) => check(v, `${path}[${i}]`, nested, out));
  if (node === null) return out.push(`${path}: null`);
  if (typeof node !== 'object') return;
  for (const t of types(node)) for (const p of RULES[t]?.(node, nested) ?? []) if (p) out.push(`${path} ${p}`);
  for (const [k, v] of Object.entries(node)) {
    const at = `${path}.${k}`;
    if (v === '' || v === null) out.push(`${at}: vacío`);
    for (const s of [].concat(v)) {
      if (typeof s !== 'string') continue;
      if (URL_KEYS.has(k) && !/^https:\/\//.test(s)) out.push(`${at}: URL no absoluta o sin https ("${s.slice(0, 60)}")`);
      if (URL_KEYS.has(k) && /chehagamos\.com/.test(s) && !s.startsWith(SITE)) out.push(`${at}: URL propia fuera de ${SITE} ("${s.slice(0, 60)}")`);
      if (DATE_KEYS.has(k) && !ISO_DATE.test(s)) out.push(`${at}: fecha que no es ISO 8601 ("${s}")`);
    }
    if (typeof v === 'object' && k !== '@context') check(v, at, true, out);
  }
}

const problems = [];
const counts = {};
let blocks = 0;
const files = walk('dist');
for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const page = '/' + f.split(/[\\/]/).slice(1).join('/').replace(/(index)?\.html$/, '');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    blocks++;
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch (e) {
      problems.push(`${page}: JSON-LD que no es JSON válido (${e.message})`);
      continue;
    }
    for (const node of [].concat(data)) {
      if (node['@context'] !== 'https://schema.org') problems.push(`${page}: @context distinto de https://schema.org`);
      for (const t of types(node)) counts[t] = (counts[t] ?? 0) + 1;
      const out = [];
      check(node, types(node).join('/') || '?', false, out);
      for (const p of out) problems.push(`${page}: ${p}`);
    }
  }
}

if (problems.length) {
  console.error(`✗ datos estructurados: ${problems.length} problema(s) en ${blocks} bloques JSON-LD:`);
  for (const p of [...new Set(problems)].slice(0, 60)) console.error(`- ${p}`);
  process.exit(1);
}
const summary = Object.entries(counts)
  .sort((a, b) => b[1] - a[1])
  .map(([t, n]) => `${t} ${n}`)
  .join(', ');
console.log(`ok datos estructurados: ${blocks} bloques en ${files.length} páginas (${summary})`);
