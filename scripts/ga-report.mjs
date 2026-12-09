// Reporte diario de Google Analytics 4 → content/analytics/latest.json (y una copia por día en history/).
// Lo corre GitHub Actions (.github/workflows/analytics-diario.yml) y lo lee la rutina diaria de Claude para decidir
// mejoras de UX, SEO y contenido con datos. Solo números agregados: páginas, eventos, dispositivos y canales.
//
// Necesita dos secretos del repo (ver docs/ANALYTICS_CONECTOR.md):
//   GA_PROPERTY_ID  número de la propiedad de GA4 (no el G-XXXX)
//   GA_SA_KEY       JSON de la clave de una cuenta de servicio con rol Lector en esa propiedad
// Sin secretos, avisa y sale sin error (el workflow no publica nada).
// Sin dependencias: firma el token con node:crypto.
import { createSign } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { agruparFuentes } from './lib/fuentes-trafico.mjs';
import { GOAL, pacing } from './lib/goal.mjs';

const PROPERTY = process.env.GA_PROPERTY_ID?.trim();
const KEY_JSON = process.env.GA_SA_KEY?.trim();
if (!PROPERTY || !KEY_JSON) {
  console.log('::notice::Faltan GA_PROPERTY_ID o GA_SA_KEY: no se generó el reporte (ver docs/ANALYTICS_CONECTOR.md).');
  process.exit(0);
}
if (!/^\d+$/.test(PROPERTY)) {
  console.log('::error::GA_PROPERTY_ID tiene que ser el número de la propiedad (Admin → Detalles de la propiedad), no el ID G-.');
  process.exit(1);
}

const b64url = (s) => Buffer.from(s).toString('base64url');

