// Videos fuera de git (dueño, 26/12/2026: «freno videos nuevos en el repo»). El repo pesaba unos 17 GB, casi todo videos.
// El .mp4 va a un Release fijo (gratis, sin tope de total) y en git queda al lado un vale de un renglón:
//   public/redes/v/2026-12-28.mp4  →  public/redes/v/2026-12-28.mp4.nube.json  { asset, sha256, bytes }
// El nombre del asset lleva la huella: una versión nueva nunca pisa a la anterior y lo que se baja es exactamente lo
// aprobado. Las redes siguen leyendo https://www.chehagamos.com/redes/v/…: la subida del sitio trae los videos antes.
// Si el Release falla al guardar, el video va a git como siempre: ningún turno se queda sin su video.
//
//   node scripts/social/almacen-videos.mjs guardar <video.mp4>…   sube y deja en el índice de git el vale (o el video, si falló)
//   node scripts/social/almacen-videos.mjs traer <carpeta|video.mp4>…   baja los que falten (del Release o, si falla, del sitio)
//     --subida: para la subida del sitio. Un video que no está en el Release ni en el aire avisa y no frena: no se pierde nada.
// Si alguien commitea de nuevo el .mp4 al lado de un vale viejo, manda el .mp4: es lo último que se aprobó.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { sha256 } from './huella-video.mjs';
import { ghReal } from './medios-vivos.mjs';

export const TAG_VIDEOS = 'videos-redes';
export const REPO = process.env.GITHUB_REPOSITORY || 'cristiancorbocc/hagamos';
export const valeDe = (/** @type {string} */ video) => `${video}.nube.json`;

/** El vale de un video, o null. @param {string} video @returns {{ asset: string, sha256: string, bytes: number } | null} */
export function leerVale(video) {
  try {
    const v = JSON.parse(readFileSync(valeDe(video), 'utf8'));
    return /^[a-z0-9.-]+\.mp4$/.test(v.asset) && /^[0-9a-f]{64}$/.test(v.sha256) ? v : null;
  } catch {
    return null;
  }
}
/** ¿El video está, en el disco o guardado en el Release? @param {string} video */
export const hayVideo = (video) => existsSync(video) || leerVale(video) !== null;

