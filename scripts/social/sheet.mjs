// Hoja de contacto de las placas de un día, para MIRARLAS antes de publicar.
// Uso: node scripts/social/sheet.mjs AAAA-MM-DD            → tmp-social-sheet.png (placas 4:5)
//      node scripts/social/sheet.mjs AAAA-MM-DD --animado  → tmp-social-sheet.png (cuadros del video, todos los pasos)
// No se sube al repo.
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const d = process.argv[2];
const anim = process.argv.includes('--animado');
const dir = `public/redes/p/${d}${anim ? '/animado' : ''}`;
const [w, h, cols] = anim ? [216, 384, 8] : [360, 450, 4];
const files = readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort();
const tiles = await Promise.all(files.map((f) => sharp(`${dir}/${f}`).resize(w, h).png().toBuffer()));
await sharp({ create: { width: w * cols, height: h * Math.ceil(files.length / cols), channels: 3, background: '#888' } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })))
  .png()
  .toFile('tmp-social-sheet.png');
console.log(`tmp-social-sheet.png (${files.length} ${anim ? 'cuadros' : 'placas'})`);
