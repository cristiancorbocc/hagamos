// Prepara el material de un guion de Remotion en remotion/public/ (no va al repo):
// - fotos en alta de Wikimedia Commons (las mismas del sitio, con descarga segura: scripts/social/fotos-hd.mjs),
//   recodificadas sin metadatos y con el lado largo en 2400 px;
// - el tema de música (scripts/social/musica.mjs), los efectos (assets/sfx) y la fuente Archivo.
// Se corre desde la raíz del repo: node remotion/scripts/preparar.mjs pov
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { hdPhoto } from '../../scripts/social/fotos-hd.mjs';
import { downloadTrack, trackById } from '../../scripts/social/musica.mjs';

const nombre = process.argv[2] ?? 'pov';
const guion = JSON.parse(readFileSync(`remotion/guiones/${nombre}.json`, 'utf8'));
const PUB = 'remotion/public';
for (const d of ['fotos', 'musica', 'sfx', 'fuentes']) mkdirSync(`${PUB}/${d}`, { recursive: true });

const ids = [...new Set(guion.paradas.flatMap((p) => p.fotos.map((f) => f.id)))];
for (const id of ids) {
  const src = await hdPhoto(`/fotos/${id}.webp`);
  const img = sharp(src).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true });
  const { width, height } = await img.clone().metadata();
  await img.jpeg({ quality: 88, mozjpeg: true }).toFile(`${PUB}/fotos/${id}.jpg`);
  console.log(`foto ${id} (${width}×${height} original)`);
}

const tema = trackById(guion.musica.id);
if (!tema) throw new Error(`Tema desconocido: ${guion.musica.id}`);
copyFileSync(await downloadTrack(tema), `${PUB}/musica/${tema.id}.mp3`);
for (const s of ['pop', 'whoosh']) copyFileSync(`assets/sfx/${s}.wav`, `${PUB}/sfx/${s}.wav`);
for (const w of [700, 900]) copyFileSync(`node_modules/@fontsource/archivo/files/archivo-latin-${w}-normal.woff2`, `${PUB}/fuentes/archivo-${w}.woff2`);
console.log(`Listo: ${ids.length} fotos, música "${tema.title}", efectos y fuente.`);
