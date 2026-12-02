// Imagen principal del inicio: un chat de grupo con la voz de la marca. Globos de diálogo (el del logo), fotos reales
// de Buenos Aires propias del banco (scripts/photo-pool.mjs; nunca las mismas que los lugares) y la tipografía del logo convertida a vector.
// Genera public/marca/hero-ancho.webp (escritorio, 16:10) y public/marca/hero-franja.webp (celular, 2:1).
// Uso: node scripts/hero-image.mjs   (se corre a mano cuando cambia; las imágenes quedan versionadas)
import { mkdirSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { textPath, textWidth } from './lib/archivo.mjs';

const C = { brand: '#FF4A1C', brand2: '#FF6A42', sun: '#FFC21A', ink: '#121212', paper: '#F6F5F2', white: '#FFFFFF' };

const photo = async (id, w, h) =>
  `data:image/jpeg;base64,${(await sharp(`public/fotos/pool/${id}.webp`).resize(w, h, { fit: 'cover' }).jpeg({ quality: 88 }).toBuffer()).toString('base64')}`;

/** Globo: rectángulo redondeado con la colita abajo, a la izquierda o a la derecha (como en el chat). */
function bubble(x, y, w, h, fill, side = 'left', r = 34) {
  const tail = side === 'left'
    ? `M${x + 26} ${y + h - 2} L${x + 4} ${y + h + 26} L${x + 62} ${y + h - 2} Z`
    : `M${x + w - 26} ${y + h - 2} L${x + w - 4} ${y + h + 26} L${x + w - 62} ${y + h - 2} Z`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/><path d="${tail}" fill="${fill}"/>`;
}

/** Texto centrado en un globo de ancho w que empieza en x. */
const centered = (s, x, w, y, size, fill) => text(s, x + (w - textWidth(s, size, -0.02)) / 2, y, size, fill);

const text = (s, x, y, size, fill) => `<path fill="${fill}" d="${textPath(s, x, y, size, -0.02).d}"/>`;

/** Globo con foto y una línea de texto debajo. */
async function photoBubble(id, x, y, w, ph, caption, size, side) {
  const pad = 12;
  const h = ph + pad * 2 + size * 1.9;
  const clip = `c-${id}`;
  return `${bubble(x, y, w, h, C.white, side)}
  <clipPath id="${clip}"><rect x="${x + pad}" y="${y + pad}" width="${w - pad * 2}" height="${ph}" rx="24"/></clipPath>
  <image href="${await photo(id, (w - pad * 2) * 2, ph * 2)}" x="${x + pad}" y="${y + pad}" width="${w - pad * 2}" height="${ph}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>
  ${text(caption, x + pad + 14, y + pad + ph + size * 1.35, size, C.ink)}`;
}

/** “Está escribiendo”: los tres puntos del logo. */
const typing = (x, y) =>
  `${bubble(x, y, 132, 72, C.ink, 'left', 36)}${[0, 1, 2].map((i) => `<circle cx="${x + 38 + i * 28}" cy="${y + 36}" r="9" fill="${C.brand}"/>`).join('')}`;

async function render(w, h, body, file) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${C.brand}"/>
  <circle cx="${w * 0.92}" cy="${h * 0.9}" r="${h * 0.42}" fill="${C.brand2}"/>
  <circle cx="${w * 0.06}" cy="${h * 0.06}" r="${h * 0.16}" fill="${C.sun}"/>
  ${body}
</svg>`;
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng();
  await sharp(png).webp({ quality: 74 }).toFile(file);
  console.log(file, (await sharp(file).metadata()).size ?? '');
}

mkdirSync('public/marca', { recursive: true });

// Escritorio: 1120×700 (16:10), se muestra a ~560 px de ancho.
await render(
  1120,
  700,
  [
    bubble(64, 56, 520, 112, C.ink, 'left'),
    text('Che, ¿salimos?', 104, 132, 58, C.white),
    await photoBubble('hero-rosedal-01', 64, 222, 470, 260, '¿Picnic en el Rosedal?', 36, 'left'),
    await photoBubble('hero-colon-01', 592, 96, 464, 250, '¿O algo en el Colón?', 36, 'right'),
    bubble(712, 486, 344, 104, C.sun, 'right'),
    centered('¡Dale! Voy', 712, 344, 556, 50, C.ink),
    typing(64, 600),
  ].join('\n'),
  'public/marca/hero-ancho.webp',
);

// Celular: 1000×500 (2:1), franja debajo del título.
await render(
  1000,
  500,
  [
    bubble(48, 40, 450, 96, C.ink, 'left'),
    text('Che, ¿salimos?', 82, 106, 50, C.white),
    await photoBubble('hero-caminito-01', 48, 178, 420, 196, '¿Vamos a Caminito?', 32, 'left'),
    await photoBubble('hero-rosedal-02', 532, 40, 420, 196, '¿O al Rosedal?', 32, 'right'),
    bubble(652, 352, 300, 92, C.sun, 'right'),
    centered('¡Dale! Voy', 652, 300, 414, 44, C.ink),
  ].join('\n'),
  'public/marca/hero-franja.webp',
);
