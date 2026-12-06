// Voz en off porteña (Fase 1 del director creativo, 04/12/2026): edge-tts con las voces es-AR-ElenaNeural y
// es-AR-TomasNeural, marcas de tiempo por palabra (WordBoundary, para los subtítulos activos de Remotion) y subtítulos
// .srt y .vtt. Gratis y sin cuenta (pip install edge-tts).
// Ritmo respirado (dueño, 06/12/2026: "que el locutor no corra"): +5 % (antes +13 %), un bloque por idea (gancho, una
// oración por parada y el cierre fijo a la web) y silencios reales de 450 a 650 ms entre bloques. Cada bloque se
// sintetiza aparte y se une con ffmpeg; los tiempos de cada bloque (.bloques.json) marcan los cortes del video.
// La voz es opcional: la publicación la pide con "voz": { "texto": "...", "quien": "elena" | "tomas" }. Si edge-tts
// falla, el video sale igual sin voz (ningún turno se saltea).
// Subtítulos: el .vtt queda junto al video (public/redes/v/<nombre>.vtt).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ffmpegBin } from './tempo.mjs';

export const VOCES = { elena: 'es-AR-ElenaNeural', tomas: 'es-AR-TomasNeural' };
export const RITMO = '+5%';
/** Cierre obligatorio de todo video con voz (dueño, 06/12/2026), escrito como se pronuncia. */
export const CIERRE_VOZ = 'Para innovar en tus planes, chehagamos punto com.';
/** Silencio que se oye (s) después del gancho, entre paradas y antes del cierre: entre 450 y 650 ms. */
export const PAUSAS = { gancho: 0.6, parada: 0.5, cierre: 0.55 };
/** Aire que se deja antes de la primera palabra y después de la última de cada bloque (s). */
export const ENTRADA = 0.03;
export const COLA = 0.12;
/** Desde esta fecha la voz va por bloques (gancho, una oración por parada) y con el cierre a la web. */
export const VOZ_RESPIRADA_DESDE = '2026-12-08';
export const MAX_PALABRAS_GANCHO = 12;
export const MAX_PALABRAS_PARADA = 16;
/** Python: en Windows el de python.org se llama python; en Actions (Linux), python3. */
export const PYTHON = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
export const MAX_TEXTO = 260;

/** Si la publicación no dice quién habla, alternan por turno (dos turnos seguidos nunca con la misma voz). */
export const ORDEN_TURNOS = ['-3', '-5', '', '-6', '-2', '-7', '-8', '-4'];
export function quienPara(post, stem = '') {
  if (post?.voz?.quien) return post.voz.quien;
  const suf = stem.slice(10);
  const i = Math.max(0, ORDEN_TURNOS.indexOf(suf));
  return i % 2 ? 'tomas' : 'elena';
}

/** SRT → WebVTT (coma decimal → punto, cabecera WEBVTT). */
export function srtToVtt(srt) {
  const body = srt
    .replace(/\r/g, '')
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.split('\n').filter((l) => !/^\d+$/.test(l)).join('\n').replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2'))
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

/** Duración (s) del último subtítulo: alcanza para saber si la voz entra en el video. */
export function srtSeconds(srt) {
  const ends = [...srt.matchAll(/--> (\d\d):(\d\d):(\d\d)[,.](\d{3})/g)].map(([, h, m, s, ms]) => +h * 3600 + +m * 60 + +s + +ms / 1000);
  return ends.length ? Math.max(...ends) : 0;
}

/** Problemas del pedido de voz (los usa validate.mjs). */
export function vozProblems(voz) {
  if (voz === undefined) return [];
  const p = [];
  // Voz respirada (06/12/2026): "bloques" (gancho + una oración por parada); las piezas viejas traen "texto".
  const conBloques = Array.isArray(voz?.bloques);
  if (conBloques) {
    if (!voz.bloques.length || voz.bloques.some((b) => typeof b !== 'string' || !b.trim())) return ['voz.bloques: textos no vacíos'];
  } else if (typeof voz?.texto !== 'string' || !voz.texto.trim()) return ['voz.texto falta (o voz.bloques)'];
  const todo = conBloques ? voz.bloques.join(' ') : voz.texto;
  if (!conBloques && voz.texto.length > MAX_TEXTO) p.push(`voz.texto tiene ${voz.texto.length} caracteres (máximo ${MAX_TEXTO}: unos 15 segundos)`);
  if (/\$|\bpesos\b|\bARS\b|\bUSD\b/i.test(todo)) p.push('la voz no dice precios (regla del dueño)');
  if (voz.quien !== undefined && !VOCES[voz.quien]) p.push(`voz.quien tiene que ser ${Object.keys(VOCES).join(' o ')}`);
  return p;
}

const palabrasDe = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean);
const esCierre = (t) => /chehagamos punto com/i.test(t ?? '');

