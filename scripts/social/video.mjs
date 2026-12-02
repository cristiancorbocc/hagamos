// Video vertical (1080×1920, 9:16) a partir de las placas del día, para Reels y TikTok.
// Cada placa dura lo que lleva leerla (2,5 a 6 s), con un zoom suave, sobre su propia versión desenfocada, y fundidos entre placas.
// Necesita ffmpeg (en GitHub Actions se instala desde Ubuntu). Uso:
//   node scripts/social/video.mjs AAAA-MM-DD   → public/redes/v/AAAA-MM-DD.mp4
// Los videos de más de 10 días se borran (ya se publicaron; no tiene sentido servirlos).
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { queueStems } from "./validate.mjs";

const SECONDS = 3.2;
const FADE = 0.4;
const FPS = 30;
/**
 * Zona segura común a TikTok, Reels e historias:
 * - arriba, unos 240 px (encabezado y, en la grilla del perfil de Instagram, el recorte 3:4 del reel);
 * - abajo, unos 420 px (texto, música y caja de respuesta);
 * - a la derecha, unos 140 px (botones).
 * La placa se achica a 880×1100 y va en y=250, así nada importante queda tapado ni recortado.
 */
/**
 * Música de los reels: temas de licencia libre (CC BY 4.0 de Kevin MacLeod, incompetech.com) guardados en
 * content/social/musica/. La publicación elige con "music"; si no dice nada, va la de por defecto. La licencia pide
 * crédito: publish.mjs lo suma al texto de Instagram.
 */
export const MUSIC = {
  "bossa-antigua": {
    file: "content/social/musica/bossa-antigua.mp3",
    credit:
      "Música: “Bossa Antigua”, Kevin MacLeod (incompetech.com), CC BY 4.0",
  },
  "tango-de-manzana": {
    file: "content/social/musica/tango-de-manzana.mp3",
    credit:
      "Música: “Tango de Manzana”, Kevin MacLeod (incompetech.com), CC BY 4.0",
  },
};
export const DEFAULT_MUSIC = "bossa-antigua";
/** Tema de una publicación (null = sin música). */
export const musicFor = (post) =>
  post?.music === "ninguna"
    ? null
    : (MUSIC[post?.music ?? DEFAULT_MUSIC] ?? null);

export const FG = { w: 880, h: 1100, x: 60, y: 250 };

/**
 * Cuánto dura cada placa en pantalla. El video se entiende SIN texto en la publicación ni sonido: todo lo dice la
 * placa, así que cada una dura lo que lleva leerla (≈3,5 palabras por segundo + 1,2 s para ubicarse), entre 2,5 y 6 s.
 */
export function slideSeconds(slide) {
  if (!slide) return SECONDS;
  const words = [slide.title, slide.subtitle, ...(slide.lines ?? [])]
    .filter(Boolean)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const s = 1.2 + words / 3.5;
  return Math.round(Math.min(6, Math.max(2.5, s)) * 10) / 10;
}

export function videoArgs(
  images,
  out,
  seconds = images.map(() => SECONDS),
  music = null,
) {
  const inputs = images.flatMap((f) => ["-i", f]);
  const parts = images.map((_, i) => {
    const frames = Math.round(seconds[i] * FPS);
    return (
      `[${i}:v]split=2[a${i}][b${i}];` +
      `[a${i}]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:2,eq=brightness=-0.18,loop=${frames - 1}:1:0,setpts=N/${FPS}/TB[bg${i}];` +
      `[b${i}]scale=${FG.w * 2}:${FG.h * 2},zoompan=z='min(1+0.0009*on,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${FG.w}x${FG.h}:fps=${FPS}[fg${i}];` +
      `[bg${i}][fg${i}]overlay=${FG.x}:${FG.y},format=yuv420p,setsar=1[c${i}]`
    );
  });
  let chain = "";
  let last = "c0";
  let t = 0;
  for (let i = 1; i < images.length; i++) {
    t += seconds[i - 1] - FADE;
    chain += `;[${last}][c${i}]xfade=transition=fade:duration=${FADE}:offset=${t.toFixed(2)}[x${i}]`;
    last = `x${i}`;
  }
  const total = (t + seconds.at(-1)).toFixed(2);
  return [
    "-y",
    ...inputs,
    ...(music
      ? ["-i", music]
      : [
          "-f",
          "lavfi",
          "-t",
          total,
          "-i",
          "anullsrc=channel_layout=stereo:sample_rate=44100",
        ]),
    "-filter_complex",
    parts.join(";") +
      chain +
      (music
        ? `;[${images.length}:a]atrim=0:${total},asetpts=N/SR/TB,afade=t=in:st=0:d=0.3,afade=t=out:st=${Math.max(0, total - 1.5).toFixed(2)}:d=1.5,volume=0.85[aud]`
        : ""),
    "-map",
    `[${last}]`,
    "-map",
    music ? "[aud]" : `${images.length}:a`,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "27",
    "-r",
    String(FPS),
    "-pix_fmt",
    "yuv420p",
    "-profile:v",
    "high",
    "-c:a",
    "aac",
    "-b:a",
    "64k",
    "-shortest",
    "-movflags",
    "+faststart",
    out,
  ];
}

