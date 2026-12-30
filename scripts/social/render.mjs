// Dibuja las placas de una publicación (1080×1350, JPEG) a partir de content/social/cola/<fecha>.json.
// Uso: node scripts/social/render.mjs <AAAA-MM-DD>
// Salen en public/redes/p/<fecha>/NN.jpg: se publican con el sitio y desde ahí las levantan Instagram y TikTok
// (sus API piden una URL pública). Si la publicación lleva video, también dibuja los cuadros verticales animados
// (public/redes/p/<fecha>/animado/NN-K.jpg). Borra las carpetas de más de 21 días para no acumular imágenes.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { MAX_UPSCALE, photoCover } from './fotos-hd.mjs';
import { guionPlacas } from './calidad.mjs';
import sharp from 'sharp';
import { archivoTtf, fuenteArchivo } from './fonts.mjs';
import { ZONAS_VERSION, fueraDeZona, zonaDeAlto } from './zonas-seguras.mjs';
import { coordsLugar, mapaRealSvg } from './mapa-real.mjs';
import { numerosVisibles, puestoDe } from './puestos.mjs';

export const W = 1080;
export const H = 1350;
export const BRAND = '#FF4A1C';
export const INK = '#121212';
export const PAPER = '#FFF7F2';
export const SUN = '#FFC21A';
const NIGHT = '#1D1B1A';
const PAD = 80;

const wordmarkFile = readFileSync('src/brand/wordmark.ts', 'utf8');
const pick = (name) => wordmarkFile.match(new RegExp(`export const ${name} = '([^']+)'`))[1];
const pickNum = (name) => Number(wordmarkFile.match(new RegExp(`export const ${name} = (\\d+)`))[1]);
const WM = { che: pick('WORDMARK_CHE'), rest: pick('WORDMARK_REST'), w: pickNum('WORDMARK_WIDTH'), h: pickNum('WORDMARK_HEIGHT') };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Texto con Archivo, cortado al ancho; achica la letra hasta que entre en `maxH`. */
export async function text(str, { size, weight = 800, color = INK, width = W - PAD * 2, maxH = 600, align = 'left', lineGap = 0 }) {
  const fontfile = archivoTtf(weight);
  for (let s = size; s >= 20; s -= 4) {
    const img = sharp({
      text: {
        text: `<span foreground="${color}">${esc(str)}</span>`,
        font: fuenteArchivo(weight, s),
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
    if (info.height <= maxH || s <= 24) {
      MEDIDAS.set(data, { w: info.width, h: info.height, nombre: String(str).slice(0, 28) });
      return { input: data, height: info.height, width: info.width };
    }
  }
}

export function wordmarkSvg(width, { ink, accent }) {
  const scale = width / WM.w;
  const buf = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width)}" height="${Math.round(WM.h * scale)}" viewBox="0 0 ${WM.w} ${WM.h}"><path fill="${accent}" d="${WM.che}"/><path fill="${ink}" d="${WM.rest}"/></svg>`,
  );
  MEDIDAS.set(buf, { w: Math.round(width), h: Math.round(WM.h * scale), nombre: 'logo' });
  return buf;
}

/**
 * Zonas seguras (dueño, 08/12/2026): cada texto y el logo se miden al componer la placa. Lo que cae fuera de la zona
 * universal (scripts/social/zonas-seguras.json) queda anotado en el sello (calidad.json → zonaSegura) y lo frena el
 * test de zonas (src/social/zonas-seguras.test.ts). MEDIDAS guarda el tamaño de cada capa de texto o de logo.
 */
const MEDIDAS = new WeakMap();
let FUERA = [];
/** Textos y logos de unas capas que caen fuera de la zona universal del lienzo de alto h. */
export function revisarZona(h, layers, nombre = '') {
  const cajas = layers.filter((l) => MEDIDAS.has(l.input)).map((l) => ({ ...MEDIDAS.get(l.input), x: l.left, y: l.top }));
  return fueraDeZona(cajas, zonaDeAlto(h)).map((p) => (nombre ? `${nombre} · ${p}` : p));
}
export function lienzo(h, fondo, layers, nombre = '') {
  FUERA.push(...revisarZona(h, layers, nombre));
  return rect(W, h, fondo).composite(layers);
}

// Logo de la marca en las placas. En los cuadros de video va apagado: TikTok pide contenido sin logos ni marcas de agua.
let MARK = true;
const mark = (layer) => (MARK ? [layer] : []);