/** Bloques de voz de una publicación, sin el cierre: "voz.bloques" o, en piezas viejas, "voz.texto" por oraciones. */
export function bloquesDe(post) {
  const v = post?.voz;
  if (!v) return [];
  const bs = Array.isArray(v.bloques) ? v.bloques : (String(v.texto ?? '').match(/[^.!?]+[.!?]*/g) ?? []);
  return bs.map((b) => b.trim()).filter((b) => b && !esCierre(b));
}
/** Los bloques con el cierre fijo al final. */
export const conCierre = (bloques) => [...bloques.filter((b) => !esCierre(b)), CIERRE_VOZ];

/** Silencio que se oye después del bloque i (de n, cierre incluido); el último no lleva. */
export function pausaTras(i, n) {
  if (i >= n - 1) return 0;
  if (i === 0) return PAUSAS.gancho;
  return i === n - 2 ? PAUSAS.cierre : PAUSAS.parada;
}

/**
 * Une los bloques: recorta cada uno de su primera a su última palabra (con ENTRADA y COLA de aire) y suma el silencio
 * justo para que la pausa que se oye sea la de PAUSAS. partes: [{ palabras, dur }] (tiempos de cada bloque suelto).
 * Devuelve { recortes: [{ desde, hasta, relleno }], palabras (con el tiempo final), bloques: [{ desde, hasta }], seconds }.
 */
export function unirBloques(partes) {
  let t = 0;
  const recortes = [];
  const palabras = [];
  const bloques = [];
  partes.forEach((p, i) => {
    const desde = Math.max(0, (p.palabras[0]?.t0 ?? 0) - ENTRADA);
    const hasta = Math.min(p.dur ?? Infinity, (p.palabras.at(-1)?.t1 ?? p.dur) + COLA);
    const relleno = Math.max(0, pausaTras(i, partes.length) - ENTRADA - COLA);
    const r3 = (x) => Math.round(x * 1000) / 1000;
    for (const w of p.palabras) palabras.push({ w: w.w, t0: r3(w.t0 - desde + t), t1: r3(w.t1 - desde + t) });
    bloques.push({ desde: r3(t), hasta: r3(t + hasta - desde) });
    recortes.push({ desde: r3(desde), hasta: r3(hasta), relleno: r3(relleno) });
    t += hasta - desde + relleno;
  });
  return { recortes, palabras, bloques, seconds: Math.round(t * 1000) / 1000 };
}

