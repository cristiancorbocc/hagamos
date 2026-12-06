// Skill watch: mira un video local con pocos cuadros para QA de renders y benchmarking. SOLO uso manual en sesiones
// locales: nunca desde .github/workflows (lo frena scripts/security/gate.mjs).
//
//   node .claude/skills/watch/watch.mjs <video.mp4>             → 1 cuadro cada 2 s + hoja de contacto con zonas seguras
//   node .claude/skills/watch/watch.mjs <video.mp4> --cada 1.5  → 1 cuadro cada 1,5 s (mínimo 1 s)
//   node .claude/skills/watch/watch.mjs <video.mp4> --cortes    → además, segundos de cada corte y ritmo
//   node .claude/skills/watch/watch.mjs <video.mp4> --audio     → además, audio.wav (16 kHz mono) para escuchar/medir
//   node .claude/skills/watch/watch.mjs --limpiar               → borra <tmp>/watch-audit/ entero
//
// Todo va a <tmp>/watch-audit/<nombre>/ (en Git Bash es /tmp/watch-audit/), nunca al repo. Usa el ffmpeg del sistema
// o, si no hay, el que trae Remotion. Sin dependencias nuevas: la hoja usa sharp (ya está en el repo).
/* global process, console, Buffer */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const OUT_ROOT = join(tmpdir(), 'watch-audit');
export const MAX_FRAMES = 40;
/** Zonas seguras 9:16 de docs/REDES_PLAYBOOK.md (Reels/TikTok, en px de 1080×1920). */
export const SAFE = { top: 250, bottom: 420, right: 140 };

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/** Intervalo final: nunca menos de 1 s y nunca más de MAX_FRAMES cuadros. */
export function intervalo(duracion, cada = 2) {
  const c = Math.max(1, Number(cada) || 2);
  return Math.max(c, Math.ceil((duracion / MAX_FRAMES) * 10) / 10);
}

/** Cortes de plano a partir de miniaturas grises consecutivas (diferencia media por píxel, 0-255). */
export function cortes(frames, fps, umbral = 28) {
  const out = [];
  for (let i = 1; i < frames.length; i++) {
    let d = 0;
    for (let j = 0; j < frames[i].length; j++) d += Math.abs(frames[i][j] - frames[i - 1][j]);
    if (d / frames[i].length > umbral && (!out.length || i / fps - out.at(-1) > 0.4)) out.push(Math.round((i / fps) * 10) / 10);
  }
  return out;
}

function findTool(name) {
  const exe = process.platform === 'win32' ? `${name}.exe` : name;
  if (process.env.FFMPEG_PATH) {
    const p = join(dirname(process.env.FFMPEG_PATH), exe);
    if (existsSync(p)) return p;
  }
  if (spawnSync(name, ['-version'], { stdio: 'ignore' }).status === 0) return name;
  for (const base of [REPO, resolve(REPO, '../../..')]) {
    const dir = join(base, 'remotion/node_modules/@remotion');
    if (!existsSync(dir)) continue;
    for (const d of readdirSync(dir).filter((x) => x.startsWith('compositor-'))) if (existsSync(join(dir, d, exe))) return join(dir, d, exe);
  }
  throw new Error(`no encuentro ${name}: instalalo o poné FFMPEG_PATH`);
}

function probe(ffprobe, video) {
  const j = JSON.parse(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,r_frame_rate', '-of', 'json', video], { encoding: 'utf8' }));
  const v = j.streams.find((s) => s.codec_type === 'video') ?? {};
  const [a, b] = String(v.r_frame_rate ?? '0/1').split('/').map(Number);
  return { duracion: Number(j.format.duration), ancho: v.width, alto: v.height, fps: b ? Math.round((a / b) * 100) / 100 : 0, audio: j.streams.some((s) => s.codec_type === 'audio') };
}

async function hoja(dir, files, meta, cada, ancho) {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    return null;
  }
  const alto = Math.round((ancho * meta.alto) / meta.ancho);
  const k = ancho / meta.ancho;
  const vertical = meta.alto > meta.ancho;
  const cols = vertical ? 5 : 3;
  const rows = Math.ceil(files.length / cols);
  const tiles = await Promise.all(
    files.map(async (f, i) => {
      const zona = vertical
        ? `<rect x="0" y="${SAFE.top * k}" width="${ancho - SAFE.right * k}" height="${alto - (SAFE.top + SAFE.bottom) * k}" fill="none" stroke="#00e5ff" stroke-width="2" stroke-dasharray="6 4"/>`
        : '';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}">${zona}<rect width="74" height="26" fill="#000" opacity=".7"/><text x="6" y="19" font-family="Arial" font-size="17" fill="#fff">${(i * cada).toFixed(1)} s</text></svg>`;
      return { input: await sharp(join(dir, f)).resize(ancho, alto).composite([{ input: Buffer.from(svg) }]).toBuffer(), left: (i % cols) * (ancho + 6), top: Math.floor(i / cols) * (alto + 6) };
    }),
  );
  const out = join(dir, 'hoja.jpg');
  await sharp({ create: { width: cols * (ancho + 6) - 6, height: rows * (alto + 6) - 6, channels: 3, background: '#222' } })
    .composite(tiles)
    .jpeg({ quality: 80 })
    .toFile(out);
  return out;
}