/** Sube un video y escribe su vale; tira si no quedó entero arriba. @param {string} video @param {(a: string[]) => string} [gh] */
export function subirVideo(video, gh = ghReal) {
  const huella = sha256(video);
  const bytes = statSync(video).size;
  const asset = `${huella.slice(0, 12)}-${basename(video).toLowerCase()}`;
  try {
    gh(['release', 'view', TAG_VIDEOS, '--json', 'id']);
  } catch (e) {
    if (!/not found|404/i.test(String(/** @type {any} */ (e).message))) throw e;
    try {
      gh(['release', 'create', TAG_VIDEOS, '--title', 'Videos de redes', '--notes', 'Los videos de redes, fuera de git. Los maneja scripts/social/almacen-videos.mjs: no editar a mano.', '--latest=false']);
    } catch (x) {
      if (!/already exists/i.test(String(/** @type {any} */ (x).message))) throw x; // otra máquina lo creó recién
    }
  }
  const tmp = mkdtempSync(join(tmpdir(), 'almacen-'));
  try {
    copyFileSync(video, join(tmp, asset));
    gh(['release', 'upload', TAG_VIDEOS, join(tmp, asset), '--clobber']);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const arriba = Number(gh(['release', 'view', TAG_VIDEOS, '--json', 'assets', '--jq', `.assets[] | select(.name=="${asset}") | .size`]).trim());
  if (arriba !== bytes) throw new Error(`${asset} quedó con ${arriba || 0} bytes de ${bytes}`);
  writeFileSync(valeDe(video), `${JSON.stringify({ asset, sha256: huella, bytes })}\n`);
}

/** Baja una URL a un archivo (curl: con reintentos y sin token, el repo es público). @param {string} url @param {string} destino */
const bajar = (url, destino) => execFileSync('curl', ['-sSfL', '--retry', '4', '--retry-all-errors', '--max-time', '180', '-o', destino, url], { stdio: ['ignore', 'ignore', 'pipe'] });

/** ¿Lo tiene git? @param {string} video */
const loTieneGit = (video) => {
  try {
    return execFileSync('git', ['ls-files', '--', video], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() !== '';
  } catch {
    return false;
  }
};

/** El corte de YouTube no va al sitio (26/12/2026): el robot se lo sube a YouTube como archivo. El principal lo leen Instagram,
 * Facebook y Threads, y el corte de TikTok lo lee TikTok: esos sí tienen que estar en el aire. @param {string} ruta */
export const soloParaYoutube = (ruta) => ruta.endsWith('.youtube.mp4');

/** De dónde bajarlo: el Release y, si falla, el sitio (los de public/ que ya están en el aire). @param {string} video @param {string} asset */
export const origenes = (video, asset) => [
  `https://github.com/${REPO}/releases/download/${TAG_VIDEOS}/${asset}`,
  ...(/^public\/redes\/v\/[a-z0-9.-]+$/.test(video) && !soloParaYoutube(video) ? [`https://www.chehagamos.com/${video.slice('public/'.length)}`] : []),
];

/** Deja en el disco el video de su vale, si falta o es otro. Tira si ningún origen da exactamente el guardado.
 * @param {string} video @param {{ traer?: (url: string, destino: string) => unknown, enGit?: (v: string) => boolean }} [o] @returns {boolean} si bajó algo */
export function traerVideo(video, { traer = bajar, enGit = loTieneGit } = {}) {
  const vale = leerVale(video);
  if (!vale) return false;
  if (existsSync(video) && (sha256(video) === vale.sha256 || enGit(video))) return false;
  const parcial = `${video}.parcial`;
  /** @type {string[]} */
  const fallas = [];
  try {
    for (const url of origenes(video, vale.asset)) {
      try {
        traer(url, parcial);
        if (sha256(parcial) !== vale.sha256) throw new Error('no es el video guardado');
        renameSync(parcial, video);
        return true;
      } catch (e) {
        fallas.push(`${new URL(url).host}: ${String(/** @type {any} */ (e).stderr || /** @type {any} */ (e).message).trim().slice(0, 120)}`);
      }
    }
  } finally {
    rmSync(parcial, { force: true });
  }
  throw new Error(`${video}: ${fallas.join(' · ')}`);
}

/** Los videos con vale de una carpeta, o el video mismo. @param {string} ruta */
export const videosDe = (ruta) =>
  ruta.endsWith('.mp4') ? [ruta] : existsSync(ruta) ? readdirSync(ruta).filter((f) => f.endsWith('.mp4.nube.json')).map((f) => `${ruta.replace(/\/$/, '')}/${f.slice(0, -'.nube.json'.length)}`) : [];

/** Sube y prepara el commit: el vale entra y el .mp4 sale del índice; si no se pudo subir, entra el .mp4 como antes.
 * @param {string[]} videos @param {{ gh?: (a: string[]) => string, git?: (a: string[]) => unknown, log?: (m: string) => void }} [o] */
export function guardarVideos(videos, { gh = ghReal, git = (a) => execFileSync('git', a, { stdio: ['ignore', 'ignore', 'inherit'] }), log = console.log } = {}) {
  let enNube = 0;
  for (const v of videos) {
    try {
      subirVideo(v, gh);
      git(['rm', '--cached', '--quiet', '--ignore-unmatch', '--sparse', '--', v]);
      git(['add', '--sparse', '--', valeDe(v)]);
      enNube++;
    } catch (e) {
      log(`::warning::${v}: no se pudo guardar en el Release (${String(/** @type {any} */ (e).message).slice(0, 200)}); va a git como antes.`);
      rmSync(valeDe(v), { force: true });
      git(['rm', '--cached', '--quiet', '--ignore-unmatch', '--sparse', '--', valeDe(v)]);
      git(['add', '--sparse', '--', v]);
    }
  }
  log(`Videos: ${enNube} de ${videos.length} guardados en el Release ${TAG_VIDEOS}.`);
  return enNube;
}

if (process.argv[1]?.endsWith('almacen-videos.mjs')) {
  const [cmd, ...rutas] = process.argv.slice(2);
  if (cmd === 'guardar') guardarVideos(rutas.filter((r) => existsSync(r)));
  else if (cmd === 'traer') {
    const subida = rutas.includes('--subida');
    const videos = rutas.filter((r) => r !== '--subida').flatMap(videosDe).filter((v) => !subida || !soloParaYoutube(v));
    let n = 0;
    for (const v of videos) {
      try {
        if (traerVideo(v)) n++;
      } catch (e) {
        // En la subida: si el sitio contesta y no lo tiene, subir sin él no saca nada del aire. Si el sitio no contesta, se frena.
        const enElAire = subida ? await fetch(origenes(v, '').at(-1) ?? '', { method: 'HEAD', signal: AbortSignal.timeout(20000) }).then((r) => (r.status >= 500 ? null : r.ok && /video/.test(r.headers.get('content-type') ?? '')), () => null) : null;
        if (enElAire !== false) throw e;
        console.log(`::warning::${String(/** @type {any} */ (e).message).slice(0, 300)}. Tampoco está en el aire: sigo sin él.`);
      }
    }
    console.log(`Videos: ${n} bajados del Release, ${videos.length - n} ya estaban.`);
  } else throw new Error('Uso: node scripts/social/almacen-videos.mjs guardar|traer <rutas>');
}
