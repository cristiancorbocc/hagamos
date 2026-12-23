// Una tarea real, hecha como la haría una persona en el celular (dueño, 23/12/2026: guardián de UX por tareas).
// Solo se puede tocar lo que está a la vista: si hay que bajar para encontrarlo, eso también cuenta.
//   node scripts/ux-tarea.mjs --hoy                                  → las 2 tareas que tocan (las más viejas)
//   node scripts/ux-tarea.mjs --tarea=<id>                           → abre el arranque y dice qué se ve
//   node scripts/ux-tarea.mjs --tarea=<id> "tocar:Agenda" "bajar" "escribir:Buscar=tango" "atras" "veo:Gratis"
//   … --resultado=ok|con-trabas|no --traba="qué costó"               → además la anota en content/ux/tareas.json
// Opciones: --compu, --oscuro, --lento (procesador 4 veces más lento). Necesita `npm run build`; con
// QA_BASE=https://www.chehagamos.com prueba el sitio publicado. Analítica bloqueada siempre.
/* global document, window, innerHeight, innerWidth, location, getComputedStyle -- partes que corren en el navegador */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';

const LISTA = 'content/ux/tareas.json';
const args = process.argv.slice(2);
const opcion = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const tiene = (n) => args.includes(`--${n}`);
const pasos = args.filter((a) => !a.startsWith('--'));
const tareas = JSON.parse(readFileSync(LISTA, 'utf8'));

if (tiene('hoy')) {
  const orden = [...tareas].sort((a, b) => (a.ultima?.fecha ?? '').localeCompare(b.ultima?.fecha ?? ''));
  for (const t of orden.slice(0, 2)) {
    console.log(`${t.id}: ${t.tarea}\n  arranca en ${t.desde} · lograda si: ${t.logro} · meta: ${t.toques} toques o menos`);
    if (t.ultima) console.log(`  última: ${t.ultima.fecha}, ${t.ultima.resultado}, ${t.ultima.toques} toques, ${t.ultima.pantallas} pantallas${t.ultima.traba ? `, ${t.ultima.traba}` : ''}`);
  }
  process.exit(0);
}

const tarea = tareas.find((t) => t.id === opcion('tarea'));
const resultado = opcion('resultado');
if (!tarea) {
  console.error(`Falta --tarea=<id>. Hay: ${tareas.map((t) => t.id).join(', ')}`);
  process.exit(1);
}
if (resultado && !['ok', 'con-trabas', 'no'].includes(resultado)) {
  console.error('--resultado va con ok, con-trabas o no');
  process.exit(1);
}

const { chromium } = await import('playwright');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let server = null;
let origen = process.env.QA_BASE?.replace(/\/$/, '');
if (!origen) {
  const puerto = await new Promise((ok, mal) => {
    const s = createServer().once('error', mal);
    s.listen(0, () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
  });
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(puerto), '--strictPort'], { stdio: 'ignore' });
  origen = `http://localhost:${puerto}`;
  for (let i = 0; i < 80 && !(await fetch(origen).then((r) => r.ok).catch(() => false)); i++) await espera(250);
}

const TOCABLE = 'a[href], button, select, input, summary, [role="button"], [role="switch"]';
/** Marca lo que una persona puede tocar ahora (a la vista y sin nada encima) y devuelve sus nombres. */
const aLaVista = (page) =>
  page.evaluate((sel) => {
    document.querySelectorAll('[data-ux]').forEach((e) => e.removeAttribute('data-ux'));
    return [...document.querySelectorAll(sel)].flatMap((e) => {
      const r = e.getBoundingClientRect();
      const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1);
      const y = r.top + r.height / 2;
      if (r.width < 2 || r.height < 2 || y < 0 || y > innerHeight || r.left > innerWidth - 8 || r.right < 8 || getComputedStyle(e).visibility === 'hidden') return [];
      const arriba = document.elementFromPoint(x, y);
      if (!arriba || !(e.contains(arriba) || arriba.contains(e) || arriba.closest('label')?.contains(e))) return [];
      e.setAttribute('data-ux', '');
      return [(e.getAttribute('aria-label') || e.innerText || e.labels?.[0]?.innerText || e.placeholder || e.name || '?').replace(/\s+/g, ' ').trim().slice(0, 60)];
    });
  }, TOCABLE);
const estado = (page) => page.evaluate(() => `${location.pathname}${location.search}|${window.scrollY > 0}|${document.body.innerText.length}|${document.querySelectorAll('[aria-pressed="true"],[aria-checked="true"],[aria-expanded="true"],[open]').length}`);