if (process.argv[1]?.endsWith('watch.mjs')) {
  const args = process.argv.slice(2);
  if (args.includes('--limpiar')) {
    rmSync(OUT_ROOT, { recursive: true, force: true });
    console.log(`borrado ${OUT_ROOT}`);
    process.exit(0);
  }
  const video = args.find((a) => !a.startsWith('--') && !/^\d+(\.\d+)?$/.test(a));
  if (!video || /^https?:/i.test(video) || !existsSync(video) || !statSync(video).isFile()) {
    console.error('watch: pasá un archivo de video local (los links: bajalo vos primero; no se descargan videos de redes)');
    process.exit(1);
  }
  const opt = (n, d) => (args.includes(n) ? Number(args[args.indexOf(n) + 1]) || d : d);
  const ffmpeg = findTool('ffmpeg');
  const ffprobe = findTool('ffprobe');
  const meta = probe(ffprobe, video);
  const cada = intervalo(meta.duracion, opt('--cada', 2));
  const ancho = Math.min(opt('--ancho', 216), 540);
  const dir = join(OUT_ROOT, basename(video).replace(/\.[^.]+$/, '').replace(/[^\w.-]+/g, '_'));
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  // Cuadros a 540 px de ancho: alcanza para leer subtítulos y ver composición sin gastar contexto.
  // Un cuadro exacto por instante (-ss antes de -i): con -r ffmpeg rellena cuadros pasado el final.
  const tiempos = [];
  for (let t = 0; t < meta.duracion - 0.05 && tiempos.length < MAX_FRAMES; t += cada) tiempos.push(Math.round(t * 100) / 100);
  tiempos.forEach((t, i) =>
    execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-ss', String(t), '-i', video, '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '4', join(dir, `f_${String(i + 1).padStart(3, '0')}.jpg`)]),
  );
  const files = readdirSync(dir).filter((f) => /^f_\d+\.jpg$/.test(f)).sort();
  const sheet = await hoja(dir, files, meta, cada, ancho);

  const informe = { video: resolve(video), ...meta, cada, cuadros: files.length, carpeta: dir, hoja: sheet };
  if (args.includes('--cortes')) {
    const [w, h, fps] = [32, 56, 10];
    // Miniaturas de 32×56 a 10 por segundo (el ffmpeg de Remotion no trae rawvideo): se leen en gris y se borran.
    const tmp = join(dir, '_cortes');
    mkdirSync(tmp);
    execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-i', video, '-r', String(fps), '-vf', `scale=${w}:${h}`, '-q:v', '5', join(tmp, 'c_%05d.jpg')]);
    const sharp = (await import('sharp')).default;
    const frames = [];
    for (const f of readdirSync(tmp).sort()) frames.push(await sharp(join(tmp, f)).grayscale().raw().toBuffer());
    rmSync(tmp, { recursive: true, force: true });
    const c = cortes(frames, fps);
    informe.cortes = c;
    informe.planoMedio = Math.round((meta.duracion / (c.length + 1)) * 10) / 10;
  }
  if (args.includes('--audio') && meta.audio) {
    informe.audioWav = join(dir, 'audio.wav');
    execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-i', video, '-vn', '-ac', '1', '-ar', '16000', informe.audioWav]);
  }
  writeFileSync(join(dir, 'informe.json'), JSON.stringify(informe, null, 2));
  console.log(JSON.stringify(informe, null, 2));
  console.log('Al terminar la revisión: node .claude/skills/watch/watch.mjs --limpiar');
}
