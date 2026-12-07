// Portada oficial de cada pieza (dueño, 06/12/2026: "que el feed no parezca una ensalada de contenido"). Una sola
// grilla maestra para las cinco redes: el mismo 1080×1920 es la portada del reel (cover_url en Instagram), el primer
// cuadro del video (TikTok, Shorts y Reels de Facebook no arrancan nunca en un cuadro crudo: video.mjs la antepone) y
// la miniatura de YouTube (thumbnails.set, si el canal lo permite).
//
// Grilla maestra (igual en remotion/src/grilla.ts, lo controla src/social/feed-armonia.test.ts):
//   - texto entre y=420 y y=1360 y entre x=80 y x=880: entra en la zona universal 9:16 (TikTok, Reels, Shorts: 290 /
//     560 / 80 / 200) y en el recorte 3:4 de la grilla del perfil de Instagram (y=240 a 1680);
//   - etiqueta "barrio · momento" en Archivo 800 versalitas, gancho corto (6 palabras) en Archivo 800;
//   - pie fijo en y=1440: logo a la izquierda y la serie del día ("Finde en CABA", "Radar de Barrio", "Sin Auto") a la
//     derecha, así al scrollear el perfil se reconoce la marca y la serie;
//   - solo colores de marca. La familia (A foto limpia, B placa tipográfica, C contraste) la elige feed-armonia.mjs.
//
//   node scripts/social/portada.mjs <AAAA-MM-DD[-N]>        → aplica la guardia y dibuja public/redes/p/<stem>/portada.jpg
//   node scripts/social/portada.mjs --hoja <AAAA-MM-DD> [...] → hoja del perfil (grilla 3×N, recorte 3:4) en reports/
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { archivoTtf } from './fonts.mjs';
import { photoCover } from './fotos-hd.mjs';
import { BRAND, INK, PAPER, SUN, wordmarkSvg } from './render.mjs';
import { FAMILIAS, FEED_DESDE, SERIES, VARIANTES, anotarSecuencia, fotoDePortada, guardiaArmonia, perfilVisual, portadasPendientes } from './feed-armonia.mjs';

