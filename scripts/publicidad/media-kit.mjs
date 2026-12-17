// Media kit y especificaciones en PDF (dueño, 17/12/2026): convierte scripts/publicidad/media-kit.html y
// especificaciones.html en public/publicidad/*.pdf con el Chromium de Playwright. Sin precios ni números de tráfico
// por ahora. Uso: node scripts/publicidad/media-kit.mjs  (y --png para sacar capturas de revisión al lado del PDF).
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..', '..');
// Dos PDF: el media kit y la ficha de especificaciones para anunciantes (dueño, 17/12/2026).
const DOCS = [
  ['media-kit.html', 'media-kit-che-hagamos.pdf'],
  ['especificaciones.html', 'especificaciones-che-hagamos.pdf'],
];
mkdirSync(join(raiz, 'public', 'publicidad'), { recursive: true });

const browser = await chromium.launch();
try {
  for (const [html, pdf] of DOCS) {
    const salida = join(raiz, 'public', 'publicidad', pdf);
    const page = await browser.newPage();
    await page.goto(pathToFileURL(join(aqui, html)).href, { waitUntil: 'load' });
    await page.evaluate('document.fonts.ready');
    await page.pdf({ path: salida, format: 'A4', printBackground: true, preferCSSPageSize: true });
    if (process.argv.includes('--png')) {
      const dir = join(process.argv[process.argv.indexOf('--png') + 1] ?? join(raiz, 'reports', 'media-kit'), html.replace('.html', ''));
      mkdirSync(dir, { recursive: true });
      // El media kit es una presentación 16:9 (láminas section.s, 17/12/2026); la ficha técnica sigue en A4.
      const laminas = page.locator('section.page, section.s');
      const apaisado = (await page.locator('section.s').count()) > 0;
      await page.setViewportSize(apaisado ? { width: 1600, height: 900 } : { width: 794, height: 1123 });
      const n = await laminas.count();
      for (let i = 0; i < n; i++) await laminas.nth(i).screenshot({ path: join(dir, `pagina-${i + 1}.png`) });
    }
    await page.close();
    console.log(`Listo: ${salida}`);
  }
} finally {
  await browser.close();
}
