import { createRequire } from 'node:module';
const require = createRequire('C:/HAGAMOS_Paquete_Claude_v1.4/package.json');
const { chromium } = require('playwright');
const OUT = process.argv[2];
const paginas = [['home', '/'], ['ideas', '/arma-tu-salida?cuando=finde&con=amigos'], ['agenda', '/agenda'], ['mapa', '/mapa'], ['escapadas', '/escapadas'], ['juegos', '/juegos']];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'es-AR' });
await ctx.route(/google-analytics|googletagmanager|facebook|doubleclick/, (r) => r.abort());
for (const [n, p] of paginas) {
  const pg = await ctx.newPage();
  await pg.goto('https://www.chehagamos.com' + p, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await pg.waitForTimeout(n === 'mapa' ? 5000 : 2000);
  await pg.screenshot({ path: `${OUT}/v-${n}.png` });
  // altura del encabezado y de la barra de abajo (fijos)
  const fijos = await pg.evaluate(() => {
    const r = [];
    for (const el of document.querySelectorAll('body *')) {
      const s = getComputedStyle(el);
      if ((s.position === 'fixed' || s.position === 'sticky') && el.getBoundingClientRect().height > 30) { const b = el.getBoundingClientRect(); r.push([el.tagName, Math.round(b.top), Math.round(b.bottom)]); el.style.visibility = 'hidden'; }
    }
    return r;
  });
  await pg.screenshot({ path: `${OUT}/l-${n}.png`, fullPage: true }).catch(() => {});
  console.log(n, JSON.stringify(fijos));
  await pg.close();
}
await b.close();
