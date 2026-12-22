// Presupuesto de peso: frena el build si lo que baja una persona en su primera visita crece de más.
// Se mide comprimido (gzip), que es como viaja. Subir un límite es una decisión: anotarla en DECISIONS.md.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
// CSS 11 → 12 kB (17/12/2026): estilos de los espacios de publicidad directa (≈1,1 kB gzip), pedido del dueño.
// JS 150 → 152 kB (22/12/2026): la base ya estaba en 151,1; se sacaron 0,3 kB del wordmark y el resto es lo que sumó el sitio. Bajarlo es deuda abierta (DECISIONS.md).
const BUDGET_KB = { js: 152, css: 12, html: 40, fuente: 20 };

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
// Trozos diferidos con límite propio: el Desafío del día, 8 kB o menos (auditoría total P2-1, 09/12/2026).
const TROZOS_KB = { DesafioPage: 8 };
for (const [nombre, limite] of Object.entries(TROZOS_KB)) {
  const f = readdirSync(join(dist, 'assets')).find((x) => x.startsWith(`${nombre}-`) && x.endsWith('.js'));
  if (!f) {
    console.log(`FALTA el trozo ${nombre} en dist/assets (¿cambió de nombre? actualizá TROZOS_KB)`);
    failed = true;
    continue;
  }
  const kb = gz(join(dist, 'assets', f));
  const over = kb > limite;
  failed ||= over;
  console.log(`${over ? 'EXCEDIDO' : 'ok'} trozo ${nombre}: ${kb.toFixed(1)} kB (límite ${limite} kB)`);
}
if (failed) process.exit(1);
