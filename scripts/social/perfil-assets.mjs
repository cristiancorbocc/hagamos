// Assets de perfil de las 5 redes (dueño, 06/12/2026: coherencia de perfil). Los sube el dueño a mano (cambiar la foto
// o las destacadas es un cambio de cuenta): guía en docs/IDENTIDAD_PERFILES_REDES.md.
//   - public/marca/perfil/avatar.png: foto de perfil única (el globo de diálogo del sitio, tinta sobre naranja), con el
//     dibujo dentro del círculo que recortan todas las redes;
//   - public/marca/perfil/destacada-*.png: portadas de historias destacadas (1080×1920, lo importante en el círculo
//     central), noche con la palabra en papel y el filete naranja de la grilla maestra.
//   - public/marca/perfil/banner-youtube.png (2560×1440, todo dentro de la zona segura de 1546×423) y
//     banner-facebook.png (1640×624, todo dentro de la franja central que se ve en el celular): papel, logo y la promesa.
//   node scripts/social/perfil-assets.mjs
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { archivoTtf, fuenteArchivo } from './fonts.mjs';
import { BRAND, INK, PAPER, wordmarkSvg } from './render.mjs';

export const DIR = 'public/marca/perfil';
/** Destacadas: id, texto del círculo y nombre que se le pone en la red al crearla. */
export const DESTACADAS = [
  { id: 'hoy-finde', texto: 'Hoy', nombre: 'Hoy / Finde' },
  { id: 'gratis', texto: 'Gratis', nombre: 'Gratis' },
  { id: 'escapadas', texto: '4 h', nombre: 'Escapadas' },
  { id: 'barrios', texto: '48', nombre: 'Barrios' },
];

// El globo del favicon (viewBox 32×32): mismo dibujo en todos lados.
const GLOBO = 'M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z';

export function avatarSvg(lado = 1080) {
  // El globo ocupa ~56 % del lado: entra con aire en el círculo (Instagram, TikTok, YouTube, Threads, Facebook).
  const k = (lado * 0.56) / 26;
  const dx = lado / 2 - 16 * k;
  const dy = lado / 2 - 16 * k;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}"><rect width="100%" height="100%" fill="${BRAND}"/><g transform="translate(${dx} ${dy}) scale(${k})"><path fill="${INK}" d="${GLOBO}"/><circle fill="${BRAND}" cx="10.5" cy="14.8" r="2.1"/><circle fill="${BRAND}" cx="16" cy="14.8" r="2.1"/><circle fill="${BRAND}" cx="21.5" cy="14.8" r="2.1"/></g></svg>`,
  );
}

async function palabra(texto, size) {
  const esc = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  for (let s = size; s >= 80; s -= 10) {
    const { data, info } = await sharp({ text: { text: `<span foreground="${PAPER}">${esc}</span>`, font: fuenteArchivo(800, s), fontfile: archivoTtf(800), rgba: true, dpi: 72 } })
      .png()
      .toBuffer({ resolveWithObject: true });
    if (info.width <= 640) return { data, info };
  }
}

export async function destacada(texto) {
  const w = 1080;
  const h = 1920;
  const p = await palabra(texto, 260);
  const top = Math.round(h / 2 - p.info.height / 2) - 50;
  const filete = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="16"><rect width="160" height="16" fill="${BRAND}"/></svg>`);
  return sharp({ create: { width: w, height: h, channels: 3, background: INK } })
    .composite([
      { input: p.data, left: Math.round(w / 2 - p.info.width / 2), top },
      { input: filete, left: w / 2 - 80, top: top + p.info.height + 100 },
    ])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}

export const PROMESA = 'Qué hacer hoy en Buenos Aires';
/** Banner: papel, filete naranja, logo y la promesa, centrados en la zona segura (sw×sh) del lienzo w×h. */
export async function banner(w, h, sw, sh) {
  const logoW = Math.round(sw * 0.42);
  const logo = await sharp(wordmarkSvg(logoW, { ink: INK, accent: BRAND })).png().toBuffer({ resolveWithObject: true });
  const size = Math.round(sh * 0.16);
  const esc = PROMESA.replace(/&/g, '&amp;');
  const t = await sharp({ text: { text: `<span foreground="${INK}">${esc}</span>`, font: fuenteArchivo(600, size), fontfile: archivoTtf(600), rgba: true, dpi: 72 } }).png().toBuffer({ resolveWithObject: true });
  const gap = Math.round(sh * 0.1);
  const bloque = logo.info.height + gap + t.info.height;
  const top = Math.round(h / 2 - bloque / 2);
  const filete = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(sw * 0.08)}" height="${Math.max(8, Math.round(sh * 0.03))}"><rect width="100%" height="100%" fill="${BRAND}"/></svg>`);
  return sharp({ create: { width: w, height: h, channels: 3, background: PAPER } })
    .composite([
      { input: logo.data, left: Math.round(w / 2 - logo.info.width / 2), top },
      { input: filete, left: Math.round(w / 2 - (sw * 0.08) / 2), top: top - Math.round(gap * 0.9) },
      { input: t.data, left: Math.round(w / 2 - t.info.width / 2), top: top + logo.info.height + gap },
    ])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}

if (process.argv[1]?.endsWith('perfil-assets.mjs')) {
  mkdirSync(DIR, { recursive: true });
  await sharp(avatarSvg()).png({ compressionLevel: 9, palette: true }).toFile(`${DIR}/avatar.png`);
  for (const d of DESTACADAS) await sharp(await destacada(d.texto)).toFile(`${DIR}/destacada-${d.id}.png`);
  await sharp(await banner(2560, 1440, 1546, 423)).toFile(`${DIR}/banner-youtube.png`);
  await sharp(await banner(1640, 624, 1100, 360)).toFile(`${DIR}/banner-facebook.png`);
  console.log(`${DIR}: avatar.png + ${DESTACADAS.length} destacadas + banners de YouTube y Facebook`);
}
