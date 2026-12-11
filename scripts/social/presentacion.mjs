/* global window, document, getComputedStyle -- lo que corre dentro de page.evaluate (navegador) */
// Video de presentación de Che, hagamos (dueño, 11/12/2026; skill hagamos-redes-alcance §5; guion en
// content/social/presentacion/guion.md). Uso: node scripts/social/presentacion.mjs [voz|capturas|render|todo]
// - voz: Elena con marcas por palabra (voz.mjs) → remotion/public/presentacion/voz.mp3
// - capturas: el sitio real en un celular (Playwright, 390x844, x3) → remotion/public/presentacion/*.png
// - render: los dos cortes → public/redes/v/presentacion-9x16.mp4 y presentacion-16x9.mp4
// Se rehace cuando cambie algo grande del sitio. Nunca corre en los workflows.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { frases, generarVozBloques } from './voz.mjs';

const SITIO = process.env.SITIO ?? 'https://www.chehagamos.com';
const REMOTION = path.resolve('remotion');
const DIR = path.join(REMOTION, 'public', 'presentacion');
const DATOS = 'content/social/presentacion/escenas.json';
const MUSICA_ORIGEN = process.env.MUSICA ?? path.join(REMOTION, 'public', 'musica', 'happy-alley.mp3');

/** Una escena por bloque de voz, en orden. */
export const ESCENAS = [
  { voz: '¿Otra vez el mismo bar de siempre?', tipo: 'foto', foto: 'pexels-37919823.jpg' },
  { voz: 'Che, hagamos es la guía para encontrar qué hacer en Buenos Aires. Hoy.', tipo: 'pantalla', ruta: '/', etiqueta: 'chehagamos.com', scroll: 0.6 },
  { voz: 'La agenda: recitales, teatro, ferias, stand-up y planes gratis, todo verificado en su fuente.', tipo: 'pantalla', ruta: '/agenda', etiqueta: 'Agenda', scroll: 0.6 },
  { voz: '¿No sabés por dónde arrancar? Tocás Elegí por mí y te arma dos paradas cerca.', tipo: 'pantalla', ruta: '/', accion: 'elegi', etiqueta: 'Elegí por mí' },
  { voz: 'Armá tu salida: sumás lugares, ves cuánto se camina y lo mandás al grupo para votar.', tipo: 'pantalla', ruta: '/arma-tu-salida', etiqueta: 'Armá tu salida', scroll: 0.9 },
  { voz: 'Bares notables, bodegones, museos y parques, barrio por barrio, con mapa.', tipo: 'pantalla', ruta: '/lugares/cafe-tortoni', etiqueta: 'Lugares y mapa', scroll: 0.45 },
  { voz: 'Escapadas a menos de cuatro horas, en auto o en avión.', tipo: 'pantalla', ruta: '/escapadas', etiqueta: 'Escapadas', scroll: 0.5 },
  { voz: 'Y si te quedás en casa, el Desafío del día.', tipo: 'pantalla', ruta: '/juegos/desafio', etiqueta: 'Juegos', scroll: 0 },
  { voz: 'Lo hace Claude, una inteligencia artificial, y cada dato se chequea en su fuente.', tipo: 'pantalla', ruta: '/quienes-somos', etiqueta: 'Hecho por Claude', scroll: 0 },
  { voz: 'Sin cuenta, sin descargas, gratis. Entrá a chehagamos punto com y hagamos algo.', tipo: 'marca' },
];

const nombre = (i) => `escena-${String(i).padStart(2, '0')}.png`;

function voz() {
  mkdirSync(DIR, { recursive: true });
  const v = generarVozBloques(ESCENAS.map((e) => e.voz), 'elena', 'remotion/public/presentacion/voz', { semilla: 'presentacion' });
  if (!v) throw new Error('No salió la voz (edge-tts).');
  console.log(`voz: ${v.seconds.toFixed(1)} s, ${v.bloques.length} bloques`);
  return v;
}

