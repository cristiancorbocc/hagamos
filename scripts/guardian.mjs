// Guardián del sitio: recorre www.chehagamos.com en producción (todas las páginas del sitemap, sus links internos,
// imágenes y las fuentes externas de lugares y agenda) y deja un reporte en content/guardian/ para que el agente
// `guardian-sitio` arregle lo roto. Corre todos los días en GitHub Actions (.github/workflows/guardian.yml). Sin secretos.
// Uso: node scripts/guardian.mjs [--base https://www.chehagamos.com] [--max 2000]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const UA = { 'user-agent': 'CheHagamosGuardian/1.0 (+https://www.chehagamos.com)' };
const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : dflt;
};

/** Problemas de una página HTML (lo que Google, las IAs y la gente necesitan para entenderla). */
export function auditHtml(url, html) {
  const p = [];
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? '';
  if (!title) p.push('sin <title>');
  else if (title.length > 70) p.push(`<title> de ${title.length} caracteres (más de 70)`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? '';
  if (!desc) p.push('sin meta description');
  else if (desc.length > 170) p.push(`description de ${desc.length} caracteres`);
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1 !== 1) p.push(`${h1} <h1> (tiene que haber uno)`);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/i)?.[1];
  if (!canonical) p.push('sin canonical');
  else if (canonical.replace(/\/$/, '') !== url.replace(/\/$/, '')) p.push(`canonical apunta a ${canonical}`);
  if (/<meta name="robots" content="[^"]*noindex/i.test(html) && !/\/redes\/p\//.test(url)) p.push('noindex');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(m[1]);
    } catch {
      p.push('JSON-LD que no se puede leer');
    }
  }
  if (/\bapps?\b/i.test(html.replace(/<[^>]+>/g, ' ').replace(/apple|application\/|webapp|whatsapp|after apps/gi, '') /* «After Apps»: obra de Teatrina (19/12/2026), nombre propio */)) p.push('dice “app” en el texto visible');
  return p;
}

/** Links internos e imágenes de una página (rutas del mismo sitio, sin anclas ni query). */
export function assetsOf(html, base) {
  const links = new Set();
  const images = new Set();
  for (const m of html.matchAll(/<a [^>]*href="([^"#?]+)[^"]*"/gi)) {
    const h = m[1];
    if (h.startsWith('/cdn-cgi/')) continue; // Cloudflare (protección de emails): no es una página
    if (h.startsWith('/') && !h.startsWith('//')) links.add(base + h);
    else if (h.startsWith(base)) links.add(h);
  }
  for (const m of html.matchAll(/<img [^>]*src="([^"]+)"/gi)) if (m[1].startsWith('/')) images.add(base + m[1]);
  return { links: [...links], images: [...images] };
}

// Cloudflare responde 429 si pedimos muy rápido: se espera y se reintenta (no es una página rota).
async function pedir(url, opts, intentos = 4) {
  let r = await fetch(url, opts);
  for (let i = 1; i < intentos && r.status === 429; i++) {
    const espera = Math.min(Number(r.headers.get('retry-after')) || 2 * i, 10) * 1000;
    await new Promise((ok) => setTimeout(ok, espera));
    r = await fetch(url, opts);
  }
  return r;
}

async function status(url, method = 'HEAD') {
  try {
    const r = await pedir(url, { method, headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) });
    if (method === 'HEAD' && (r.status === 405 || r.status === 403)) return status(url, 'GET');
    return r.status;
  } catch (e) {
    return `error: ${e.cause?.code ?? e.name}`;
  }
}

async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

