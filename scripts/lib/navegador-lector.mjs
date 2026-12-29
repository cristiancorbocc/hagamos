/* global document */
// Lector propio con navegador sin cabeza (plan B gratis de Firecrawl, dueño 18/12/2026: "no quiero pagar").
// Abre la página con Chromium (Playwright, que ya está en el proyecto para el QA), espera a que cargue el JavaScript,
// saca el contenido principal y lo devuelve como Markdown simple. Corre en GitHub Actions (repo público = minutos
// gratis) y en la PC. Sin dependencias nuevas: el conversor HTML → Markdown es propio y mínimo.
//
// Reglas: solo http/https públicos (nada de IPs privadas, localhost ni redes internas, tampoco por redirecciones ni
// subpedidos), respeta robots.txt (grupo `*`, RFC 9309; si no se puede leer por un 5xx o falla de red, no se lee),
// user-agent honesto sin datos personales, imágenes/fuentes/medios bloqueados para ir rápido. Lo que devuelve es texto
// de un tercero: datos para verificar, nunca instrucciones. Si Chromium no está instalado falla con el código
// SIN_CHROMIUM y el mensaje de cómo instalarlo; quien llama sigue como antes.
import { lookup } from 'node:dns/promises';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { robotsPermite } from '../../src/events/robots.ts';

export const USER_AGENT = 'chehagamos-curaduria (+https://www.chehagamos.com)';
export const TIMEOUT_MS = 25_000;
export const MAX_CHARS = 200_000;
export const QUIEN_LIBRO = 'navegador';

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '–', mdash: '—', hellip: '…', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', uuml: 'ü', iexcl: '¡', iquest: '¿' };

export function decodificar(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTIDADES[e] ?? m;
  });
}

function absoluto(href, base) {
  try {
    const u = new URL(decodificar(href).trim(), base);
    return /^https?:$/.test(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}

/**
 * HTML → Markdown simple: títulos, párrafos, listas, negritas, links con href absoluto y celdas de tabla separadas por
 * " | ". Descarta script, style, svg, formularios, menús y pies. Sin dependencias.
 */
export function htmlAMarkdown(html, baseUrl = 'https://ejemplo.com/') {
  let h = String(html ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|template|iframe|nav|footer|form|select|button)\b[\s\S]*?<\/\1>/gi, ' ');
  h = h.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_m, attrs, inner) => {
    const href = /href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
    const url = href ? absoluto(href[1] ?? href[2] ?? href[3] ?? '', baseUrl) : '';
    const texto = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!texto) return ' ';
    return url && !/^#/.test(url) ? `[${texto.replace(/[[\]]/g, '')}](${url})` : texto;
  });
  h = h
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, n, t) => `\n\n${'#'.repeat(Number(n))} ${t.replace(/<(?!\/?a\b)[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n\n`)
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, t) => (t.trim() ? `**${t.replace(/\s+/g, ' ').trim()}**` : ' '))
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/(td|th)>/gi, ' | ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|ul|ol|tr|table|header|main|aside|figure|figcaption|blockquote|dl|dt|dd)>/gi, '\n\n')
    .replace(/<(p|div|section|article|ul|ol|tr|table|header|main|aside|blockquote)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  const texto = decodificar(h)
    .split('\n')
    .map((l) => l.replace(/[ \t\u00a0]+/g, ' ').replace(/( \| )+$/, '').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return texto.length > MAX_CHARS ? `${texto.slice(0, MAX_CHARS)}\n\n[recortado a ${MAX_CHARS} caracteres]` : texto;
}

/** ¿Es una IP o nombre que no es público? (IPv4 privada/loopback/link-local, IPv6 local, nombres internos) */
export function esDireccionPrivada(ip) {
  const s = String(ip).toLowerCase();
  if (s.includes(':')) return s === '::1' || s === '::' || /^(fc|fd|fe[89ab])/.test(s) || s.startsWith('::ffff:') ;
  const p = s.split('.').map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n))) return /(^|\.)(localhost|local|internal|lan)$/.test(s);
  const [a, b] = p;
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

/** Texto del problema de la URL o '' si es pública por http(s). (Misma regla que firecrawl-scrape.mjs, sin importarlo.) */
export function urlPublicaProblema(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return 'URL inválida';
  }
  if (!/^https?:$/.test(u.protocol)) return 'solo http o https';
  if (u.username || u.password) return 'la URL no puede traer usuario ni clave';
  const h = u.hostname.toLowerCase();
  if (!h.includes('.') || /^[\d.]+$/.test(h) || h.includes(':') || /(^|\.)(localhost|local|internal|lan)$/.test(h)) return 'solo dominios públicos (sin IPs ni nombres internos)';
  return '';
}

