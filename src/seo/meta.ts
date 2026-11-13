// Metadatos por página, datos estructurados (schema.org) y archivos para buscadores.
// Funciones puras: las usa el prerender del build y los tests.

import { INDEXING_ENABLED, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../config/site';
import { AUDIENCE_LABEL, costLabel, minutesLabel } from '../domain/labels';
import { audiencesOf } from '../domain/recommender';
import { ideaPath } from '../domain/share';
import type { Mission } from '../domain/types';
import { displayTitle } from '../events/agenda';
import { CATEGORY_INFO, categoryPath, presentCategories } from '../events/categories';
import type { AgendaEvent } from '../events/importer';
import { FAQ } from './faq';

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  /** Ruta pública, p. ej. "/idea/carta-001". */
  path: string;
  /** Archivo a generar dentro de dist/, p. ej. "idea/carta-001.html". */
  file: string;
  title: string;
  description: string;
  type: 'website' | 'article';
  jsonLd: JsonLd[];
  /** Incluir en sitemap y llms.txt. */
  listed: boolean;
  /** Página privada o de error: siempre noindex y sin canonical. */
  noindex?: boolean;
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`;

const clip = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

export function websiteLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'es-AR',
    description: SITE_DESCRIPTION,
  };
}

export function faqLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'es-AR',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

/** Cada idea es un “cómo hacerlo”: ideal para respuestas paso a paso de buscadores con IA. */
export function howToLd(m: Mission): JsonLd {
  const ld: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: m.title,
    description: m.hook,
    inLanguage: 'es-AR',
    url: absoluteUrl(ideaPath(m.id)),
    totalTime: `PT${m.estimatedMinutes}M`,
    step: m.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
  };
  if (m.prepMinutes > 0) ld.prepTime = `PT${m.prepMinutes}M`;
  if (m.materialsOptional.length > 0)
    ld.supply = m.materialsOptional.map((name) => ({ '@type': 'HowToSupply', name }));
  return ld;
}

/** Actividad de la agenda oficial como schema.org Event, con la fuente original como URL. */
export function eventLd(e: AgendaEvent): JsonLd {
  const ld: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: displayTitle(e.title),
    startDate: e.start,
    endDate: e.end,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: absoluteUrl(`/agenda/${e.id}`),
    ...(e.ticketUrl ? { offers: { '@type': 'Offer', url: e.ticketUrl } } : {}),
    location: {
      '@type': 'Place',
      name: e.venue || e.address,
      address: {
        '@type': 'PostalAddress',
        streetAddress: e.address,
        addressLocality: 'Ciudad Autónoma de Buenos Aires',
        addressCountry: 'AR',
      },
      ...(e.lat !== null && e.lng !== null ? { geo: { '@type': 'GeoCoordinates', latitude: e.lat, longitude: e.lng } } : {}),
    },
  };
  if (e.description) ld.description = e.description;
  if (e.free === true) ld.isAccessibleForFree = true;
  return ld;
}

export function breadcrumbLd(m: Mission): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Ideas', item: absoluteUrl('/ideas') },
      { '@type': 'ListItem', position: 3, name: m.title, item: absoluteUrl(ideaPath(m.id)) },
    ],
  };
}

export function ideaDescription(m: Mission): string {
  const who = audiencesOf(m)
    .map((a) => AUDIENCE_LABEL[a].toLowerCase())
    .join(', ');
  return clip(`${m.hook} Plan ${who}, ${minutesLabel(m.estimatedMinutes)}, ${costLabel(m).toLowerCase()}.`);
}

/** Páginas a pre-generar. Las rutas privadas (/guardadas) no se listan. */
export function seoPages(missions: readonly Mission[], events: readonly AgendaEvent[] = []): PageMeta[] {
  return [
    {
      path: '/',
      file: 'index.html',
      title: `${SITE_NAME} · ¿Qué hacemos hoy en Buenos Aires?`,
      description: SITE_DESCRIPTION,
      type: 'website',
      jsonLd: [websiteLd()],
      listed: true,
    },
    {
      path: '/ideas',
      file: 'ideas.html',
      title: `Buscar un plan · ${SITE_NAME}`,
      description:
        'Decí con quién salís, cuánto tiempo y qué presupuesto tenés, y recibí hasta tres planes al toque.',
      type: 'website',
      jsonLd: [],
      listed: true,
    },
    {
      path: '/agenda',
      file: 'agenda.html',
      title: `Agenda de actividades en Buenos Aires · ${SITE_NAME}`,
      description:
        'Actividades oficiales en la Ciudad de Buenos Aires para hoy, el finde y los próximos 90 días: música, teatro, ferias y más, con días, horarios y cómo llegar.',
      type: 'website',
      jsonLd: events.slice(0, 60).map(eventLd),
      listed: true,
    },
    {
      path: '/como-funciona',
      file: 'como-funciona.html',
      title: `Cómo funciona y preguntas frecuentes · ${SITE_NAME}`,
      description: clip(FAQ.map((f) => f.answer).join(' ')),
      type: 'website',
      jsonLd: [faqLd()],
      listed: true,
    },
    ...presentCategories(events).map<PageMeta>((c) => {
      const list = events.filter((e) => e.category === c);
      return {
        path: categoryPath(c),
        file: `agenda/categoria/${CATEGORY_INFO[c].slug}.html`,
        title: `${CATEGORY_INFO[c].label} en Buenos Aires · Agenda · ${SITE_NAME}`,
        description: clip(
          `${CATEGORY_INFO[c].label} en la Ciudad de Buenos Aires: ${list.length} ${list.length === 1 ? 'actividad' : 'actividades'} para los próximos 90 días, con días, horarios, entradas y cómo llegar.`,
        ),
        type: 'website' as const,
        jsonLd: list.slice(0, 30).map(eventLd),
        listed: true,
      };
    }),
    ...events.map<PageMeta>((e) => ({
      path: `/agenda/${e.id}`,
      file: `agenda/${e.id}.html`,
      title: `${displayTitle(e.title)} · Agenda · ${SITE_NAME}`,
      description: clip(
        `${displayTitle(e.title)}: ${e.category.toLowerCase()} en ${e.venue || 'Buenos Aires'}. ${e.schedule}${e.free === true ? ' Gratis.' : ''}`,
      ),
      type: 'article',
      jsonLd: [eventLd(e)],
      listed: true,
    })),
    ...missions.map<PageMeta>((m) => ({
      path: ideaPath(m.id),
      file: `idea/${m.id}.html`,
      title: `${m.title} · ${SITE_NAME}`,
      description: ideaDescription(m),
      type: 'article',
      jsonLd: [howToLd(m), breadcrumbLd(m)],
      listed: true,
    })),
    {
      path: '/guardadas',
      file: 'guardadas.html',
      title: `Guardadas · ${SITE_NAME}`,
      description: 'Tus planes guardados y hechos, solo en este dispositivo.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/redes',
      file: 'redes.html',
      title: `Contenido para redes · ${SITE_NAME}`,
      description: 'Placas y texto del carrusel semanal para Instagram y TikTok.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/404',
      file: '404.html',
      title: `Esta página no existe · ${SITE_NAME}`,
      description: 'La página que buscás no existe.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
  ];
}

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** JSON dentro de <script>: evita cerrar la etiqueta desde el contenido. */
const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export function robotsContent(indexing = INDEXING_ENABLED): string {
  return indexing ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex, nofollow';
}

/** Etiquetas <head> específicas de la página. */
export function headTags(page: PageMeta, indexing = INDEXING_ENABLED): string {
  const url = absoluteUrl(page.path);
  return [
    `<title>${escapeText(page.title)}</title>`,
    `<meta name="description" content="${escapeAttr(page.description)}" />`,
    `<meta name="robots" content="${robotsContent(indexing && !page.noindex)}" />`,
    ...(page.noindex ? [] : [`<link rel="canonical" href="${url}" />`]),
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:type" content="${page.type}" />`,
    `<meta property="og:title" content="${escapeAttr(page.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    // Vista previa con imagen en WhatsApp, iMessage y redes (public/og.png, generada con `npm run og:image`).
    `<meta property="og:image" content="${absoluteUrl('/og.png')}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Che, hagamos: ¿qué hacemos hoy? Planes y agenda en Buenos Aires" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...page.jsonLd.map((ld) => `<script type="application/ld+json">${safeJson(ld)}</script>`),
  ].join('\n    ');
}

