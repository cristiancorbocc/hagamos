// Formatos de video que no son placas (pedido del dueño, 03/12/2026: "veo siempre el mismo formato").
// La publicación elige con "formato"; si no dice nada, son las placas animadas de siempre.
// - paseo:   "Un minuto en…": fotos a pantalla completa que se mueven (efecto Ken Burns), con un texto corto cada una.
// - versus:  "¿Esto o esto?": dos fotos, una arriba y otra abajo, y una pregunta para comentar A o B.
// - adivina: "¿Adiviná dónde es?": la foto arranca muy de cerca, se aleja hasta verse entera y después aparece el nombre.
// - cuenta:  cuenta regresiva del último puesto al #1, con el número grande (04/12/2026). Orden verificable, nunca reseñas.
// - pov:     "POV: …": la frase fija arriba y fotos que pasan rápido con una etiqueta (04/12/2026).
// Cada segmento del video es un fondo (foto o cuadro) que se mueve y una capa de texto encima que NO se mueve: así
// las letras quedan nítidas. render.mjs llama a renderFormat; video.mjs arma el video con formatArgs y el manifest.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { MAX_UPSCALE, MOTION_ZOOM, photoCover } from './fotos-hd.mjs';
import { planSegments } from './formatPlan.mjs';
import { BRAND, CREDITOS_EN_PANTALLA, INK, PAPER, SUN, renderSlides, rect, revisarZona, stepsOf, text } from './render.mjs';
import { zona } from './zonas-seguras.mjs';

export const VW = 1080;
export const VH = 1920;
const PAD = 80;
// Zona segura universal (zonas-seguras.json): texto entre y=290 y y=1360, de x=80 a x=880 (200 px libres a la derecha).
const ZV = zona('vertical');
const SAFE_TOP = ZV.y;
const SAFE_BOTTOM = ZV.y2;
const TEXT_W = ZV.x2 - PAD;
let FUERA = [];

const gradient = (from, to) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="${from}" stop-color="#000" stop-opacity="0"/><stop offset="${to}" stop-color="#000" stop-opacity="0.82"/><stop offset="1" stop-color="#000" stop-opacity="0.92"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
const topShade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.75"/><stop offset="0.32" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
);

async function pill(str, { bg = BRAND, color = PAPER, size = 44 } = {}) {
  const t = await text(str, { size, weight: 800, color, width: TEXT_W - 48, maxH: 200 });
  const box = await rect(t.width + 48, t.height + 28, bg).png().toBuffer();
  return { box, t, w: t.width + 48, h: t.height + 28 };
}

async function creditLayer(credit, top) {
  if (!credit || !CREDITOS_EN_PANTALLA) return [];
  const c = await text(credit, { size: 22, weight: 500, color: PAPER, width: VW - 2 * PAD, maxH: 60 });
  return [{ input: c.input, left: PAD, top }];
}

