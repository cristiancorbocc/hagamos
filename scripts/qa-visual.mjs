// Revisión visual automática (dueño, 03/12/2026: "Siempre revisar UX/UI ante una funcionalidad nueva").
// Abre las páginas clave del sitio ya construido (dist/) en celular (375 px) y compu (1280 px), en modo claro y
// oscuro, y en cada una:
//   1. saca una captura (qa-capturas/, para mirarla o subirla como artefacto en GitHub Actions);
//   2. falla si la página se desborda a lo ancho (lo que en el celular se ve cortado);
//   3. falla si hay errores en la consola;
//   4. corre axe-core (accesibilidad): falla con problemas graves, como texto sin contraste (el contador blanco
//      en modo oscuro del 03/12 lo habría frenado).
// Uso: npm run build && npm run qa:visual   (o QA_BASE=https://www.chehagamos.com npm run qa:visual para producción)
/* global document, window, axe -- partes que corren dentro del navegador (page.evaluate) */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const OUT = 'qa-capturas';
/** Puerto libre al azar: con uno fijo, otro `vite preview` abierto (de otra sesión) respondía con un sitio viejo. */
const PORT = await new Promise((resolve, reject) => {
  const srv = createServer();
  srv.once('error', reject);
  srv.listen(0, () => {
    const { port } = srv.address();
    srv.close(() => resolve(port));
  });
});

/** Páginas clave: una de cada plantilla (si cambia una plantilla, se ve acá). */
function pages() {
  // En producción (QA_BASE, robot de las 06:00) no hay dist/: sin esto el script se caía antes de escribir
  // reporte.json y content/guardian/visual.json nunca se generó (lo encontró el orquestador, 08/12/2026).
  const firstHtml = (dir, skip = /^$/) =>
    (existsSync(`dist/${dir}`) ? readdirSync(`dist/${dir}`) : [])
      .filter((f) => f.endsWith('.html') && !skip.test(f))
      .sort()[0]
      ?.replace(/\.html$/, '');
  const event = firstHtml('agenda', /^(categoria|hoy|manana|este-finde|semana|gratis|[a-z]+-\d{4})/);
  const post = firstHtml('blog');
  return [
    '/',
    '/agenda',
    '/lugares',
    '/lugares?tipo=comer',
    '/lugares/tipo/pizzerias',
    '/lugares/teatro-colon',
    '/barrios/palermo',
    '/mapa',
    '/recorridos',
    // Las funciones del 27/12/2026.
    '/nos-queda-bien?barrios=belgrano,san-telmo',
    '/mis-dias',
    '/en/my-days',
    '/escapadas',
    '/escapadas/chascomus',
    '/arma-tu-salida',
    '/votar?p=l-teatro-colon,l-palacio-barolo,l-caminito',
    '/creditos-fotos',
    '/hoy/palermo',
    '/salida-armada?p=l-teatro-colon,l-palacio-barolo,l-caminito',
    '/lugares/malba',
    '/que-plan-va-con-vos',
    // PRO-07 (12/12/2026): Ideas, Juegos, Guardadas (vacía) y Buscar con resultados también se miran.
    '/ideas',
    '/juegos',
    '/guardadas',
    '/buscar?q=tango',
    '/blog',
    ...(post ? [`/blog/${post}`] : []),
    ...(event ? [`/agenda/${event}`] : []),
    '/en',
    '/en/places/teatro-colon',
    // Inglés sin islas (PRO-04, 10/12/2026): el índice de guías del menú en inglés.
    '/en/guides',
    '/en/whats-on',
    '/en/day-trips',
  ];
}

