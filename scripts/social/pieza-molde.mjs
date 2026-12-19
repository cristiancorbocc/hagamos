// Pieza de molde (dueño, 13/12/2026): los 6 moldes de video aprobados por el dueño ese día ("Se termina", "Gratis y
// bueno", "La historia detrás", "¿Mito o verdad?", "¿De qué barrio es?" y "Plan según el cielo"; playbook en
// docs/REDES_MOLDES.md) se arman con Remotion afuera del robot hasta que el robot los arme solo. Este script deja el video
// listo para publicar en el turno de la pieza, por la vía de los videos aprobados por el dueño (videos-hechos-afuera):
//   1. copia el video a public/redes/v/<stem>.mp4;
//   2. dibuja las placas y la portada de la pieza (render.mjs: la portada de la grilla y la historia);
//   3. escribe el sello medido con ffprobe, con "hechoAfuera" y la huella del guion actual (así video.mjs no lo rearma).
// La pieza (content/social/cola/<stem>.json) tiene que existir antes y llevar "piezaDelDueno" y "molde".
//
// Uso: node scripts/social/pieza-molde.mjs <AAAA-MM-DD-N> <video.mp4>
import { execFileSync, spawnSync } from 'node:child_process';
import { ffmpegBin } from './tempo.mjs';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { VIDEO_QUALITY } from './calidad.mjs';
import { ZONAS_VERSION } from './zonas-seguras.mjs';
import { guionDe, probe } from './video.mjs';
import { sha256 } from './huella-video.mjs';

/** Los moldes aprobados por el dueño (13/12/2026). Un molde nuevo entra acá cuando el dueño lo aprueba. */
export const MOLDES = ['se-termina', 'gratis-y-bueno', 'historia-detras', 'mito-o-verdad', 'de-que-barrio', 'plan-segun-el-cielo', 'arma-tu-salida', 'a-o-b', 'barrio-que-no','sin-sufrir','ciudad-numeros','escapada-sin-auto','marca'];

/** Problemas de la pieza para entrar como molde (vacío = puede entrar). */
export function problemasDeMolde(post) {
  const out = [];
  if (!MOLDES.includes(post?.molde)) out.push(`"molde" tiene que ser uno de: ${MOLDES.join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post?.piezaDelDueno?.aprobada ?? '')) out.push('falta "piezaDelDueno.aprobada" (fecha en que el dueño aprobó el molde)');
  if (!Array.isArray(post?.slides) || !post.slides.length) out.push('faltan las placas (slides) para la portada y la historia');
  return out;
}

// Volumen final (RED-46, dueño 16/12/2026: «Sí, solo los nuevos»). Los moldes nivelan la voz a -20 LUFS y la cortina a
// -39, pero no subían el total: salían a -20/-21 LUFS, unos 6 dB más bajo que el resto del feed (-14). Ahora el video
// entra a -14 con el mismo método que el resto de los videos (loudnorm en dos pasadas, lineal; el de
// remotion/scripts/render.mjs). Los comerciales (molde "marca") son videos aprobados uno por uno: se copian tal cual.
export const VOLUMEN_OBJETIVO = -14;

/**
 * ¿Hay que llevar el video a -14 LUFS? No en los comerciales, sin medición o si ya está a ±1 dB.
 * @param {any} post
 * @param {number} lufs volumen integrado medido
 */
export function ajustaVolumen(post, lufs) {
  return post?.molde !== 'marca' && Number.isFinite(lufs) && Math.abs(VOLUMEN_OBJETIVO - lufs) > 1;
}

/**
 * Segunda pasada de loudnorm con la medición de la primera (lineal: la música queda igual de abajo que la voz).
 * @param {{ input_i: string, input_tp: string, input_lra: string, input_thresh: string, target_offset: string }} m
 */
export const filtroDeVolumen = (m) =>
  `loudnorm=I=${VOLUMEN_OBJETIVO}:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;

/** Primera pasada de loudnorm (la medición sale en stderr como JSON); null si no se pudo medir. @param {string} file */
export function medirVolumen(file) {
  const r = spawnSync(ffmpegBin(), ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', `loudnorm=I=${VOLUMEN_OBJETIVO}:TP=-1.5:LRA=11:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
  const s = String(r.stderr ?? '');
  try {
    return JSON.parse(s.slice(s.lastIndexOf('{'), s.lastIndexOf('}') + 1));
  } catch {
    return null;
  }
}

/** Sello del video hecho afuera: lo mismo que mide video.mjs, más quién lo aprobó y con qué música. */
export function selloDeMolde(post, medida, { musica, at = new Date().toISOString() } = {}) {
  return {
    guion: guionDe(post),
    version: VIDEO_QUALITY,
    zonas: ZONAS_VERSION,
    ...medida,
    music: null,
    voz: 'es-AR-ElenaNeural',
    motorVoz: 'edge',
    vozLocutor: 'elena',
    sfx: true,
    portada: 0,
    // Desde el 21/12/2026 (dueño 18/12) el video lo revisa la rutina, no el dueño: el sello lo dice tal cual.
    hechoAfuera: { aprobadoPor: post.revision?.por === 'robot' ? 'robot (molde aprobado por el dueño)' : 'dueño', fecha: post.revision?.fecha ?? post.piezaDelDueno.aprobada, molde: post.molde, musica: musica ?? 'propia (MusicGen, banco-musical/)' },
    at,
    ok: true,
    problems: [],
  };
}

if (process.argv[1]?.endsWith('pieza-molde.mjs')) {
  const [stem, video] = process.argv.slice(2);
  if (!/^\d{4}-\d{2}-\d{2}(-[2-9])?$/.test(stem ?? '') || !video) throw new Error('Uso: node scripts/social/pieza-molde.mjs AAAA-MM-DD[-N] video.mp4');
  const post = JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8'));
  const problemas = problemasDeMolde(post);
  if (problemas.length) throw new Error(`${stem}: ${problemas.join('; ')}`);
  mkdirSync('public/redes/v', { recursive: true });
  const destino = `public/redes/v/${stem}.mp4`;
  const antes = medirVolumen(video);
  if (!antes || !ajustaVolumen(post, Number(antes.input_i))) copyFileSync(video, destino);
  else {
    execFileSync(ffmpegBin(), ['-hide_banner', '-loglevel', 'error', '-y', '-i', video, '-c:v', 'copy', '-af', filtroDeVolumen(antes), '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', destino]);
    console.log(`${stem}: volumen ${antes.input_i} → ${medirVolumen(destino)?.input_i ?? '?'} LUFS`);
  }
  // Placas primero: el sello del video tiene que ser posterior (si no, video.mjs lo rearma por "redibujado después").
  execFileSync(process.execPath, ['scripts/social/render.mjs', stem], { stdio: 'inherit' });
  const medida = probe(`public/redes/v/${stem}.mp4`);
  const sello = { ...selloDeMolde(post, medida, { musica: post.piezaDelDueno.musica }), sha256: sha256(`public/redes/v/${stem}.mp4`) };
  writeFileSync(`public/redes/v/${stem}.calidad.json`, `${JSON.stringify(sello, null, 2)}\n`);
  console.log(`${stem}: molde ${post.molde}, ${medida.seconds} s, ${Math.round(medida.bitrate / 1000)} kb/s, ${medida.width}×${medida.height}`);
}
