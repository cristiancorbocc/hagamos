// Imagen para compartir de cada guía publicada (1200×630): la foto de portada en alta (Wikimedia Commons, la misma
// que la portada de la guía) con el título encima. La usan WhatsApp, redes y Google Discover (pide 1200 px de ancho).
// Uso: node scripts/og-posts.mjs [--force]   → escribe public/og/blog/<slug>.jpg (solo las que faltan, o todas con --force)
// blog.test.tsx exige que cada guía publicada tenga la suya.
import { safeDownload } from './lib/media-safety.mjs';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { textPath, textWidth } from './lib/archivo.mjs';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const OUT = 'public/og/blog';
const force = process.argv.includes('--force');
mkdirSync(OUT, { recursive: true });
const credits = JSON.parse(readFileSync('scripts/.pool-credits.json', 'utf8'));

const posts = readdirSync('src/blog/articulos')
  .filter((f) => f.endsWith('.ts'))
  .map((f) => {
    const src = readFileSync(`src/blog/articulos/${f}`, 'utf8');
    const title = /\n {2}title:\s*\n?\s*'((?:[^'\\]|\\.)*)'/.exec(src)?.[1]?.replace(/\\'/g, "'");
    return { slug: f.replace(/\.ts$/, ''), title, published: /status: 'published'/.test(src) };
  })
  .filter((p) => p.published && p.title);

/** Parte el título en renglones que entren en `max` px. */
function lines(text, size, max) {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size, -0.02) > max) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

async function photo(slug) {
  const c = credits[`blog-${slug}-01`];
  if (!c) return null;
  const r = await fetch(
    `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', titles: `File:${c.file}`, prop: 'imageinfo', iiprop: 'url', iiurlwidth: '1600' })}`,
    { headers: UA },
  ).then((x) => x.json());
  const info = Object.values(r.query?.pages ?? {})[0]?.imageinfo?.[0];
  if (!info) return null;
  return (await safeDownload(info.thumburl ?? info.url, { headers: UA })).buf;
}

let made = 0;
for (const p of posts) {
  const target = `${OUT}/${p.slug}.jpg`;
  if (existsSync(target) && !force) continue;
  const buf = (await photo(p.slug)) ?? readFileSync(`public/fotos/pool/blog-${p.slug}-01.webp`);
  let size = 66;
  let ls = lines(p.title, size, 1060);
  while (ls.length > 3 && size > 44) ls = lines(p.title, (size -= 4), 1060);
  const lineH = Math.round(size * 1.12);
  const top = 630 - 70 - lineH * (ls.length - 1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.82"/>
    </linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="60" y="48" width="${Math.ceil(textWidth('che, hagamos', 30, -0.02)) + 40}" height="52" rx="26" fill="#FF4A1C"/>
    <path fill="#121212" d="${textPath('che, hagamos', 80, 84, 30, -0.02).d}"/>
    ${ls.map((l, i) => `<path fill="#fff" d="${textPath(l, 70, top + i * lineH, size, -0.02).d}"/>`).join('\n    ')}
  </svg>`;
  await sharp(buf)
    .rotate()
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .composite([{ input: Buffer.from(svg) }])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(target);
  made++;
  console.log(`og: ${target}`);
}
console.log(`og-posts: ${made} nuevas, ${posts.length} guías publicadas`);
