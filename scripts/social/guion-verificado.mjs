// Guion verificado (dueño, 06/12/2026, después de la v2: "el guion dijo lago del Parque Saavedra y no tiene lago").
// Dos controles que usa validate.mjs desde GUION_VERIFICADO_DESDE:
//  1. Verdad por lugar: cada atributo físico o de oferta que dice la voz o la tarjeta de una parada (lago, terraza,
//     bicisenda, milonga, vista…) tiene que estar en la ficha del sitio de ESE lugar (src/places/places.ts "why" y
//     src/places/details.ts "about"/"tip"). Si la ficha no tiene fuente ("source") ni fecha de verificación
//     ("verified"), no se le puede afirmar ningún atributo: la parada se cambia o se verifica primero.
//  2. Voz ≠ placa: la tarjeta muestra el dato duro (hora y lugar) y la voz cuenta el porqué con sus palabras. La voz no
//     lee el "antes" de la tarjeta, no dice la hora y no repite el "porque".
//   node scripts/social/guion-verificado.mjs <AAAA-MM-DD[-N]|archivo.json>
import { existsSync, readFileSync } from 'node:fs';

export const GUION_VERIFICADO_DESDE = '2026-12-08';

/**
 * @param {any} t
 */
const norm = (t) => String(t ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\*/g, '').toLowerCase();

/**
 * Atributos que no se pueden decir sin respaldo en la ficha: [nombre, regex sobre texto sin tildes].
 * Son los que inventa un guionista apurado (lagos, vistas, terrazas) y los que definen el plan (milonga, función).
 */
export const ATRIBUTOS = [
  ['lago', /\blag(?:o|os|una|unas)\b/],
  ['río', /\brio\b|\bcostanera\b/],
  ['vista', /\bvistas?\b|\bpanoramic/],
  ['terraza', /\bterrazas?\b|\brooftop\b/],
  ['jardín', /\bjardin(?:es)?\b/],
  ['patio', /\bpatios?\b/],
  ['fuente', /\bfuentes? de agua\b|\bfuente\b(?! de| oficial)/],
  ['mirador', /\bmirador(?:es)?\b/],
  ['pileta', /\bpiletas?\b|\bpiscinas?\b/],
  ['bicisenda', /\bbicisendas?\b|\bciclovias?\b/],
  ['pista', /\bpistas?\b/],
  ['cancha', /\bcanchas?\b/],
  ['glorieta', /\bglorietas?\b/],
  ['playa', /\bplayas?\b/],
  ['barranca', /\bbarrancas?\b/],
  ['muelle', /\bmuelles?\b/],
  ['milonga', /\bmilongas?\b|\btango\b/],
  ['cine', /\bcines?\b|\bpeliculas?\b/],
  ['teatro', /\bteatros?\b|\bfuncion(?:es)?\b|\bobras?\b/],
  ['música en vivo', /\ben vivo\b|\bbandas?\b|\bshows?\b/],
  ['parrilla', /\bparrillas?\b|\basado\b/],
  ['pastas', /\bpastas?\b|\bnoquis?\b|\bravioles\b/],
  ['pizza', /\bpizzas?\b|\bfugazzetas?\b/],
  ['cerveza', /\bcervezas?\b|\bbirras?\b|\bchoperas?\b/],
  ['vermut', /\bvermut\b|\bvermu\b/],
  ['cóctel', /\bcoctel(?:es)?\b|\btragos?\b/],
  ['café de especialidad', /\bespecialidad\b|\btostad\w*\b/],
  ['librería', /\blibrerias?\b|\blibros\b/],
  ['proveeduría', /\bproveeduria\b/],
  ['historia', /\bhistori\w+\b|\bantigu[oa]s?\b|\bviej[oa]s?\b|\bsiglo\b/],
  ['casero', /\bcaser[oa]s?\b|\bcomo en casa\b/],
  ['gratis', /\bgratis\b|\bgratuit[oa]s?\b|\bentrada libre\b/],
  ['árboles', /\barboles\b|\barbolad[oa]\b|\bverde\b/],
  ['picnic', /\bpicnic\b/],
  ['calesita', /\bcalesitas?\b/],
  ['juegos', /\bjuegos\b|\bhamacas?\b|\btobogan\w*\b/],
];

/** Fichas del sitio: { [id]: { texto, fuente, verificado } } (texto = why + about + tip, sin tildes).
 * @param {Record<string, any>} opts
 */
export function fichas({ places = 'src/places/places.ts', details = 'src/places/details.ts' } = {}) {
  const out = {};
  if (existsSync(places)) {
    for (const m of readFileSync(places, 'utf8').matchAll(/\{\s*id: '([\w-]+)', name: '((?:[^'\\]|\\.)*)'(.*)\}/g)) {
      const why = m[3].match(/why: '((?:[^'\\]|\\.)*)'/)?.[1] ?? '';
      out[m[1]] = { nombre: m[2], texto: norm(why), fuente: null, verificado: m[3].match(/verified: '([\d-]+)'/)?.[1] ?? null };
    }
  }
  if (existsSync(details)) {
    const src = readFileSync(details, 'utf8').replace(/\r\n/g, '\n');
    for (const m of src.matchAll(/^ {2}'?([\w-]+)'?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
      const campo = (/** @type {any} */ k) => m[2].match(new RegExp(`${k}: '((?:[^'\\\\]|\\\\.)*)'`))?.[1] ?? '';
      const f = (out[m[1]] ??= { nombre: m[1], texto: '', fuente: null, verificado: null });
      f.texto += ` ${norm(campo('about'))} ${norm(campo('tip'))}`;
      f.fuente = campo('source') || f.fuente;
    }
  }
  return out;
}

