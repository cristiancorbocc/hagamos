// Prepara el material de un guion de Remotion en remotion/public/ (no va al repo):
// - fotos en alta del banco de Pexels (scripts/social/banco-pexels.mjs) o de Wikimedia Commons (las mismas del sitio,
//   con descarga segura: scripts/social/fotos-hd.mjs), recodificadas sin metadatos y con el lado largo en 2400 px;
// - el tema de música (scripts/social/musica.mjs) con su tempo (scripts/social/tempo.mjs), los efectos y la fuente.
//
//   node remotion/scripts/preparar.mjs pov      (desde la raíz del repo; guion en remotion/guiones/pov.json)
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { bancoPexels, fotoPexels } from '../../scripts/social/banco-pexels.mjs';
import { hdPhoto } from '../../scripts/social/fotos-hd.mjs';
import { downloadTrack, trackById } from '../../scripts/social/musica.mjs';
import { ffmpegBin, tempo } from '../../scripts/social/tempo.mjs';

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

/** Duración de un audio (s), leída por ffmpeg. */
export function segundosDe(file, bin = ffmpegBin()) {
  const m = (spawnSync(bin, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr ?? '').match(/Duration: (\d+):(\d+):([\d.]+)/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
}

/**
 * Alarga un tema corto (las pistas propias duran 12 a 15 s) encadenándolo consigo mismo con fundidos cruzados de
 * 1,5 s, sin saltos audibles, hasta cubrir `segundos`. Devuelve el archivo nuevo (o el mismo si ya alcanza).
 */
export function alargarMusica(mp3, segundos, salida, bin = ffmpegBin()) {
  const dur = segundosDe(mp3, bin);
  if (!dur || dur >= segundos) return mp3;
  const cruce = 1.5;
  const veces = Math.ceil((segundos - cruce) / (dur - cruce)) + 1;
  // El ffmpeg que trae Remotion no tiene acrossfade ni afade: cada copia entra y sale con una rampa lineal de volumen
  // (volume con expresión), se corre con adelay y se suman con amix (normalize=0 para no bajar el nivel).
  const ins = Array.from({ length: veces }, () => ['-i', mp3]).flat();
  const paso = dur - cruce;
  const f = Array.from({ length: veces }, (_, k) => {
    const entra = k ? `min(1,t/${cruce})` : '1';
    const sale = k < veces - 1 ? `min(1,(${dur}-t)/${cruce})` : '1';
    const ms = Math.round(k * paso * 1000);
    return `[${k}:a]volume=eval=frame:volume='${entra}*${sale}',adelay=${ms}|${ms}[c${k}]`;
  });
  const mezcla = `${f.join(';')};${f.map((_, k) => `[c${k}]`).join('')}amix=inputs=${veces}:normalize=0:dropout_transition=0[x]`;
  execFileSync(bin, ['-hide_banner', '-loglevel', 'error', '-y', ...ins, '-filter_complex', mezcla, '-map', '[x]', '-c:a', 'libmp3lame', '-b:a', '192k', salida]);
  return salida;
}

/**
 * Música a remotion/public/musica/<id>.mp3 y su tempo en g.musica ({ id, desde, bpm }).
 * `archivo`: el mp3 que eligió el robot (video.mjs); sin archivo, se baja el tema g.musica.id del catálogo.
 * `minimo`: segundos que tiene que cubrir (si el tema es más corto, se alarga con fundidos cruzados).
 */
export async function prepararMusica(g, { id = g.musica?.id, archivo = null, minimo = 0 } = {}) {
  mkdirSync(path.join(PUB, 'musica'), { recursive: true });
  let mp3 = archivo;
  if (!mp3) {
    const tema = trackById(id);
    if (!tema) throw new Error(`Tema desconocido: ${id}`);
    mp3 = await downloadTrack(tema, { dir: path.join(RAIZ, '.cache/musica') });
  }
  if (minimo) mp3 = alargarMusica(mp3, minimo + 2, path.join(RAIZ, '.cache', `musica-larga-${id}.mp3`));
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