async function accessToken() {
  const key = JSON.parse(KEY_JSON);
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(
    JSON.stringify({
      iss: key.client_email,
      scope: 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claims}`);
  const jwt = `${header}.${claims}.${signer.sign(key.private_key).toString('base64url')}`;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  if (!res.ok) throw new Error(`token: ${res.status} ${await res.text()}`);
  return (await res.json()).access_token;
}

// Personas, no robots (auditoría del 08/12/2026, docs/AUDITORIA_ANALYTICS.md). GA4 no deja filtrar por dominio,
// pantalla ni ciudad en su configuración, así que el filtro va en cada consulta y vale también hacia atrás:
// - solo el dominio publicado (las pruebas en localhost sumaron 213 sesiones el 04/12);
// - sin las pantallas de robots: 2000×2000 (lector de links de Meta), 412×823 (Lighthouse), 800×600, 1024×1024 y
//   1920×10000 (capturas automáticas);
// - sin las ciudades de centros de datos de Meta, Microsoft (GitHub Actions), Amazon y Google, donde no vive nuestro
//   público y desde donde entran los lectores de links con pantallas comunes.
export const PANTALLAS_ROBOT = ['2000x2000', '412x823', '800x600', '1024x1024', '1920x10000'];
export const CIUDADES_CENTRO_DE_DATOS = [
  'Prineville', 'Forest City', 'Altoona', 'Lulea', 'Dublin', 'Fort Worth', 'Springfield', // Meta
  'Des Moines', 'Boydton', 'San Antonio', 'Phoenix', 'Flint Hill', 'Cheyenne', // Microsoft
  'Boardman', 'Ashburn', 'Moses Lake', // Amazon
  'Council Bluffs', 'The Dalles', // Google
];
const LIMPIO = [
  { filter: { fieldName: 'hostName', stringFilter: { value: 'www.chehagamos.com' } } },
  { notExpression: { filter: { fieldName: 'screenResolution', inListFilter: { values: PANTALLAS_ROBOT } } } },
  { notExpression: { filter: { fieldName: 'city', inListFilter: { values: CIUDADES_CENTRO_DE_DATOS } } } },
];
/** Suma el filtro de personas al de la consulta (si tiene). `bruto: true` = sin filtrar, para comparar. */
function conLimpio(body) {
  const { bruto, ...rest } = body;
  if (bruto) return rest;
  const propio = rest.dimensionFilter ? [rest.dimensionFilter] : [];
  return { ...rest, dimensionFilter: { andGroup: { expressions: [...LIMPIO, ...propio] } } };
}

async function report(token, body) {
  body = conLimpio(body);
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY}:runReport`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`runReport: ${res.status} ${await res.text()}`);
  const data = await res.json();
  const dims = (data.dimensionHeaders ?? []).map((h) => h.name);
  const mets = (data.metricHeaders ?? []).map((h) => h.name);
  return (data.rows ?? []).map((r) => {
    const row = {};
    dims.forEach((d, i) => (row[d] = r.dimensionValues[i].value));
    mets.forEach((m, i) => (row[m] = Number(r.metricValues[i].value)));
    return row;
  });
}

const range = (days) => [{ startDate: `${days}daysAgo`, endDate: 'yesterday' }];
const top = (n, metric) => ({ limit: n, orderBys: [{ metric: { metricName: metric }, desc: true }] });

const token = await accessToken();
const BLOG_EVENTS = ['page_view', 'blog_read_50', 'blog_read_100', 'toc_click', 'blog_related', 'blog_cta', 'directions_click', 'share'];
const TOTALES = ['activeUsers', 'sessions', 'engagedSessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration'].map((name) => ({ name }));
const [bruto28] = await report(token, { bruto: true, dateRanges: range(28), metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }] });
const [totals7, totals28, daily, pages, landings, events, devices, channels, noResults, blogEvents] = await Promise.all([
  report(token, { dateRanges: range(7), metrics: TOTALES }),
  report(token, { dateRanges: range(28), metrics: TOTALES }),
  report(token, { dateRanges: range(28), dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
  report(token, { dateRanges: range(28), dimensions: [{ name: 'pagePath' }], metrics: ['screenPageViews', 'activeUsers', 'userEngagementDuration', 'engagementRate'].map((name) => ({ name })), ...top(60, 'screenPageViews') }),
  report(token, { dateRanges: range(28), dimensions: [{ name: 'landingPage' }], metrics: ['sessions', 'engagementRate', 'bounceRate'].map((name) => ({ name })), ...top(30, 'sessions') }),
  report(token, { dateRanges: range(28), dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }], ...top(40, 'eventCount') }),
  report(token, { dateRanges: range(28), dimensions: [{ name: 'deviceCategory' }], metrics: [{ name: 'activeUsers' }, { name: 'engagementRate' }], ...top(5, 'activeUsers') }),
  report(token, { dateRanges: range(28), dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }, { name: 'engagementRate' }], ...top(10, 'sessions') }),
  // Dónde la gente se queda sin resultados (por página).
  report(token, {
    dateRanges: range(28),
    dimensions: [{ name: 'pagePath' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'no_results' } } },
    ...top(20, 'eventCount'),
  }),
  // Blog: eventos por página (sin dimensiones personalizadas: la página dice qué guía es).
  report(token, {
    dateRanges: range(28),
    dimensions: [{ name: 'pagePath' }, { name: 'eventName' }],
    metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
    dimensionFilter: {
      andGroup: {
        expressions: [
          { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/blog' } } },
          { filter: { fieldName: 'eventName', inListFilter: { values: BLOG_EVENTS } } },
        ],
      },
    },
    limit: 1000,
  }),
]);

