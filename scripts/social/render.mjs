// Dibuja las placas de una publicación (1080×1350, JPEG) a partir de content/social/cola/<fecha>.json.
// Uso: node scripts/social/render.mjs <AAAA-MM-DD>
// Salen en public/redes/p/<fecha>/NN.jpg: se publican con el sitio y desde ahí las levantan Instagram y TikTok
// (sus API piden una URL pública). Borra las carpetas de más de 21 días para no acumular imágenes.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import sharp from 'sharp';
import { archivoTtf } from './fonts.mjs';

export const W = 1080;
export const H = 1350;
const BRAND = '#FF4A1C';
const INK = '#121212';
const PAPER = '#FFF7F2';
const SUN = '#FFC21A';
const PAD = 80;
const WEIGHT_NAME = { 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' };

const wordmarkFile = readFileSync('src/brand/wordmark.ts', 'utf8');
const pick = (name) => wordmarkFile.match(new RegExp(`export const ${name} = '([^']+)'`))[1];
const pickNum = (name) => Number(wordmarkFile.match(new RegExp(`export const ${name} = (\\d+)`))[1]);
const WM = { che: pick('WORDMARK_CHE'), rest: pick('WORDMARK_REST'), w: pickNum('WORDMARK_WIDTH'), h: pickNum('WORDMARK_HEIGHT') };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Texto con Archivo, cortado al ancho; achica la letra hasta que entre en `maxH`. */
async function text(str, { size, weight = 800, color = INK, width = W - PAD * 2, maxH = 600, align = 'left', lineGap = 0 }) {
  const fontfile = archivoTtf(weight);
  for (let s = size; s >= 20; s -= 4) {
    const img = sharp({
      text: {
        text: `<span foreground="${color}">${esc(str)}</span>`,
        font: `Archivo ${WEIGHT_NAME[weight]} ${s}`,
        fontfile,
        width,
        align,
        rgba: true,
        dpi: 72,
        wrap: 'word',
        spacing: lineGap,
      },
    });
    const { data, info } = await img.png().toBuffer({ resolveWithObject: true });
    if (info.height <= maxH || s <= 24) return { input: data, height: info.height, width: info.width };
  }
}

function wordmarkSvg(width, { ink, accent }) {
  const scale = width / WM.w;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width)}" height="${Math.round(WM.h * scale)}" viewBox="0 0 ${WM.w} ${WM.h}"><path fill="${accent}" d="${WM.che}"/><path fill="${ink}" d="${WM.rest}"/></svg>`,
  );
}

// Logo de la marca en las placas. En los cuadros de video va apagado: TikTok pide contenido sin logos ni marcas de agua.
let MARK = true;
const mark = (layer) => (MARK ? [layer] : []);

const rect = (w, h, fill) => sharp({ create: { width: w, height: h, channels: 4, background: fill } });

async function cover(slide) {
  const layers = [];
  const title = await text(slide.title, { size: 112, color: PAPER, maxH: 640 });
  const top = 300;
  layers.push({ input: title.input, left: PAD, top });
  let y = top + title.height + 48;
  if (slide.subtitle) {
    const sub = await text(slide.subtitle, { size: 48, weight: 600, color: INK, maxH: 220 });
    layers.push({ input: sub.input, left: PAD, top: y });
    y += sub.height;
  }
  // Pastilla amarilla (el “sol” de la marca) arriba a la izquierda.
  layers.push({ input: await rect(120, 18, SUN).png().toBuffer(), left: PAD, top: 220 });
  layers.push(...mark({ input: wordmarkSvg(460, { ink: PAPER, accent: SUN }), left: PAD, top: H - 170 }));
  return rect(W, H, BRAND).composite(layers);
}

async function item(slide, n, total) {
  const layers = [];
  let y = PAD;
  const photoH = slide.photo ? 720 : 0;
  if (slide.photo) {
    const file = `public${slide.photo}`;
    if (!existsSync(file)) throw new Error(`No existe la foto ${file}`);
    layers.push({ input: await sharp(file).resize(W, photoH, { fit: 'cover' }).png().toBuffer(), left: 0, top: 0 });
    if (slide.credit) {
      const c = await text(slide.credit, { size: 22, weight: 500, color: PAPER, width: W - 48, maxH: 60 });
      const band = await rect(W, c.height + 20, 'rgba(18,18,18,0.55)').png().toBuffer();
      layers.push({ input: band, left: 0, top: photoH - c.height - 20 }, { input: c.input, left: 24, top: photoH - c.height - 10 });
    }
    y = photoH + 56;
  } else y = 300;
  const badge = await text(`${n}/${total}`, { size: 34, color: BRAND, maxH: 60 });
  layers.push({ input: badge.input, left: PAD, top: y });
  y += badge.height + 20;
  const title = await text(slide.title, { size: slide.photo ? 76 : 96, color: INK, maxH: slide.photo ? 230 : 420 });
  layers.push({ input: title.input, left: PAD, top: y });
  y += title.height + 28;
  const room = H - 150 - y;
  if (slide.lines?.length && room > 60) {
    const body = await text(slide.lines.join('\n'), { size: 46, weight: 600, color: INK, maxH: room, lineGap: 10 });
    layers.push({ input: body.input, left: PAD, top: y });
  }
  layers.push(...mark({ input: wordmarkSvg(300, { ink: INK, accent: BRAND }), left: W - PAD - 300, top: H - 110 }));
  return rect(W, H, PAPER).composite(layers);
}

