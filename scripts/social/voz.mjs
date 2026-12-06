// Voz en off porteña (Fase 1 del director creativo, 04/12/2026): edge-tts con las voces es-AR-ElenaNeural y
// es-AR-TomasNeural, ritmo +13 % (06/12/2026; antes +10 %), marcas de tiempo por palabra (WordBoundary, para los
// subtítulos activos de Remotion) y subtítulos .srt y .vtt. Gratis y sin cuenta (pip install edge-tts).
// La voz es opcional: la publicación la pide con "voz": { "texto": "...", "quien": "elena" | "tomas" }. Si edge-tts
// falla, el video sale igual sin voz (ningún turno se saltea).
// Subtítulos: el .vtt queda junto al video (public/redes/v/<nombre>.vtt).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export const VOCES = { elena: 'es-AR-ElenaNeural', tomas: 'es-AR-TomasNeural' };
export const RITMO = '+13%';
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
  if (typeof voz?.texto !== 'string' || !voz.texto.trim()) return ['voz.texto falta'];
  if (voz.texto.length > MAX_TEXTO) p.push(`voz.texto tiene ${voz.texto.length} caracteres (máximo ${MAX_TEXTO}: unos 15 segundos)`);
  if (/\$|\bpesos\b|\bARS\b|\bUSD\b/i.test(voz.texto)) p.push('voz.texto no dice precios (regla del dueño)');
  if (voz.quien !== undefined && !VOCES[voz.quien]) p.push(`voz.quien tiene que ser ${Object.keys(VOCES).join(' o ')}`);
  return p;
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