let cache = null;
const fichasCache = () => (cache ??= fichas());

/**
 * @param {any} t
 */
const atributosDe = (t) => ATRIBUTOS.filter(([, re]) => re.test(norm(t))).map(([n]) => n);

/** Atributos que la pieza afirma de cada parada sin respaldo en la ficha del sitio.
 * @param {Post} post
 * @param {any} [fs]
 */
export function factualProblems(post, fs = fichasCache()) {
  if ((post?.date ?? '') < GUION_VERIFICADO_DESDE || !post?.remotion?.paradas) return [];
  const e = [];
  const bloques = post.voz?.bloques ?? [];
  post.remotion.paradas.forEach((/** @type {any} */ p, /** @type {any} */ i) => {
    const dicho = [bloques[i + 1], p.porque, p.evitar].filter(Boolean).join(' ');
    if (!p.lugar) return e.push(`parada ${i + 1} (${p.nombre}): sin "lugar" no se puede verificar qué se dice; usá un lugar del sitio`);
    const f = fs[p.lugar];
    if (!f) return e.push(`parada ${i + 1}: "${p.lugar}" no está en src/places`);
    const dichos = atributosDe(dicho);
    if (dichos.length && !f.fuente && !f.verificado) return e.push(`parada ${i + 1} (${p.lugar}): la ficha no tiene fuente ni fecha de verificación; no se le pueden afirmar atributos (${dichos.join(', ')})`);
    for (const a of dichos) {
      const re = ATRIBUTOS.find(([n]) => n === a)[1];
      if (!re.test(f.texto)) e.push(`parada ${i + 1} (${p.lugar}): dice "${a}" y la ficha del sitio no lo dice; contá solo lo verificado`);
    }
  });
  // El gancho solo puede prometer lo que alguna parada tiene de verdad.
  const enGancho = atributosDe(bloques[0] ?? '');
  const todas = post.remotion.paradas.map((/** @type {any} */ p) => fs[p.lugar]?.texto ?? '').join(' ');
  for (const a of enGancho) if (!ATRIBUTOS.find(([n]) => n === a)[1].test(todas)) e.push(`gancho: promete "${a}" y ninguna parada lo tiene en su ficha`);
  return e;
}

const VACIAS = new Set('para como entre sobre desde hasta donde cuando porque pero esta este esto estos estas tiene tienen hace cada todo toda todos todas mucho mucha muy mas menos solo tambien despues antes'.split(' '));
/**
 * @param {any} t
 */
const contenido = (t) => new Set(norm(t).split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 4 && !VACIAS.has(w)));
const HORA_DICHA = /\ba las (?:\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b|\b\d{1,2}(?::\d{2})?\s*(?:h|hs|horas)\b/;

/** La voz no lee la tarjeta: ni el "antes", ni la hora, ni el "porque".
 * @param {Post} post
 */
export function vozVsPlacaProblems(post) {
  if ((post?.date ?? '') < GUION_VERIFICADO_DESDE || !post?.remotion?.paradas || !Array.isArray(post.voz?.bloques)) return [];
  const e = [];
  post.remotion.paradas.forEach((/** @type {any} */ p, /** @type {any} */ i) => {
    const v = norm(post.voz.bloques[i + 1]);
    if (!v) return;
    const antes = norm(p.antes).trim();
    if (antes.split(/\s+/).length >= 2 && v.includes(antes)) e.push(`voz.bloques[${i + 1}] lee la tarjeta ("${p.antes}"): la placa muestra el dato, la voz cuenta el porqué`);
    if (HORA_DICHA.test(v)) e.push(`voz.bloques[${i + 1}] dice la hora: la hora va solo en la placa`);
    const pq = contenido(p.porque);
    const comunes = [...pq].filter((w) => contenido(v).has(w));
    if (pq.size && comunes.length / pq.size >= 0.5) e.push(`voz.bloques[${i + 1}] repite el texto de la tarjeta (${comunes.join(', ')}): decilo con otras palabras`);
  });
  return e;
}

if (process.argv[1]?.endsWith('guion-verificado.mjs')) {
  const a = process.argv[2];
  const f = a?.endsWith('.json') ? a : `content/social/cola/${a}.json`;
  if (!a || !existsSync(f)) throw new Error('Uso: node scripts/social/guion-verificado.mjs <AAAA-MM-DD[-N]|archivo.json>');
  const post = JSON.parse(readFileSync(f, 'utf8'));
  const p = [...factualProblems(post), ...vozVsPlacaProblems(post)];
  console.log(p.length ? p.map((x) => `- ${x}`).join('\n') : 'ok: todo lo que dice está en la ficha y la voz no lee la placa');
  process.exit(p.length ? 1 : 0);
}