/** Capa de texto transparente (1080×1920) de un segmento. */
export async function overlayPng(ov) {
  const layers = [];
  if (ov.type === 'title') {
    layers.push({ input: gradient(0.35, 0.7), left: 0, top: 0 });
    const t = await text(ov.title, { size: 104, color: PAPER, width: TEXT_W, maxH: 560 });
    const s = ov.subtitle ? await text(ov.subtitle, { size: 52, weight: 600, color: SUN, width: TEXT_W, maxH: 220 }) : null;
    let y = SAFE_BOTTOM - t.height - (s ? s.height + 36 : 0);
    layers.push({ input: await rect(120, 18, SUN).png().toBuffer(), left: PAD, top: y - 54 });
    layers.push({ input: t.input, left: PAD, top: y });
    if (s) layers.push({ input: s.input, left: PAD, top: y + t.height + 36 });
  } else if (ov.type === 'caption' || ov.type === 'answer') {
    layers.push({ input: gradient(0.45, 0.78), left: 0, top: 0 });
    const t = await text(ov.title, { size: ov.type === 'answer' ? 100 : 84, color: PAPER, width: TEXT_W, maxH: 420 });
    const l = ov.lines?.length ? await text(ov.lines.join('\n'), { size: 46, weight: 600, color: PAPER, width: TEXT_W, maxH: 300, lineGap: 8 }) : null;
    const y = SAFE_BOTTOM - t.height - (l ? l.height + 28 : 0);
    if (ov.type === 'answer') {
      const p = await pill('¡Es acá!', { bg: SUN, color: INK, size: 38 });
      layers.push({ input: p.box, left: PAD, top: y - p.h - 28 }, { input: p.t.input, left: PAD + 24, top: y - p.h - 14 });
    }
    layers.push({ input: t.input, left: PAD, top: y });
    if (l) layers.push({ input: l.input, left: PAD, top: y + t.height + 28 });
    if (ov.credit && CREDITOS_EN_PANTALLA) layers.push({ input: topShade, left: 0, top: 0 }, ...(await creditLayer(ov.credit, SAFE_TOP)));
  } else if (ov.type === 'quiz') {
    layers.push({ input: topShade, left: 0, top: 0 });
    const q = await text('¿Adiviná dónde es?', { size: 96, color: PAPER, width: TEXT_W, maxH: 300 });
    const n = await text(`${ov.n}/${ov.total}`, { size: 40, color: SUN, maxH: 60 });
    layers.push({ input: n.input, left: PAD, top: SAFE_TOP }, { input: q.input, left: PAD, top: SAFE_TOP + n.height + 16 });
    if (ov.hint) {
      const p = await pill(`Pista: ${ov.hint}`, { bg: 'rgba(18,18,18,0.78)', size: 42 });
      layers.push({ input: p.box, left: PAD, top: SAFE_BOTTOM - p.h }, { input: p.t.input, left: PAD + 24, top: SAFE_BOTTOM - p.h + 14 });
    }
  } else if (ov.type === 'rank') {
    layers.push({ input: gradient(0.4, 0.75), left: 0, top: 0 });
    const t = await text(ov.title, { size: ov.n === 1 ? 96 : 84, color: PAPER, width: TEXT_W, maxH: 420 });
    const l = ov.lines?.length ? await text(ov.lines.join('\n'), { size: 46, weight: 600, color: PAPER, width: TEXT_W, maxH: 300, lineGap: 8 }) : null;
    const num = await text(`#${ov.n}`, { size: ov.n === 1 ? 260 : 200, color: ov.n === 1 ? SUN : BRAND, maxH: 300 });
    const y = SAFE_BOTTOM - t.height - (l ? l.height + 28 : 0);
    layers.push({ input: num.input, left: PAD - 6, top: y - num.height - 30 });
    layers.push({ input: t.input, left: PAD, top: y });
    if (l) layers.push({ input: l.input, left: PAD, top: y + t.height + 28 });
    if (ov.credit && CREDITOS_EN_PANTALLA) layers.push({ input: topShade, left: 0, top: 0 }, ...(await creditLayer(ov.credit, SAFE_TOP)));
  } else if (ov.type === 'pov') {
    // La frase en caja blanca, como el texto nativo de TikTok: se reconoce al instante.
    const q = await text(ov.pov, { size: 58, weight: 800, color: INK, width: TEXT_W - 56, maxH: 330, align: 'center' });
    const boxW = q.width + 56;
    const boxH = q.height + 40;
    const left = Math.round((VW - boxW) / 2);
    layers.push({ input: topShade, left: 0, top: 0 });
    layers.push({ input: await rect(boxW, boxH, PAPER).png().toBuffer(), left, top: SAFE_TOP }, { input: q.input, left: left + 28, top: SAFE_TOP + 20 });
    layers.push(...(await creditLayer(ov.credit, SAFE_TOP + boxH + 18)));
    layers.push({ input: gradient(0.62, 0.9), left: 0, top: 0 });
    const p = await pill(ov.title, { bg: BRAND, size: 54 });
    layers.push({ input: p.box, left: PAD, top: SAFE_BOTTOM - p.h }, { input: p.t.input, left: PAD + 24, top: SAFE_BOTTOM - p.h + 14 });
  } else if (ov.type === 'versus') {
    const half = VH / 2;
    const q = await text(ov.question, { size: 76, color: PAPER, width: TEXT_W, maxH: 230, align: 'center' });
    const bandH = q.height + 60;
    layers.push({ input: await rect(VW, bandH, INK).png().toBuffer(), left: 0, top: Math.round(half - bandH / 2) });
    // Centrada en la zona segura (no en el lienzo): a la altura del medio están los botones de la derecha.
    layers.push({ input: q.input, left: Math.round(ZV.x + (ZV.w - q.width) / 2), top: Math.round(half - q.height / 2) });
    const a = await pill(`A · ${ov.a}`, { bg: BRAND, size: 50 });
    const b = await pill(`B · ${ov.b}`, { bg: SUN, color: INK, size: 50 });
    layers.push({ input: a.box, left: PAD, top: SAFE_TOP + 10 }, { input: a.t.input, left: PAD + 24, top: SAFE_TOP + 24 });
    const bTop = Math.round(half + bandH / 2 + 40);
    layers.push({ input: b.box, left: PAD, top: bTop }, { input: b.t.input, left: PAD + 24, top: bTop + 14 });
    const credits = (ov.credits ?? []).filter(Boolean);
    if (credits[0]) layers.push(...(await creditLayer(`A: ${credits[0]}`, Math.round(half - bandH / 2) - 40)));
    if (credits[1]) layers.push(...(await creditLayer(`B: ${credits[1]}`, bTop + b.h + 16)));
  }
  FUERA.push(...revisarZona(VH, layers, ov.type));
  return sharp({ create: { width: VW, height: VH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers)
    .png()
    .toBuffer();
}

/** Los fondos de foto se guardan a 1,5× (1620×2880): el zoom del video acerca sin estirar píxeles. */
const HQ = 1.5;
const photoBox = (p, w, h, zoom, quality) => photoCover(p, w, h, { zoom, hq: HQ, quality, frameTop: h === VH ? SAFE_TOP : undefined });

async function backgroundJpg(bg, frames, zoom, quality) {
  if (bg.photo) return sharp(await photoBox(bg.photo, VW, VH, zoom, quality)).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  if (bg.split) {
    const [a, b] = await Promise.all(bg.split.map((p) => photoBox(p, VW, VH / 2, zoom, quality)));
    return rect(VW * HQ, VH * HQ, INK)
      .composite([{ input: a, left: 0, top: 0 }, { input: b, left: 0, top: (VH * HQ) / 2 }])
      .jpeg({ quality: 90, mozjpeg: true })
      .toBuffer();
  }
  return sharp(frames[bg.frame]).jpeg({ quality: 92 }).toBuffer();
}

/**
 * Dibuja los fondos y las capas de texto de un formato en public/redes/p/<stem>/formato/ y deja manifest.json con
 * los segmentos (rutas, segundos y movimiento) para video.mjs.
 */
export async function renderFormat(stem, post, root = 'public/redes/p') {
  const plan = planSegments(post);
  if (!plan.length) return [];
  const dir = `${root}/${stem}/formato`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  // Portada y cierre: el último paso del cuadro vertical de siempre (sin logo), del estilo de la publicación.
  const frames = {};
  if (plan.some((s) => s.bg.frame !== undefined)) {
    await renderSlides(stem, post.slides, root, { sub: 'formato-base', withMark: false, estilo: post.estilo ?? 'naranja', animated: true });
    const base = `${root}/${stem}/formato-base`;
    const files = readdirSync(base);
    post.slides.forEach((s, i) => {
      const nn = String(i + 1).padStart(2, '0');
      frames[i] = `${base}/${nn}-${stepsOf(s) - 1}.jpg`;
      if (!files.includes(`${nn}-${stepsOf(s) - 1}.jpg`)) delete frames[i];
    });
  }
  const segments = [];
  const quality = [];
  FUERA = [];
  for (const [i, s] of plan.entries()) {
    const nn = String(i + 1).padStart(2, '0');
    writeFileSync(`${dir}/${nn}-fondo.jpg`, await backgroundJpg(s.bg, frames, MOTION_ZOOM[s.motion] ?? 1, quality));
    const seg = { bg: `${dir}/${nn}-fondo.jpg`, seconds: s.seconds, motion: s.motion, slide: s.slide ?? i, ...(s.clip ? { clip: s.clip } : {}) };
    if (s.overlay) {
      writeFileSync(`${dir}/${nn}-texto.png`, await overlayPng(s.overlay));
      seg.overlay = `${dir}/${nn}-texto.png`;
    }
    segments.push(seg);
  }
  // Sello de calidad: cada foto con su tamaño real y cuánto se estiró. Sin sello, publish.mjs no publica el video.
  writeFileSync(`${dir}/manifest.json`, `${JSON.stringify({ formato: post.formato, segments, calidad: { fotos: quality, maxUpscale: MAX_UPSCALE }, zonaSegura: [...new Set(FUERA)] }, null, 2)}\n`);
  return segments.map((s) => s.bg);
}

/** Hoja de contacto de un formato: el primer cuadro de cada segmento (fondo + texto), para revisarlo antes de publicar. */
export async function formatSheet(stem, out = 'tmp-social-sheet.png', root = 'public/redes/p') {
  const { readFileSync } = await import('node:fs');
  const { segments } = JSON.parse(readFileSync(`${root}/${stem}/formato/manifest.json`, 'utf8'));
  const thumbs = await Promise.all(
    segments.map(async (s) => {
      const full = await sharp(s.bg).composite(s.overlay ? [{ input: s.overlay }] : []).png().toBuffer();
      return sharp(full).resize(360, 640).png().toBuffer();
    }),
  );
  await sharp({ create: { width: 370 * thumbs.length + 5, height: 650, channels: 3, background: '#888' } })
    .composite(thumbs.map((input, i) => ({ input, left: 5 + i * 370, top: 5 })))
    .png()
    .toFile(out);
  return out;
}

// Uso: node scripts/social/formats.mjs <AAAA-MM-DD[-N]>  → tmp-social-sheet.png con los cuadros del formato.
if (process.argv[1]?.endsWith('formats.mjs')) console.log(await formatSheet(process.argv[2]));
