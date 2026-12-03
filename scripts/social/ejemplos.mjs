// Ejemplos de los formatos de video (content/social/ejemplos/<formato>.json): sirven de modelo para el Social Media
// Manager y de prueba para el robot. Dibuja los cuadros en public/redes/p/ejemplo-<formato>/ y, con --hoja, una hoja
// de contacto (fondo + texto, tal como se ve el primer cuadro de cada segmento) en tmp-formatos/<formato>.png.
// Uso: node scripts/social/ejemplos.mjs [--hoja]
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { formatSheet, renderFormat } from './formats.mjs';

const dir = 'content/social/ejemplos';
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const formato = f.slice(0, -5);
  const post = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
  const stem = `ejemplo-${formato}`;
  await renderFormat(stem, post);
  console.log(`public/redes/p/${stem}/formato/manifest.json`);
  if (process.argv.includes('--hoja')) {
    mkdirSync('tmp-formatos', { recursive: true });
    console.log(await formatSheet(stem, `tmp-formatos/${formato}.png`));
  }
}
