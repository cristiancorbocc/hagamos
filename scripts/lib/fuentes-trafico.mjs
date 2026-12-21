// De dónde llega la gente (dueño, 08/12/2026: "tráfico de Google, de Bing, de los LLMs y de las redes").
// GA4 agrupa Google y Bing juntos en "Organic Search" y a ChatGPT o Perplexity en "Referral": acá se separan por
// `sessionSource` para que el orquestador vea cada canal por su nombre y su tendencia.

export const FUENTES = ['google', 'bing', 'otros-buscadores', 'ias', 'redes', 'directo', 'otros'];

export const NOMBRE_FUENTE = {
  google: 'Google',
  bing: 'Bing',
  'otros-buscadores': 'Otros buscadores',
  ias: 'IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude)',
  redes: 'Redes sociales',
  directo: 'Directo',
  otros: 'Otros sitios',
};

const IAS = /(chatgpt|openai|perplexity|gemini\.google|bard\.google|copilot|claude\.ai|anthropic|you\.com|phind|meta\.ai|deepseek|mistral|grok)/i;
const REDES = /(instagram|tiktok|youtube|youtu\.be|facebook|fb\.|threads|whatsapp|pinterest|linktr|^ig$|^fb$|^l\.|^lm\.)/i;
const OTROS_BUSCADORES = /(duckduckgo|yahoo|yandex|ecosia|baidu|brave|qwant|startpage|naver|seznam)/i;

// Redes por `sessionSource` para el reporte de redes → sitio. Los links de la bio de Instagram llegan como «ig» a secas
// (auditoría RED-50, 21/12/2026): sin eso, el informe no contaba esas visitas.
export const SOCIAL_SOURCES = '(?i)(ig|fb|.*(instagram|tiktok|youtube|youtu\\.be|facebook|fb\\.|threads|whatsapp|pinterest|linktr).*)';
export function redDeFuente(source = '') {
  const s = String(source).trim().toLowerCase();
  if (s === 'ig' || s.includes('instagram')) return 'instagram';
  if (s.includes('tiktok')) return 'tiktok';
  if (s.includes('youtu')) return 'youtube';
  if (s.includes('facebook') || s.startsWith('fb')) return 'facebook';
  if (s.includes('threads')) return 'threads';
  if (s.includes('whatsapp')) return 'whatsapp';
  return s;
}

/** Fuente de una sesión a partir de `sessionSource` de GA4. Copilot de Bing cuenta como IA, no como Bing. */
export function fuenteDe(source = '') {
  const s = String(source).trim().toLowerCase();
  if (!s || s === '(direct)' || s === '(none)' || s === '(not set)') return 'directo';
  if (IAS.test(s)) return 'ias';
  if (/(^|\.)google\./.test(s) || s === 'google') return 'google';
  if (/(^|\.)bing\./.test(s) || s === 'bing') return 'bing';
  if (OTROS_BUSCADORES.test(s)) return 'otros-buscadores';
  if (REDES.test(s)) return 'redes';
  return 'otros';
}

/**
 * Suma filas de GA4 (`sessionSource`, `sessions`, `engagedSessions`, `userEngagementDuration`, `bounceRate`) por fuente.
 * Devuelve sesiones, sesiones con interacción, segundos promedio de interacción por sesión y % de rebote.
 */
export function agruparFuentes(rows = []) {
  const acc = Object.fromEntries(FUENTES.map((f) => [f, { sessions: 0, engagedSessions: 0, engagementSeconds: 0, bounced: 0 }]));
  for (const r of rows) {
    const a = acc[fuenteDe(r.sessionSource)];
    const n = Number(r.sessions) || 0;
    a.sessions += n;
    a.engagedSessions += Number(r.engagedSessions) || 0;
    a.engagementSeconds += Number(r.userEngagementDuration) || 0;
    a.bounced += (Number(r.bounceRate) || 0) * n;
  }
  const out = {};
  for (const [f, a] of Object.entries(acc))
    out[f] = {
      sessions: a.sessions,
      engagedSessions: a.engagedSessions,
      secondsPerSession: a.sessions ? Math.round(a.engagementSeconds / a.sessions) : 0,
      bouncePct: a.sessions ? Math.round((a.bounced / a.sessions) * 100) : null,
    };
  return out;
}
