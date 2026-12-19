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
  // Golpe (dueño, 07/12/2026, benchmark de reels: "que traiga cierta exclamación en los primeros segundos"): la
  // primera oración del gancho, de 2 a 5 palabras, sale sola, más aguda, rápida y fuerte, y después la promesa.
  golpe: { rate: '+14%', pitch: '+18Hz', volume: '+20%' },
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
export const PAUSAS = { gancho: 0.5, parada: 0.55, cierre: 0.55, frase: 0.35, golpe: 0.25 };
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
/**
 * Gancho en dos partes (dueño, 07/12/2026): desde esta fecha el gancho es "golpe + promesa". El golpe es la primera
 * oración (2 a 5 palabras, con ¿ o ¡: una reacción, no una descripción) y va dicho solo; con "voz.duo": true lo dice
 * la otra voz (Tomás si habla Elena) y la principal responde. Las piezas de video de la cola llevan voz siempre.
 */
export const GOLPE_DESDE = '2026-12-08';
export const MIN_PALABRAS_GOLPE = 2;
export const MAX_PALABRAS_GOLPE = 5;
export const MIN_PALABRAS_GANCHO_GOLPE = 6;
/** La otra voz del dúo.
 * @param {any} quien
 */
export const otraVoz = (quien) => (quien === 'tomas' ? 'elena' : 'tomas');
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
/**
 * @param {any} t
 */
const sorteo = (t) => {
  let h = 2166136261;
  for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h / 2 ** 32;
};
/**
 * @param {Post} post
 * @param {any} [stem]
 */
export function quienPara(post, stem = '') {
  if (post?.voz?.quien) return post.voz.quien;
  return sorteo(stem || post?.date || '') < ROTACION.tomas ? 'tomas' : VOZ_PRINCIPAL;
}

/** SRT → WebVTT (coma decimal → punto, cabecera WEBVTT).
 * @param {any} srt
 */