export function makeVideo(date, root = "public") {
  // Cuadros sin logo (p/<nombre>/video/) si existen; si no, las placas comunes.
  const base = `${root}/redes/p/${date}`;
  const dir = existsSync(`${base}/video`) ? `${base}/video` : base;
  const images = readdirSync(dir)
    .filter((f) => f.endsWith(".jpg"))
    .sort()
    .map((f) => `${dir}/${f}`);
  if (images.length < 2) throw new Error(`Faltan placas en ${dir}`);
  mkdirSync(`${root}/redes/v`, { recursive: true });
  const out = `${root}/redes/v/${date}.mp4`;
  // Duración de cada placa según su texto (si la publicación está en la cola; si no, 3,2 s cada una).
  const queue = `content/social/cola/${date}.json`;
  const post = existsSync(queue)
    ? JSON.parse(readFileSync(queue, "utf8"))
    : null;
  const slides = post?.slides ?? [];
  const music = musicFor(post);
  const seconds = images.map((_, i) => slideSeconds(slides[i]));
  execFileSync(
    "ffmpeg",
    videoArgs(
      images,
      out,
      seconds,
      music && existsSync(music.file) ? music.file : null,
    ),
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  const mb = statSync(out).size / 1e6;
  if (mb > 20) throw new Error(`El video pesa ${mb.toFixed(1)} MB (máximo 20)`);
  return out;
}

export function pruneVideos(today, days = 10, root = "public/redes/v") {
  if (!existsSync(root)) return;
  const limit = new Date(Date.parse(today) - days * 864e5)
    .toISOString()
    .slice(0, 10);
  for (const f of readdirSync(root))
    if (f.slice(0, 10) < limit) rmSync(`${root}/${f}`);
}

/** ¿La publicación de esta fecha pide video y todavía no está hecho? */
export function needsVideo(post, root = "public", stem = post.date) {
  // stem = nombre en la cola (fecha o fecha-2). El mismo video sirve para el reel, la historia y TikTok.
  const wants =
    post.instagram?.format === "reel" || post.tiktok?.format === "video";
  return wants && !existsSync(`${root}/redes/v/${stem}.mp4`);
}

if (process.argv[1]?.endsWith("video.mjs")) {
  // 'hoy' = fecha de Buenos Aires (UTC−3).
  const arg = process.argv[2];
  const date =
    arg === "hoy"
      ? new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10)
      : arg;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? ""))
    throw new Error(
      "Uso: node scripts/social/video.mjs AAAA-MM-DD|hoy [--check]",
    );
  const dir = "content/social/cola";
  const pending = queueStems(
    existsSync(dir) ? readdirSync(dir) : [],
    date,
  ).filter((s) =>
    needsVideo(
      JSON.parse(readFileSync(`${dir}/${s}.json`, "utf8")),
      "public",
      s,
    ),
  );
  if (process.argv.includes("--check"))
    console.log(pending.length ? "si" : "no");
  else {
    for (const stem of pending.length ? pending : [date]) {
      const out = makeVideo(stem);
      console.log(`${out} (${(statSync(out).size / 1e6).toFixed(1)} MB)`);
    }
    pruneVideos(date);
  }
}
