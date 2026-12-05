// Acceso de solo lectura a Google Analytics 4 y Search Console con la cuenta de servicio (GA_SA_KEY).
// Lo usa scripts/reporte-diario.mjs. La clave nunca se imprime.
import { createSign } from 'node:crypto';

const b64url = (s) => Buffer.from(s).toString('base64url');

export async function accessToken(keyJson) {
  const key = JSON.parse(keyJson);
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
  if (!res.ok) throw new Error(`token: ${res.status}`);
  return (await res.json()).access_token;
}

/** Un runReport de GA4; devuelve filas planas { dimensión: valor, métrica: número }. */
export async function gaReport(token, property, body) {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`runReport: ${res.status} ${(await res.text()).slice(0, 200)}`);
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

/** Search Console (dominio chehagamos.com). */
export async function gscQuery(token, body, site = 'sc-domain:chehagamos.com') {
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`searchAnalytics: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).rows ?? [];
}
