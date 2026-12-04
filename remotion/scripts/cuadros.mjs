// Saca cuadros sueltos de una composición para revisarlos (y una hoja con todos): node scripts/cuadros.mjs Pov 20 90 ...
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const [id = 'Pov', ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id });
mkdirSync('out/cuadros', { recursive: true });
for (const f of frames.map(Number)) {
  await renderStill({ serveUrl, composition, frame: f, output: `out/cuadros/${id}-${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85 });
  console.log(`cuadro ${f}`);
}
console.log(`duración: ${composition.durationInFrames} cuadros`);