export const rect = (w, h, fill) => sharp({ create: { width: w, height: h, channels: 4, background: fill } });

/**
 * Estilos visuales (la publicación elige con "estilo"; el agente los rota y mide cuál rinde). Todos con los colores
 * de la marca; cambia qué color manda en cada placa.
 * - naranja: portada naranja, planes en papel, cierre negro (el original).
 * - noche: fondo negro, acentos en amarillo; para planes de noche.
 * - papel: claro y editorial, títulos grandes en naranja.
 * - foto: la foto ocupa toda la placa, con el texto en blanco sobre un degradado.
 */
export const THEMES = {
  naranja: { cover: BRAND, coverInk: PAPER, coverSub: INK, bar: SUN, item: PAPER, ink: INK, accent: BRAND, close: INK, closeInk: PAPER, closeSub: SUN },
  noche: { cover: INK, coverInk: PAPER, coverSub: SUN, bar: BRAND, item: NIGHT, ink: PAPER, accent: SUN, close: BRAND, closeInk: PAPER, closeSub: INK },
  papel: { cover: PAPER, coverInk: BRAND, coverSub: INK, bar: SUN, item: PAPER, ink: INK, accent: BRAND, close: SUN, closeInk: INK, closeSub: INK },
  foto: { cover: INK, coverInk: PAPER, coverSub: SUN, bar: BRAND, item: INK, ink: PAPER, accent: SUN, close: BRAND, closeInk: PAPER, closeSub: INK, fullPhoto: true },
};
export const STYLES = Object.keys(THEMES);
let T = THEMES.naranja;
const centerTop = (blockH) => Math.round(L.safeTop + (L.bottom - L.safeTop - blockH) * 0.42);
/** Logo chico (300 px) abajo a la derecha, dentro de la zona: en 4:5 quedan 90 px libres abajo (etiquetas de Instagram). */
const logoTop = () => L.h - 92 - Math.round((WM.h * 300) / WM.w);
const isDark = (hex) => [INK, BRAND, NIGHT].includes(hex);
const markColors = (bg) => (isDark(bg) ? { ink: PAPER, accent: bg === BRAND ? SUN : BRAND } : { ink: INK, accent: BRAND });

/**
 * Medidas según el lienzo: 1080×1350 (placas 4:5 de carrusel y TikTok) o 1080×1920 (cuadros del video, nativos 9:16).
 * Todo el texto va dentro de la zona universal de zonas-seguras.json: en 9:16, entre y=290 y y=1360, de x=80 a x=880
 * (lo que no tapan TikTok, Reels, Shorts, Reels de Facebook ni historias); en 4:5, a 70 px de cada borde y 90 de abajo.
 */
const ZV = zonaDeAlto(1920);
const layout = (h) =>
  h > 1500
    ? { h, bar: 400, coverTop: 470, itemTop: 560, photoH: 980, bottom: ZV.y2, width: ZV.x2 - PAD, titleSize: 112, coverSize: 128, creditTop: 300, body: 50, safeTop: ZV.y, vertical: true }
    : { h, bar: 220, coverTop: 300, itemTop: 300, photoH: 720, bottom: h - 150, width: W - PAD * 2, titleSize: 96, coverSize: 112, creditTop: 60, body: 46, safeTop: 0, vertical: false };
let L = layout(H);

