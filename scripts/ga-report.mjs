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
import { mkdirSync, writeFileSync } from 'node:fs';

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
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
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

async function report(token, body) {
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
const [totals7, totals28, daily, pages, landings, events, devices, channels, noResults] = await Promise.all([
  report(token, { dateRanges: range(7), metrics: ['activeUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration'].map((name) => ({ name })) }),
  report(token, { dateRanges: range(28), metrics: ['activeUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration'].map((name) => ({ name })) }),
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
]);

const out = {
  generatedAt: new Date().toISOString(),
  note: 'Datos agregados de GA4 (solo visitas que aceptaron la medición). Rangos: hasta ayer.',
  last7: totals7[0] ?? null,
  last28: totals28[0] ?? null,
  daily,
  pages,
  landings,
  events,
  devices,
  channels,
  noResults,
};
mkdirSync('content/analytics/history', { recursive: true });
const json = `${JSON.stringify(out, null, 2)}\n`;
writeFileSync('content/analytics/latest.json', json);
writeFileSync(`content/analytics/history/${out.generatedAt.slice(0, 10)}.json`, json);
console.log(`Reporte listo: ${out.last28?.activeUsers ?? 0} usuarios en 28 días, ${pages.length} páginas, ${events.length} eventos.`);
