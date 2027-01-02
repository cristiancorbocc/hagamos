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
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { archivoTtf, fuenteArchivo } from './fonts.mjs';
import { photoCover } from './fotos-hd.mjs';
import { BRAND, INK, PAPER, SUN, wordmarkSvg } from './render.mjs';
import { FAMILIAS, FEED_DESDE, esCaricatura, SERIES, VARIANTES, anotarSecuencia, archivoHuellaPortada, etiquetaPortada, fotoDePortada, ganchoPortada, guardiaArmonia, huellaPortada, perfilVisual, portadasPendientes } from './feed-armonia.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const GRILLA = { w: 1080, h: 1920, x: 80, ancho: 800, arriba: 420, abajo: 1360, pie: 1440, recorte34: { arriba: 240, abajo: 1680 } };
/** Acento para texto sobre papel (--accent de la web: el naranja puro no llega a AA en letra chica sobre papel). */
export const ACCENT = '#C42B0E';
const NIGHT = '#1D1B1A';
/** El globo de diálogo del favicon (viewBox 32×32), el mismo de la foto de perfil. */
const GLOBO = 'M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Texto con Archivo; achica hasta que entre en maxH y en width. espaciado en px (versalitas). El ancho también cuenta: una
 * palabra sola no se corta en dos renglones, y «Transbordador» se salía del cuadro y frenaba la cola (25/12/2026).
 */
async function texto(str, { size, color, weight = 800, width = GRILLA.ancho, maxH = 600, espaciado = 0, align = 'left' }) {
  for (let s = size; s >= 24; s -= 4) {
    const ls = espaciado ? ` letter_spacing="${Math.round(espaciado * 1024)}"` : '';
    const { data, info } = await sharp({
      text: { text: `<span foreground="${color}"${ls}>${esc(str)}</span>`, font: fuenteArchivo(weight, s), fontfile: archivoTtf(weight), width, align, rgba: true, dpi: 72, wrap: 'word' },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    if ((info.height <= maxH && info.width <= width) || s <= 28) return { input: data, width: info.width, height: info.height };
  }
}

const caja = (w, h, fill, r = 0) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="${fill}"/></svg>`);
const velo = (desde) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="${desde / 1920}" stop-color="${INK}" stop-opacity="0"/><stop offset="0.74" stop-color="${INK}" stop-opacity="0.8"/><stop offset="1" stop-color="${INK}" stop-opacity="0.92"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#g)"/></svg>`,
  );

// Etiqueta y gancho de la portada viven en feed-armonia.mjs (sin dependencias: la huella se calcula antes de npm ci).
export { etiquetaPortada, ganchoPortada } from './feed-armonia.mjs';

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

const sha = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 16);

/**
 * Escribe la portada y su huella en portada.json (auditoría RED-31, 09/12/2026): huella = con qué datos se dibujó
 * (portadaVieja, en feed-armonia.mjs, la compara con la pieza de hoy); cambio = cuándo cambió el dibujo por última vez
 * (video.mjs rearma sin apuro el video armado antes, porque la portada es su primer cuadro).
 */
export function guardarPortada(stem, buf, post, root = 'public') {
  const file = archivoPortada(stem, root);
  mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
  let previa = null;
  try {
    previa = JSON.parse(readFileSync(archivoHuellaPortada(stem, root), 'utf8'));
  } catch {
    previa = null;
  }
  const antes = previa?.hash ?? (existsSync(file) ? sha(readFileSync(file)) : null);
  const hash = sha(buf);
  writeFileSync(file, buf);
  const cambio = antes === hash ? (previa?.cambio ?? null) : new Date().toISOString();
  writeFileSync(archivoHuellaPortada(stem, root), `${JSON.stringify({ huella: huellaPortada(post, root), hash, cambio }, null, 2)}\n`);
  return file;
}

/**
 * Ícono de video que Instagram pone arriba a la derecha de cada reel en la grilla del perfil (medido sobre una captura del
 * dueño, 01/01/2027: x 887 a 1014, y 296 a 447 del archivo de 1080×1920), con aire alrededor. Ahí no va nada que se lea.
 */
export const ICONO_REEL = { left: 862, top: 270, width: 178, height: 203 };
/** Contador de vistas de la grilla, abajo a la izquierda (misma captura: y 1557 a 1640). De ahí para abajo, solo la franja negra. */
export const CONTADOR_VISTAS = { left: 0, top: 1550, width: 1080, height: 110 };
export const ICONO_DESDE = '2027-01-02';

/** Parte (0 a 1) del lugar del ícono (o del contador) que no es fondo liso. Con el grano del papel da casi 0; una letra pasa el 0,01. */
export async function tintaBajoIcono(archivo, zona = ICONO_REEL) {
  const { data, info } = await sharp(archivo).extract(zona).blur(2).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height;
  const fondo = [0, 1, 2].map((c) => Array.from({ length: n }, (_, i) => data[i * info.channels + c]).sort((a, b) => a - b)[n >> 1]);
  let otros = 0;
  for (let i = 0; i < n; i++) if (fondo.some((f, c) => Math.abs(data[i * info.channels + c] - f) > 45)) otros++;
  return otros / n;
}

/** Guardia + dibujo + secuencia. Si la guardia re-estilizó, reescribe la pieza en la cola. Devuelve { file, cambios }. */
export async function hacerPortada(stem, { root = 'public', escribir = true } = {}) {
  const f = `content/social/cola/${stem}.json`;
  const original = JSON.parse(readFileSync(f, 'utf8'));
  // Caricatura ya dibujada (dueño, 29/12/2026): el robot la usa tal cual y nunca la pisa. Si falta el archivo, la pieza
  // no se queda sin portada: sale con la de siempre.
  if (esCaricatura(original)) {
    const hecha = archivoPortada(stem, root);
    if (existsSync(hecha)) {
      if (escribir) {
        guardarPortada(stem, readFileSync(hecha), original, root);
        if ((original.date ?? '') >= FEED_DESDE) anotarSecuencia(original, stem, 'planificada', { root });
      }
      return { file: hecha, cambios: [], post: original };
    }
    console.log(`::warning::${stem}: falta el dibujo de la caricatura; va la portada de siempre`);
    delete original.portada;
  }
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
  const reescrita = escribir && cambios.length > 0;
  if (reescrita) writeFileSync(f, `${JSON.stringify(post, null, 2)}\n`);
  // La huella sale de la pieza tal como queda en la cola: así portadaVieja la compara contra lo mismo la próxima vez.
  const file = guardarPortada(stem, buf, reescrita ? post : original, root);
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
        guardarPortada(p.stem, await portadaBuffer({ ...post, _sinFoto: true }), post);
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
    const dia = arg === 'hoy' ? fechaBA() : arg;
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
