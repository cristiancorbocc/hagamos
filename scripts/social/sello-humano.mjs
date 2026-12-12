// Sello humano (dueño, 08/12/2026): "no quiero que sea repetitivo y quiero que no quede en evidencia que es una IA
// quien está haciendo absolutamente todo".
//
// Causa raíz: el control del gancho exigía palabras de "motivación" ("otra vez", "cortá", "mirá", "rutina") y los
// ejemplos del dueño se copiaron como plantilla. Resultado: 7 de 8 ganchos del 08 y 09/12 arrancaban con
// "¿Otra vez…? Cortá la rutina" o "¡¿…?!". Un humano no escribe así: varía cómo abre, cómo cierra y el largo.
//
// Desde REGLAS_NUEVAS_DESDE (fecha y hora del turno) validate.mjs frena:
// 1. Muletillas del gancho (MULETILLAS): cada una, una vez por día y 2 en 7 días como máximo. "¡¿" nunca.
// 2. Arranque del gancho (dos primeras palabras) repetido el mismo día o en los 3 turnos anteriores.
// 3. El golpe abre con "¿" o "¡" (estándar del 06/12, voz.mjs), pero alternando: hasta 4 preguntas por día y "¡¿"
//    una sola vez por día (es el golpe más fuerte y, repetido, el que más delata la plantilla).
// 4. El mismo cierre (último bloque de la voz) dos veces el mismo día; "¿cuál elegís?" una vez por día.
// 5. Marcas de texto de IA (MARCAS_IA) en pantalla, voz o textos de las redes.
// 6. Locución repetida (dueño, 09/12/2026: se saca la vigencia de 7 días "si podemos asegurar que los recursos en redes
//    sociales no se van a reutilizar rápidamente"): la voz (sin el cierre, que rota a propósito) no puede repetir la
//    mitad o más de sus frases de tres palabras con la de otra pieza de los 45 días anteriores. Medido el 09/12 en la
//    cola: el par más parecido compartía el 26 % (dos micro-itinerarios con el mismo molde), el resto menos del 10 %.
import { colaOrdenada } from './formatos-editoriales.mjs';
import { norm } from './variedad.mjs';

/** Fecha y hora (Buenos Aires) del primer turno con las reglas del 08/12: la próxima publicación después del pedido. */
export const REGLAS_NUEVAS_DESDE = '2026-12-08T15:30';
/**
 * @param {Post} post
 * @param {any} [desde]
 */
export const rigeDesde = (post, desde = REGLAS_NUEVAS_DESDE) => Boolean(post?.date) && `${post.date}T${post.publishAt ?? '23:59'}` >= desde;

/** [id, expresión]: muletillas que delatan plantilla si se repiten. */
export const MULETILLAS = [
  ['otra vez', /(?<!\p{L})otra vez(?!\p{L})/iu],
  ['cortá la rutina', /(?<!\p{L})cort[aá] (?:la|con la) (?:rutina|semana|tarde)(?!\p{L})/iu],
  ['rutina', /(?<!\p{L})rutina(?!\p{L})/iu],
  ['mirá', /(?<!\p{L})mir[aá](?: esto| estos| estas)?(?!\p{L})/iu],
  ['lo mismo', /(?<!\p{L})(?:lo mismo|el mismo|la misma|los mismos|las mismas)(?!\p{L})/iu],
  ['sin plan', /(?<!\p{L})sin plan(?!\p{L})/iu],
  ['guardalo', /(?<!\p{L})guard[aá]lo(?!\p{L})/iu],
  ['no termines', /(?<!\p{L})no termines(?!\p{L})/iu],
];
export const MULETILLA_MAX_DIA = 1;
export const MULETILLA_MAX_SEMANA = 2;
export const MAX_PREGUNTAS_DIA = 4;
export const MAX_DOBLE_SIGNO_DIA = 1;
const DOBLE = /¡¿|\?!/u;

/** Locución repetida (regla 6): desde cuándo, en cuántos días hacia atrás y desde qué parecido frena. */
export const LOCUCION_DESDE = '2026-12-09T12:30';
export const LOCUCION_DIAS = 45;
export const LOCUCION_PARECIDO = 0.5;
/** Voces muy cortas (menos frases de tres palabras que esto) no se comparan: el parecido no dice nada. */
const LOCUCION_MIN_FRASES = 6;
/** La voz sin el último bloque (el cierre rota a propósito entre un puñado de opciones).
 * @param {any} p
 */
export const locucionDe = (p) => (p?.voz?.bloques ?? []).slice(0, -1).join(' ');
/**
 * @param {any} t
 */