let toques = 0;
let pantallas = 0;
let error = null;
const browser = await chromium.launch();
try {
  const compu = tiene('compu');
  const ctx = await browser.newContext({
    ...(compu ? { viewport: { width: 1440, height: 900 } } : { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }),
    colorScheme: tiene('oscuro') ? 'dark' : 'light',
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
    serviceWorkers: 'block',
  });
  await ctx.route(/googletagmanager|google-analytics|facebook|clarity/, (r) => r.abort());
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  if (tiene('lento')) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(origen + tarea.desde, { waitUntil: 'load', timeout: 45_000 });
  await espera(1200);

  for (const paso of pasos) {
    const [verbo, ...resto] = paso.split(':');
    const que = resto.join(':');
    if (verbo === 'bajar' || verbo === 'subir') {
      const n = Number(que || 1);
      pantallas += verbo === 'bajar' ? n : 0;
      await page.evaluate((d) => window.scrollBy({ top: d * innerHeight * 0.8, behavior: 'instant' }), verbo === 'bajar' ? n : -n);
      await espera(500);
      console.log(`${paso} → ${pantallas} pantallas bajadas`);
      continue;
    }
    if (verbo === 'atras') {
      await page.goBack();
      await espera(800);
      console.log(`atras → ${await page.evaluate(() => location.pathname + location.search)}`);
      continue;
    }
    if (verbo === 'veo') {
      const ok = await page.evaluate((t) => [...document.querySelectorAll('main *, [role="dialog"] *')].some((e) => e.children.length === 0 && e.textContent.toLowerCase().includes(t) && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0), que.toLowerCase());
      if (!ok) throw new Error(`"${que}" no está a la vista`);
      console.log(`veo:${que} → sí`);
      continue;
    }
    if (verbo !== 'tocar' && verbo !== 'escribir') throw new Error(`paso desconocido: ${paso}`);
    const [nombre, texto] = verbo === 'escribir' ? [que.slice(0, que.indexOf('=')), que.slice(que.indexOf('=') + 1)] : [que];
    const nombres = await aLaVista(page);
    const igual = nombres.findIndex((n) => n.toLowerCase() === nombre.toLowerCase());
    const i = igual >= 0 ? igual : nombres.findIndex((n) => n.toLowerCase().includes(nombre.toLowerCase()));
    if (i < 0) throw new Error(`"${nombre}" no está a la vista. Se puede tocar: ${nombres.join(' | ')}`);
    const objetivo = page.locator('[data-ux]').nth(i);
    toques += 1;
    const antes = await estado(page);
    const t0 = Date.now();
    if (verbo === 'escribir') {
      await objetivo.fill(texto);
      await objetivo.press('Enter');
    } else await objetivo.click();
    let ms = null;
    while (Date.now() - t0 < 3000) {
      if ((await estado(page).catch(() => antes)) !== antes) {
        ms = Date.now() - t0;
        break;
      }
      await espera(40);
    }
    await espera(700);
    console.log(`${paso} → ${ms === null ? 'NO PASÓ NADA en 3 s (¿toque muerto?)' : `${ms} ms`} · ${await page.evaluate(() => location.pathname + location.search)}`);
  }

  console.log(`\nQué se ve: ${await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,[role="status"]')].filter((e) => e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '))}`);
  console.log(`Se puede tocar: ${(await aLaVista(page)).join(' | ')}`);
  mkdirSync('qa-capturas', { recursive: true });
  await page.screenshot({ path: `qa-capturas/tarea-${tarea.id}.png` });
  console.log(`Captura: qa-capturas/tarea-${tarea.id}.png`);
} catch (e) {
  error = e.message.split('\n')[0];
} finally {
  await browser.close();
  server?.kill();
}
console.log(`\n${tarea.id}: ${toques} toques (meta ${tarea.toques}), ${pantallas} pantallas bajadas`);
if (error) {
  console.error(`✗ ${error}`);
  process.exit(1);
}
if (resultado) {
  const fecha = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  if (tarea.ultima && tarea.ultima.fecha !== fecha) tarea.antes = tarea.ultima;
  tarea.ultima = { fecha, resultado, toques, pantallas, ...(opcion('traba') ? { traba: opcion('traba') } : {}) };
  writeFileSync(LISTA, `${JSON.stringify(tareas, null, 2)}\n`);
  console.log(`Anotada en ${LISTA}: ${resultado}`);
}