async function closing(slide) {
  const layers = [];
  const t = await text(slide.title ?? 'Todo esto y mucho más, en chehagamos.com', { size: 96, color: PAPER, maxH: 600 });
  layers.push({ input: t.input, left: PAD, top: 360 });
  const s = await text(slide.subtitle ?? 'Guardalo para el finde y mandáselo a quien siempre dice “hagamos algo”.', {
    size: 44,
    weight: 600,
    color: SUN,
    maxH: 260,
  });
  layers.push({ input: s.input, left: PAD, top: 360 + t.height + 48 });
  layers.push(...mark({ input: wordmarkSvg(520, { ink: PAPER, accent: BRAND }), left: PAD, top: H - 190 }));
  return rect(W, H, INK).composite(layers);
}

/** Placas de una publicación → lista de rutas públicas (/redes/p/<fecha>/NN.jpg). */
export async function renderSlides(date, slides, outRoot = 'public/redes/p', { sub = '', withMark = true } = {}) {
  const dir = `${outRoot}/${date}${sub ? `/${sub}` : ''}`;
  MARK = withMark;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const items = slides.filter((s) => s.kind === 'item').length;
  let k = 0;
  const out = [];
  for (const [i, slide] of slides.entries()) {
    const img = slide.kind === 'cover' ? await cover(slide) : slide.kind === 'closing' ? await closing(slide) : await item(slide, ++k, items);
    const name = `${String(i + 1).padStart(2, '0')}.jpg`;
    await sharp(await img.png().toBuffer()).jpeg({ quality: 86, mozjpeg: true }).toFile(`${dir}/${name}`);
    out.push(`/redes/p/${date}/${sub ? `${sub}/` : ''}${name}`);
  }
  MARK = true;
  return out;
}

/** Placa dentro de la historia (1080×1920): 1000×1250, entre y=300 y y=1550. */
export const STORY = { w: 1000, h: 1250, x: 40, y: 300 };

/** Qué placas van a historias: el gancho, hasta 2 planes y el cierre (máximo 4). */
export function storyPicks(slides) {
  const idx = slides.map((s, i) => [s.kind, i]);
  const items = idx.filter(([k]) => k === 'item').slice(0, 2).map(([, i]) => i);
  const ends = idx.filter(([k]) => k !== 'item').map(([, i]) => i);
  return [...new Set([ends[0], ...items, ends.at(-1)])].filter((i) => i !== undefined).sort((a, b) => a - b).slice(0, 4);
}

/**
 * Historias de Instagram (1080×1920): cada placa elegida, entera, sobre su propia versión desenfocada.
 * Salen en public/redes/p/<nombre>/historia/NN.jpg (subcarpeta: el video y la hoja solo leen las placas).
 */
export async function renderStories(stem, slides, outRoot = 'public/redes/p') {
  const dir = `${outRoot}/${stem}/historia`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const out = [];
  for (const [n, i] of storyPicks(slides).entries()) {
    const src = `${outRoot}/${stem}/${String(i + 1).padStart(2, '0')}.jpg`;
    const bg = await sharp(src).resize(W, 1920, { fit: 'cover' }).blur(40).modulate({ brightness: 0.55 }).toBuffer();
    // Zona segura de historias: arriba la barra de progreso y el perfil (~250 px), abajo la caja de respuesta (~340 px).
    const fg = await sharp(src).resize(STORY.w, STORY.h).toBuffer();
    const name = `${String(n + 1).padStart(2, '0')}.jpg`;
    await sharp(bg).composite([{ input: fg, top: STORY.y, left: STORY.x }]).jpeg({ quality: 86, mozjpeg: true }).toFile(`${dir}/${name}`);
    out.push(`/redes/p/${stem}/historia/${name}`);
  }
  return out;
}

export function pruneOld(today, days = 21, root = 'public/redes/p') {
  if (!existsSync(root)) return;
  const limit = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10);
  for (const d of readdirSync(root)) if (/^\d{4}-\d{2}-\d{2}(-\d)?$/.test(d) && d.slice(0, 10) < limit) rmSync(`${root}/${d}`, { recursive: true });
}

if (process.argv[1]?.endsWith('render.mjs')) {
  // AAAA-MM-DD (publicación principal) o AAAA-MM-DD-2 (segunda del día).
  const stem = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}(-[2-9])?$/.test(stem ?? '')) throw new Error('Uso: node scripts/social/render.mjs AAAA-MM-DD[-2]');
  const post = JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8'));
  const files = await renderSlides(stem, post.slides);
  // Historias de Instagram solo para las que van a Instagram en carrusel (si es reel, la historia es el mismo video).
  if (post.instagram && post.instagram.format !== 'reel') files.push(...(await renderStories(stem, post.slides)));
  // Cuadros del video (reel, historia y TikTok): las mismas placas sin logo; video.mjs las ubica en la zona segura.
  if (post.instagram?.format === 'reel' || post.tiktok?.format === 'video') files.push(...(await renderSlides(stem, post.slides, 'public/redes/p', { sub: 'video', withMark: false })));
  pruneOld(stem.slice(0, 10));
  const { writeCaptionsPage } = await import('./captions.mjs');
  writeCaptionsPage();
  console.log(files.join('\n'));
}