// Redes → sitio: visitas por día, red, campaña (historia, shorts) y página de llegada. El equipo de redes cruza esto
// con el link y la fecha de cada publicación para saber cuál trajo gente y si esa gente se quedó.
const SOCIAL_SOURCES = '(?i).*(instagram|tiktok|youtube|youtu\\.be|facebook|fb\\.|threads|whatsapp|pinterest|linktr).*';
const socialRows = await report(token, {
  dateRanges: range(28),
  dimensions: [{ name: 'date' }, { name: 'sessionSource' }, { name: 'sessionCampaignName' }, { name: 'landingPage' }],
  metrics: ['sessions', 'engagedSessions', 'screenPageViews', 'averageSessionDuration'].map((name) => ({ name })),
  dimensionFilter: { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'FULL_REGEXP', value: SOCIAL_SOURCES } } },
  orderBys: [{ dimension: { dimensionName: 'date' } }],
  limit: 2000,
}).catch((e) => (console.log(`::warning::Redes → sitio no disponible: ${e.message}`), []));
const network = (src) => {
  const s = src.toLowerCase();
  if (s.includes('instagram')) return 'instagram';
  if (s.includes('tiktok')) return 'tiktok';
  if (s.includes('youtu')) return 'youtube';
  if (s.includes('facebook') || s.startsWith('fb')) return 'facebook';
  if (s.includes('threads')) return 'threads';
  if (s.includes('whatsapp')) return 'whatsapp';
  return s;
};
const socialByNetwork = {};
for (const r of socialRows) {
  const n = (socialByNetwork[network(r.sessionSource)] ??= { sessions: 0, engagedSessions: 0, screenPageViews: 0 });
  n.sessions += r.sessions;
  n.engagedSessions += r.engagedSessions;
  n.screenPageViews += r.screenPageViews;
}
// Una fila por día + red + campaña + página (m.facebook.com y l.facebook.com son la misma red).
const merged = {};
for (const r of socialRows) {
  const campaign = /^\(.*\)$/.test(r.sessionCampaignName) ? null : r.sessionCampaignName;
  const date = `${r.date.slice(0, 4)}-${r.date.slice(4, 6)}-${r.date.slice(6, 8)}`;
  const k = [date, network(r.sessionSource), campaign, r.landingPage].join('|');
  const m = (merged[k] ??= { date, network: network(r.sessionSource), campaign, landingPage: r.landingPage, sessions: 0, engagedSessions: 0, views: 0, seconds: 0 });
  m.sessions += r.sessions;
  m.engagedSessions += r.engagedSessions;
  m.views += r.screenPageViews;
  m.seconds += r.averageSessionDuration * r.sessions;
}
const social = {
  range: 'últimos 28 días, hasta ayer',
  byNetwork: socialByNetwork,
  rows: Object.values(merged).map(({ views, seconds, ...m }) => ({
    ...m,
    pagesPerSession: m.sessions ? Math.round((views / m.sessions) * 10) / 10 : 0,
    avgSeconds: m.sessions ? Math.round(seconds / m.sessions) : 0,
  })),
};

// Personas vs. robots (08/12/2026): casi todas las sesiones de "redes" eran el lector de links de Meta (centros de datos
// de EE. UU., Irlanda y Suecia, 5 s, el minuto en que sale cada publicación) y bajaban el promedio a menos de 10 s.
// Desde Argentina = el público del sitio; ahí se lee cuánto se queda la gente de verdad por canal.
const DESDE_AR = { filter: { fieldName: 'country', stringFilter: { value: 'Argentina' } } };
const channelsArgentina = await report(token, {
  dateRanges: range(28),
  dimensions: [{ name: 'sessionDefaultChannelGroup' }],
  metrics: ['sessions', 'engagementRate', 'averageSessionDuration', 'screenPageViews'].map((name) => ({ name })),
  dimensionFilter: DESDE_AR,
  ...top(10, 'sessions'),
}).catch((e) => (console.log(`::warning::Canales desde Argentina no disponibles: ${e.message}`), []));
const socialArgentina = await report(token, {
  dateRanges: range(28),
  dimensions: [{ name: 'sessionSource' }],
  metrics: ['sessions', 'engagedSessions', 'averageSessionDuration', 'screenPageViews'].map((name) => ({ name })),
  dimensionFilter: { andGroup: { expressions: [DESDE_AR, { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'FULL_REGEXP', value: SOCIAL_SOURCES } } }] } },
  limit: 50,
}).catch(() => []);
social.byNetworkArgentina = {};
for (const r of socialArgentina) {
  const n = (social.byNetworkArgentina[network(r.sessionSource)] ??= { sessions: 0, engagedSessions: 0, screenPageViews: 0, seconds: 0 });
  n.sessions += r.sessions;
  n.engagedSessions += r.engagedSessions;
  n.screenPageViews += r.screenPageViews;
  n.seconds += r.averageSessionDuration * r.sessions;
}
for (const n of Object.values(social.byNetworkArgentina)) {
  n.avgSeconds = n.sessions ? Math.round(n.seconds / n.sessions) : 0;
  delete n.seconds;
}

