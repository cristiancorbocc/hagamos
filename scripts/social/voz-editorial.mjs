// Control automático del manual de voz editorial (dueño, 06/12/2026: "nivel editorial adulto, curado, porteño").
// Reglas: .agents/brand-profile.md (sección "Voice — manual editorial"). Lo usa validate.mjs desde EDITORIAL_DESDE
// (formatos-editoriales.mjs) y sirve a mano para revisar un texto o la cola:
//   node scripts/social/voz-editorial.mjs 2026-12-08-3      → problemas de esa publicación
//   node scripts/social/voz-editorial.mjs --texto "¡Planazo imperdible!"
import { existsSync, readFileSync } from 'node:fs';

/** Palabras de folleto o de influencer: nunca (se suman a las de humanizer-editor). */
export const LISTA_NEGRA = [
  'imperdible',
  'm[aá]gic[oa]s?',
  '[uú]nic[oa]s? en (?:el mundo|su tipo)',
  'experiencias? [uú]nicas?',
  'joyas? ocultas?',
  'joyitas?',
  'rinc[oó]n(?:es)? secretos?',
  'planazos?',
  'plan perfecto',
  'enamorate',
  'te va a encantar',
  'sumergite',
  'incre[ií]bles?',
  'espectacular(?:es)?',
  'vibrantes?',
  'ic[oó]nic[oa]s?',
  'inolvidables?',
  'propuesta gastron[oó]mica',
  'deleitar(?:te|se)?',
  'para toda la familia',
  'no te lo pod[eé]s perder',
  's[ií] o s[ií]',
  'bomba',
  'flashe(?:ar|[aá]s)',
];
const NEGRA = new RegExp(`(?<![\\p{L}])(?:${LISTA_NEGRA.join('|')})(?![\\p{L}])`, 'iu');
/** "Único" suelto es casi siempre relleno; se permite solo como dato literal ("el único bar notable de Villa Real"). */
const UNICO_RELLENO = /(?<![\p{L}])[uú]nic[oa]s?(?![\p{L}])(?!\s+(?:bar|lugar|museo|cine|teatro|parque|caf[eé]|espacio|sitio|sala|feria|mercado)(?:\s+\p{L}+)?\s+(?:de|en|que|con|abierto))/iu;
/** Emojis infantiles o de festejo: tono de folleto o de cumpleaños. */
export const EMOJIS_INFANTILES = ['🦁', '🦖', '🦕', '🐘', '🐼', '🦄', '🚀', '🎉', '🎊', '🥳', '🤩', '😍', '🥰', '✨', '💥', '🔥', '🙌', '👀', '🤯', '💯', '😱', '🤪', '🎈', '🌈', '⭐', '🌟', '💫', '😎', '🤑', '👉', '👇'];
export const MAX_EMOJIS = 2;
const EMOJI = /\p{Extended_Pictographic}/gu;
const EXCLAMACION = /[!¡]/;
/** Arranques gastados (hook-writer): el gancho tiene que abrir una brecha, un contraste o una pérdida, no una plantilla. */
export const ARRANQUES_GASTADOS = [/^pov\b/i, /^\d+ (?:planes|cosas|lugares) (?:que|para)\b/i, /^cosas que\b/i, /^s[aá]bias que\b/i, /^hoy te (?:traemos|traigo)\b/i];
const MAYUSCULAS = /\b(?!GRATIS\b)[A-ZÁÉÍÓÚÑ]{5,}(?:\s+[A-ZÁÉÍÓÚÑ]{3,}){1,}/u;

/**
 * @param {any} t
 */
const emojisDe = (t) => t.match(EMOJI) ?? [];

/**
 * Gancho (dueño, 06/12/2026): de 0 a 3 s, una tensión, un dato contraintuitivo o un problema real del porteño.
 * Prohibido abrir con un título descriptivo ("San Telmo de 5 a 9", "Un domingo en Palermo"). Después de la v2: tiene
 * que dar ganas de salir, cortar la rutina o inspirar, con energía que sube; nunca una lista de atributos tipo folleto
 * ("Saavedra tiene lago, bicisenda y bodegón"). Ejemplos buenos del dueño: "¿Otra vez dando vueltas por Palermo sin
 * saber dónde caer? Mirá este plan." / "Si tu sábado viene igual que los últimos cuatro, cortá la rutina con esto."
 */