async function main() {
  const base = arg('base', 'https://www.chehagamos.com');
  const max = Number(arg('max', '2000'));
  const started = Date.now();
  const indice = await (await fetch(`${base}/sitemap.xml`, { headers: UA })).text();
  const todas = [];
  for (const [, archivo] of indice.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const xml = await (await fetch(`${base}${new URL(archivo).pathname}`, { headers: UA })).text();
    todas.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  }
  const urls = todas.slice(0, max);
  const pageProblems = [];
  const links = new Set();
  const images = new Set();
  const slow = [];
  await pool(urls, 3, async (url) => {
    const t = Date.now();
    let r;
    try {
      r = await pedir(url, { headers: UA, signal: AbortSignal.timeout(30000) });
    } catch (e) {
      pageProblems.push({ url, problems: [`no responde (${e.cause?.code ?? e.name})`] });
      return;
    }
    const ms = Date.now() - t;
    if (ms > 3000) slow.push({ url, ms });
    if (r.status !== 200) {
      pageProblems.push({ url, problems: [`status ${r.status}`] });
      return;
    }
    const html = await r.text();
    const problems = auditHtml(url, html);
    if (problems.length) pageProblems.push({ url, problems });
    const a = assetsOf(html, base);
    a.links.forEach((l) => links.add(l));
    a.images.forEach((i) => images.add(i));
  });
  // Cuentas del Pasaporche: que respondan. La consulta además dispara la limpieza de lo vencido (infra/pasaporche/worker.ts).
  const cuentas = `${base}/api/pasaporche/yo`;
  const estado = await status(cuentas);
  if (estado !== 200) pageProblems.push({ url: cuentas, problems: [`status ${estado}`] });
  const known = new Set(urls.map((u) => u.replace(/\/$/, '')));
  const toCheck = [...links].filter((l) => !known.has(l.replace(/\/$/, '')));
  const brokenLinks = (await pool(toCheck, 3, async (u) => ({ url: u, status: await status(u) }))).filter((x) => x.status !== 200);
  const brokenImages = (await pool([...images], 3, async (u) => ({ url: u, status: await status(u) }))).filter((x) => x.status !== 200);

  // Fuentes externas: si una fuente de lugar o de agenda ya no existe, el dato puede estar viejo.
  const sources = new Map();
  const details = readFileSync('src/places/details.ts', 'utf8');
  for (const m of details.matchAll(/'([a-z0-9-]+)': \{[\s\S]*?source: '([^']+)'/g)) sources.set(m[2], `lugar ${m[1]}`);
  for (const e of JSON.parse(readFileSync('content/curated-events.json', 'utf8'))) sources.set(e.sourceUrl, `agenda ${e.id}`);
  const checked = await pool([...sources.keys()], 4, async (u) => ({ url: u, what: sources.get(u), status: await status(u) }));
  // 404 o 410: la página ya no existe. Un error de red o un timeout puede ser pasajero: va aparte, para mirar si se repite.
  const deadSources = checked.filter((x) => x.status === 404 || x.status === 410);
  const unreachableSources = checked.filter((x) => String(x.status).startsWith('error'));

  const report = {
    generatedAt: new Date().toISOString(),
    base,
    pages: urls.length,
    seconds: Math.round((Date.now() - started) / 1000),
    pageProblems,
    brokenLinks,
    brokenImages,
    deadSources,
    unreachableSources,
    slow: slow.sort((a, b) => b.ms - a.ms).slice(0, 10),
  };
  mkdirSync('content/guardian', { recursive: true });
  writeFileSync('content/guardian/latest.json', `${JSON.stringify(report, null, 1)}\n`);
  writeFileSync('content/guardian/reporte.md', reportMarkdown(report));
  console.log(`guardián: ${urls.length} páginas, ${pageProblems.length} con problemas, ${brokenLinks.length} links rotos, ${brokenImages.length} imágenes rotas, ${deadSources.length} fuentes caídas`);
}

export function reportMarkdown(r) {
  const total = r.pageProblems.length + r.brokenLinks.length + r.brokenImages.length + r.deadSources.length;
  const lines = [
    `# Guardián del sitio — ${r.generatedAt.slice(0, 10)}`,
    '',
    total === 0 ? `✅ Todo en orden: ${r.pages} páginas revisadas en ${r.seconds} s.` : `⚠️ ${total} problemas en ${r.pages} páginas (revisadas en ${r.seconds} s).`,
    '',
  ];
  const section = (title, rows) => {
    if (!rows.length) return;
    lines.push(`## ${title} (${rows.length})`, '', ...rows.slice(0, 50), rows.length > 50 ? `- … y ${rows.length - 50} más (ver latest.json)` : '', '');
  };
  section('Páginas con problemas', r.pageProblems.map((x) => `- ${x.url}: ${x.problems.join('; ')}`));
  section('Links internos rotos', r.brokenLinks.map((x) => `- ${x.url} → ${x.status}`));
  section('Imágenes rotas', r.brokenImages.map((x) => `- ${x.url} → ${x.status}`));
  section('Fuentes externas caídas (re-verificar o sacar)', r.deadSources.map((x) => `- ${x.what}: ${x.url} → ${x.status}`));
  section('Fuentes que no respondieron hoy (si se repite, re-verificar)', (r.unreachableSources ?? []).map((x) => `- ${x.what}: ${x.url} → ${x.status}`));
  section('Páginas lentas (más de 3 s)', r.slow.map((x) => `- ${x.url}: ${(x.ms / 1000).toFixed(1)} s`));
  return `${lines.join('\n').trimEnd()}\n`;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('guardian.mjs')) await main();
