// Portadas de las destacadas de Instagram (dueño, 25/12/2026: «No se entiende qué es sólo con el pin»): un dibujo
// grande del tema y la palabra adentro del círculo, para que se entiendan en chiquito y sin leer el nombre de abajo.
// Instagram recorta un círculo de 1080 px centrado en (540, 960): dibujo y palabra viven ahí.
//   node scripts/social/destacadas-tapas.mjs
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { archivoTtf, fuenteArchivo } from './fonts.mjs';
import { BRAND, INK, PAPER } from './render.mjs';

// Los dibujos de Albus importan sin extensión (los arma Remotion): acá se juntan los dos archivos en un solo módulo.
const fuente = (f) => readFileSync(`remotion/moldes/src/${f}.js`, 'utf8');
const caras = fuente('albusDibujo').match(/export const F = \{[\s\S]*?\n\};/)[0];
const { albus2 } = await import(`data:text/javascript,${encodeURIComponent(caras + fuente('albusCanchero').replace(/^import .*$/m, ''))}`);

const DIR = 'content/social/presentacion/albus/destacadas';
// Un solo sistema para las seis (dueño, 25/12/2026: «look and feel de la marca», «parejas en tanto letras», «que sea
// senior»): el sol de la marca sale sobre la línea de la ciudad, una figura plana parada en esa línea y la palabra en el
// piso. Solo naranja, tinta, papel y sol; sin contornos, sin punto final, misma letra y misma línea en todas.
const S = '#FFC21A';
const SOMBRA = '#F2DDD2'; // papel en sombra: la luz viene siempre de la izquierda
const PISO = 1090; // y de la línea de la ciudad

const escribir = (texto, cuerpo, color = PAPER) =>
  sharp({ text: { text: `<span foreground="${color}">${texto}</span>`, font: fuenteArchivo(900, cuerpo), fontfile: archivoTtf(900), rgba: true, dpi: 72 } }).png().toBuffer({ resolveWithObject: true });
const cero = await escribir('$0', 250, INK);

const r = (x, y, w, h, color, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}"/>`;
const rejilla = (x0, y0, cols, filas, dx, dy, w, h, color) =>
  Array.from({ length: cols * filas }, (_, i) => r(x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy, w, h, color)).join('');