// Fuentes por nombre (dueño, 08/12/2026): Google, Bing, IAs, redes y directo, esta semana contra la anterior, con
// rebote y segundos de interacción por sesión. Lo lee el orquestador (scripts/orquestador.mjs).
const FUENTE_METRICAS = ['sessions', 'engagedSessions', 'userEngagementDuration', 'bounceRate'].map((name) => ({ name }));
const fuentes = (startDate, endDate) =>
  report(token, { dateRanges: [{ startDate, endDate }], dimensions: [{ name: 'sessionSource' }], metrics: FUENTE_METRICAS, limit: 300 })
    .then(agruparFuentes)
    .catch((e) => (console.log(`::warning::Fuentes de tráfico no disponibles: ${e.message}`), null));
const traffic = { last7: await fuentes('7daysAgo', 'yesterday'), prev7: await fuentes('14daysAgo', '8daysAgo') };

// Search Console: con qué búsquedas aparecemos en Google, en qué posición y cuántos clics. Si la cuenta de servicio
// todavía no tiene permiso en Search Console, se avisa y el resto del reporte sigue igual.
const GSC_SITE = 'sc-domain:chehagamos.com';
const day = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
async function gsc(dimensions, rowLimit) {
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}/searchAnalytics/query`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    // Search Console tarda ~2-3 días en tener los datos completos.
    body: JSON.stringify({ startDate: day(30), endDate: day(2), dimensions, rowLimit }),
  });
  if (!res.ok) throw new Error(`searchAnalytics: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return ((await res.json()).rows ?? []).map((r) => ({
    ...Object.fromEntries(dimensions.map((d, i) => [d, r.keys[i]])),
    clicks: r.clicks,
    impressions: r.impressions,
    ctr: Math.round(r.ctr * 1000) / 10,
    position: Math.round(r.position * 10) / 10,
  }));
}
let searchConsole = null;
try {
  const [queries, gscPages, queryPage] = await Promise.all([gsc(['query'], 200), gsc(['page'], 200), gsc(['query', 'page'], 500)]);
  searchConsole = {
    range: `${day(30)} a ${day(2)}`,
    queries,
    pages: gscPages,
    // Oportunidades: búsquedas con impresiones en posiciones 5-20 (un empujón y entran arriba) y páginas que se ven
    // mucho pero se clican poco (mejorar título y descripción).
    nearTop: queryPage.filter((r) => r.position >= 5 && r.position <= 20 && r.impressions >= 10).sort((a, b) => b.impressions - a.impressions).slice(0, 30),
    lowCtr: gscPages.filter((r) => r.impressions >= 50 && r.ctr < 2).sort((a, b) => b.impressions - a.impressions).slice(0, 20),
  };
} catch (e) {
  console.log(`::warning::Search Console no disponible: ${e.message}`);
}

// Qué contenido gusta: por guía y por tema. Los temas salen del propio repo (src/blog/articulos), no de GA.
const postTags = Object.fromEntries(
  readdirSync('src/blog/articulos')
    .filter((n) => n.endsWith('.ts'))
    .map((n) => {
      const src = readFileSync(`src/blog/articulos/${n}`, 'utf8');
      const slug = /slug: '([^']+)'/.exec(src)?.[1];
      const tags = [...(/tags: \[([^\]]*)\]/.exec(src)?.[1] ?? '').matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
      return [slug, tags];
    }),
);
const byPost = {};
for (const r of blogEvents) {
  const slug = /^\/blog\/([a-z0-9-]+)\/?$/.exec(r.pagePath)?.[1];
  if (!slug || slug === 'tema' || !postTags[slug]) continue;
  const row = (byPost[slug] ??= { slug, tags: postTags[slug], views: 0, users: 0 });
  if (r.eventName === 'page_view') {
    row.views += r.eventCount;
    row.users += r.totalUsers;
  } else row[r.eventName] = (row[r.eventName] ?? 0) + r.eventCount;
}
const rate = (n, d) => (d > 0 ? Math.round((n / d) * 100) : null);
const blogPosts = Object.values(byPost)
  .map((r) => ({ ...r, readHalfPct: rate(r.blog_read_50 ?? 0, r.views), readEndPct: rate(r.blog_read_100 ?? 0, r.views) }))
  .sort((a, b) => b.views - a.views);