const frases3 = (t) => {
  const w = norm(t).split(/\s+/).filter(Boolean);
  const s = new Set();
  for (let i = 0; i + 2 < w.length; i++) s.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
  return s;
};
/** Parte de las frases de tres palabras de la voz más corta que también están en la otra (0 a 1).
 * @param {any} a
 * @param {any} b
 */
export function parecidoLocucion(a, b) {
  const A = frases3(a);
  const B = frases3(b);
  if (A.size < LOCUCION_MIN_FRASES || B.size < LOCUCION_MIN_FRASES) return 0;
  let comunes = 0;
  for (const x of A) if (B.has(x)) comunes++;
  return comunes / Math.min(A.size, B.size);
}

/** [expresión, qué delata]: giros típicos de texto generado. */
export const MARCAS_IA = [
  [/—/u, 'raya larga (—): en redes se escribe con punto, coma o dos puntos'],
  [/(?<!\p{L})no es (?:solo|s[oó]lo|s[oó]lamente|un[ao]? simple)(?!\p{L})/iu, '"no es solo…, es…"'],
  [/(?<!\p{L})en el coraz[oó]n de(?!\p{L})/iu, '"en el corazón de"'],
  [/(?<!\p{L})(?:descubr[ií]|explor[aá]|viv[ií] la experiencia)(?!\p{L})/iu, '"descubrí / explorá" (verbo de folleto)'],
  [/(?<!\p{L})(?:secreto mejor guardado|viaje en el tiempo|a otro nivel|no te vas a arrepentir|te invitamos|ideal para|sin dudas?|y lo mejor|el combo perfecto|vale cada)(?!\p{L})/iu, 'frase hecha'],
  [/(?<!\p{L})(?:¿listo|¿lista|¿listos|¿preparad[oa]s?)(?!\p{L})/iu, '"¿listo para…?"'],
];

/** Pedidos explícitos de interacción con respuesta armada (auditoría RED-38, 12/12/2026): Meta los trata como carnada y baja el
 * alcance. Rigen para las piezas desde PEDIDOS_DESDE (las anteriores ya salieron). Una pregunta abierta real ("¿cuál falta?") o ninguna. */
export const PEDIDOS_DESDE = '2026-12-12T00:00';
export const PEDIDOS_DE_COMENTARIO = [
  [/(?<!\p{L})(?:dej[aá] tu letra|coment[aá] (?:a|b|1|2|la letra|tu letra|tu respuesta|tu elecci[oó]n|con (?:a|b|1|2)|(?:a|1) o (?:b|2)|abajo|ac[aá])|escrib[ií] (?:a|b|1|2) (?:o|en|abajo)|(?:a|1) o (?:b|2) en (?:los )?comentarios|dec[ií]nos? (?:a|b|1|2|cu[aá]l) en (?:los )?comentarios|contest[aá] (?:en|con) (?:los )?comentarios)(?!\p{L})/iu, 'pedido explícito de comentario ("dejá tu letra", "comentá A o B"): Meta lo castiga como carnada de interacción; usá una pregunta abierta real o ninguna'],
];

/** El gancho que se oye (o se lee primero).
 * @param {any} p
 */
export const ganchoDePieza = (p) =>
  p.voz?.bloques?.[0] ?? (p.remotion ? [...(p.remotion.gancho?.lineas ?? [])].join(' ') : p.slides?.find((/** @type {any} */ s) => s.kind === 'cover')?.title) ?? '';
/** El cierre que se oye (o la placa de cierre).
 * @param {any} p
 */
export const cierreDePieza = (p) => p.voz?.bloques?.at(-1) ?? p.slides?.find((/** @type {any} */ s) => s.kind === 'closing')?.title ?? '';
/**
 * @param {any} p
 */
const textos = (p) =>
  [
    ...(p.voz?.bloques ?? []),
    ...(p.slides ?? []).flatMap((/** @type {any} */ s) => [s.title, s.subtitle, ...(s.lines ?? [])]),
    ...(p.remotion ? [...(p.remotion.gancho?.lineas ?? []), ...(p.remotion.cierre?.lineas ?? [])] : []),
    p.instagram?.caption,
    p.tiktok?.title,
    p.tiktok?.caption,
    p.youtube?.title,
    p.youtube?.description,
    p.facebook?.text,
    p.threads?.text,
  ]
    .filter((t) => typeof t === 'string')
    .map((t) => t.replace(/\*/g, ''));

/**
 * @param {any} fecha
 * @param {any} n
 */