async function cover(slide, step = Infinity) {
  const layers = [];
  const title = await text(slide.title, { size: L.coverSize, color: T.coverInk, maxH: 640, width: L.width });
  const sub = slide.subtitle ? await text(slide.subtitle, { size: L.vertical ? 56 : 48, weight: 600, color: T.coverSub, maxH: 220, width: L.width }) : null;
  if (slide.photo) {
    // Portada con foto (desde el 04/12/2026, pedido del dueño: nada de placas vacías): foto a sangre, degradado y el
    // título anclado abajo, como las placas del estilo foto.
    if (!existsSync(`public${slide.photo}`)) throw new Error(`No existe la foto public${slide.photo}`);
    layers.push({ input: await photoCover(slide.photo, W, L.h, { quality: QUALITY, frameTop: L.safeTop }), left: 0, top: 0 });
    layers.push({ input: shade(L.h), left: 0, top: 0 });
    const t = await text(slide.title, { size: L.coverSize, color: PAPER, maxH: 640, width: L.width });
    let y = L.bottom - (sub ? sub.height + 40 : 0) - t.height;
    layers.push({ input: await rect(120, 18, BRAND).png().toBuffer(), left: PAD, top: y - 60 });
    layers.push({ input: t.input, left: PAD, top: y });
    y += t.height + 40;
    if (sub && step >= 1) layers.push({ input: (await text(slide.subtitle, { size: L.vertical ? 56 : 48, weight: 600, color: SUN, maxH: 220, width: L.width })).input, left: PAD, top: y });
    if (slide.credit) layers.push(...(await creditBand(slide.credit, L.creditTop + 40)));
    layers.push(...mark({ input: wordmarkSvg(300, { ink: PAPER, accent: BRAND }), left: W - PAD - 300, top: logoTop() }));
    return lienzo(L.h, INK, layers, 'portada');
  }
  const top = L.vertical ? centerTop(18 + 60 + title.height + (sub ? sub.height + 48 : 0)) + 78 : L.coverTop;
  layers.push({ input: title.input, left: PAD, top });
  if (sub && step >= 1) layers.push({ input: sub.input, left: PAD, top: top + title.height + 48 });
  // Pastilla (el “sol” de la marca) arriba del título.
  layers.push({ input: await rect(120, 18, T.bar).png().toBuffer(), left: PAD, top: L.vertical ? top - 78 : L.bar });
  layers.push(...mark({ input: wordmarkSvg(460, markColors(T.cover)), left: PAD, top: L.h - 170 }));
  return lienzo(L.h, T.cover, layers, 'portada');
}

// Sin créditos en pantalla (dueño, 04/12/2026): van en el texto de la publicación (musica.mjs, postCredits).
export const CREDITOS_EN_PANTALLA = false;

async function creditBand(credit, bottom) {
  if (!CREDITOS_EN_PANTALLA) return [];
  const c = await text(credit, { size: 22, weight: 500, color: PAPER, width: W - 48, maxH: 60 });
  const band = await rect(W, c.height + 20, 'rgba(18,18,18,0.55)').png().toBuffer();
  return [
    { input: band, left: 0, top: bottom - c.height - 20 },
    { input: c.input, left: 24, top: bottom - c.height - 10 },
  ];
}

const bodyText = (lines, color, maxH) => text(lines.join('\n'), { size: L.body, weight: 600, color, maxH, lineGap: 10, width: L.width });

/** Degradado negro de abajo hacia arriba, para leer texto blanco sobre una foto a sangre. */
const shade = (h) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stop-color="#000" stop-opacity="0"/><stop offset="0.62" stop-color="#000" stop-opacity="0.72"/><stop offset="1" stop-color="#000" stop-opacity="0.94"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );

/** Fotos usadas en la tanda que se está dibujando (para el sello de calidad). */
let QUALITY = [];
const dedupe = (rows) => [...new Map(rows.map((r) => [`${r.photo}|${r.mode}|${r.upscale}`, r])).values()];

