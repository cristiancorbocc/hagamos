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

const emojisDe = (t) => t.match(EMOJI) ?? [];

/**
 * Gancho (dueño, 06/12/2026): de 0 a 3 s, una tensión, un dato contraintuitivo o un problema real del porteño, en 12
 * palabras como máximo. Prohibido abrir con un título descriptivo ("San Telmo de 5 a 9", "Un domingo en Palermo").
 */
export const GANCHO_DESCRIPTIVO = [
  /^(?:[A-ZÁÉÍÓÚÑ][\p{L}]+[\s,]+){1,3}(?:de|en|entre)\s+(?:\d|(?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?![\p{L}]))/u,
  /^(?:un|una|el|este)\s+(?:d[ií]a|tarde|noche|ma[nñ]ana|finde|fin de semana|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s+(?:en|por)\s/iu,
  /^(?:\d+|tres|cuatro|cinco)\s+(?:paradas|lugares|planes|bares|caf[eé]s)\s+(?:en|de|para)\s/iu,
];
// Bordes de palabra con letras acentuadas (\b de JavaScript no reconoce "dejá" como palabra).
const TENSION = /(?<![\p{L}])(?:si|no|nunca|nadie|siempre|dej[aá]|evit\p{L}*|filas?|perd\p{L}*|antes de|despu[eé]s de|sin|mientras|en vez|todos|error|te com[eé]s|cansad\p{L}*|harto|otra vez|lo mismo|mism[oa]s?|pero|ni|menos|casi nadie|otro barrio)(?![\p{L}])|[?¿:;]/iu;
export function ganchoProblems(t) {
  if (!t) return [];
  const e = [];
  const n = t.trim().split(/\s+/).length;
  if (n > 12) e.push(`gancho de ${n} palabras: máximo 12`);
  if (GANCHO_DESCRIPTIVO.some((r) => r.test(t.trim()))) e.push(`gancho descriptivo ("${t.slice(0, 40)}"): abrí con una tensión, un dato contraintuitivo o un problema real del porteño`);
  else if (!TENSION.test(t)) e.push(`gancho sin tensión ("${t.slice(0, 40)}"): problema real, contraste o dato que no se espera`);
  return e;
}

/** Problemas de un texto suelto. `pantalla`: texto que va sobre la imagen o en la voz (más estricto). */
export function textoProblems(t, { pantalla = false } = {}) {
  if (!t || typeof t !== 'string') return [];
  const p = [];
  const negra = t.match(NEGRA);
  if (negra) p.push(`palabra de folleto "${negra[0]}" (lista negra del manual de voz)`);
  else if (UNICO_RELLENO.test(t)) p.push(`"único" como adjetivo de relleno: contá el dato que lo hace distinto`);
  if (EXCLAMACION.test(t)) p.push(`signos de exclamación: el tono editorial no grita ("${t.slice(0, 40)}…")`);
  const em = emojisDe(t);
  const inf = em.filter((e) => EMOJIS_INFANTILES.includes(e));
  if (inf.length) p.push(`emojis infantiles o de festejo: ${[...new Set(inf)].join(' ')}`);
  if (em.length > (pantalla ? 0 : MAX_EMOJIS)) p.push(pantalla ? 'sin emojis en pantalla ni en la voz' : `más de ${MAX_EMOJIS} emojis en un texto (${em.length})`);
  if (pantalla && MAYUSCULAS.test(t)) p.push(`mayúsculas sostenidas ("${t.match(MAYUSCULAS)[0]}"); solo GRATIS va en mayúsculas`);
  return p;
}

/** Textos de una publicación: { pantalla: [...], caption: [...], ganchos: [...] }. */
export function textosDe(post) {
  const slides = post.slides ?? [];
  const g = post.remotion;
  const pantalla = [
    ...slides.flatMap((s) => [s.title, s.subtitle, ...(s.lines ?? []), s.evitar, s.porque]),
    ...(g ? [g.gancho?.etiqueta, ...(g.gancho?.lineas ?? []), ...(g.gancho?.remate ?? []), ...(g.paradas ?? []).flatMap((p) => [p.antes, p.nombre, p.porque, p.evitar]), ...(g.datos ?? []), g.duelo?.pregunta, ...(g.cierre?.lineas ?? [])] : []),
    post.voz?.texto,
  ].filter(Boolean);
  const caption = [post.instagram?.caption, post.tiktok?.title, post.tiktok?.caption, post.youtube?.title, post.youtube?.description, post.facebook?.text].filter(Boolean);
  const cover = slides.find((s) => s.kind === 'cover')?.title;
  const ganchos = [cover, g ? [...(g.gancho?.lineas ?? [])].join(' ') : null, post.tiktok?.title].filter(Boolean);
  return { pantalla, caption, ganchos };
}

/** Todo lo que la publicación incumple del manual de voz. */
export function vozEditorialProblems(post) {
  const { pantalla, caption, ganchos } = textosDe(post);
  const e = [];
  for (const t of pantalla) e.push(...textoProblems(t, { pantalla: true }).map((x) => `pantalla/voz: ${x}`));
  for (const t of caption) e.push(...textoProblems(t).map((x) => `texto de la red: ${x}`));
  for (const t of ganchos) if (ARRANQUES_GASTADOS.some((r) => r.test(t.trim()))) e.push(`gancho gastado ("${t.slice(0, 30)}…"): abrí con curiosidad, contraste o pérdida`);
  // El gancho que se oye (o, sin voz, el de pantalla) se mide con la regla de tensión desde la voz respirada.
  if ((post.date ?? '') >= '2026-12-08') {
    const primero = post.voz?.bloques?.[0] ?? (post.remotion ? (post.remotion.gancho?.lineas ?? []).join(' ') : post.slides?.find((s) => s.kind === 'cover')?.title);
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