const sumarDias = (fecha, n) => new Date(Date.parse(`${fecha}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/**
 * @param {any} t
 */
const arranque = (t) => norm(t).split(' ').slice(0, 2).join(' ');
/**
 * @param {any} p
 */
const clave = (p) => `${p.date} ${p.publishAt}`;

/** Problemas de sello humano de una pieza frente al resto de la cola (`cola`: [{ stem, post }]).
 * @param {Post} post
 * @param {any} stem
 * @param {any} [cola]
 */
export function selloHumanoProblems(post, stem, cola = colaOrdenada()) {
  if (!rigeDesde(post)) return [];
  const e = [];
  if (`${post.date}T${post.publishAt ?? '23:59'}` >= PEDIDOS_DESDE) for (const t of textos(post)) for (const [re, que] of PEDIDOS_DE_COMENTARIO) if (re.test(t)) e.push(`sello humano: ${que} en "${t.slice(0, 50)}"`);
  for (const t of textos(post)) for (const [re, que] of MARCAS_IA) if (re.test(t)) e.push(`sello humano: ${que} en "${t.slice(0, 50)}": suena a texto generado; escribilo como lo diría una persona`);

  const otras = cola.filter((/** @type {any} */ x) => x.stem !== stem && !x.post.borrado);
  const delDia = otras.filter((/** @type {any} */ x) => x.post.date === post.date);
  const semana = otras.filter((/** @type {any} */ x) => x.post.date > sumarDias(post.date, -7) && x.post.date <= post.date);
  const g = ganchoDePieza(post);

  for (const [id, re] of MULETILLAS) {
    if (!re.test(g)) continue;
    const dia = delDia.filter((/** @type {any} */ x) => re.test(ganchoDePieza(x.post)));
    const sem = semana.filter((/** @type {any} */ x) => re.test(ganchoDePieza(x.post)));
    if (dia.length >= MULETILLA_MAX_DIA) e.push(`sello humano: el gancho repite "${id}" el mismo día (${dia.map((/** @type {any} */ x) => x.stem).join(', ')}); cambiá la forma de abrir`);
    else if (sem.length >= MULETILLA_MAX_SEMANA) e.push(`sello humano: "${id}" ya abrió ${sem.length} ganchos en 7 días (${sem.map((/** @type {any} */ x) => x.stem).join(', ')}); se nota la plantilla`);
  }

  const a = arranque(g);
  if (a) {
    const previos = otras.filter((/** @type {any} */ x) => clave(x.post) < clave(post)).slice(-3);
    const igual = [...new Set([...delDia, ...previos])].filter((x) => arranque(ganchoDePieza(x.post)) === a);
    if (igual.length) e.push(`sello humano: el gancho arranca igual ("${a}…") que ${igual.map((x) => x.stem).join(', ')}; variá la primera palabra`);
  }

  if (DOBLE.test(g)) {
    const dobles = delDia.filter((/** @type {any} */ x) => DOBLE.test(ganchoDePieza(x.post)));
    if (dobles.length >= MAX_DOBLE_SIGNO_DIA) e.push(`sello humano: "¡¿…?!" ya abre ${dobles.map((/** @type {any} */ x) => x.stem).join(', ')} ese día; usá una pregunta o una exclamación simple`);
  } else if (/^\s*¿/.test(g)) {
    const preguntas = delDia.filter((/** @type {any} */ x) => /^\s*¿/.test(ganchoDePieza(x.post)) && !DOBLE.test(ganchoDePieza(x.post)));
    if (preguntas.length >= MAX_PREGUNTAS_DIA) e.push(`sello humano: ya hay ${preguntas.length} ganchos con pregunta ese día; abrí con una exclamación sobre un dato ("¡Gardel descansa en Chacarita!")`);
  }

  const c = norm(cierreDePieza(post));
  if (c) {
    const mismo = delDia.filter((/** @type {any} */ x) => norm(cierreDePieza(x.post)) === c);
    if (mismo.length) e.push(`sello humano: mismo cierre que ${mismo.map((/** @type {any} */ x) => x.stem).join(', ')} ("${cierreDePieza(post).slice(0, 40)}"); cerrá distinto`);
    else if (/cual elegis/.test(c) && delDia.some((/** @type {any} */ x) => /cual elegis/.test(norm(cierreDePieza(x.post))))) e.push('sello humano: "¿cuál elegís?" ya cierra otra pieza ese día; usá otra pregunta o ninguna');
  }

  if (rigeDesde(post, LOCUCION_DESDE)) {
    const propia = locucionDe(post);
    const desde = sumarDias(post.date, -LOCUCION_DIAS);
    for (const x of otras) {
      if ((x.post.date ?? '') < desde || clave(x.post) >= clave(post)) continue;
      const p = parecidoLocucion(propia, locucionDe(x.post));
      if (p >= LOCUCION_PARECIDO) e.push(`sello humano: la locución repite la de ${x.stem} (${Math.round(p * 100)} % de sus frases); en ${LOCUCION_DIAS} días no se reutiliza un guion de voz: escribila de nuevo`);
    }
  }
  return [...new Set(e)];
}