export function srtToVtt(srt) {
  const body = srt
    .replace(/\r/g, '')
    .trim()
    .split(/\n{2,}/)
    .map((/** @type {any} */ block) => block.split('\n').filter((/** @type {any} */ l) => !/^\d+$/.test(l)).join('\n').replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2'))
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

/** Duración (s) del último subtítulo: alcanza para saber si la voz entra en el video.
 * @param {any} srt
 */
export function srtSeconds(srt) {
  const ends = [...srt.matchAll(/--> (\d\d):(\d\d):(\d\d)[,.](\d{3})/g)].map(([, h, m, s, ms]) => +h * 3600 + +m * 60 + +s + +ms / 1000);
  return ends.length ? Math.max(...ends) : 0;
}

/** Problemas del pedido de voz (los usa validate.mjs).
 * @param {any} voz
 */
export function vozProblems(voz) {
  if (voz === undefined) return [];
  const p = [];
  // Voz respirada (06/12/2026): "bloques" (gancho + una oración por parada); las piezas viejas traen "texto".
  const conBloques = Array.isArray(voz?.bloques);
  if (conBloques) {
    if (!voz.bloques.length || voz.bloques.some((/** @type {any} */ b) => typeof b !== 'string' || !b.trim())) return ['voz.bloques: textos no vacíos'];
  } else if (typeof voz?.texto !== 'string' || !voz.texto.trim()) return ['voz.texto falta (o voz.bloques)'];
  const todo = conBloques ? voz.bloques.join(' ') : voz.texto;
  if (!conBloques && voz.texto.length > MAX_TEXTO) p.push(`voz.texto tiene ${voz.texto.length} caracteres (máximo ${MAX_TEXTO}: unos 15 segundos)`);
  if (/\$|\bpesos\b|\bARS\b|\bUSD\b/i.test(todo)) p.push('la voz no dice precios (regla del dueño)');
  if (voz.quien !== undefined && !VOCES[voz.quien]) p.push(`voz.quien tiene que ser ${Object.keys(VOCES).join(' o ')}`);
  return p;
}

/**
 * @param {any} t
 */
const palabrasDe = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean);
/**
 * @param {any} t
 */
const esCierre = (t) => /chehagamos punto com/i.test(t ?? '');
/** Texto que se pronuncia (sin las marcas de énfasis *…*).
 * @param {any} t
 */
export const hablado = (t) => String(t ?? '').replace(/\*/g, '');
/** Oraciones de un bloque (cortan en . ? ! y …; los signos de apertura ¿ ¡ quedan con su oración).
 * @param {any} t
 */
export const oracionesDe = (t) => (hablado(t).match(/[^.?!…]+[.?!…]*/g) ?? []).map((x) => x.trim()).filter((x) => x && /\p{L}/u.test(x));

/** Bloques de voz de una publicación, sin el cierre: "voz.bloques" o, en piezas viejas, "voz.texto" por oraciones.
 * @param {Post} post
 */
export function bloquesDe(post) {
  const v = post?.voz;
  if (!v) return [];
  const bs = Array.isArray(v.bloques) ? v.bloques : (String(v.texto ?? '').match(/[^.!?]+[.!?]*/g) ?? []);
  return bs.map((/** @type {any} */ b) => b.trim()).filter((/** @type {any} */ b) => b && !esCierre(b));
}
/**
 * Los bloques con el cierre al final. Desde el 06/12/2026 el cierre rota (dueño: "no quiero que sea siempre el mismo"):
 * lo elige voz-evolutiva.mjs desde content/social/voz_registro.json; sin elección va el aprobado (CIERRE_VOZ).
 * @param {any} bloques
 * @param {any} [cierre]
 */
export const conCierre = (bloques, cierre = CIERRE_VOZ) => [...bloques.filter((/** @type {any} */ b) => !esCierre(b)), cierre || CIERRE_VOZ];

/** Perfil por defecto (sin registro): la prosodia aprobada tal cual. El registro vivo suma la variación frase a frase. */
export const PERFIL_APROBADO = { id: 'aprobada', prosodia: PROSODIA, variacion: { rate: 0, pitch: 0, pausa: 0 } };

/** Azar reproducible por pieza (FNV + mulberry32) para la micro-variación: la misma pieza siempre suena igual.
 * @param {any} semilla
 */
function azarDe(semilla) {
  let a = Math.floor(sorteo(`humano/${semilla}`) * 2 ** 32) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Entero al azar entre -m y +m.
 * @param {any} rnd
 * @param {any} m
 */
const jitter = (rnd, m) => (m ? Math.round((rnd() * 2 - 1) * m) : 0);
/**
 * @param {any} x
 * @param {any} lo
 * @param {any} hi
 */
const entre = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** Silencio que se oye después del bloque i (de n, cierre incluido); el último no lleva.
 * @param {any} i
 * @param {any} n
 */
export function pausaTras(i, n) {
  if (i >= n - 1) return 0;
  if (i === 0) return PAUSAS.gancho;
  return i === n - 2 ? PAUSAS.cierre : PAUSAS.parada;
}

/**
 * @param {any} i
 * @param {any} n
 */
const parteDe = (i, n) => (i === 0 ? 'gancho' : i === n - 1 ? 'cierre' : 'parada');
/**
 * @param {any} base
 * @param {any} extra
 * @param {any} unidad
 */
const sumar = (base, extra, unidad) => {
  const v = Number(String(base).replace(/[^\d.+-]/g, '')) + extra;
  return `${v >= 0 ? '+' : ''}${v}${unidad}`;
};

/**
 * Segmentos a sintetizar: una frase por segmento, con su prosodia y el silencio que va después (350 ms entre frases
 * del mismo bloque, PAUSAS entre bloques). bloques: textos con el cierre incluido; *palabra* marca el énfasis.
 * Voz humanizada (06/12/2026): `perfil` (del registro vivo) cambia la prosodia de cada parte y suma una micro-variación
 * frase a frase reproducible por `semilla` (ritmo ± variacion.rate %, tono ± variacion.pitch Hz, pausas ±
 * variacion.pausa s), como habla una persona: ninguna frase sale calcada a la anterior. El gancho no varía de tono
 * (su golpe es el aprobado) y las pausas quedan siempre entre 0,45 y 0,65 s entre bloques y 0,28 y 0,42 s entre frases.
 * @param {any} bloques
 * @param {Record<string, any>} opts
 */
export function segmentosDe(bloques, { perfil = PERFIL_APROBADO, semilla = '', golpe = false, duo = null } = {}) {
  const n = bloques.length;
  const out = [];
  const pros = perfil?.prosodia ?? PROSODIA;
  const v = perfil?.variacion ?? { rate: 0, pitch: 0, pausa: 0 };
  const rnd = azarDe(`${perfil?.id ?? 'aprobada'}/${semilla}`);
  bloques.forEach((/** @type {any} */ b, /** @type {any} */ i) => {
    // El gancho va entero en un solo segmento (sin el silencio de 350 ms entre sus frases): sale de un tirón.
    // Con golpe (07/12/2026): el gancho se parte en golpe (primera oración, sola) y promesa (el resto, de un tirón).
    const todas = String(b).match(/[^.?!…]+[.?!…]*/g)?.map((x) => x.trim()).filter((x) => /\p{L}/u.test(x)) ?? [];
    const conGolpe = golpe && i === 0 && n > 1 && todas.length > 1;
    const frasesB = conGolpe ? [todas[0], todas.slice(1).join(' ')] : i === 0 && n > 1 ? [String(b).trim()] : todas;
    frasesB.forEach((f, k) => {
      const parte = conGolpe && k === 0 ? 'golpe' : parteDe(i, n);
      const base = pros[parte] ?? PROSODIA[parte];
      // El gancho ya tiene su energía propia: el énfasis no se suma ahí.
      const enfasis = i > 0 && /\*[^*]+\*/.test(f);
      const dr = jitter(rnd, v.rate);
      const dp = parte === 'gancho' || parte === 'golpe' ? 0 : jitter(rnd, v.pitch);
      const dpausa = (rnd() * 2 - 1) * (v.pausa ?? 0);
      const pausaBase = k < frasesB.length - 1 ? PAUSAS.frase : pausaTras(i, n);
      const pausa = parte === 'golpe' ? PAUSAS.golpe : pausaBase === 0 ? 0 : k < frasesB.length - 1 ? entre(pausaBase + dpausa, 0.28, 0.42) : entre(pausaBase + dpausa, 0.45, 0.65);
      out.push({
        ...(parte === 'golpe' && duo ? { quien: duo } : {}),
        parte,
        texto: hablado(f),
        bloque: i,
        enfasis,
        rate: sumar(base.rate, dr, '%'),
        pitch: sumar(base.pitch, dp + (enfasis ? ENFASIS.pitch : 0), 'Hz'),
        volume: enfasis ? sumar(base.volume, ENFASIS.volume, '%') : sumar(base.volume, 0, '%'),
        pausa: Math.round(pausa * 1000) / 1000,
      });
    });
  });
  return out;
}

/**
 * @param {any} t
 */
const escaparXml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** El guion como SSML (W3C): prosodia por parte, énfasis moderado en *palabras clave* y pausas explícitas.
 * @param {any} bloques
 * @param {any} [voz]
 * @param {any} [perfil]
 */
export function ssmlDe(bloques, voz = VOCES[VOZ_PRINCIPAL], perfil = PERFIL_APROBADO) {
  const n = bloques.length;
  const cuerpo = bloques
    .map((/** @type {any} */ b, /** @type {any} */ i) => {
      const pr = perfil?.prosodia?.[parteDe(i, n)] ?? PROSODIA[parteDe(i, n)];
      const frasesB = String(b).match(/[^.?!…]+[.?!…]*/g)?.map((x) => x.trim()).filter((x) => /\p{L}/u.test(x)) ?? [];
      const txt = frasesB.map((f) => escaparXml(f).replace(/\*([^*]+)\*/g, '<emphasis level="moderate">$1</emphasis>')).join(i === 0 ? ' ' : `<break time="${PAUSAS.frase * 1000}ms"/>`);
      const pausa = pausaTras(i, n);
      return `    <prosody rate="${pr.rate}" pitch="${pr.pitch}" volume="${pr.volume}">${txt}</prosody>${pausa ? `<break time="${Math.round(pausa * 1000)}ms"/>` : ''}`;
    })
    .join('\n');
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-AR">\n  <voice name="${voz}">\n${cuerpo}\n  </voice>\n</speak>\n`;
}

/**
 * Subtítulos bien escritos (dueño, 07/12/2026: "en el subtítulo corregí redacción y coherencia"): edge-tts devuelve las
 * palabras sin signos ("Último día del finde"); se les devuelve la forma del guion ("¿Último", "finde?!", "opción:",
 * "Isidro,") emparejando en orden por letras. Lo que no empareja queda como lo dijo la voz.
 * @param {any} w
 */
const letras = (w) => String(w).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/**
 * @param {any} palabras
 * @param {any} texto
 */
export function puntuar(palabras, texto) {
  const tokens = hablado(texto).trim().split(/\s+/).filter(Boolean);
  let k = 0;
  return palabras.map((/** @type {any} */ p) => {
    const w = letras(p.w);
    for (let j = k; j < Math.min(tokens.length, k + 4); j++) {
      if (letras(tokens[j]) === w) {
        k = j + 1;
        return { ...p, w: tokens[j] };
      }
    }
    return p;
  });
}

/**
 * Une los bloques: recorta cada uno de su primera a su última palabra (con ENTRADA y COLA de aire) y suma el silencio
 * justo para que la pausa que se oye sea la de PAUSAS. partes: [{ palabras, dur }] (tiempos de cada bloque suelto).
 * Devuelve { recortes: [{ desde, hasta, relleno }], palabras (con el tiempo final), bloques: [{ desde, hasta }], seconds }.
 * @param {any} partes
 */
export function unirBloques(partes) {
  let t = 0;
  const recortes = [];
  const palabras = [];
  const bloques = [];
  partes.forEach((/** @type {any} */ p, /** @type {any} */ i) => {
    const desde = Math.max(0, (p.palabras[0]?.t0 ?? 0) - ENTRADA);
    const hasta = Math.min(p.dur ?? Infinity, (p.palabras.at(-1)?.t1 ?? p.dur) + COLA);
    const relleno = Math.max(0, (p.pausa ?? pausaTras(i, partes.length)) - ENTRADA - COLA);
    const r3 = (/** @type {any} */ x) => Math.round(x * 1000) / 1000;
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

/** Problemas de la voz respirada (validate.mjs, desde VOZ_RESPIRADA_DESDE). `partes`: cuántas partes tiene el video.
 * @param {Post} post
 * @param {any} [partes]
 */
export function vozRespiradaProblems(post, partes = null) {
  if (!post?.voz || (post.date ?? '') < VOZ_RESPIRADA_DESDE) return [];
  const e = [];
  const v = post.voz;
  if (!Array.isArray(v.bloques)) return ['voz.bloques: un bloque por idea (gancho, una oración por parada); el cierre a chehagamos.com lo suma el robot'];
  const bs = v.bloques.map((/** @type {any} */ b) => String(b).trim());
  if (bs.some(esCierre)) e.push('voz.bloques: no escribas el cierre, lo suma el robot (rota desde content/social/voz_registro.json)');
  const [gancho, ...resto] = bs;
  const conGolpe = (post.date ?? '') >= GOLPE_DESDE;
  if (conGolpe) {
    // Golpe + promesa (dueño, 07/12/2026): la primera oración es una reacción corta que la voz dice sola.
    const [g1, ...promesa] = oracionesDe(gancho);
    const ng1 = palabrasDe(g1).length;
    if (!promesa.length) e.push('voz.bloques[0] (gancho): golpe + promesa en dos oraciones (por ejemplo "¡Gardel descansa en Chacarita! Después, cuatro paradas a pie." o "¿Pizza parado o sentado? Dos esquinas de Corrientes."; nunca el mismo molde dos veces)');
    else if (ng1 < MIN_PALABRAS_GOLPE || ng1 > MAX_PALABRAS_GOLPE) e.push(`voz.bloques[0] (golpe): la primera oración va de ${MIN_PALABRAS_GOLPE} a ${MAX_PALABRAS_GOLPE} palabras (tiene ${ng1}: "${g1}")`);
    if (v.duo !== undefined && typeof v.duo !== 'boolean') e.push('voz.duo: true o false');
  }
  // Golpe inicial (dueño, 06/12/2026): el gancho abre con pregunta o exclamación para que la voz levante la
  // entonación desde la primera sílaba; nada de afirmación plana.
  if (gancho && !/^[¿¡]/.test(hablado(gancho))) e.push('voz.bloques[0] (gancho): arrancá con "¿" o "¡" para que la voz levante desde la primera sílaba');
  const ng = palabrasDe(hablado(gancho)).length;
  const minG = conGolpe ? MIN_PALABRAS_GANCHO_GOLPE : MIN_PALABRAS_GANCHO;
  if (ng < minG || ng > MAX_PALABRAS_GANCHO) e.push(`voz.bloques[0] (gancho): de ${minG} a ${MAX_PALABRAS_GANCHO} palabras (tiene ${ng})`);
  bs.forEach((/** @type {any} */ b, /** @type {any} */ i) => {
    const os = oracionesDe(b);
    const larga = os.find((o) => palabrasDe(o).length > MAX_PALABRAS_ORACION);
    if (larga) e.push(`voz.bloques[${i}]: oración de ${palabrasDe(larga).length} palabras; máximo ${MAX_PALABRAS_ORACION} para que respire ("${larga.slice(0, 40)}…")`);
  });
  resto.forEach((/** @type {any} */ b, /** @type {any} */ i) => {
    if (oracionesDe(b).length > MAX_ORACIONES_PARADA) e.push(`voz.bloques[${i + 1}]: máximo ${MAX_ORACIONES_PARADA} oraciones cortas por parada`);
  });
  if (partes != null && bs.length !== partes) e.push(`voz.bloques: tiene que haber ${partes} (gancho + uno por parte del video); hay ${bs.length}`);
  const total = conCierre(bs).reduce((s, b) => s + palabrasDe(hablado(b)).length, 0);
  if (total < 40 || total > 66) e.push(`voz: ${total} palabras con el cierre; van de 40 a 66 para un video de 18 a 24 segundos con aire`);
  return e;
}

/** Duración (s) de un audio, leída por ffmpeg.
 * @param {any} file
 * @param {any} [bin]
 */
export function duracionAudio(file, bin = ffmpegBin()) {
  const err = spawnSync(bin, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr ?? '';
  const m = err.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}

/**
 * Voz respirada: un audio por bloque (gancho, paradas, cierre), recortado y unido con las pausas de PAUSAS.
 * Deja <base>.mp3, .palabras.json, .bloques.json, .srt y .vtt. Devuelve { mp3, srt, vtt, palabras, bloques, seconds,
 * voz } o null si edge-tts o ffmpeg fallan (el video sale igual, con música sola).
 * @param {any} bloques
 * @param {any} quien
 * @param {any} base
 * @param {Record<string, any>} opts
 */
export function generarVozBloques(bloques, quien, base, { run = execFileSync, bin = ffmpegBin(), dur = duracionAudio, perfil = PERFIL_APROBADO, semilla = base, golpe = false, duo = false } = {}) {
  mkdirSync(base.replace(/\/[^/]+$/, ''), { recursive: true });
  const voz = VOCES[quien] ?? VOCES.elena;
  const partes = [];
  writeFileSync(`${base}.ssml`, ssmlDe(bloques, voz, perfil));
  try {
    segmentosDe(bloques, { perfil, semilla, golpe, duo: duo ? otraVoz(quien) : null }).forEach((sg, i) => {
      run(PYTHON, ['scripts/social/voz_palabras.py', sg.quien ? VOCES[sg.quien] : voz, sg.rate, `${base}-s${i}`, sg.texto, sg.pitch, sg.volume], { stdio: ['ignore', 'ignore', 'inherit'] });
      partes.push({ mp3: `${base}-s${i}.mp3`, palabras: puntuar(JSON.parse(readFileSync(`${base}-s${i}.palabras.json`, 'utf8')), sg.texto), dur: dur(`${base}-s${i}.mp3`, bin), bloque: sg.bloque, pausa: sg.pausa });
    });
  } catch (err) {
    console.warn(`Sin voz (edge-tts: ${err.message.split('\n')[0]}); el video sale con música sola.`);
    return null;
  }
  if (partes.some((p) => !p.palabras.length)) return null;
  return unirYGuardar(partes, base, voz, { run, bin });
}

/** Une los audios de cada segmento con sus pausas y deja <base>.mp3, .palabras.json, .bloques.json, .srt y .vtt.
 * @param {any} partes
 * @param {any} base
 * @param {any} voz
 * @param {Record<string, any>} opts
 */
export function unirYGuardar(partes, base, voz, { run = execFileSync, bin = ffmpegBin() } = {}) {
  const u = unirBloques(partes);
  const filtro = u.recortes.map((r, i) => `[${i}:a]atrim=start=${r.desde}:end=${r.hasta},asetpts=PTS-STARTPTS${r.relleno ? `,apad=pad_dur=${r.relleno}` : ''}[b${i}]`);
  filtro.push(`${u.recortes.map((_, i) => `[b${i}]`).join('')}concat=n=${u.recortes.length}:v=0:a=1[voz]`);
  try {
    run(bin, ['-hide_banner', '-loglevel', 'error', '-y', ...partes.flatMap((/** @type {any} */ p) => ['-i', p.mp3]), '-filter_complex', filtro.join(';'), '-map', '[voz]', '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '160k', `${base}.mp3`], { stdio: ['ignore', 'ignore', 'inherit'] });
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

/**
 * @param {any} t
 */
const ts = (t) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (/** @type {any} */ n, k = 2) => String(n).padStart(k, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/**
 * Agrupa las palabras en frases cortas para leer de un vistazo (hasta `max` palabras, corta en puntuación).
 * Cada frase: { desde, hasta, palabras: [{ w, t0, t1 }] }. La usan el .srt y los subtítulos activos de Remotion.
 * @param {any} palabras
 * @param {any} [max]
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

/** SRT desde las palabras (una frase por subtítulo).
 * @param {any} palabras
 */
export const srtDePalabras = (palabras) =>
  frases(palabras)
    .map((f, i) => [i + 1, `${ts(f.desde)} --> ${ts(f.hasta)}`, f.palabras.map((p) => p.w).join(' ')].join('\n'))
    .join('\n\n');

/**
 * Genera <base>.mp3, <base>.palabras.json, <base>.srt y <base>.vtt. Devuelve { mp3, srt, vtt, palabras, seconds, voz }
 * o null si edge-tts no anda. Primero con marcas por palabra (voz_palabras.py); si falla, la CLI de edge-tts (sin
 * palabras: el video sale con subtítulos por frase).
 * @param {any} texto
 * @param {any} quien
 * @param {any} base
 * @param {any} [run]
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
