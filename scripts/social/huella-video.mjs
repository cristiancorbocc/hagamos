// Huella del video aprobado (dueño, 14/12/2026: «necesito que valides absolutamente todo lo que tengamos que postear
// antes de que salga… un relojito»). El 14/12 a las 22:00 salió el comercial de marca con el video viejo del puchero:
// el robot había pisado el .mp4 a la madrugada y el sello seguía diciendo «26,3 s, molde aprobado». Desde ahora el
// sello de cada pieza del dueño guarda el sha256 del video aprobado, y nada sale si el archivo no es exactamente ése.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

export const sha256 = (/** @type {string} */ file) => createHash('sha256').update(readFileSync(file)).digest('hex');

/**
 * Duración real del archivo con ffprobe; undefined si no hay ffprobe.
 * @param {string} file
 * @returns {{ seconds: number } | undefined}
 */
export function medirDuracion(file) {
  try {
    const s = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
    return { seconds: Math.round(Number(s.trim()) * 10) / 10 };
  } catch {
    return undefined;
  }
}

/** @param {string} ruta @returns {{ sha256: string } | null} */
const valeLeido = (ruta) => {
  try {
    return JSON.parse(readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
};
const esDelDueno = (/** @type {any} */ post) => Boolean(post?.piezaDelDueno?.aprobada);

/**
 * Problemas del video de una pieza del dueño (vacío = está el video aprobado). `medir` (opcional) devuelve
 * { seconds } del archivo real: se usa con los sellos viejos que todavía no tienen sha256.
 * @param {string} stem
 * @param {any} post
 * @param {{ root?: string, medir?: (file: string) => { seconds: number } | undefined }} [opciones]
 * @returns {string[]}
 */
export function problemasDeVideo(stem, post, { root = 'public', medir = medirDuracion } = {}) {
  if (!esDelDueno(post)) return [];
  // Video horizontal de YouTube (formato 15): vive en su propia ruta y su huella va en la pieza (youtube.sha256).
  const yt = post?.youtube;
  if (yt?.formato === 'normal' && yt.video) {
    if (!existsSync(yt.video)) return [`falta el video ${yt.video}`];
    if (!yt.sha256) return [`falta la huella (youtube.sha256) del video ${yt.video}`];
    // 15/12/2026: el horizontal del manifiesto no salió a las 08:00 porque le faltaba el sello medido que pide
    // calidad.mjs y la validación del día no lo miraba. Ahora lo mira acá (validate.mjs y publish.mjs).
    const selloYt = yt.video.replace(/\.mp4$/, '.calidad.json');
    if (!existsSync(selloYt)) return [`falta el sello ${selloYt} (medilo con ffprobe: 1920×1080, bitrate y duración)`];
    return sha256(yt.video) === yt.sha256 ? [] : ['el video de YouTube no es el aprobado (cambió el archivo después de aprobarlo)'];
  }
  const video = `${root}/redes/v/${stem}.mp4`;
  const selloRuta = `${root}/redes/v/${stem}.calidad.json`;
  // Guardado en el Release (almacen-videos.mjs): alcanza con su vale; la huella se compara igual.
  const vale = existsSync(video) ? null : valeLeido(`${video}.nube.json`);
  if (!existsSync(video) && !vale) return [`falta el video ${video}`];
  if (!existsSync(selloRuta)) return [`falta el sello ${selloRuta}`];
  /** @type {any} */
  let sello;
  try {
    sello = JSON.parse(readFileSync(selloRuta, 'utf8'));
  } catch {
    return [`sello ilegible ${selloRuta}`];
  }
  if (!sello.hechoAfuera) return ['el sello no es del video aprobado por el dueño (lo armó el robot)'];
  if (sello.sha256) {
    return (vale ? vale.sha256 : sha256(video)) === sello.sha256 ? [] : ['el video no es el aprobado (cambió el archivo después de aprobarlo)'];
  }
  if (medir && !vale) {
    const real = medir(video)?.seconds;
    if (typeof real === 'number' && Math.abs(real - sello.seconds) > 0.3) {
      return [`el video dura ${real} s y el aprobado ${sello.seconds} s: no es el mismo`];
    }
  }
  return [];
}