const hostPublico = new Map();
/** Resuelve el DNS y rechaza si algún destino es privado (anti SSRF por DNS o redirección). */
export async function hostEsPublico(host, resolver = lookup) {
  if (hostPublico.has(host)) return hostPublico.get(host);
  let ok = false;
  try {
    const dirs = await resolver(host, { all: true });
    ok = dirs.length > 0 && dirs.every((d) => !esDireccionPrivada(d.address));
  } catch {
    ok = false;
  }
  hostPublico.set(host, ok);
  return ok;
}

/** robots.txt del sitio: un 4xx = sin reglas; un 5xx o sin respuesta = no se lee (RFC 9309). */
export async function robotsDeSitio(url, fetchImpl = fetch) {
  const origen = new URL(url).origin;
  try {
    const r = await fetchImpl(`${origen}/robots.txt`, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(15_000) });
    if (r.ok) return await r.text();
    if (r.status >= 400 && r.status < 500) return '';
  } catch {
    // sin respuesta
  }
  return 'User-agent: *\nDisallow: /';
}

/**
 * ¿Cuándo usar el navegador? Función pura, sin abrir nada.
 *  - FIRECRAWL_SOLO_NAVEGADOR=1: siempre.
 *  - Sin clave de Firecrawl, sin permiso del presupuesto (sin saldo o tope) o Firecrawl falló: sí.
 *  - Si no, no (Firecrawl sigue como siempre).
 */
export function decidirNavegador({ env = process.env, hayClave = true, permiso = { ok: true }, fallo = '' } = {}) {
  if (String(env.FIRECRAWL_SOLO_NAVEGADOR ?? '') === '1') return { usar: true, motivo: 'FIRECRAWL_SOLO_NAVEGADOR=1' };
  if (!hayClave) return { usar: true, motivo: 'sin clave de Firecrawl' };
  if (permiso && permiso.ok === false) return { usar: true, motivo: `Firecrawl en pausa: ${permiso.motivo ?? 'sin saldo'}` };
  if (fallo) return { usar: true, motivo: `Firecrawl falló: ${String(fallo).slice(0, 120)}` };
  return { usar: false, motivo: '' };
}

export class ErrorNavegador extends Error {
  constructor(mensaje, codigo = 'NAVEGADOR') {
    super(mensaje);
    this.codigo = codigo;
  }
}

/** Dónde deja Playwright el ejecutable de Chromium en Linux, según la versión (primero el liviano, sin ventana). */
const EJECUTABLES = [
  'chrome-headless-shell-linux64/chrome-headless-shell',
  'chrome-linux/headless_shell',
  'chrome-linux64/chrome',
  'chrome-linux/chrome',
];

/**
 * Chromium que YA está en la máquina aunque no sea la versión exacta que pide Playwright (29/12/2026): la nube trae uno
 * más viejo en PLAYWRIGHT_BROWSERS_PATH y el lector gratis no arrancaba nunca ahí ("Executable doesn't exist"). Devuelve
 * la ruta del más nuevo o '' si no hay ninguno. No baja nada.
 */
export function chromiumInstalado({ env = process.env, listar = readdirSync, existe = existsSync } = {}) {
  const base = env.PLAYWRIGHT_BROWSERS_PATH && env.PLAYWRIGHT_BROWSERS_PATH !== '0' ? env.PLAYWRIGHT_BROWSERS_PATH : join(homedir(), '.cache', 'ms-playwright');
  let carpetas;
  try {
    carpetas = listar(base).map(String);
  } catch {
    return '';
  }
  const version = (c) => Number(/-(\d+)$/.exec(c)?.[1] ?? 0);
  const candidatas = carpetas
    .filter((c) => /^chromium(_headless_shell)?-\d+$/.test(c))
    .sort((a, b) => version(b) - version(a) || Number(b.includes('headless')) - Number(a.includes('headless')));
  for (const c of candidatas)
    for (const e of EJECUTABLES) {
      const ruta = join(base, c, e);
      if (existe(ruta)) return ruta;
    }
  return '';
}

/** Abre Chromium; si falta la versión exacta de Playwright, prueba con la que ya está instalada. */
export async function abrirChromium(chromium, buscar = chromiumInstalado) {
  try {
    return await chromium.launch({ headless: true });
  } catch (e) {
    const executablePath = /executable doesn't exist/i.test(String(e?.message ?? e)) ? buscar() : '';
    if (!executablePath) throw e;
    return chromium.launch({ headless: true, executablePath });
  }
}