export const GANCHO_DESCRIPTIVO = [
  /^(?:[A-ZÁÉÍÓÚÑ][\p{L}]+[\s,]+){1,3}(?:de|en|entre)\s+(?:\d|(?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?![\p{L}]))/u,
  /^(?:un|una|el|este)\s+(?:d[ií]a|tarde|noche|ma[nñ]ana|finde|fin de semana|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s+(?:en|por)\s/iu,
  /^(?:\d+|tres|cuatro|cinco)\s+(?:paradas|lugares|planes|bares|caf[eé]s)\s+(?:en|de|para)\s(?![^.?!]*(?:sentir|cortar|cortá|salir|viaje)(?![\p{L}]))/iu,
];
/** Enumeración de folleto: "tiene lago, bicisenda y bodegón", "con terraza, música y tragos". */
export const ENUMERACION_FOLLETO = /(?<![\p{L}])(?:tiene|tienen|hay|con|ofrece)\s+[^.?!,]{2,30},\s*[^.?!,]{2,30}\s+y\s+[^.?!,]{2,30}/iu;
// Bordes de palabra con letras acentuadas (\b de JavaScript no reconoce "dejá" como palabra).
const TENSION = /(?<![\p{L}])(?:si|no|nunca|nadie|siempre|dej[aá]|evit\p{L}*|filas?|perd\p{L}*|antes de|despu[eé]s de|sin|mientras|en vez|todos|error|te com[eé]s|cansad\p{L}*|harto|otra vez|lo mismo|mism[oa]s?|pero|ni|menos|casi nadie|otro barrio)(?![\p{L}])|[?¿:;]/iu;
/** Motivación: ganas de salir, cortar la rutina o inspiración (verbos de acción en voseo, viaje, rutina). */
const MOTIVACION_OBLIGATORIA = false;
const MOTIVACION = /(?<![\p{L}])(?:rutina|igual|otra vez|cort[aá]|mir[aá]|sal[ií]|and[aá]|ven[ií]|prob[aá]|cambi[aá]|animate|dale|ganas|viaje|te fuiste|escapate|plan|sorprend\p{L}*|distint[oa]|nuev[oa])(?![\p{L}])/iu;
/**
 * @param {any} t
 * @param {Record<string, any>} opts
 */
export function ganchoProblems(t, { max = 14 } = {}) {
  if (!t) return [];
  t = String(t).replace(/\*/g, '');
  const e = [];
  const n = t.trim().split(/\s+/).length;
  if (n > max) e.push(`gancho de ${n} palabras: máximo ${max}`);
  if (GANCHO_DESCRIPTIVO.some((r) => r.test(t.trim()))) e.push(`gancho descriptivo ("${t.slice(0, 40)}"): abrí con una tensión, un dato contraintuitivo o un problema real del porteño`);
  else if (ENUMERACION_FOLLETO.test(t)) e.push(`gancho de folleto ("${t.slice(0, 40)}"): no enumeres atributos; dale ganas de salir o de cortar la rutina`);
  else if (!TENSION.test(t)) e.push(`gancho sin tensión ("${t.slice(0, 40)}"): problema real, contraste o dato que no se espera`);
  // Hasta el 08/12 se exigían palabras de "motivación" (otra vez, cortá, mirá, rutina): volvían todos los ganchos
  // iguales y delataban la plantilla (sello-humano.mjs). Ahora alcanza con la tensión.
  else if (MOTIVACION_OBLIGATORIA && !MOTIVACION.test(t)) e.push(`gancho sin motivación ("${t.slice(0, 40)}"): que dé ganas de salir, cortar la rutina o inspire ("mirá", "cortá", "otra vez", "rutina")`);
  return e;
}

/** Problemas de un texto suelto. `pantalla`: texto que va sobre la imagen o en la voz (más estricto).
 * @param {any} t
 * @param {Record<string, any>} opts
 */
export function textoProblems(t, { pantalla = false, voz = false } = {}) {
  if (!t || typeof t !== 'string') return [];
  t = t.replace(/\*/g, '');
  const p = [];
  const negra = t.match(NEGRA);
  if (negra) p.push(`palabra de folleto "${negra[0]}" (lista negra del manual de voz)`);
  else if (UNICO_RELLENO.test(t)) p.push(`"único" como adjetivo de relleno: contá el dato que lo hace distinto`);
  // En la voz se permite una exclamación suave por pieza (dueño, 06/12: "exclamaciones suaves"); en pantalla, nunca.
  if (!voz && EXCLAMACION.test(t)) p.push(`signos de exclamación: el tono editorial no grita ("${t.slice(0, 40)}…")`);
  const em = emojisDe(t);
  const inf = em.filter((/** @type {any} */ e) => EMOJIS_INFANTILES.includes(e));
  if (inf.length) p.push(`emojis infantiles o de festejo: ${[...new Set(inf)].join(' ')}`);
  if (em.length > (pantalla ? 0 : MAX_EMOJIS)) p.push(pantalla ? 'sin emojis en pantalla ni en la voz' : `más de ${MAX_EMOJIS} emojis en un texto (${em.length})`);
  if (pantalla && MAYUSCULAS.test(t)) p.push(`mayúsculas sostenidas ("${t.match(MAYUSCULAS)[0]}"); solo GRATIS va en mayúsculas`);
  return p;
}

/** Textos de una publicación: { pantalla: [...], caption: [...], ganchos: [...] }.
 * @param {Post} post
 */
export function textosDe(post) {
  const slides = post.slides ?? [];
  const g = post.remotion;
  const pantalla = [
    ...slides.flatMap((/** @type {any} */ s) => [s.title, s.subtitle, ...(s.lines ?? []), s.evitar, s.porque]),
    ...(g ? [g.gancho?.etiqueta, ...(g.gancho?.lineas ?? []), ...(g.gancho?.remate ?? []), ...(g.paradas ?? []).flatMap((/** @type {any} */ p) => [p.antes, p.nombre, p.porque, p.evitar]), ...(g.datos ?? []), g.duelo?.pregunta, ...(g.cierre?.lineas ?? [])] : []),
    post.voz?.texto,
  ].filter(Boolean);
  const caption = [post.instagram?.caption, post.tiktok?.title, post.tiktok?.caption, post.youtube?.title, post.youtube?.description, post.facebook?.text].filter(Boolean);
  const cover = slides.find((/** @type {any} */ s) => s.kind === 'cover')?.title;
  const ganchos = [cover, g ? [...(g.gancho?.lineas ?? [])].join(' ') : null, post.tiktok?.title].filter(Boolean);
  return { pantalla, caption, ganchos };
}

/** Todo lo que la publicación incumple del manual de voz.
 * @param {Post} post
 */
export function vozEditorialProblems(post) {
  const { pantalla, caption, ganchos } = textosDe(post);
  const e = [];
  for (const t of pantalla) e.push(...textoProblems(t, { pantalla: true }).map((x) => `pantalla/voz: ${x}`));
  const bloquesVoz = post.voz?.bloques ?? [];
  for (const t of bloquesVoz) e.push(...textoProblems(t, { pantalla: true, voz: true }).map((x) => `voz: ${x}`));
  const exclamaciones = bloquesVoz.join(' ').match(/!/g)?.length ?? 0;
  if (exclamaciones > 1) e.push(`voz: ${exclamaciones} exclamaciones; una suave por pieza como máximo`);
  for (const t of caption) e.push(...textoProblems(t).map((x) => `texto de la red: ${x}`));
  for (const t of ganchos) if (ARRANQUES_GASTADOS.some((r) => r.test(t.trim()))) e.push(`gancho gastado ("${t.slice(0, 30)}…"): abrí con curiosidad, contraste o pérdida`);
  // El gancho que se oye (o, sin voz, el de pantalla) se mide con la regla de tensión desde la voz respirada.
  if ((post.date ?? '') >= '2026-12-08') {
    const primero = post.voz?.bloques?.[0] ?? (post.remotion ? (post.remotion.gancho?.lineas ?? []).join(' ') : post.slides?.find((/** @type {any} */ s) => s.kind === 'cover')?.title);
    e.push(...ganchoProblems(primero).map((x) => `gancho: ${x}`));
  }
  return [...new Set(e)];
}

if (process.argv[1]?.endsWith('voz-editorial.mjs')) {
  const i = process.argv.indexOf('--texto');
  if (i > 0) {
    const p = textoProblems(process.argv[i + 1], { pantalla: true });
    console.log(p.length ? p.map((x) => `- ${x}`).join('\n') : 'ok');
    process.exit(p.length ? 1 : 0);
  }
  const stem = process.argv[2];
  const f = `content/social/cola/${stem}.json`;
  if (!stem || !existsSync(f)) throw new Error('Uso: node scripts/social/voz-editorial.mjs <AAAA-MM-DD[-N]> | --texto "..."');
  const p = vozEditorialProblems(JSON.parse(readFileSync(f, 'utf8')));
  console.log(p.length ? p.map((x) => `- ${x}`).join('\n') : 'ok: cumple el manual de voz');
  process.exit(p.length ? 1 : 0);
}
