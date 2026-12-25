// Videos rotos (25/12/2026: el TikTok de las 15:30 no salió). El corte se había subido cortado el 23/12 (4,7 MB de 25, sin
// el índice «moov»), la validación lo dio por bueno y TikTok lo rechazó con file_format_check_failed. Desde ahora un video
// que no se puede abrir no se guarda, no pasa la validación y no se manda a ninguna red. Sin ffprobe: lee solo los
// encabezados de las cajas del MP4, así anda igual en cualquier máquina y tarda milisegundos.
import { closeSync, existsSync, openSync, readSync, statSync } from 'node:fs';

/**
 * Motivo por el que un MP4 no se puede abrir; null si está entero.
 * @param {string} file
 * @returns {string | null}
 */
export function problemaDeMp4(file) {
  const total = statSync(file).size;
  const fd = openSync(file, 'r');
  try {
    const cajas = new Set();
    const h = Buffer.alloc(16);
    for (let pos = 0; pos < total; ) {
      const leidos = readSync(fd, h, 0, 16, pos);
      if (leidos < 8) return 'está cortado';
      const tipo = h.toString('latin1', 4, 8);
      if (pos === 0 && tipo !== 'ftyp') return 'no es un MP4';
      let largo = h.readUInt32BE(0);
      if (largo === 1) {
        if (leidos < 16) return 'está cortado';
        largo = Number(h.readBigUInt64BE(8));
      } else if (largo === 0) largo = total - pos; // «hasta el final del archivo»
      if (largo < 8 || pos + largo > total) return 'está cortado';
      cajas.add(tipo);
      pos += largo;
    }
    if (!cajas.has('moov')) return 'está cortado (le falta el índice)';
    return cajas.has('mdat') ? null : 'no tiene imagen ni sonido';
  } finally {
    closeSync(fd);
  }
}

/** El archivo existe y se puede abrir. */
export const mp4Sano = (/** @type {string} */ file) => existsSync(file) && !problemaDeMp4(file);

/**
 * Videos rotos de una pieza: el principal y sus cortes (los que falten los miran otros controles).
 * @param {string} stem
 * @param {{ root?: string }} [o]
 * @returns {{ archivo: string, corte: 'principal' | 'tiktok' | 'youtube', problema: string }[]}
 */
export function videosRotos(stem, { root = 'public' } = {}) {
  return /** @type {const} */ (['principal', 'tiktok', 'youtube']).flatMap((corte) => {
    const archivo = `${root}/redes/v/${stem}${corte === 'principal' ? '' : `.${corte}`}.mp4`;
    const problema = existsSync(archivo) ? problemaDeMp4(archivo) : null;
    return problema ? [{ archivo, corte, problema }] : [];
  });
}

/** Lo mismo, en frases para la validación. */
export const problemasDeArchivo = (/** @type {string} */ stem, /** @type {{ root?: string }} */ o = {}) =>
  videosRotos(stem, o).map((r) => `el video ${r.archivo} ${r.problema}: borralo y volvé a pasarlo con pieza-molde.mjs desde remotion/moldes/auto/salida/`);
