// Presupuesto de peso: frena el build si lo que baja una persona en su primera visita crece de más.
// Se mide comprimido (gzip), que es como viaja. Subir un límite es una decisión: anotarla en DECISIONS.md.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const BUDGET_KB = { js: 150, css: 10, html: 40, fuente: 20 };

const gz = (file) => gzipSync(readFileSync(file)).length / 1024;
const index = readFileSync(join(dist, 'index.html'), 'utf8');
// Solo cuenta lo que index.html pide al cargar (los trozos diferidos no).
const entry = (ext) =>
  readdirSync(join(dist, 'assets'))
    .filter((f) => f.endsWith(ext) && index.includes(f))
    .reduce((sum, f) => sum + gz(join(dist, 'assets', f)), 0);

// La fuente ya viene comprimida (woff2): se cuenta su tamaño real.
const fonts = readdirSync(join(dist, 'assets'))
  .filter((f) => f.endsWith('.woff2'))
  .reduce((sum, f) => sum + readFileSync(join(dist, 'assets', f)).length / 1024, 0);
const sizes = { js: entry('.js'), css: entry('.css'), html: gz(join(dist, 'agenda.html')), fuente: fonts };
let failed = false;
for (const [kind, kb] of Object.entries(sizes)) {
  const over = kb > BUDGET_KB[kind];
  failed ||= over;
  console.log(`${over ? 'EXCEDIDO' : 'ok'} ${kind}: ${kb.toFixed(1)} kB (límite ${BUDGET_KB[kind]} kB)`);
}
if (failed) process.exit(1);