/** Placa de un plan. step = cuántas líneas se ven (en el video animado: primero el título, después cada línea). */
async function item(slide, n, total, step = Infinity) {
  const layers = [];
  const photoFile = slide.photo ? `public${slide.photo}` : null;
  if (photoFile && !existsSync(photoFile)) throw new Error(`No existe la foto ${photoFile}`);
  // La foto en alta (no la chica del sitio), medida: si no alcanza para el recuadro, va enmarcada o frena.
  const photo = (h) => photoCover(slide.photo, W, h, { quality: QUALITY, frameTop: L.safeTop });
  const lines = (slide.lines ?? []).slice(0, step);
  // Un ranking muestra el puesto (el que dice la voz: 03, 02, 01 y "#3"), no el lugar de la placa en la fila (dueño,
  // 12/12/2026: la voz de las pizzerías contaba de tercera a primera y las placas iban de 1 a 3). Ver puestos.mjs.
  const puesto = puestoDe(slide);
  const etiqueta = puesto != null ? `#${puesto}` : `${n}/${total}`;
  if (photoFile && T.fullPhoto) {
    // Foto a sangre con degradado; el bloque de texto se ancla abajo y no se mueve entre pasos.
    layers.push({ input: await photo(L.h), left: 0, top: 0 });
    layers.push({ input: shade(L.h), left: 0, top: 0 });
    const badge = await text(etiqueta, { size: 34, color: T.accent, maxH: 60 });
    const title = await text(slide.title, { size: L.titleSize - 8, color: PAPER, maxH: 330, width: L.width });
    const full = slide.lines?.length ? await bodyText(slide.lines, PAPER, 320) : null;
    let y = L.bottom - (full ? full.height + 28 : 0) - title.height - badge.height - 20;
    layers.push({ input: badge.input, left: PAD, top: y });
    y += badge.height + 20;
    layers.push({ input: title.input, left: PAD, top: y });
    y += title.height + 28;
    if (lines.length) layers.push({ input: (await bodyText(lines, PAPER, 320)).input, left: PAD, top: y });
    if (slide.credit) layers.push(...(await creditBand(slide.credit, L.creditTop + 40)));
    layers.push(...mark({ input: wordmarkSvg(300, { ink: PAPER, accent: BRAND }), left: W - PAD - 300, top: logoTop() }));
    return lienzo(L.h, INK, layers, `placa ${n}`);
  }
  let y;
  if (photoFile) {
    layers.push({ input: await photo(L.photoH), left: 0, top: 0 });
    if (slide.credit) layers.push(...(await creditBand(slide.credit, L.photoH)));
    y = L.photoH + 56;
  }
  const badge = await text(etiqueta, { size: L.vertical ? 40 : 34, color: T.accent, maxH: 60 });
  const title = await text(slide.title, { size: photoFile ? (L.vertical ? 84 : 76) : L.titleSize, color: T.ink, maxH: photoFile ? 260 : 420, width: L.width });
  if (!photoFile) {
    const full = slide.lines?.length ? await bodyText(slide.lines, T.ink, 400) : null;
    // Con capa gráfica en 9:16 el texto va arriba y el número con el mapa abajo, los dos dentro de la zona segura.
    y = L.vertical ? (slide.grafico ? L.safeTop + 60 : centerTop(badge.height + 20 + title.height + (full ? full.height + 28 : 0))) : L.itemTop;
  }
  layers.push({ input: badge.input, left: PAD, top: y });
  y += badge.height + 20;
  layers.push({ input: title.input, left: PAD, top: y });
  y += title.height + 28;
  const room = L.bottom - y;
  if (lines.length && room > 60) layers.push({ input: (await bodyText(lines, T.ink, room)).input, left: PAD, top: y });
  // Capa gráfica (06/12/2026): placa sin foto libre en 45 días → número grande de revista, filete y mini-mapa
  // esquemático del lugar (coordenadas de src/places/coords.ts), en vez de una placa de solo texto.
  if (!photoFile && slide.grafico) layers.push(...(await capaGrafica(slide, puesto ?? n)));
  layers.push(...mark({ input: wordmarkSvg(300, markColors(T.item)), left: W - PAD - 300, top: logoTop() }));
  return lienzo(L.h, T.item, layers, `placa ${n}`);
}

// Mini-mapa REAL (dueño, 08/12/2026: "que sea real, no una referencia"): calles, parques, agua y vías de OpenStreetMap
// alrededor del lugar (mapa-real.mjs, datos guardados en content/social/mapas/). Sin datos, la placa va sin mapa.
export { coordsLugar } from './mapa-real.mjs';
/** Lugares que salieron sin mapa en la tanda (quedan en el sello y el paso Adelantar redibuja cuando el mapa está). */
let SIN_MAPA = [];