const VIEWPORTS = [
  { name: 'celular', width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  { name: 'compu', width: 1280, height: 800, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];
const SCHEMES = ['light', 'dark'];
/** Reglas de axe que frenan la publicación (impacto grave o crítico). */
const BLOCKING = new Set(['serious', 'critical']);

async function startServer() {
  const proc = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://localhost:${PORT}/`)).ok) return proc;
    } catch {
      /* todavía arrancando */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  proc.kill();
  throw new Error('No arrancó vite preview');
}

const slug = (p) => (p === '/' ? 'inicio' : p.replace(/^\//, '').replace(/[/?=&]+/g, '_'));

async function main() {
  const base = process.env.QA_BASE?.replace(/\/$/, '');
  const server = base ? null : await startServer();
  const origin = base ?? `http://localhost:${PORT}`;
  const browser = await chromium.launch();
  const problems = [];
  const list = pages();
  try {
    for (const vp of VIEWPORTS) {
      for (const scheme of SCHEMES) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor, colorScheme: scheme, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires',
          // Solo el navegador de pruebas: la CSP de producción (bien) frena el axe que inyectamos para medir accesibilidad.
          bypassCSP: Boolean(base) });
        // Sin mapas de afuera ni analítica en la revisión: más rápida y sin depender de terceros.
        await ctx.route(/tile\.openstreetmap\.org|googletagmanager|google-analytics/, (r) => r.abort());
        const dir = `${OUT}/${vp.name}-${scheme === 'dark' ? 'oscuro' : 'claro'}`;
        mkdirSync(dir, { recursive: true });
        for (const path of list) {
          const page = await ctx.newPage();
          const errors = [];
          page.on('console', (m) => m.type() === 'error' && !/net::ERR_FAILED|ERR_BLOCKED|tile\.openstreetmap/.test(m.text()) && errors.push(m.text()));
          page.on('pageerror', (e) => errors.push(e.message));
          const where = `${path} (${vp.name}, ${scheme === 'dark' ? 'oscuro' : 'claro'})`;
          try {
            await page.goto(origin + path, { waitUntil: 'networkidle', timeout: 30_000 });
          } catch (e) {
            problems.push(`${where}: no cargó (${e.message.split('\n')[0]})`);
            await page.close();
            continue;
          }
          await page.waitForTimeout(300);
          const overflow = await page.evaluate(() => {
            const w = document.documentElement.clientWidth;
            if (document.documentElement.scrollWidth <= w + 1) return null;
            // Qué se sale (sin contar las filas que se deslizan a propósito).
            const out = [...document.querySelectorAll('body *')].find((el) => {
              const r = el.getBoundingClientRect();
              return r.right > w + 1 && r.width > 0 && !el.closest('.chip-row, .leaflet-container, .visually-hidden');
            });
            return out ? `${out.tagName.toLowerCase()}.${String(out.className).split(' ')[0]}` : 'algo';
          });
          if (overflow) problems.push(`${where}: se desborda a lo ancho (${overflow})`);
          for (const e of errors) problems.push(`${where}: error en consola: ${e.slice(0, 160)}`);
          await page.addScriptTag({ content: AXE });
          const violations = await page.evaluate(async () => {
            const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] }, resultTypes: ['violations'] });
            return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
          });
          for (const v of violations) if (BLOCKING.has(v.impact)) problems.push(`${where}: ${v.id} (${v.help}) en ${v.nodes.join(' | ')}`);
          // Bajar hasta el final para que carguen las fotos diferidas (loading=lazy) y volver arriba.
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 600) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 60));
            }
            window.scrollTo(0, 0);
          });
          await page.waitForLoadState('networkidle').catch(() => {});
          // Páginas muy largas (/lugares tiene 260+ tarjetas) tardan en capturarse entero: más margen, y si igual
          // falla se anota como problema de esa vista en lugar de cortar toda la revisión.
          await page
            .screenshot({ path: `${dir}/${slug(path)}.png`, fullPage: vp.name === 'celular', timeout: 180_000 })
            .catch((e) => problems.push(`${where}: no se pudo capturar (${e.message.split('\n')[0]})`));
          await page.close();
        }
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    server?.kill();
  }
  writeFileSync(`${OUT}/reporte.json`, JSON.stringify({ origin, fecha: new Date().toISOString(), pages: list, problems }, null, 2));
  const n = list.length * VIEWPORTS.length * SCHEMES.length;
  if (problems.length) {
    console.error(`✗ revisión visual: ${problems.length} problema(s) en ${n} vistas\n- ${problems.join('\n- ')}`);
    // El motivo a la vista en la página de la corrida: el registro pide iniciar sesión (26/12/2026).
    if (process.env.GITHUB_ACTIONS) for (const p of problems.slice(0, 10)) console.log(`::error title=Revisión visual::${p.replace(/\s+/g, ' ').slice(0, 500)}`);
    process.exit(1);
  }
  console.log(`ok revisión visual: ${n} vistas (${list.length} páginas × celular/compu × claro/oscuro), capturas en ${OUT}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