// Figuras: x centrada en 0, y = 0 en la línea de la ciudad y negativa hacia arriba (hasta -520).
export const TAPAS = [
  { id: 'que-es', palabra: '¿Qué es?', dibujo: `<g transform="translate(-300 -582) scale(1.5)">${albus2({ brazos: 'puno' })}</g>` },
  {
    id: 'hoy', palabra: 'Hoy',
    dibujo: `${r(-190, -430, 380, 470, PAPER, 36)}<path d="M-190 -300v-94a36 36 0 0 1 36-36h308a36 36 0 0 1 36 36v94z" fill="${INK}"/>${r(-112, -480, 40, 100, PAPER, 20)}${r(72, -480, 40, 100, PAPER, 20)}
      ${rejilla(-135, -250, 3, 2, 105, 110, 60, 60, INK)}<rect x="-40" y="-150" width="80" height="80" fill="${PAPER}"/><circle cx="0" cy="-110" r="54" fill="${BRAND}"/>`,
  },
  {
    id: 'gratis', palabra: 'Gratis',
    dibujo: `<g transform="translate(0 -255) rotate(-9)"><path d="M-280 -150H92A34 34 0 0 0 160 -150V150A34 34 0 0 0 92 150H-280A24 24 0 0 1 -304 126V-126A24 24 0 0 1 -280 -150Z" fill="${PAPER}"/><path d="M126 -116A34 34 0 0 0 160 -150H280A24 24 0 0 1 304 -126V126A24 24 0 0 1 280 150H160A34 34 0 0 0 126 116Z" fill="${INK}"/>
      <path d="M0 -46l14 30 33 4-24 23 6 33-29-16-29 16 6-33-24-23 33-4z" transform="translate(218 2) scale(1.25)" fill="${S}"/><image x="${-88 - cero.info.width / 2}" y="${-cero.info.height / 2}" width="${cero.info.width}" height="${cero.info.height}" href="data:image/png;base64,${cero.data.toString('base64')}"/></g>`,
  },
  {
    id: 'barrios', palabra: 'Barrios',
    dibujo: `<path d="M-310 0V-250L-110 -320V0Z" fill="${PAPER}"/>${rejilla(-272, -205, 2, 1, 76, 0, 44, 74, INK)}${r(-240, -92, 60, 92, BRAND)}
      ${r(-110, -470, 220, 470, INK)}${r(-126, -492, 252, 30, INK)}${rejilla(-70, -420, 2, 3, 84, 104, 56, 68, S)}${r(-32, -100, 64, 100, PAPER)}
      <path d="M110 0V-270a100 100 0 0 1 200 0V0Z" fill="${PAPER}"/><circle cx="210" cy="-272" r="38" fill="${BRAND}"/>${rejilla(148, -190, 2, 1, 80, 0, 44, 74, INK)}${r(180, -92, 60, 92, INK)}`,
  },
  {
    id: 'historias', palabra: 'Historias',
    dibujo: `${r(-330, -150, 90, 150, INK)}${r(-250, -215, 95, 215, INK)}${r(150, -185, 100, 185, INK)}${r(240, -120, 90, 120, INK)}${rejilla(-222, -180, 1, 2, 0, 62, 34, 30, S)}${rejilla(183, -150, 1, 2, 0, 62, 34, 30, S)}
      <path d="M-68 0L-46 -440L0 -530V0Z" fill="${PAPER}"/><path d="M68 0L46 -440L0 -530V0Z" fill="${SOMBRA}"/>${r(-13, -418, 26, 44, INK)}${r(-104, -46, 208, 46, PAPER)}${r(0, -46, 104, 46, SOMBRA)}`,
  },
  {
    id: 'escapadas', palabra: 'Escapadas',
    dibujo: `<path d="M-400 0L-150 -440L-10 -190L170 -375L400 0Z" fill="${INK}"/><path d="M-150 -440L-88 -330L-128 -350L-158 -312L-190 -346L-216 -324Z" fill="${PAPER}"/>
      <path d="M-215 -45V-190a70 70 0 0 1 70-70H165q45 0 60 42l30 88q8 22 8 44v41z" fill="${PAPER}"/><path d="M-215 -45v-72H261q2 10 2 30v42z" fill="${BRAND}"/>
      ${r(-178, -222, 100, 76, INK, 14)}${r(-60, -222, 100, 76, INK, 14)}<path d="M58 -222h96q22 0 29 20l20 56H58z" fill="${INK}"/>
      <circle cx="-110" cy="-46" r="56" fill="${INK}"/><circle cx="-110" cy="-46" r="24" fill="${PAPER}"/><circle cx="155" cy="-46" r="56" fill="${INK}"/><circle cx="155" cy="-46" r="24" fill="${PAPER}"/>`,
  },
];

/** Un solo cuerpo de letra para todas: el más grande con el que la palabra más larga entra en el círculo. */
async function cuerpoParejo(ancho) {
  for (let c = 230; c > 60; c -= 2) {
    const r = await Promise.all(TAPAS.map((d) => escribir(d.palabra, c)));
    if (r.every((x) => x.info.width <= ancho)) return c;
  }
  throw new Error('las palabras no entran en el círculo');
}

export async function tapa({ palabra: txt, dibujo }, cuerpo) {
  const t = await escribir(txt, cuerpo);
  // El acento sobresale por arriba: se descuenta para que todas las palabras apoyen en la misma línea.
  const sinAcento = await escribir(txt.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), cuerpo);
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="${BRAND}"/><circle cx="540" cy="${PISO}" r="410" fill="${S}"/><g transform="translate(540 ${PISO})">${dibujo}</g><rect y="${PISO}" width="1080" height="${1920 - PISO}" fill="${INK}"/></svg>`);
  return sharp(svg)
    .composite([{ input: t.data, left: Math.round(540 - t.info.width / 2), top: PISO + 78 - (t.info.height - sinAcento.info.height) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

if (process.argv[1]?.endsWith('destacadas-tapas.mjs')) {
  const cuerpo = await cuerpoParejo(770);
  for (const d of TAPAS) await sharp(await tapa(d, cuerpo)).toFile(`${DIR}/tapa-${d.id}.png`);
  console.log(`${TAPAS.length} portadas en ${DIR}, letra de ${cuerpo}`);
}