/** Problemas de la voz respirada (validate.mjs, desde VOZ_RESPIRADA_DESDE). `partes`: cuántas partes tiene el video. */
export function vozRespiradaProblems(post, partes = null) {
  if (!post?.voz || (post.date ?? '') < VOZ_RESPIRADA_DESDE) return [];
  const e = [];
  const v = post.voz;
  if (!Array.isArray(v.bloques)) return ['voz.bloques: un bloque por idea (gancho, una oración por parada); el cierre a chehagamos.com lo suma el robot'];
  const bs = v.bloques.map((b) => String(b).trim());
  if (bs.some(esCierre)) e.push('voz.bloques: no escribas el cierre, lo suma el robot ("Para innovar en tus planes, chehagamos punto com.")');
  const [gancho, ...resto] = bs;
  if (palabrasDe(gancho).length > MAX_PALABRAS_GANCHO) e.push(`voz.bloques[0] (gancho): máximo ${MAX_PALABRAS_GANCHO} palabras`);
  resto.forEach((b, i) => {
    if (palabrasDe(b).length > MAX_PALABRAS_PARADA) e.push(`voz.bloques[${i + 1}]: máximo ${MAX_PALABRAS_PARADA} palabras (una oración clara)`);
    if (/[.!?;]\s+\S/.test(b)) e.push(`voz.bloques[${i + 1}]: una sola oración por parada`);
  });
  if (partes != null && bs.length !== partes) e.push(`voz.bloques: tiene que haber ${partes} (gancho + uno por parte del video); hay ${bs.length}`);
  const total = conCierre(bs).reduce((s, b) => s + palabrasDe(b).length, 0);
  if (total < 40 || total > 66) e.push(`voz: ${total} palabras con el cierre; van de 40 a 66 para un video de 18 a 24 segundos con aire`);
  return e;
}

