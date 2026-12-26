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

/** Filtro de GA4 (`sessionSource`) para quedarse con las visitas que llegan desde una IA: la misma lista que `fuenteDe`. */
export const IA_SOURCES = `(?i).*${IAS.source}.*`;
/** Las páginas que responden "qué hacer" por fecha: la hipótesis de la auditoría del 26/12/2026 es que las IAs las prefieren. */
const DE_FECHA = /^\/agenda\/(hoy|este-finde|navidad|nochebuena|fin-de-ano|ano-nuevo|[a-z]+-\d{4}|[a-z0-9-]*(finde|feriado|reyes|carnaval|san-valentin)[a-z0-9-]*)$/;

/**
 * ChatGPT y las otras IAs como canal propio (auditoría 26/12/2026, propuesta 7): a qué página mandan y qué hace esa gente.
 * `paginas`: filas `landingPage`, `sessions`, `engagedSessions`; `acciones`: filas `eventName`, `totalUsers`.
 */
export function resumirIas(paginas = [], acciones = [], top = 10) {
  const porPagina = new Map();
  for (const r of paginas) {
    const p = String(r.landingPage || '').split('?')[0].replace(/(.)\/$/, '$1');
    if (!p.startsWith('/')) continue; // "(not set)": GA4 no supo la página de entrada
    const a = porPagina.get(p) ?? { pagina: p, sesiones: 0, conInteraccion: 0 };
    a.sesiones += Number(r.sessions) || 0;
    a.conInteraccion += Number(r.engagedSessions) || 0;
    porPagina.set(p, a);
  }
  const todas = [...porPagina.values()].sort((a, b) => b.sesiones - a.sesiones || a.pagina.localeCompare(b.pagina));
  const sesiones = todas.reduce((s, x) => s + x.sesiones, 0);
  const deFecha = todas.filter((x) => DE_FECHA.test(x.pagina)).reduce((s, x) => s + x.sesiones, 0);
  const quien = (ev) => Number(acciones.find((r) => r.eventName === ev)?.totalUsers) || 0;
  return {
    sesiones,
    deFechaPct: sesiones ? Math.round((deFecha / sesiones) * 100) : null,
    paginas: todas.slice(0, top),
    personas: { entradas: quien('ticket_click'), compartieron: quien('share'), guardaron: quien('save_plan'), calendario: quien('calendar_subscribe') },
  };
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
