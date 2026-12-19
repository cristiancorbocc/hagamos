// Tempo de un tema (BPM) y desde dónde conviene arrancarlo, para que los cortes de los videos de Remotion caigan en
// los golpes con cualquier tema del catálogo (scripts/social/musica.mjs). Sin dependencias: decodifica con ffmpeg a WAV
// mono y busca la periodicidad de los ataques (autocorrelación + peine). Queda guardado en .cache/tempo/.
//
//   node scripts/social/tempo.mjs <tema.mp3>   → { bpm, desde }
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const RATE = 11025;
const HOP = 256;
const ENV_FPS = RATE / HOP;

/** ffmpeg del sistema; en Windows sin ffmpeg instalado, el que trae Remotion. */
export function ffmpegBin() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const win = 'remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe';
  return process.platform === 'win32' && existsSync(win) ? win : 'ffmpeg';
}

/** Muestras de un WAV PCM de 16 bits (mono) como números entre -1 y 1.
 * @param {any} buf
 */
export function leerWav(buf) {
  let i = 12;
  while (i + 8 <= buf.length) {
    const id = buf.toString('ascii', i, i + 4);
    const size = buf.readUInt32LE(i + 4);
    if (id === 'data') {
      const n = Math.floor(Math.min(size, buf.length - i - 8) / 2);
      const out = new Float32Array(n);
      for (let k = 0; k < n; k++) out[k] = buf.readInt16LE(i + 8 + k * 2) / 32768;
      return out;
    }
    i += 8 + size + (size % 2);
  }
  throw new Error('WAV sin datos');
}

/** Fuerza de los ataques: cuánto sube la energía (en escala logarítmica) de un tramo de 23 ms al siguiente.
 * @param {any} muestras
 */
export function ataques(muestras) {
  const n = Math.floor(muestras.length / HOP);
  const energia = new Float32Array(n);
  for (let f = 0; f < n; f++) {
    let e = 0;
    for (let k = f * HOP; k < (f + 1) * HOP; k++) e += muestras[k] * muestras[k];
    energia[f] = Math.log(1e-6 + e);
  }
  const out = new Float32Array(n);
  for (let f = 1; f < n; f++) out[f] = Math.max(0, energia[f] - energia[f - 1]);
  return { ataques: out, energia };
}

/** Puntaje de un tempo y una fase: suma de ataques justo en cada golpe del tramo [desde, hasta).
 * @param {any} env
 * @param {any} periodo
 * @param {any} fase
 * @param {any} desde
 * @param {any} hasta
 */
function peine(env, periodo, fase, desde, hasta) {
  let s = 0;
  let n = 0;
  for (let t = desde + fase; t < hasta; t += periodo) {
    const i = Math.round(t);
    if (i >= env.length) break;
    s += Math.max(env[i], env[i - 1] ?? 0, env[i + 1] ?? 0);
    n++;
  }
  return n ? s / n : 0;
}

/**
 * BPM y segundo de arranque. Elige el tramo más movido de `largo` segundos (las intros suelen ser flojas), busca el
 * tempo por autocorrelación entre 90 y 160 BPM, lo afina con un peine y alinea el arranque a un golpe.
 * @param {any} muestras
 * @param {Record<string, any>} opts
 */
export function analizar(muestras, { largo = 24 } = {}) {
  const { ataques: env, energia } = ataques(muestras);
  const segs = env.length / ENV_FPS;
  const L = Math.min(env.length, Math.round(largo * ENV_FPS));
  // Tramo más movido (energía + ataques), con una leve preferencia por arrancar temprano.
  let mejor = 0;
  let puntaje = -Infinity;
  for (let a = 0; a + L <= env.length; a += Math.round(ENV_FPS / 2)) {
    let s = 0;
    for (let k = a; k < a + L; k++) s += env[k] * 4 + energia[k] * 0.02;
    s = s / L - (a / ENV_FPS) * 0.002;
    if (s > puntaje) [puntaje, mejor] = [s, a];
  }
  const a = mejor;
  const b = Math.min(env.length, a + L);
  // Autocorrelación en el tramo.
  const lag = (/** @type {any} */ bpm) => (60 / bpm) * ENV_FPS;
  let best = { bpm: 120, r: -Infinity };
  for (let bpm = 90; bpm <= 160; bpm += 0.5) {
    const l = lag(bpm);
    let r = 0;
    for (let k = a; k + l + 1 < b; k++) {
      const j = k + l;
      const lo = Math.floor(j);
      r += env[k] * (env[lo] * (1 - (j - lo)) + env[lo + 1] * (j - lo));
    }
    // Preferencia suave por 110-135 BPM (los videos cortan cómodo ahí).
    r *= Math.exp(-((Math.log2(bpm / 122)) ** 2) * 2);
    if (r > best.r) best = { bpm, r };
  }
  // Afinar tempo y fase con el peine sobre el tema entero (en 24 s dos tempos cercanos empatan; en 3 minutos no).
  let fino = { bpm: best.bpm, fase: 0, s: -Infinity };
  for (let bpm = best.bpm - 1.5; bpm <= best.bpm + 1.5; bpm += 0.05) {
    const p = lag(bpm);
    for (let fase = 0; fase < p; fase += 0.5) {
      const s = peine(env, p, fase, 0, env.length);
      if (s > fino.s) fino = { bpm, fase, s };
    }
  }
  // Primer golpe dentro del tramo elegido.
  const p = lag(fino.bpm);
  const desde = (fino.fase + Math.ceil((a - fino.fase) / p) * p) / ENV_FPS;
  return { bpm: Math.round(fino.bpm * 100) / 100, desde: Math.round(desde * 1000) / 1000, segundos: Math.round(segs) };
}

/** Tempo de un mp3 (decodifica con ffmpeg). Guarda el resultado por huella del archivo.
 * @param {any} mp3
 * @param {Record<string, any>} opts
 */
export function tempo(mp3, { dir = '.cache/tempo', bin = ffmpegBin() } = {}) {
  const buf = readFileSync(mp3);
  const huella = createHash('sha256').update(buf).digest('hex').slice(0, 16);
  const cache = `${dir}/${huella}.json`;
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, 'utf8'));
  mkdirSync(dir, { recursive: true });
  const wav = `${dir}/${huella}.wav`;
  execFileSync(bin, ['-hide_banner', '-loglevel', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', String(RATE), '-c:a', 'pcm_s16le', wav]);
  const r = analizar(leerWav(readFileSync(wav)));
  writeFileSync(cache, `${JSON.stringify(r)}\n`);
  return r;
}

if (process.argv[1]?.endsWith('tempo.mjs')) {
  for (const f of process.argv.slice(2)) console.log(f, tempo(f));
}
