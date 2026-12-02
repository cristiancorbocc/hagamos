// Hoja de contacto de las placas de un día, para MIRARLAS antes de publicar.
// Uso: node scripts/social/sheet.mjs AAAA-MM-DD  → tmp-social-sheet.png (no se sube al repo)
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const d = process.argv[2];
const files = readdirSync(`public/redes/p/${d}`).filter((f) => f.endsWith('.jpg')).sort();
const tiles = await Promise.all(files.map((f) => sharp(`public/redes/p/${d}/${f}`).resize(360, 450).png().toBuffer()));
await sharp({ create: { width: 360 * 4, height: 450 * Math.ceil(files.length / 4), channels: 3, background: '#888' } })
  .composite(tiles.map((input, i) => ({ input, left: (i % 4) * 360, top: Math.floor(i / 4) * 450 })))
  .png()
  .toFile('tmp-social-sheet.png');
console.log(`tmp-social-sheet.png (${files.length} placas)`);