async function capaGrafica(slide, n) {
  const out = [];
  // n = el número grande que se ve: el puesto de la placa (puestoDe: "numero", "3." o "Tercera" del texto) o su lugar en
  // la fila. Un ranking va de la tercera a la primera: 03, 02, 01, igual que la voz.
  // Zonas seguras (08/12/2026): en 9:16 el número y el mapa apoyan en el borde de abajo de la zona (y=1360), no en la
  // franja que tapan el usuario y el texto de cada red; en 4:5 quedan encima del logo.
  const base = L.vertical ? L.bottom : logoTop() - 30;
  const ancho = L.vertical ? L.width : W - PAD * 2;
  const num = await text(String(n).padStart(2, '0'), { size: L.vertical ? 340 : 320, weight: 800, color: T.accent, maxH: 420 });
  out.push({ input: num.input, left: PAD, top: base - num.height });
  out.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="6"><rect width="100%" height="6" fill="${T.ink}"/></svg>`), left: PAD, top: base - 20 - num.height });
  const lado = L.vertical ? 360 : 300;
  const mapa = slide.lugar ? mapaRealSvg(slide.lugar, lado, { ink: T.ink, accent: BRAND, fondo: T.ink === PAPER ? '#2a2826' : '#f3e9e1' }) : null;
  if (mapa) out.push({ input: mapa, left: PAD + ancho - lado, top: base - lado });
  else if (slide.lugar && coordsLugar(slide.lugar)) {
    SIN_MAPA.push(slide.lugar);
    console.warn(`::warning::placa "${slide.title}": sin mapa real de ${slide.lugar} (node scripts/social/mapa-real.mjs ${slide.lugar}); se redibuja sola cuando esté`);
  }
  return out;
}

async function closing(slide, step = Infinity) {
  const layers = [];
  const t = await text(slide.title ?? 'Todo esto y mucho más, en chehagamos.com', { size: L.vertical ? 108 : 96, color: T.closeInk, maxH: 600, width: L.width });
  const s = await text(slide.subtitle ?? 'Guardalo y mandáselo a quien siempre dice “hagamos algo”.', { size: L.vertical ? 52 : 44, weight: 600, color: T.closeSub, maxH: 260, width: L.width });
  const top = L.vertical ? centerTop(t.height + 48 + s.height) : 360;
  layers.push({ input: t.input, left: PAD, top });
  if (step >= 1) layers.push({ input: s.input, left: PAD, top: top + t.height + 48 });
  layers.push(...mark({ input: wordmarkSvg(520, markColors(T.close)), left: PAD, top: L.h - 190 }));
  return lienzo(L.h, T.close, layers, 'cierre');
}

/** Cuántos cuadros lleva cada placa en el video animado. */
export const stepsOf = (slide) => (slide.kind === 'item' ? Math.max(1, (slide.lines?.length ?? 0) + 1) : slide.subtitle || slide.kind === 'closing' ? 2 : 1);

/**
 * Placas de una publicación → lista de rutas públicas (/redes/p/<fecha>/NN.jpg).
 * Con animated: cuadros verticales 9:16, uno por paso (NN-K.jpg).
 */
export async function renderSlides(date, slides, outRoot = 'public/redes/p', { sub = '', withMark = true, estilo = 'naranja', animated = false } = {}) {
  const dir = `${outRoot}/${date}${sub ? `/${sub}` : ''}`;
  MARK = withMark;
  T = THEMES[estilo] ?? THEMES.naranja;
  L = layout(animated ? 1920 : H);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const items = slides.filter((s) => s.kind === 'item').length;
  let k = 0;
  const out = [];
  QUALITY = [];
  FUERA = [];
  SIN_MAPA = [];
  try {
    for (const [i, slide] of slides.entries()) {
      const n = slide.kind === 'item' ? ++k : 0;
      const draw = (step) => (slide.kind === 'cover' ? cover(slide, step) : slide.kind === 'closing' ? closing(slide, step) : item(slide, n, items, step));
      const nn = String(i + 1).padStart(2, '0');
      const frames = animated ? [...Array(stepsOf(slide)).keys()].map((s) => [s, `${nn}-${s}.jpg`]) : [[Infinity, `${nn}.jpg`]];
      for (const [step, name] of frames) {
        const img = await draw(step);
        await sharp(await img.png().toBuffer()).jpeg({ quality: 92, mozjpeg: true }).toFile(`${dir}/${name}`);
        out.push(`/redes/p/${date}/${sub ? `${sub}/` : ''}${name}`);
      }
    }
    // Sello de calidad: cada foto con su tamaño real y cuánto se estiró. Sin sello, publish.mjs no publica.
    // "at" (auditoría RED-31, 09/12/2026): cuándo se dibujaron; video.mjs rearma sin apuro el video armado antes.
    writeFileSync(`${dir}/calidad.json`, `${JSON.stringify({ fotos: dedupe(QUALITY), maxUpscale: MAX_UPSCALE, guion: guionPlacas(slides, estilo), numeros: numerosVisibles(slides), at: new Date().toISOString(), zonas: ZONAS_VERSION, zonaSegura: [...new Set(FUERA)], ...(SIN_MAPA.length ? { sinMapa: [...new Set(SIN_MAPA)] } : {}) }, null, 2)}\n`);
    for (const p of new Set(FUERA)) console.warn(`::warning::${date}${sub ? `/${sub}` : ''}: fuera de la zona segura: ${p}`);
  } finally {
    MARK = true;
    T = THEMES.naranja;
    L = layout(H);
  }
  return out;
}

/** Placa dentro de la historia (1080×1920): 1000×1250, entre y=300 y y=1550. */
export const STORY = { w: 1000, h: 1250, x: 40, y: 300 };

/**
 * Qué placa va a historias: solo la primera del carrusel. Dueño, 09/12/2026: «Sólo tiene que subir a las historias
 * la primer foto del carrusel, no todas» (de 2 a 4 historias por pieza llenaban de historias a los seguidores).
 */
export function storyPicks(slides) {
  return slides.length ? [0] : [];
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

/**
 * renderSlides vacía la carpeta de la pieza. Una caricatura no la dibuja el robot: se guarda antes y se repone (30/12/2026).
 * @param {any} post
 * @param {string} archivo la portada de la pieza
 * @param {() => Promise<any>} dibujar
 */
export async function sinPerderCaricatura(post, archivo, dibujar) {
  const dibujo = post?.portada?.caricatura && existsSync(archivo) ? readFileSync(archivo) : null;
  const out = await dibujar();
  if (dibujo) writeFileSync(archivo, dibujo);
  return out;
}

export function pruneOld(today, days = 21, root = 'public/redes/p') {
  if (!existsSync(root)) return;
  const limit = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10);
  for (const d of readdirSync(root)) if (/^\d{4}-\d{2}-\d{2}(-\d)?$/.test(d) && d.slice(0, 10) < limit) rmSync(`${root}/${d}`, { recursive: true });
}

// Se corre dentro de una función (y no con await de primer nivel): formats.mjs importa este módulo, y con await de
// primer nivel los dos se esperaban entre sí y el proceso terminaba sin dibujar.
async function cli() {
  // AAAA-MM-DD (publicación principal) o AAAA-MM-DD-N (las otras del día).
  const stem = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}(-[2-9])?$/.test(stem ?? '')) throw new Error('Uso: node scripts/social/render.mjs AAAA-MM-DD[-N]');
  // Armonía de feed (dueño, 06/12/2026): antes de dibujar, la guardia mira las publicaciones anteriores del perfil y
  // re-estiliza la portada (y el estilo de las placas) si repetiría familia, layout o color; deja la portada oficial
  // public/redes/p/<stem>/portada.jpg (feed-armonia.mjs + portada.mjs).
  const { guardiaArmonia } = await import('./feed-armonia.mjs');
  const guardia = guardiaArmonia(JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8')), stem);
  if (guardia.cambios.length) {
    writeFileSync(`content/social/cola/${stem}.json`, `${JSON.stringify(guardia.post, null, 2)}
`);
    console.log(`guardia de armonía: ${guardia.cambios.join(' · ')}`);
  }
  const post = guardia.post;
  const estilo = post.estilo ?? 'naranja';
  const files = await sinPerderCaricatura(post, `public/redes/p/${stem}/portada.jpg`, () => renderSlides(stem, post.slides, 'public/redes/p', { estilo }));
  // La portada va después de las placas (renderSlides vacía la carpeta).
  const { hacerPortada } = await import('./portada.mjs');
  files.push((await hacerPortada(stem)).file);
  // Historias de Instagram solo para las que van a Instagram en carrusel (si es reel, la historia es el mismo video).
  if (post.instagram && post.instagram.format !== 'reel') files.push(...(await renderStories(stem, post.slides)));
  // Cuadros del video animado (reel, historia y TikTok en video): verticales 9:16, sin logo, uno por paso.
  rmSync(`public/redes/p/${stem}/formato`, { recursive: true, force: true });
  rmSync(`public/redes/p/${stem}/formato-base`, { recursive: true, force: true });
  if (post.formato && post.formato !== 'placas') {
    // Formatos nuevos (paseo, versus, adivina): fondos + capas de texto + manifest para video.mjs.
    const { renderFormat } = await import('./formats.mjs');
    rmSync(`public/redes/p/${stem}/animado`, { recursive: true, force: true });
    files.push(...(await renderFormat(stem, post)));
  } else if (post.instagram?.format === 'reel' || post.tiktok?.format === 'video') {
    rmSync(`public/redes/p/${stem}/video`, { recursive: true, force: true });
    files.push(...(await renderSlides(stem, post.slides, 'public/redes/p', { sub: 'animado', withMark: false, estilo, animated: true })));
  }
  pruneOld(stem.slice(0, 10));
  const { writeCaptionsPage } = await import('./captions.mjs');
  writeCaptionsPage();
  console.log(files.join('\n'));
}

if (process.argv[1]?.endsWith('render.mjs')) {
  cli().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