export const GRILLA = { w: 1080, h: 1920, x: 80, ancho: 800, arriba: 420, abajo: 1360, pie: 1440, recorte34: { arriba: 240, abajo: 1680 } };
/** Acento para texto sobre papel (--accent de la web: el naranja puro no llega a AA en letra chica sobre papel). */
export const ACCENT = '#C42B0E';
const NIGHT = '#1D1B1A';
/** El globo de diálogo del favicon (viewBox 32×32), el mismo de la foto de perfil. */
const GLOBO = 'M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z';
const PESO = { 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Texto con Archivo; achica hasta que entre en maxH. espaciado en px (versalitas). */
async function texto(str, { size, color, weight = 800, width = GRILLA.ancho, maxH = 600, espaciado = 0, align = 'left' }) {
  for (let s = size; s >= 24; s -= 4) {
    const ls = espaciado ? ` letter_spacing="${Math.round(espaciado * 1024)}"` : '';
    const { data, info } = await sharp({
      text: { text: `<span foreground="${color}"${ls}>${esc(str)}</span>`, font: `Archivo ${PESO[weight]} ${s}`, fontfile: archivoTtf(weight), width, align, rgba: true, dpi: 72, wrap: 'word' },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    if (info.height <= maxH || s <= 28) return { input: data, width: info.width, height: info.height };
  }
}

const caja = (w, h, fill, r = 0) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="${fill}"/></svg>`);
const velo = (desde) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="${desde / 1920}" stop-color="${INK}" stop-opacity="0"/><stop offset="0.74" stop-color="${INK}" stop-opacity="0.8"/><stop offset="1" stop-color="${INK}" stop-opacity="0.92"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#g)"/></svg>`,
  );

const FRANJA = { mañana: 'a la mañana', tarde: 'a la tarde', noche: 'a la noche', madrugada: 'de madrugada' };
/** "Barrio · momento": la del guion si existe; si no, barrio y día (lo único que se sabe seguro). */
export function etiquetaPortada(post) {
  const propia = post.portada?.etiqueta ?? post.remotion?.gancho?.etiqueta;
  if (propia) return propia.toUpperCase();
  const barrio = post.barrio ?? post.remotion?.paradas?.[0]?.barrio ?? 'Buenos Aires';
  const c = post.contexto;
  const dia = c?.es_feriado ? 'feriado' : (c?.dia_semana ?? '');
  const momento = c?.franja && post.portada?.conFranja ? `${dia} ${FRANJA[c.franja] ?? ''}`.trim() : dia;
  return (momento ? `${barrio} · ${momento}` : barrio).toUpperCase();
}

/** Gancho corto: el de la portada, o la primera frase del gancho del guion o de la placa de tapa (hasta 8 palabras). */
export function ganchoPortada(post) {
  if (post.portada?.gancho) return post.portada.gancho;
  const g = post.remotion?.gancho;
  const base = (g?.lineas?.length ? g.lineas.join(' ') : (post.slides?.find((s) => s.kind === 'cover')?.title ?? post.pillar ?? '')).trim();
  const palabras = (t) => t.split(/\s+/).filter(Boolean).length;
  if (palabras(base) <= 6) return base;
  // Corta en ? ! o en . : después de una palabra de 3 letras o más ("Manuel B. Gonnet" o "Av. Corrientes" no cortan).
  const primera = base.split(/(?<=[?!]|[\p{L}]{3}[.:])\s+/u)[0];
  return palabras(primera) <= 8 ? primera.replace(/[.:]$/, '') : base;
}

/** Pie común: logo + serie. */
async function pie(capas, { tinta, acento, serie }) {
  capas.push({ input: wordmarkSvg(260, { ink: tinta, accent: acento }), left: GRILLA.x, top: GRILLA.pie });
  if (serie) {
    const t = await texto(serie.toUpperCase(), { size: 28, weight: 700, color: tinta, width: 480, maxH: 40, espaciado: 3, align: 'right' });
    capas.push({ input: t.input, left: GRILLA.x + GRILLA.ancho - t.width, top: GRILLA.pie + 14 });
  }
}

/** Dibuja la portada (Buffer JPEG 1080×1920). */
export async function portadaBuffer(post, { root = 'public' } = {}) {
  const perfil = perfilVisual(post, root);
  const etiqueta = etiquetaPortada(post);
  const gancho = ganchoPortada(post);
  const serie = post.hilo?.nombre ?? null;
  const foto = post._sinFoto ? null : fotoDePortada(post, root);
  const { w, h, x, arriba, abajo } = GRILLA;
  const capas = [];
  let fondo = INK;
  if (perfil.variante === 'foto-velo') {
    // A · foto limpia: la foto manda; el texto se ancla abajo, sobre un velo noche que solo cubre la mitad baja.
    capas.push({ input: await photoCover(foto, w, h), left: 0, top: 0 }, { input: velo(640), left: 0, top: 0 });
    const g = await texto(gancho, { size: 104, color: PAPER, maxH: 440 });
    const e = await texto(etiqueta, { size: 34, color: INK, width: GRILLA.ancho - 48, maxH: 90, espaciado: 3 });
    const yG = abajo - g.height;
    const yE = yG - 28 - (e.height + 24);
    capas.push({ input: caja(e.width + 48, e.height + 24, BRAND, 12), left: x, top: yE }, { input: e.input, left: x + 24, top: yE + 12 }, { input: g.input, left: x, top: yG });
    await pie(capas, { tinta: PAPER, acento: BRAND, serie });
  } else if (perfil.familia === 'B') {
    // B · placa tipográfica: paleta base plana, filete y etiqueta arriba (y=420) y el gancho grande anclado en la misma
    // línea de base que A y C (y=1360): portada de revista, con aire en el medio.
    const papel = perfil.variante === 'tipo-papel';
    fondo = papel ? PAPER : BRAND;
    capas.push({ input: caja(140, 14, papel ? BRAND : INK), left: x, top: arriba });
    const e = await texto(etiqueta, { size: 36, color: papel ? ACCENT : INK, maxH: 100, espaciado: 3 });
    capas.push({ input: e.input, left: x, top: arriba + 46 });
    const g = await texto(gancho, { size: 148, color: INK, maxH: abajo - (arriba + 46 + e.height + 80) });
    capas.push({ input: g.input, left: x, top: abajo - g.height });
    await pie(capas, { tinta: INK, acento: papel ? BRAND : PAPER, serie });
  } else {
    // C · contraste: foto arriba (o noche), filete naranja y bloque noche con badge sol y el gancho en papel.
    const corte = 880;
    if (foto) capas.push({ input: await sharp(await photoCover(foto, w, corte)).toBuffer(), left: 0, top: 0 });
    else {
      // Sin foto (capa gráfica): el globo de la marca, naranja sobre noche, en el centro del bloque de arriba.
      const k = 300 / 26;
      const globo = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${corte}"><rect width="100%" height="100%" fill="${NIGHT}"/><g transform="translate(${w / 2 - 16 * k} ${corte / 2 - 16 * k}) scale(${k})"><path fill="${BRAND}" d="${GLOBO}"/><circle fill="${NIGHT}" cx="10.5" cy="14.8" r="2.1"/><circle fill="${NIGHT}" cx="16" cy="14.8" r="2.1"/><circle fill="${NIGHT}" cx="21.5" cy="14.8" r="2.1"/></g></svg>`,
      );
      capas.push({ input: globo, left: 0, top: 0 });
    }
    capas.push({ input: caja(w, 12, BRAND), left: 0, top: corte });
    const e = await texto(etiqueta, { size: 32, color: INK, width: GRILLA.ancho - 44, maxH: 84, espaciado: 3 });
    // Gancho anclado en y=1360 como A y B; el badge sol va arriba del gancho.
    const g = await texto(gancho, { size: 96, color: PAPER, maxH: abajo - (corte + 12 + 56 + e.height + 22 + 32) });
    const yG = abajo - g.height;
    const yE = yG - 32 - (e.height + 22);
    capas.push({ input: caja(e.width + 44, e.height + 22, SUN, 10), left: x, top: yE }, { input: e.input, left: x + 22, top: yE + 11 }, { input: g.input, left: x, top: yG });
    await pie(capas, { tinta: PAPER, acento: BRAND, serie });
  }
  return sharp({ create: { width: w, height: h, channels: 3, background: fondo } })
    .composite(capas)
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
}

export const archivoPortada = (stem, root = 'public') => `${root}/redes/p/${stem}/portada.jpg`;

/** Guardia + dibujo + secuencia. Si la guardia re-estilizó, reescribe la pieza en la cola. Devuelve { file, cambios }. */
export async function hacerPortada(stem, { root = 'public', escribir = true } = {}) {
  const f = `content/social/cola/${stem}.json`;
  const original = JSON.parse(readFileSync(f, 'utf8'));
  let { post, cambios } = guardiaArmonia(original, stem, { root });
  let buf;
  try {
    buf = await portadaBuffer(post, { root });
  } catch (e) {
    // La foto no aguanta la portada sin estirarse: la guardia elige otra familia (B o C) en vez de frenar la pieza.
    if (!/Foto chica|No existe la foto/.test(e.message)) throw e;
    ({ post, cambios } = guardiaArmonia(original, stem, { root, sinFoto: true }));
    cambios = [...cambios, `sin foto para la portada (${e.message.split('.')[0]})`];
    buf = await portadaBuffer({ ...post, _sinFoto: true }, { root });
  }
  if (escribir && cambios.length) writeFileSync(f, `${JSON.stringify(post, null, 2)}\n`);
  const file = archivoPortada(stem, root);
  mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
  writeFileSync(file, buf);
  if (escribir && (post.date ?? '') >= FEED_DESDE) anotarSecuencia(post, stem, 'planificada', { root });
  return { file, cambios, post };
}

/**
 * Hoja del perfil: cómo se ve la grilla de Instagram (3 columnas, recorte 3:4, lo más nuevo arriba a la izquierda).
 * archivos: portadas en orden de salida (la primera es la más vieja).
 */
export async function hojaPerfil(archivos, out) {
  const tw = 360;
  const th = 480;
  const gap = 6;
  const orden = [...archivos].reverse();
  const filas = Math.ceil(orden.length / 3);
  const W = tw * 3 + gap * 2;
  const H = th * filas + gap * (filas - 1);
  const capas = [];
  for (const [i, a] of orden.entries()) {
    const { recorte34 } = GRILLA;
    const tile = await sharp(a).extract({ left: 0, top: recorte34.arriba, width: 1080, height: recorte34.abajo - recorte34.arriba }).resize(tw, th).toBuffer();
    capas.push({ input: tile, left: (i % 3) * (tw + gap), top: Math.floor(i / 3) * (th + gap) });
  }
  mkdirSync(out.replace(/\/[^/]+$/, ''), { recursive: true });
  await sharp({ create: { width: W, height: H, channels: 3, background: '#FFFFFF' } }).composite(capas).jpeg({ quality: 88 }).toFile(out);
  return out;
}

export { FAMILIAS, SERIES, VARIANTES };

/**
 * Lo que corre el robot de redes en cada turno (redes.yml, antes del video): guardia + portada oficial de las piezas
 * del día que les falta. Si la guardia cambia el estilo de un carrusel, vuelve a dibujar las placas con render.mjs;
 * si eso falla, deja la pieza como estaba y dibuja su portada sin re-estilizar (nunca frena el turno).
 */
export async function portadasDelDia(dia) {
  const hechos = [];
  const intentos = new Map();
  // De a una y en orden de horario: re-estilizar una pieza puede dejar repetida la siguiente (cascada), así que se
  // vuelve a mirar el día después de cada arreglo. Cada pieza se toca 2 veces como máximo (sin vueltas infinitas).
  for (let vuelta = 0; vuelta < 24; vuelta++) {
    const p = portadasPendientes(dia).find((x) => (intentos.get(x.stem) ?? 0) < 2);
    if (!p) break;
    intentos.set(p.stem, (intentos.get(p.stem) ?? 0) + 1);
    try {
      if (p.rehacerPlacas) {
        execFileSync(process.execPath, ['scripts/social/render.mjs', p.stem], { stdio: 'inherit' });
        hechos.push(`${p.stem}: placas y portada de nuevo (${p.cambios.join(' · ')})`);
      } else {
        const r = await hacerPortada(p.stem);
        hechos.push(`${p.stem}: ${p.motivo}${r.cambios.length ? ` → ${r.cambios.join(' · ')}` : ''}`);
      }
    } catch (e) {
      try {
        const post = JSON.parse(readFileSync(`content/social/cola/${p.stem}.json`, 'utf8'));
        const file = archivoPortada(p.stem);
        mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
        writeFileSync(file, await portadaBuffer({ ...post, _sinFoto: true }));
        hechos.push(`${p.stem}: ⚠ sin re-estilizar (${String(e.message).slice(0, 120)}); portada tipográfica`);
      } catch (e2) {
        hechos.push(`${p.stem}: ⚠ sin portada (${String(e2.message).slice(0, 120)}); el video sale sin ella`);
      }
    }
  }
  return hechos;
}

if (process.argv[1]?.endsWith('portada.mjs')) {
  const arg = process.argv[2];
  if (arg === 'hoy' || (/^\d{4}-\d{2}-\d{2}$/.test(arg ?? '') && process.argv.includes('--dia'))) {
    const dia = arg === 'hoy' ? new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10) : arg;
    const hechos = await portadasDelDia(dia);
    console.log(hechos.length ? hechos.join('\n') : `${dia}: portadas al día`);
  } else if (/^\d{4}-\d{2}-\d{2}(-[2-9])?$/.test(arg ?? '')) {
    const r = await hacerPortada(arg);
    console.log(`${r.file}${r.cambios.length ? `\n  guardia: ${r.cambios.join(' · ')}` : ''}`);
  } else if (arg === '--hoja') {
    const stems = process.argv.slice(3);
    const files = stems.map((s) => archivoPortada(s)).filter((f) => existsSync(f));
    console.log(await hojaPerfil(files, `reports/feed-armonia/hoja-${stems[0] ?? 'perfil'}.jpg`));
  } else throw new Error('Uso: node scripts/social/portada.mjs <AAAA-MM-DD[-N]> | hoy | <AAAA-MM-DD> --dia | --hoja <stem> [<stem>...]');
}
