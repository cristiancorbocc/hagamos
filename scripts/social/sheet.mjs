// Hoja de contacto de las placas de un día, para MIRARLAS antes de publicar.
// Uso: node scripts/social/sheet.mjs AAAA-MM-DD            → tmp-social-sheet.png (placas 4:5)
//      node scripts/social/sheet.mjs AAAA-MM-DD --animado  → tmp-social-sheet.png (cuadros del video, todos los pasos)
//      … --zonas  → además pinta de rojo lo que tapa alguna red (fuera de la zona universal de zonas-seguras.json):
//                   ningún texto tiene que quedar sobre el rojo (dueño, 08/12/2026).
// No se sube al repo.
import { readdirSync } from 'node:fs';
import sharp from 'sharp';
import { zona } from './zonas-seguras.mjs';

const d = process.argv[2];
const anim = process.argv.includes('--animado');
const conZonas = process.argv.includes('--zonas');
const dir = `public/redes/p/${d}${anim ? '/animado' : ''}`;
const [w, h, cols] = anim ? [216, 384, 8] : [360, 450, 4];
const [W, H] = anim ? [1080, 1920] : [1080, 1350];

/** Las cuatro franjas fuera de la zona universal, en rojo translúcido, del tamaño del lienzo. */
function franjas() {
  const z = zona(anim ? 'vertical' : 'feed');
  const r = (x, y, ww, hh) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="#ff0000" opacity="0.3"/>`;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${r(0, 0, W, z.y)}${r(0, z.y2, W, H - z.y2)}${r(0, z.y, z.x, z.h)}${r(z.x2, z.y, W - z.x2, z.h)}</svg>`,
  );
}

const files = readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort();
const tiles = await Promise.all(
  files.map(async (f) => {
    const base = conZonas ? await sharp(`${dir}/${f}`).resize(W, H).composite([{ input: franjas() }]).png().toBuffer() : `${dir}/${f}`;
    return sharp(base).resize(w, h).png().toBuffer();
  }),
);
await sharp({ create: { width: w * cols, height: h * Math.ceil(files.length / cols), channels: 3, background: '#888' } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })))
  .png()
  .toFile('tmp-social-sheet.png');
console.log(`tmp-social-sheet.png (${files.length} ${anim ? 'cuadros' : 'placas'}${conZonas ? ', con zonas' : ''})`);