/** Inserta head y cuerpo pre-renderizado en la plantilla de index.html. */
export function renderDocument(template: string, page: PageMeta, bodyHtml: string, indexing = INDEXING_ENABLED): string {
  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<meta name="robots"[^>]*>\s*/, '')
    .replace('</head>', `    ${headTags(page, indexing)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
}

export function sitemapXml(pages: PageMeta[], lastmod: string): string {
  const urls = pages
    .filter((p) => p.listed)
    .map((p) => `  <url><loc>${absoluteUrl(p.path)}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Con indexación: abierto a buscadores y a crawlers de IA (GEO). Sin ella: todo bloqueado. */
export function robotsTxt(indexing = INDEXING_ENABLED): string {
  if (!indexing) {
    return '# Indexación desactivada hasta aprobar el nombre (src/config/site.ts).\nUser-agent: *\nDisallow: /\n';
  }
  return [
    '# Buscadores tradicionales y buscadores con IA son bienvenidos.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /guardadas',
    '',
    `Sitemap: ${absoluteUrl('/sitemap.xml')}`,
    '',
  ].join('\n');
}

/** llms.txt: resumen legible para modelos de lenguaje (propuesta llmstxt.org). */
export function llmsTxt(missions: readonly Mission[]): string {
  const ideas = missions
    .map((m) => `- [${m.title}](${absoluteUrl(ideaPath(m.id))}): ${m.hook}`)
    .join('\n');
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    'Funciona en español rioplatense (es-AR). No requiere registro. Las recomendaciones se eligen con reglas fijas según público (pareja, amigos, grupo), tiempo, presupuesto, energía y lugar.',
    '',
    '## Páginas',
    '',
    `- [Inicio](${absoluteUrl('/')}): elegir con quién salen y ver tres ideas.`,
    `- [Buscar un plan](${absoluteUrl('/ideas')}): filtros de tiempo, presupuesto, energía y lugar.`,
    `- [Agenda en Buenos Aires](${absoluteUrl('/agenda')}): actividades oficiales de la Ciudad para los próximos 90 días (fuente: Turismo BA, CC BY 2.5 AR).`,
    `- [Cómo funciona y preguntas frecuentes](${absoluteUrl('/como-funciona')})`,
    '',
    '## Ideas',
    '',
    ideas,
    '',
  ].join('\n');
}

/** Cabeceras de Cloudflare Pages; X-Robots-Tag sigue al interruptor. */
export function headersFile(indexing = INDEXING_ENABLED): string {
  return [
    '# Generado por scripts/prerender.mjs (no editar a mano).',
    '/*',
    "  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: geolocation=(), camera=(), microphone=(), payment=(), usb=(), interest-cohort=()',
    '  X-Frame-Options: DENY',
    ...(indexing ? [] : ['  X-Robots-Tag: noindex, nofollow']),
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '# El service worker nunca se cachea: así cada publicación nueva llega a quien tiene la app instalada.',
    '/sw.js',
    '  Cache-Control: no-cache',
    '',
  ].join('\n');
}
