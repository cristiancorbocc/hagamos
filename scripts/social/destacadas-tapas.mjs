// Portadas de las destacadas de Instagram (dueño, 25/12/2026: «No se entiende qué es sólo con el pin»): un dibujo
// grande del tema y la palabra adentro del círculo, para que se entiendan en chiquito y sin leer el nombre de abajo.
// Instagram recorta un círculo de 1080 px centrado en (540, 960): dibujo y palabra viven ahí.
//   node scripts/social/destacadas-tapas.mjs
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { archivoTtf, fuenteArchivo } from './fonts.mjs';

// Los dibujos de Albus importan sin extensión (los arma Remotion): acá se juntan los dos archivos en un solo módulo.
const fuente = (f) => readFileSync(`remotion/moldes/src/${f}.js`, 'utf8');
const caras = fuente('albusDibujo').match(/export const F = \{[\s\S]*?\n\};/)[0];
const { albus2 } = await import(`data:text/javascript,${encodeURIComponent(caras + fuente('albusCanchero').replace(/^import .*$/m, ''))}`);

const DIR = 'content/social/presentacion/albus/destacadas';
const T = '#121212', P = '#FFFFFF', N = '#FF4B1A', S = '#FFC21A', C = '#8CC8EA', V = '#2E9E6B', A = '#2F63C8';
const l = (n) => `stroke="${T}" stroke-width="${n}" stroke-linejoin="round" stroke-linecap="round"`;
const L = l(14);
const ventana = (x, y) => `<rect x="${x}" y="${y}" width="62" height="84" fill="${P}" ${L}/><path d="M${x + 31} ${y}v84" ${l(8)}/>`;
const casa = (x, y, w, color, techo) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${1110 - y}" fill="${color}" ${L}/><path d="M${x - 16} ${y}L${x + w / 2} ${y - 96}L${x + w + 16} ${y}Z" fill="${techo}" ${L}/>` +
  ventana(x + w / 2 - 31, y + 48) + `<rect x="${x + w / 2 - 42}" y="985" width="84" height="125" fill="${techo}" ${L}/>`;

export const TAPAS = [
  { id: 'que-es', palabra: '¿QUÉ ES?', fondo: S, dibujo: `<g transform="translate(215 478) scale(1.65)">${albus2({ brazos: 'puno' })}</g>` },
  {
    id: 'hoy', palabra: 'HOY', fondo: C,
    dibujo: `<rect x="300" y="585" width="480" height="470" rx="44" fill="${P}" ${L}/><path d="M300 730v-101a44 44 0 0 1 44-44h392a44 44 0 0 1 44 44v101z" fill="${N}" ${L}/>
      <path d="M420 540v90M660 540v90" ${l(34)}/><path d="M420 545v80M660 545v80" stroke="${P}" stroke-width="12" stroke-linecap="round"/>
      <path d="M425 890l82 82 150-165" fill="none" stroke="${T}" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M425 890l82 82 150-165" fill="none" stroke="${V}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'gratis', palabra: 'GRATIS', fondo: '#7FD1A4',
    dibujo: `<rect x="320" y="800" width="440" height="270" fill="${N}" ${L}/><rect x="285" y="700" width="510" height="115" rx="16" fill="${N}" ${L}/><path d="M495 700h90v370h-90z" fill="${S}" ${L}/>
      <path d="M540 700C470 700 350 690 365 600C378 525 500 560 540 700C580 560 702 525 715 600C730 690 610 700 540 700Z" fill="${S}" ${L}/>`,
  },
  {
    id: 'barrios', palabra: 'BARRIOS', fondo: C,
    dibujo: casa(170, 800, 215, S, N) + casa(695, 800, 215, V, A) + casa(410, 660, 260, N, A),
  },
  {
    id: 'historias', palabra: 'HISTORIAS', fondo: '#F3C98B',
    dibujo: `<path d="M120 1110h840" ${L}/><path d="M470 1050L494 610L540 500L586 610L610 1050Z" fill="${P}" ${L}/><path d="M494 610h92" ${L}/><rect x="526" y="650" width="28" height="44" fill="${T}"/>
      <rect x="400" y="1050" width="280" height="60" fill="${P}" ${L}/>
      <g transform="translate(235 900)"><circle r="125" fill="${P}" ${L}/><path d="M0 -75V0L52 34" fill="none" ${l(20)}/></g>
      <g transform="translate(845 900)"><rect x="-115" y="-90" width="230" height="180" rx="22" fill="${N}" ${L}/><rect x="-50" y="-125" width="100" height="40" rx="8" fill="${T}"/><circle r="58" fill="${P}" ${L}/><circle r="22" fill="${T}"/></g>`,
  },
  {
    id: 'escapadas', palabra: 'ESCAPADAS', fondo: C,
    dibujo: `<circle cx="745" cy="600" r="85" fill="${S}" ${L}/><path d="M-20 960L270 620L470 850L620 700L900 960L1100 840V1130H-20Z" fill="${V}" ${L}/><path d="M-20 960H1100V1130H-20Z" fill="#9AD27A" ${L}/>
      <path d="M255 1035v-85q0-25 28-30l75-14 70-98q14-20 40-20h170q28 0 44 24l62 94 62 14q30 6 30 34v81z" fill="${N}" ${L}/><path d="M432 900l48-66q6-8 18-8h42v74zM580 826h46q14 0 22 12l40 62H580z" fill="${P}" ${l(11)}/>
      <circle cx="385" cy="1035" r="62" fill="${T}"/><circle cx="385" cy="1035" r="26" fill="${P}"/><circle cx="705" cy="1035" r="62" fill="${T}"/><circle cx="705" cy="1035" r="26" fill="${P}"/>`,
  },
];

async function palabra(texto, ancho) {
  for (let s = 230; s > 60; s -= 4) {
    const r = await sharp({ text: { text: `<span foreground="${P}">${texto}</span>`, font: fuenteArchivo(900, s), fontfile: archivoTtf(900), rgba: true, dpi: 72 } }).png().toBuffer({ resolveWithObject: true });
    if (r.info.width <= ancho && r.info.height <= 175) return r;
  }
  throw new Error(`no entra ${texto}`);
}

export async function tapa({ palabra: txt, fondo, dibujo }) {
  const t = await palabra(txt, 850);
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="${fondo}"/>${dibujo}<rect y="1110" width="1080" height="810" fill="${T}"/></svg>`);
  return sharp(svg)
    .composite([{ input: t.data, left: Math.round(540 - t.info.width / 2), top: Math.round(1222 - t.info.height / 2) }])
    .png({ compressionLevel: 9 }).toBuffer();
}

if (process.argv[1]?.endsWith('destacadas-tapas.mjs')) {
  for (const d of TAPAS) await sharp(await tapa(d)).toFile(`${DIR}/tapa-${d.id}.png`);
  console.log(`${TAPAS.length} portadas en ${DIR}`);
}
