// Media kit de publicidad en PDF (dueño, 17/12/2026): convierte scripts/publicidad/media-kit.html en
// public/publicidad/media-kit-che-hagamos.pdf con el Chromium de Playwright. Sin precios ni números de tráfico
// por ahora. Uso: node scripts/publicidad/media-kit.mjs  (y --png para sacar capturas de revisión al lado del PDF).
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..', '..');
const salida = join(raiz, 'public', 'publicidad', 'media-kit-che-hagamos.pdf');
mkdirSync(dirname(salida), { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(join(aqui, 'media-kit.html')).href, { waitUntil: 'load' });
  await page.evaluate('document.fonts.ready');
  await page.pdf({ path: salida, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (process.argv.includes('--png')) {
    const dir = process.argv[process.argv.indexOf('--png') + 1] ?? join(raiz, 'reports', 'media-kit');
    mkdirSync(dir, { recursive: true });
    await page.setViewportSize({ width: 794, height: 1123 });
    const n = await page.locator('section.page').count();
    for (let i = 0; i < n; i++) await page.locator('section.page').nth(i).screenshot({ path: join(dir, `pagina-${i + 1}.png`) });
  }
  console.log(`Media kit listo: ${salida}`);
} finally {
  await browser.close();
}
