// Voz en off porteña (Fase 1 del director creativo, 04/12/2026): edge-tts con las voces es-AR-ElenaNeural y
// es-AR-TomasNeural, marcas de tiempo por palabra (WordBoundary, para los subtítulos activos de Remotion) y subtítulos
// .srt y .vtt. Gratis y sin cuenta (pip install edge-tts).
// Ritmo respirado (dueño, 06/12/2026: "que el locutor no corra"): +5 % (antes +13 %), un bloque por idea (gancho, una
// oración por parada y el cierre fijo a la web) y silencios reales de 450 a 650 ms entre bloques. Cada bloque se
// sintetiza aparte y se une con ffmpeg; los tiempos de cada bloque (.bloques.json) marcan los cortes del video.
// La voz es opcional: la publicación la pide con "voz": { "texto": "...", "quien": "elena" | "tomas" }. Si edge-tts
// falla, el video sale igual sin voz (ningún turno se saltea).
// Subtítulos: el .vtt queda junto al video (public/redes/v/<nombre>.vtt).
// Prosodia con SSML (dueño, 06/12/2026, después de la v2: "que deje de sonar monótono y robótico"): el guion se arma
// como SSML (ssmlDe: <prosody> por parte, <emphasis level="moderate"> en las *palabras clave* y <break> de 350 ms entre
// frases y 550 ms entre paradas) y queda en <base>.ssml. El servicio gratis de edge-tts no acepta SSML propio (escapa
// el texto y solo deja ritmo, tono y volumen), así que ese SSML se sintetiza frase por frase: cada frase con su
// prosodia y cada <break> como silencio real. El énfasis sube tono y volumen de la frase que lo lleva.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ffmpegBin } from './tempo.mjs';

export const VOCES = { elena: 'es-AR-ElenaNeural', tomas: 'es-AR-TomasNeural' };
export const RITMO = '+5%';
/** Prosodia por parte: el gancho arranca con energía (más rápido y más agudo); el cierre, firme. */
export const PROSODIA = {
  // Boom de arranque (dueño, 06/12/2026): el gancho sale de un tirón, con más energía, sin pausas adentro.
  gancho: { rate: '+9%', pitch: '+6Hz', volume: '+10%' },
  parada: { rate: RITMO, pitch: '+0Hz', volume: '+0%' },
  cierre: { rate: '+3%', pitch: '+2Hz', volume: '+0%' },
};
/** Énfasis moderado (lo que edge-tts permite): la frase con *palabra clave* sube 2 Hz y 8 % de volumen. */
export const ENFASIS = { pitch: 2, volume: 8 };
/** Voz de las pruebas A/B: Tomás (grave, de locutor) y Elena (más cálida y cercana). */
export const VOZ_AB = ['tomas', 'elena'];
/** Cierre obligatorio de todo video con voz (dueño, 06/12/2026), escrito como se pronuncia; *…* = énfasis. */
export const CIERRE_VOZ = 'Para innovar en tus planes, *chehagamos punto com*.';
/** Silencio que se oye (s): 500 ms después del gancho, entre paradas y antes del cierre; 350 ms entre frases. */
export const PAUSAS = { gancho: 0.5, parada: 0.55, cierre: 0.55, frase: 0.35 };
/** Aire que se deja antes de la primera palabra y después de la última de cada bloque (s). */
export const ENTRADA = 0.03;
export const COLA = 0.12;
/** Desde esta fecha la voz va por bloques (gancho, una oración por parada) y con el cierre a la web. */
export const VOZ_RESPIRADA_DESDE = '2026-12-08';
/** Gancho: de 8 a 14 palabras (el dueño pidió 8 a 11; sus ejemplos llegan a 14). Cada oración: 12 como máximo. */
export const MIN_PALABRAS_GANCHO = 8;
export const MAX_PALABRAS_GANCHO = 14;
export const MAX_PALABRAS_ORACION = 12;
export const MAX_ORACIONES_PARADA = 2;
/** Python: en Windows el de python.org se llama python; en Actions (Linux), python3. */
export const PYTHON = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
export const MAX_TEXTO = 260;