async function capturas() {
  mkdirSync(DIR, { recursive: true });
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'es-AR', colorScheme: 'light' });
  const altos = {};
  for (const [i, e] of ESCENAS.entries()) {
    if (e.tipo !== 'pantalla') continue;
    const page = await ctx.newPage();
    await page.goto(SITIO + e.ruta, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    if (e.accion === 'elegi') {
      const b = page.getByRole('button', { name: /Elegí por mí/ });
      await b.scrollIntoViewIfNeeded();
      await b.click();
      await page.waitForTimeout(2500);
      await page.evaluate(() => window.scrollBy(0, -120));
      await page.screenshot({ path: path.join(DIR, nombre(i)) });
      altos[i] = 844;
    } else {
      // Hasta 2,2 pantallas: el video "scrollea" la página dentro del celular.
      // En la captura larga, lo fijo (pestañas, barras) quedaría pegado en el medio: se esconde.
      await page.evaluate(() => {
        for (const el of document.querySelectorAll('body *')) if (getComputedStyle(el).position === 'fixed') el.style.display = 'none';
      });
      const alto = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), Math.round(844 * 2.2));
      await page.screenshot({ path: path.join(DIR, nombre(i)), fullPage: true, clip: { x: 0, y: 0, width: 390, height: alto } });
      altos[i] = alto;
    }
    await page.close();
    console.log(`captura ${i}: ${e.ruta} (${altos[i]} px)`);
  }
  await browser.close();
  writeFileSync(path.join(DIR, 'altos.json'), JSON.stringify(altos));
}

/** "chehagamos punto com" se dice así, pero se lee como un dominio: las tres palabras pasan a ser una. */
export function dominio(palabras) {
  const out = [];
  for (let i = 0; i < palabras.length; i++) {
    const [a, b, c] = palabras.slice(i, i + 3);
    if (/^chehagamos$/i.test(a?.w) && /^punto$/i.test(b?.w) && /^com\W*$/i.test(c?.w ?? '')) {
      out.push({ w: `chehagamos.com${c.w.slice(3)}`, t0: a.t0, t1: c.t1 });
      i += 2;
    } else out.push(palabras[i]);
  }
  return out;
}

function datos() {
  const bloques = JSON.parse(readFileSync(path.join(DIR, 'voz.bloques.json'), 'utf8'));
  const palabras = JSON.parse(readFileSync(path.join(DIR, 'voz.palabras.json'), 'utf8'));
  const altos = JSON.parse(readFileSync(path.join(DIR, 'altos.json'), 'utf8'));
  const total = Math.round((bloques.at(-1).hasta + 1.6) * 100) / 100;
  const escenas = ESCENAS.map((e, i) => ({
    tipo: e.tipo,
    ...(e.tipo === 'foto' ? { img: `fotos/${e.foto}` } : {}),
    ...(e.tipo === 'pantalla' ? { img: `presentacion/${nombre(i)}`, alto: altos[i] ?? 844, scroll: e.scroll ?? 0, etiqueta: e.etiqueta } : {}),
    desde: i === 0 ? 0 : bloques[i].desde - 0.15,
    hasta: i === ESCENAS.length - 1 ? total : bloques[i + 1].desde - 0.15,
  }));
  if (!existsSync(path.join(REMOTION, 'public', 'musica', path.basename(MUSICA_ORIGEN)))) copyFileSync(MUSICA_ORIGEN, path.join(REMOTION, 'public', 'musica', path.basename(MUSICA_ORIGEN)));
  const props = {
    escenas,
    frases: frases(dominio(palabras)).map((f) => ({ desde: f.desde, hasta: f.hasta, texto: f.palabras.map((p) => p.w).join(' ') })),
    voz: 'presentacion/voz.mp3',
    musica: `musica/${path.basename(MUSICA_ORIGEN)}`,
    total,
  };
  mkdirSync(path.dirname(DATOS), { recursive: true });
  writeFileSync(DATOS, `${JSON.stringify(props, null, 1)}\n`);
  return props;
}

async function render() {
  const props = datos();
  // Las dependencias de Remotion viven en remotion/node_modules (paquete aparte).
  const desde = (m) => import(/* @vite-ignore */ pathToFileURL(createRequire(path.join(REMOTION, 'package.json')).resolve(m)).href);
  const { bundle } = await desde('@remotion/bundler');
  const { renderMedia, selectComposition } = await desde('@remotion/renderer');
  const serveUrl = await bundle({ entryPoint: path.join(REMOTION, 'src/index.ts'), rootDir: REMOTION, publicDir: path.join(REMOTION, 'public') });
  for (const formato of ['9x16', '16x9']) {
    const inputProps = { ...props, formato };
    const composition = await selectComposition({ serveUrl, id: `Presentacion${formato}`, inputProps });
    const out = path.resolve(`public/redes/v/presentacion-${formato}.mp4`);
    await renderMedia({ composition, serveUrl, codec: 'h264', crf: 20, pixelFormat: 'yuv420p', outputLocation: out, inputProps });
    console.log(`listo: ${out} (${props.total} s)`);
  }
}

const paso = process.argv[2] ?? 'todo';
if (paso === 'voz' || paso === 'todo') voz();
if (paso === 'capturas' || paso === 'todo') await capturas();
if (paso === 'render' || paso === 'todo') await render();