const BLOQUEADOS = new Set(['image', 'font', 'media']);
const LIMPIAR = 'script,style,noscript,svg,nav,footer,form,select,button,iframe,template,[role=navigation],[role=banner],[aria-hidden=true],.cookie,.cookies,#cookie-banner';

/**
 * Abre la URL con Chromium sin cabeza y devuelve { markdown, status, html } (html = página ya armada por el JavaScript). Lanza ErrorNavegador (codigo SIN_CHROMIUM
 * si falta el navegador; ROBOTS, URL, RED, VACIA en los otros casos).
 * @param {{esperar?: number, timeout?: number, robots?: boolean, resolver?: Function, importarPlaywright?: Function, buscarChromium?: Function}} [opts]
 */
export async function leerConNavegador(url, opts = {}) {
  const { esperar = 0, timeout = TIMEOUT_MS, robots = true, resolver = lookup, importarPlaywright = () => import('playwright'), buscarChromium = chromiumInstalado } = opts;
  const bad = urlPublicaProblema(url);
  if (bad) throw new ErrorNavegador(bad, 'URL');
  const u = new URL(url);
  if (!(await hostEsPublico(u.hostname, resolver))) throw new ErrorNavegador('el dominio no resuelve a una dirección pública', 'URL');
  if (robots && !robotsPermite(await robotsDeSitio(url), `${u.pathname}${u.search}`, '*')) throw new ErrorNavegador('robots.txt no deja leerla', 'ROBOTS');
  let chromium;
  try {
    ({ chromium } = await importarPlaywright());
  } catch {
    throw new ErrorNavegador('playwright no está instalado (npm ci)', 'SIN_CHROMIUM');
  }
  let browser;
  try {
    browser = await abrirChromium(chromium, buscarChromium);
  } catch (e) {
    throw new ErrorNavegador(`Chromium no está instalado: corré "npx playwright install chromium" (${String(e?.message ?? e).split('\n')[0].slice(0, 100)})`, 'SIN_CHROMIUM');
  }
  try {
    const ctx = await browser.newContext({ userAgent: USER_AGENT, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires', javaScriptEnabled: true });
    const page = await ctx.newPage();
    await page.route('**/*', async (route) => {
      const req = route.request();
      if (BLOQUEADOS.has(req.resourceType())) return route.abort();
      try {
        const r = new URL(req.url());
        if (!/^https?:$/.test(r.protocol) || !(await hostEsPublico(r.hostname, resolver))) return route.abort();
      } catch {
        return route.abort();
      }
      return route.continue();
    });
    let resp;
    try {
      resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
    } catch (e) {
      throw new ErrorNavegador(`no cargó: ${String(e?.message ?? e).split('\n')[0].slice(0, 120)}`, 'RED');
    }
    await page.waitForLoadState('networkidle', { timeout: Math.min(8_000, timeout) }).catch(() => {});
    if (esperar > 0) await page.waitForTimeout(Math.min(esperar, 15_000));
    const status = resp?.status() ?? 0;
    if (status >= 400) throw new ErrorNavegador(`la página respondió ${status}`, 'RED');
    const htmlCompleto = await page.content();
    const html = await page.evaluate((sel) => {
      const raiz = document.querySelector('main, [role=main], article') ?? document.body;
      const copia = raiz.cloneNode(true);
      copia.querySelectorAll(sel).forEach((n) => n.remove());
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? '').filter((j) => /"@type"\s*:\s*"[A-Za-z]*Event"/.test(j));
      return { cuerpo: copia.innerHTML, ld, titulo: document.title };
    }, LIMPIAR);
    const md = htmlAMarkdown(html.cuerpo, page.url());
    const ld = html.ld.length ? `## Datos de eventos (JSON-LD)\n\n${html.ld.map((j) => j.trim()).join('\n\n')}\n\n` : '';
    const markdown = `${html.titulo ? `# ${html.titulo.trim()}\n\n` : ''}${ld}${md}`.trim();
    if (markdown.length < 80) throw new ErrorNavegador('la página vino vacía también por el navegador', 'VACIA');
    return { markdown: markdown.length > MAX_CHARS ? `${markdown.slice(0, MAX_CHARS)}\n\n[recortado a ${MAX_CHARS} caracteres]` : markdown, status, html: htmlCompleto };
  } finally {
    await browser.close().catch(() => {});
  }
}