/** Orden de los turnos del día (sufijo del archivo de la cola), de 08:00 a 22:00. */
export const ORDEN_TURNOS = ['-3', '-5', '', '-6', '-2', '-7', '-8', '-4'];
/**
 * Voz por defecto (dueño, 06/12/2026, al aprobar la v3): Elena es la principal ("más fluida, cálida y porteña");
 * Tomás queda como secundaria para rotación y pruebas A/B: 20 % de las piezas, elegidas por sorteo fijo según el
 * nombre de la pieza (la misma pieza siempre sale con la misma voz). La publicación puede pedir una con "quien".
 */
export const VOZ_PRINCIPAL = 'elena';
export const ROTACION = { elena: 0.8, tomas: 0.2 };
const sorteo = (t) => {
  let h = 2166136261;
  for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h / 2 ** 32;
};
export function quienPara(post, stem = '') {
  if (post?.voz?.quien) return post.voz.quien;
  return sorteo(stem || post?.date || '') < ROTACION.tomas ? 'tomas' : VOZ_PRINCIPAL;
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
/** Texto que se pronuncia (sin las marcas de énfasis *…*). */
export const hablado = (t) => String(t ?? '').replace(/\*/g, '');
/** Oraciones de un bloque (cortan en . ? ! y …; los signos de apertura ¿ ¡ quedan con su oración). */
export const oracionesDe = (t) => (hablado(t).match(/[^.?!…]+[.?!…]*/g) ?? []).map((x) => x.trim()).filter((x) => x && /\p{L}/u.test(x));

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

const parteDe = (i, n) => (i === 0 ? 'gancho' : i === n - 1 ? 'cierre' : 'parada');
const sumar = (base, extra, unidad) => {
  const v = Number(String(base).replace(/[^\d.+-]/g, '')) + extra;
  return `${v >= 0 ? '+' : ''}${v}${unidad}`;
};

/**
 * Segmentos a sintetizar: una frase por segmento, con su prosodia y el silencio que va después (350 ms entre frases
 * del mismo bloque, PAUSAS entre bloques). bloques: textos con el cierre incluido; *palabra* marca el énfasis.
 */
export function segmentosDe(bloques) {
  const n = bloques.length;
  const out = [];
  bloques.forEach((b, i) => {
    // El gancho va entero en un solo segmento (sin el silencio de 350 ms entre sus frases): sale de un tirón.
    const frasesB = i === 0 && n > 1 ? [String(b).trim()] : (String(b).match(/[^.?!…]+[.?!…]*/g)?.map((x) => x.trim()).filter((x) => /\p{L}/u.test(x)) ?? []);
    frasesB.forEach((f, k) => {
      const base = PROSODIA[parteDe(i, n)];
      // El gancho ya tiene su energía propia: el énfasis no se suma ahí.
      const enfasis = i > 0 && /\*[^*]+\*/.test(f);
      out.push({
        texto: hablado(f),
        bloque: i,
        enfasis,
        rate: base.rate,
        pitch: enfasis ? sumar(base.pitch, ENFASIS.pitch, 'Hz') : base.pitch,
        volume: enfasis ? sumar(base.volume, ENFASIS.volume, '%') : base.volume,
        pausa: k < frasesB.length - 1 ? PAUSAS.frase : pausaTras(i, n),
      });
    });
  });
  return out;
}

const escaparXml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** El guion como SSML (W3C): prosodia por parte, énfasis moderado en *palabras clave* y pausas explícitas. */
export function ssmlDe(bloques, voz = VOCES[VOZ_PRINCIPAL]) {
  const n = bloques.length;
  const cuerpo = bloques
    .map((b, i) => {
      const pr = PROSODIA[parteDe(i, n)];
      const frasesB = String(b).match(/[^.?!…]+[.?!…]*/g)?.map((x) => x.trim()).filter((x) => /\p{L}/u.test(x)) ?? [];
      const txt = frasesB.map((f) => escaparXml(f).replace(/\*([^*]+)\*/g, '<emphasis level="moderate">$1</emphasis>')).join(i === 0 ? ' ' : `<break time="${PAUSAS.frase * 1000}ms"/>`);
      const pausa = pausaTras(i, n);
      return `    <prosody rate="${pr.rate}" pitch="${pr.pitch}" volume="${pr.volume}">${txt}</prosody>${pausa ? `<break time="${Math.round(pausa * 1000)}ms"/>` : ''}`;
    })
    .join('\n');
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-AR">\n  <voice name="${voz}">\n${cuerpo}\n  </voice>\n</speak>\n`;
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
    const relleno = Math.max(0, (p.pausa ?? pausaTras(i, partes.length)) - ENTRADA - COLA);
    const r3 = (x) => Math.round(x * 1000) / 1000;
    for (const w of p.palabras) palabras.push({ w: w.w, t0: r3(w.t0 - desde + t), t1: r3(w.t1 - desde + t) });
    // Las frases del mismo bloque se juntan: cada bloque va de su primera frase al final de la última.
    const b = p.bloque ?? i;
    if (bloques[b]) bloques[b].hasta = r3(t + hasta - desde);
    else bloques[b] = { desde: r3(t), hasta: r3(t + hasta - desde) };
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
  // Golpe inicial (dueño, 06/12/2026): el gancho abre con pregunta o exclamación para que la voz levante la
  // entonación desde la primera sílaba; nada de afirmación plana.
  if (gancho && !/^[¿¡]/.test(hablado(gancho))) e.push('voz.bloques[0] (gancho): arrancá con "¿" o "¡" para que la voz levante desde la primera sílaba');
  const ng = palabrasDe(hablado(gancho)).length;
  if (ng < MIN_PALABRAS_GANCHO || ng > MAX_PALABRAS_GANCHO) e.push(`voz.bloques[0] (gancho): de ${MIN_PALABRAS_GANCHO} a ${MAX_PALABRAS_GANCHO} palabras (tiene ${ng})`);
  bs.forEach((b, i) => {
    const os = oracionesDe(b);
    const larga = os.find((o) => palabrasDe(o).length > MAX_PALABRAS_ORACION);
    if (larga) e.push(`voz.bloques[${i}]: oración de ${palabrasDe(larga).length} palabras; máximo ${MAX_PALABRAS_ORACION} para que respire ("${larga.slice(0, 40)}…")`);
  });
  resto.forEach((b, i) => {
    if (oracionesDe(b).length > MAX_ORACIONES_PARADA) e.push(`voz.bloques[${i + 1}]: máximo ${MAX_ORACIONES_PARADA} oraciones cortas por parada`);
  });
  if (partes != null && bs.length !== partes) e.push(`voz.bloques: tiene que haber ${partes} (gancho + uno por parte del video); hay ${bs.length}`);
  const total = conCierre(bs).reduce((s, b) => s + palabrasDe(hablado(b)).length, 0);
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
  writeFileSync(`${base}.ssml`, ssmlDe(bloques, voz));
  try {
    segmentosDe(bloques).forEach((sg, i) => {
      run(PYTHON, ['scripts/social/voz_palabras.py', voz, sg.rate, `${base}-s${i}`, sg.texto, sg.pitch, sg.volume], { stdio: ['ignore', 'ignore', 'inherit'] });
      partes.push({ mp3: `${base}-s${i}.mp3`, palabras: JSON.parse(readFileSync(`${base}-s${i}.palabras.json`, 'utf8')), dur: dur(`${base}-s${i}.mp3`, bin), bloque: sg.bloque, pausa: sg.pausa });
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
  return { mp3: `${base}.mp3`, srt: `${base}.srt`, vtt: `${base}.vtt`, ssml: `${base}.ssml`, palabras: u.palabras, bloques: u.bloques, seconds: u.seconds, voz };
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
