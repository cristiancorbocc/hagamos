// Archivo (licencia OFL) en TTF para dibujar las placas con sharp/Pango.
// @fontsource trae WOFF 1.0: es un TTF con las tablas comprimidas con zlib, así que se reconstruye sin dependencias.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

export function woffToTtf(woff) {
  if (woff.readUInt32BE(0) !== 0x774f4646) throw new Error('No es WOFF 1.0');
  const flavor = woff.readUInt32BE(4);
  const numTables = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const o = 44 + i * 20;
    const [tag, offset, compLength, origLength, checksum] = [
      woff.readUInt32BE(o),
      woff.readUInt32BE(o + 4),
      woff.readUInt32BE(o + 8),
      woff.readUInt32BE(o + 12),
      woff.readUInt32BE(o + 16),
    ];
    const raw = woff.subarray(offset, offset + compLength);
    tables.push({ tag, checksum, data: compLength < origLength ? inflateSync(raw) : Buffer.from(raw) });
  }
  let entrySelector = 0;
  while (2 ** (entrySelector + 1) <= numTables) entrySelector++;
  const searchRange = 2 ** entrySelector * 16;
  const header = Buffer.alloc(12 + numTables * 16);
  header.writeUInt32BE(flavor, 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8);
  header.writeUInt16BE(numTables * 16 - searchRange, 10);
  let offset = header.length;
  const bodies = [];
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    header.writeUInt32BE(t.tag, o);
    header.writeUInt32BE(t.checksum, o + 4);
    header.writeUInt32BE(offset, o + 8);
    header.writeUInt32BE(t.data.length, o + 12);
    const padded = Buffer.alloc(Math.ceil(t.data.length / 4) * 4);
    t.data.copy(padded);
    bodies.push(padded);
    offset += padded.length;
  });
  return Buffer.concat([header, ...bodies]);
}

/** Carpeta donde se arman los TTF (una vez por máquina). */
export const DIR_FUENTES = join(tmpdir(), 'che-hagamos-fonts');
/** Pesos de Archivo que usan placas, portadas, formatos y pines. */
export const PESOS_ARCHIVO = [500, 600, 700, 800];

/** Escribe de una vez (temporal + rename): otro proceso que lea justo en ese momento nunca ve el archivo a medias. */
function escribirEntero(ruta, datos) {
  const tmp = `${ruta}.${process.pid}.tmp`;
  writeFileSync(tmp, datos);
  try {
    renameSync(tmp, ruta);
  } catch (e) {
    rmSync(tmp, { force: true });
    if (!existsSync(ruta)) throw e; // Windows no pisa un archivo abierto: si otro proceso ya lo dejó, sirve igual.
  }
}

/** Ruta a un TTF de Archivo del peso pedido (se arma una vez por máquina). */
export function archivoTtf(weight = 800, dir = DIR_FUENTES) {
  const out = join(dir, `archivo-${weight}.ttf`);
  if (!existsSync(out)) {
    mkdirSync(dir, { recursive: true });
    const src = `node_modules/@fontsource/archivo/files/archivo-latin-${weight}-normal.woff`;
    escribirEntero(out, woffToTtf(readFileSync(src)));
  }
  return out;
}

/**
 * Linux, el robot de GitHub (09/12/2026): Pango no veía Archivo cargada como fuente de la aplicación (fontfile) y
 * dibujaba placas, portadas y pines con DejaVu. Antes del primer texto se arman todos los pesos en DIR_FUENTES y esa
 * carpeta se suma a fontconfig (FONTCONFIG_FILE, que incluye la configuración del sistema): Archivo queda como una
 * fuente instalada más. En Windows no hace falta (ahí fontfile anda). Un FONTCONFIG_FILE que ya esté se respeta.
 */
export function prepararFuentes({ plataforma = process.platform, env = process.env, dir = DIR_FUENTES } = {}) {
  if (plataforma !== 'linux' || env.FONTCONFIG_FILE) return false;
  try {
    for (const w of PESOS_ARCHIVO) archivoTtf(w, dir);
  } catch {
    return false; // Sin node_modules: archivoTtf avisa al dibujar, como antes.
  }
  const conf = join(dir, 'fonts.conf');
  const xml = [
    '<?xml version="1.0"?>',
    '<!DOCTYPE fontconfig SYSTEM "fonts.dtd">',
    '<fontconfig>',
    '  <include ignore_missing="yes">/etc/fonts/fonts.conf</include>',
    `  <dir>${dir}</dir>`,
    `  <cachedir>${join(dir, 'cache')}</cachedir>`,
    '</fontconfig>',
    '',
  ].join('\n');
  if (!existsSync(conf) || readFileSync(conf, 'utf8') !== xml) escribirEntero(conf, xml);
  env.FONTCONFIG_FILE = conf;
  return true;
}
prepararFuentes();

/**
 * ¿sharp dibuja de verdad con Archivo? Mide una frase en Archivo ExtraBold a 64 px y la compara con el ancho de
 * referencia (1118 px, medido el 09/12/2026). Con DejaVu, la de reemplazo de Linux, sale bastante más ancha. No
 * sirve comparar contra una familia inexistente: donde Archivo es la única fuente, el reemplazo también es Archivo.
 */
export const REFERENCIA_LETRA = { texto: 'Chacarita: no termines en la cuadra', px: 64, ancho: 1118, tolerancia: 0.04 };
export async function letraDeMarca(sharpLib) {
  const sharp = sharpLib ?? (await import('sharp')).default;
  const { texto, px, ancho: referencia, tolerancia } = REFERENCIA_LETRA;
  const { info } = await sharp({ text: { text: texto, font: `Archivo ExtraBold ${px}`, fontfile: archivoTtf(800), dpi: 72, rgba: true } })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { ok: Math.abs(info.width - referencia) / referencia < tolerancia, ancho: info.width, referencia };
}

/** Una línea para el registro de la corrida; si falla, en GitHub Actions queda como aviso (::warning::). */
export async function chequearLetra(sharpLib) {
  try {
    const r = await letraDeMarca(sharpLib);
    return r.ok
      ? `Letra de la marca: ok (Archivo, ${r.ancho} px de ${r.referencia}).`
      : `::warning::Letra de la marca: sharp dibuja con otra fuente (${r.ancho} px; con Archivo da ${r.referencia}). Placas, portadas y pines de esta máquina salen sin la letra de la marca.`;
  } catch (e) {
    return `::warning::Letra de la marca: no se pudo chequear (${String(e.message).split('\n')[0]}).`;
  }
}

// node scripts/social/fonts.mjs --chequear → una línea.
if (process.argv[1]?.endsWith('fonts.mjs') && process.argv.includes('--chequear')) console.log(await chequearLetra());
