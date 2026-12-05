// Prepara el material de un guion de Remotion en remotion/public/ (no va al repo):
// - fotos en alta del banco de Pexels (scripts/social/banco-pexels.mjs) o de Wikimedia Commons (las mismas del sitio,
//   con descarga segura: scripts/social/fotos-hd.mjs), recodificadas sin metadatos y con el lado largo en 2400 px;
// - el tema de música (scripts/social/musica.mjs) con su tempo (scripts/social/tempo.mjs), los efectos y la fuente.
//
//   node remotion/scripts/preparar.mjs pov      (desde la raíz del repo; guion en remotion/guiones/pov.json)
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { bancoPexels, fotoPexels } from '../../scripts/social/banco-pexels.mjs';
import { hdPhoto } from '../../scripts/social/fotos-hd.mjs';
import { downloadTrack, trackById } from '../../scripts/social/musica.mjs';
import { tempo } from '../../scripts/social/tempo.mjs';

export const REMOTION = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RAIZ = path.resolve(REMOTION, '..');
const PUB = path.join(REMOTION, 'public');

/** Fotos del guion a remotion/public/fotos/<id>.jpg. */
export async function prepararFotos(g, { log = console.log } = {}) {
  mkdirSync(path.join(PUB, 'fotos'), { recursive: true });
  const ids = [...new Set([...(g.gancho?.fotos ?? []), ...g.paradas.flatMap((p) => p.fotos)].map((f) => f.id))];
  const banco = bancoPexels(path.join(RAIZ, 'content/social/banco/pexels.json'));
  for (const id of ids) {
    // "pexels-<n>": del banco de Pexels revisado; si no, una foto del sitio (Wikimedia Commons) en alta.
    const px = id.startsWith('pexels-') ? banco.find((m) => m.id === id && m.apto) : null;
    if (id.startsWith('pexels-') && !px) throw new Error(`${id} no está apta en el banco de Pexels`);
    const src = px ? await fotoPexels(px, { dir: path.join(RAIZ, '.cache/pexels') }) : await hdPhoto(`/fotos/${id}.webp`);
    const img = sharp(src).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true });
    const { width, height } = await img.clone().metadata();
    await img.jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(PUB, 'fotos', `${id}.jpg`));
    log(`foto ${id} (${width}×${height} original)`);
  }
  return ids;
}

/**
 * Música a remotion/public/musica/<id>.mp3 y su tempo en g.musica ({ id, desde, bpm }).
 * `archivo`: el mp3 que eligió el robot (video.mjs); sin archivo, se baja el tema g.musica.id del catálogo.
 */
export async function prepararMusica(g, { id = g.musica?.id, archivo = null } = {}) {
  mkdirSync(path.join(PUB, 'musica'), { recursive: true });
  let mp3 = archivo;
  if (!mp3) {
    const tema = trackById(id);
    if (!tema) throw new Error(`Tema desconocido: ${id}`);
    mp3 = await downloadTrack(tema, { dir: path.join(RAIZ, '.cache/musica') });
  }
  copyFileSync(mp3, path.join(PUB, 'musica', `${id}.mp3`));
  const t = g.musica?.bpm && g.musica?.id === id ? g.musica : tempo(mp3, { dir: path.join(RAIZ, '.cache/tempo') });
  // Los cortes van cada golpe entre 85 y 140 BPM; un tema más rápido corta cada dos golpes y uno más lento, cada medio.
  const bpm = t.bpm > 140 ? t.bpm / 2 : t.bpm < 85 ? t.bpm * 2 : t.bpm;
  g.musica = { id, desde: t.desde, bpm };
  return g.musica;
}

/** Efectos y fuente (fijos). */
export function prepararFijos() {
  for (const d of ['sfx', 'fuentes']) mkdirSync(path.join(PUB, d), { recursive: true });
  for (const s of ['pop', 'whoosh']) copyFileSync(path.join(RAIZ, `assets/sfx/${s}.wav`), path.join(PUB, 'sfx', `${s}.wav`));
  for (const w of [700, 900])
    copyFileSync(path.join(RAIZ, `node_modules/@fontsource/archivo/files/archivo-latin-${w}-normal.woff2`), path.join(PUB, 'fuentes', `archivo-${w}.woff2`));
}

if (process.argv[1]?.endsWith('preparar.mjs')) {
  const nombre = process.argv[2] ?? 'pov';
  const guion = JSON.parse(readFileSync(path.join(REMOTION, 'guiones', `${nombre}.json`), 'utf8'));
  const ids = await prepararFotos(guion);
  const m = await prepararMusica(guion);
  prepararFijos();
  console.log(`Listo: ${ids.length} fotos, música "${m.id}" (${m.bpm} BPM desde ${m.desde} s), efectos y fuente.`);
}