const byTag = {};
for (const r of blogPosts)
  for (const t of r.tags) {
    const row = (byTag[t] ??= { tag: t, posts: 0, views: 0, readEnd: 0 });
    row.posts += 1;
    row.views += r.views;
    row.readEnd += r.blog_read_100 ?? 0;
  }
const blogTags = Object.values(byTag)
  .map((r) => ({ ...r, viewsPerPost: Math.round((r.views / r.posts) * 10) / 10, readEndPct: rate(r.readEnd, r.views) }))
  .sort((a, b) => b.viewsPerPost - a.viewsPerPost);
const topicPages = blogEvents.filter((r) => r.eventName === 'page_view' && r.pagePath.startsWith('/blog/tema/')).map((r) => ({ path: r.pagePath, views: r.eventCount }));

// Meta del mes: sesiones por día y canal desde el día 1, ritmo necesario y proyección.
const today = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const goalRows = today.slice(8, 10) === '01'
  ? []
  : await report(token, {
      dateRanges: [{ startDate: `${GOAL.month}-01`, endDate: 'yesterday' }],
      dimensions: [{ name: 'date' }, { name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }],
      limit: 1000,
    });

const out = {
  generatedAt: new Date().toISOString(),
  // Meta: 10.000 visitas (sesiones) en el mes (dueño, 09/12/2026). neededPerDay = ritmo que falta; pace7 = promedio de los últimos 7 días.
  goal: pacing(goalRows, today),
  note: 'Datos agregados de GA4, solo personas: www.chehagamos.com sin pantallas ni ciudades de robots (docs/AUDITORIA_ANALYTICS.md). El número principal es engagedSessions (sesiones con interacción). Rangos: hasta ayer.',
  // Lo que GA muestra sin filtrar (28 días), para ver cuánto ruido se sacó.
  bruto28: bruto28 ? { ...bruto28, personasPct: bruto28.sessions ? Math.round(((totals28[0]?.sessions ?? 0) / bruto28.sessions) * 100) : null } : null,
  last7: totals7[0] ?? null,
  last28: totals28[0] ?? null,
  daily,
  pages,
  landings,
  events,
  devices,
  channels,
  // Los mismos canales, solo desde Argentina: sin el lector de links de Meta ni robots de centros de datos.
  channelsArgentina,
  // Google, Bing, otros buscadores, IAs, redes, directo y otros: últimos 7 días contra los 7 anteriores.
  traffic,
  // Visitas que llegan de cada red social (por día, campaña y página de llegada; byNetworkArgentina = personas).
  social,
  noResults,
  // Contenido: guías (vistas, % que llega a la mitad y al final, clics) y temas (vistas por guía, % que termina).
  blogPosts,
  blogTags,
  topicPages,
  // Búsquedas en Google (null si todavía no hay permiso o datos).
  searchConsole,
};
mkdirSync('content/analytics/history', { recursive: true });
const json = `${JSON.stringify(out, null, 2)}\n`;
writeFileSync('content/analytics/latest.json', json);
writeFileSync(`content/analytics/history/${out.generatedAt.slice(0, 10)}.json`, json);
console.log(`Reporte listo: ${out.last28?.activeUsers ?? 0} usuarios en 28 días, ${pages.length} páginas, ${events.length} eventos.`);