/** Duración (s) de un audio, leída por ffmpeg. */
export function duracionAudio(file, bin = ffmpegBin()) {
  const err = spawnSync(bin, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr ?? '';
  const m = err.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}

/**
 * Voz respirada: un audio por bloque (gancho, paradas, cierre), recortado y unido con las pausas de PAUSAS.
 * Deja <base>.mp3, .palabras.json, .bloques.json, .srt y .vtt. Devuelve { mp3, srt, vtt, palabras, bloques, seconds,
 * voz } o null si edge-tts o ffmpeg fallan (el video sale igual, con música sola).
 */
export function generarVozBloques(bloques, quien, base, { run = execFileSync, bin = ffmpegBin(), dur = duracionAudio } = {}) {
  mkdirSync(base.replace(/\/[^/]+$/, ''), { recursive: true });
  const voz = VOCES[quien] ?? VOCES.elena;
  const partes = [];
  try {
    bloques.forEach((texto, i) => {
      run(PYTHON, ['scripts/social/voz_palabras.py', voz, RITMO, `${base}-b${i}`, texto], { stdio: ['ignore', 'ignore', 'inherit'] });
      partes.push({ mp3: `${base}-b${i}.mp3`, palabras: JSON.parse(readFileSync(`${base}-b${i}.palabras.json`, 'utf8')), dur: dur(`${base}-b${i}.mp3`, bin) });
    });
  } catch (err) {
    console.warn(`Sin voz (edge-tts: ${err.message.split('\n')[0]}); el video sale con música sola.`);
    return null;
  }
  if (partes.some((p) => !p.palabras.length)) return null;
  const u = unirBloques(partes);
  const filtro = u.recortes.map((r, i) => `[${i}:a]atrim=start=${r.desde}:end=${r.hasta},asetpts=PTS-STARTPTS${r.relleno ? `,apad=pad_dur=${r.relleno}` : ''}[b${i}]`);
  filtro.push(`${u.recortes.map((_, i) => `[b${i}]`).join('')}concat=n=${u.recortes.length}:v=0:a=1[voz]`);
  try {
    run(bin, ['-hide_banner', '-loglevel', 'error', '-y', ...partes.flatMap((p) => ['-i', p.mp3]), '-filter_complex', filtro.join(';'), '-map', '[voz]', '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '160k', `${base}.mp3`], { stdio: ['ignore', 'ignore', 'inherit'] });
  } catch (err) {
    console.warn(`Sin voz (ffmpeg: ${err.message.split('\n')[0]}); el video sale con música sola.`);
    return null;
  }
  writeFileSync(`${base}.palabras.json`, JSON.stringify(u.palabras));
  writeFileSync(`${base}.bloques.json`, JSON.stringify(u.bloques));
  const srt = `${srtDePalabras(u.palabras)}\n`;
  writeFileSync(`${base}.srt`, srt);
  writeFileSync(`${base}.vtt`, srtToVtt(srt));
  return { mp3: `${base}.mp3`, srt: `${base}.srt`, vtt: `${base}.vtt`, palabras: u.palabras, bloques: u.bloques, seconds: u.seconds, voz };
}

const ts = (t) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n, k = 2) => String(n).padStart(k, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/**
 * Agrupa las palabras en frases cortas para leer de un vistazo (hasta `max` palabras, corta en puntuación).
 * Cada frase: { desde, hasta, palabras: [{ w, t0, t1 }] }. La usan el .srt y los subtítulos activos de Remotion.
 */
export function frases(palabras, max = 4) {
  const out = [];
  let cur = [];
  for (const p of palabras) {
    // edge-tts no devuelve la puntuación en WordBoundary: una pausa de más de 0,3 s también corta la frase.
    if (cur.length && p.t0 - cur.at(-1).t1 > 0.3) {
      out.push(cur);
      cur = [];
    }
    cur.push(p);
    if (cur.length >= max || /[.,;:?]$/.test(p.w)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out.map((ws) => ({ desde: ws[0].t0, hasta: ws.at(-1).t1, palabras: ws }));
}

/** SRT desde las palabras (una frase por subtítulo). */
export const srtDePalabras = (palabras) =>
  frases(palabras)
    .map((f, i) => [i + 1, `${ts(f.desde)} --> ${ts(f.hasta)}`, f.palabras.map((p) => p.w).join(' ')].join('\n'))
    .join('\n\n');

/**
 * Genera <base>.mp3, <base>.palabras.json, <base>.srt y <base>.vtt. Devuelve { mp3, srt, vtt, palabras, seconds, voz }
 * o null si edge-tts no anda. Primero con marcas por palabra (voz_palabras.py); si falla, la CLI de edge-tts (sin
 * palabras: el video sale con subtítulos por frase).
 */
export function generarVoz(texto, quien, base, run = execFileSync) {
  mkdirSync(base.replace(/\/[^/]+$/, ''), { recursive: true });
  const voz = VOCES[quien] ?? VOCES.elena;
  let palabras = null;
  try {
    run(PYTHON, ['scripts/social/voz_palabras.py', voz, RITMO, base, texto], { stdio: ['ignore', 'ignore', 'inherit'] });
    if (existsSync(`${base}.palabras.json`)) palabras = JSON.parse(readFileSync(`${base}.palabras.json`, 'utf8'));
  } catch (err) {
    console.warn(`Sin marcas por palabra (${err.message.split('\n')[0]}); pruebo la CLI de edge-tts.`);
  }
  if (palabras?.length && existsSync(`${base}.mp3`)) writeFileSync(`${base}.srt`, `${srtDePalabras(palabras)}\n`);
  else {
    palabras = null;
    try {
      run(PYTHON, ['-m', 'edge_tts', '--voice', voz, `--rate=${RITMO}`, '--text', texto, '--write-media', `${base}.mp3`, '--write-subtitles', `${base}.srt`], { stdio: ['ignore', 'ignore', 'inherit'] });
    } catch (err) {
      console.warn(`Sin voz (edge-tts: ${err.message.split('\n')[0]}); el video sale con música sola.`);
      return null;
    }
  }
  if (!existsSync(`${base}.mp3`) || !existsSync(`${base}.srt`)) return null;
  const srt = readFileSync(`${base}.srt`, 'utf8');
  writeFileSync(`${base}.vtt`, srtToVtt(srt));
  return { mp3: `${base}.mp3`, srt: `${base}.srt`, vtt: `${base}.vtt`, palabras, seconds: palabras?.length ? palabras.at(-1).t1 : srtSeconds(srt), voz };
}
