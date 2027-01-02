// Regla de oro (dueño, 02/01/2027): «como regla de oro, para que no me manden un warning más, necesito que no utilices nada de
// alcohol ni a que haga referencia al alcohol en las publicaciones». TikTok venía castigando la cuenta por mostrarlo.
// Vale para todas las redes y para todo lo que se ve, se lee o se escucha: textos, placas, voz, chips del video, fotos y lugares.
// Qué hace cada control:
//   - problemasDeAlcohol(post, stem): textos de la pieza, los lugares que nombra y el guion de su video. Lo usan validate.mjs
//     (no sale) y reemplazo.mjs (en su turno entra una reserva limpia). Así la hora se cumple igual.
//   - problemasDeAlcoholEnPieza(pieza, stem): guion, chips y fotos antes de armar el video (detalles.mjs).
//   - frasesDeAlcohol(texto): también la usan los pines de Pinterest, que se arman solos.
// Lo que ninguna regla ve (una copa al fondo de una foto) lo decide quien la mira en grande: por eso, desde MIRADA_DESDE, la pieza con
// fotos tiene que traer "sinAlcohol": qué se ve en los bordes y las mesas. Sin eso no se arma.
import { existsSync, readFileSync } from 'node:fs';

export const ALCOHOL_DESDE = '2027-01-02';
export const MIRADA_ALCOHOL_DESDE = '2027-01-04';
/** Lugares cuyo plan es tomar: no van en ninguna red (siguen en el sitio). */
export const TIPOS_CON_ALCOHOL = ['Coctelería', 'Cervecería', 'Boliche'];

// Sobre el texto sin tildes y en minúsculas. «vino» también es «llegó»: se saltea cuando se nota que es el verbo.
const PATRONES = [
  /\balcoh[a-z]*/,
  /(?<!\b(?:que|se|lo|le|la|les|nos|me|te|no|quien|cuando|como|aca|aqui|ahi) )\bvino\b(?! (?:a|al|desde|hace|hasta|para|por|despues|primero|corriendo|caminando|en (?:barco|tren|avion|busca)|de (?:espana|italia|francia|alemania|europa|paris|londres|afuera))\b)/,
  /\bvinos\b|\bvinotecas?\b|\bvinerias?\b|\benotur[a-z]*|\bbodegas?\b|\bcavas?\b|\bsommelier[a-z]*|\bmalbec\b|\bcabernet\b|\btorrontes\b|#[a-z]*vino[a-z]*/,
  /\bcerve[zc][a-z]*|\bbirras?\b|\bchopps?\b|#[a-z]*cerveza[a-z]*/,
  /\btragos?\b|\bcoct[ea]l[a-z]*|\bcocktails?\b|\bmixolog[a-z]*|\bbartenders?\b|\bbarman\b/,
  /\bgin\b|\bwhisk?y[a-z]*|\bwhiskeys?\b|\bwhiskerias?\b|\bfernet\b|\bvermuts?\b|\bvermu\b|\bvermouths?\b|\bvermuterias?\b|\baperitivos?\b|\baperol\b|\bcampari\b|\bspritz\b/,
  /\bchampan\b|\bchampagnes?\b|\bchampanas?\b|\bespumantes?\b|\bprosecco\b|\bsidras?\b|\blicor(?:es|erias?)?\b|\bron\b|\bvodka\b|\btequila\b|\bmezcal\b|\bpisco\b|\bsangria\b|\bgrappa\b|\bdestiler[a-z]*|\bdestilados?\b/,
  /\bbrindis\b|\bbrinda\b(?! (?:un|una|unos|unas|el|la|los|las|informacion|servicios?|clases|talleres)\b)|\bbrindemos\b|\bbrindar (?:con|por)\b|\bbrindamos (?:con|por)\b/,
  /\bborrach[a-z]*|\bemborrach[a-z]*|\bebri[oa]s?\b|\bresacas?\b|\bsi (?:tomas|tomaste|bebes)(?=[,.;:!]| con medida| alcohol|$)|\btom[ae] con medida\b|\bcon moderacion\b/,
  /\bafter ?office\b|\bafter ?hours?\b|\bhappy ?hours?\b|\bspeakeas(?:y|ies)\b|\b(?:sky|wine|rooftop) ?bar\b|\bbar(?:es)? (?:secretos?|escondidos?|ocultos?|de tragos)\b|\bcervecer[a-z]*/,
  /(?<!\b(?:inscripcion|reserva|cita|entrada|visita|consulta|experiencia|noche|semana) )\bprevia (?:en|con)\b|\bhace[rmn]?(?:os)? (?:la )?previa\b|^previa[,:.]?$|^previa, cena\b/,
  /\bbotellas?\b(?! (?:de|con) (?:agua|plastico|vidrio reciclad))|\bcopas? (?:de|en) (?:mano|vino|champan)|\b(?:unas|tomar una|tomarse una) copas?\b|\bdegustacion de (?:vinos?|cervezas?)\b/,
  /\bwines?\b|\bbeers?\b|\bbrewer(?:y|ies)\b|\bdrinks\b|\bliquors?\b|\bbooze\b|\bwineries\b|\bwinery\b/,
];
const llana = (/** @type {unknown} */ t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Lo que nombra o sugiere alcohol en un texto (vacío = limpio). @param {unknown} texto @returns {string[]} */
export function frasesDeAlcohol(texto) {
  const original = llana(texto);
  // «Ginebra» con mayúscula es la ciudad; en minúscula, la bebida.
  const halladas = [/\bginebra\b/.exec(original)?.[0], ...PATRONES.map((r) => r.exec(original.toLowerCase())?.[0])];
  return [...new Set(halladas.filter((x) => x !== undefined).map((x) => x.trim()))];
}

// Datos internos de la pieza que no ve nadie afuera.
const INTERNOS = new Set(['contexto', 'sources', 'fuentes', 'piezaDelDueno', 'experimento', 'revision', 'hilo', 'reemplazo', 'cambioDePlan', 'sinAlcohol', 've', 'encuadre', 'file', 'src', 'credito', 'pagina']);
/** @param {any} x @returns {string[]} */
function textosDe(x) {
  if (typeof x === 'string') return x.startsWith('@') ? [] : [x];
  if (Array.isArray(x)) return x.every((y) => typeof y === 'string') ? [x.join(' ')] : x.flatMap(textosDe);
  return x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => (INTERNOS.has(k) ? [] : textosDe(v))) : [];
}
const AVISO = 'regla de oro del dueño (02/01/2027): nada de alcohol, ni mostrado ni nombrado';
const enTextos = (/** @type {any} */ x) => [...new Set(textosDe(x).flatMap(frasesDeAlcohol))].map((f) => `alcohol: dice «${f}»; ${AVISO}`);

/** @type {Map<string, string> | undefined} */
let tipos;
/** id → tipo, de src/places/places.ts. */
function tipoDeLugar(/** @type {string} */ id, archivo = 'src/places/places.ts') {
  if (!tipos) {
    tipos = new Map();
    if (existsSync(archivo)) for (const m of readFileSync(archivo, 'utf8').matchAll(/\bid: ?'([^']+)'[\s\S]*?\bkind: ?'([^']+)'/g)) tipos.set(String(m[1]), String(m[2]));
  }
  return tipos.get(id);
}
const enLugares = (/** @type {string[]} */ ids) => [...new Set(ids)].filter((id) => TIPOS_CON_ALCOHOL.includes(tipoDeLugar(id) ?? '')).map((id) => `alcohol: «${id}» es ${tipoDeLugar(id)}; ${AVISO}`);

/** @type {Map<number, any> | undefined} */
let pexels;
const fichaPexels = (/** @type {number} */ id) => (pexels ??= new Map(JSON.parse(readFileSync('content/social/banco/pexels.json', 'utf8')).medios.map((/** @type {any} */ m) => [m.pexels, m]))).get(id);

/** Guion, chips, paradas y fotos de un video de molde. @param {any} pieza @param {string} [stem] @returns {string[]} */
export function problemasDeAlcoholEnPieza(pieza, stem = '') {
  const dia = /^\d{4}-\d\d-\d\d/.exec(stem)?.[0];
  if (!pieza || (dia && dia < ALCOHOL_DESDE)) return [];
  const e = [...enTextos({ ...pieza, fotos: undefined }), ...enLugares([...(pieza.salida?.paradas ?? []), ...(pieza.cielo?.planes ?? [])])];
  for (const [k, f] of Object.entries(pieza.fotos ?? {})) {
    if (typeof f?.encuadre === 'string' && f.encuadre.trim()) continue; // alguien la miró y dejó la botella fuera del cuadro
    const ficha = f?.pexels ? fichaPexels(f.pexels) : null;
    if (ficha?.alcohol === true || frasesDeAlcohol([f?.file, ficha?.tema].filter(Boolean).join(' ')).length) e.push(`alcohol: la foto «${k}» muestra bebidas o copas: elegí otra, o dejalas fuera del cuadro y contalo en "encuadre"`);
  }
  if (dia && dia >= MIRADA_ALCOHOL_DESDE && Object.keys(pieza.fotos ?? {}).length && !(typeof pieza.sinAlcohol === 'string' && pieza.sinAlcohol.trim().split(/\s+/).length >= 4)) {
    e.push('alcohol: falta "sinAlcohol": abrí cada foto en grande (mesas, barras, estantes, carteles, fondo) y escribí qué se ve; si hay una copa, una botella o un barril, cambiala');
  }
  return e;
}

/** El guion del video que lleva la pieza de la cola: el de la reserva si es un reemplazo. @param {any} post @param {string} stem */
function guionDe(post, stem, carpeta = 'remotion/moldes/auto/piezas') {
  const f = `${carpeta}/${post.reemplazo?.reserva ? `reserva-${post.reemplazo.reserva}` : stem}.json`;
  return stem && existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
}

/** Todo lo que sale en las redes de una pieza de la cola. @param {any} post @param {string} [stem] @returns {string[]} */
export function problemasDeAlcohol(post, stem = '') {
  if (!post || (post.date ?? '') < ALCOHOL_DESDE) return [];
  const ids = [String(post.link ?? '').match(/\/lugares\/([\w-]+)$/)?.[1], ...(post.slides ?? []).map((/** @type {any} */ s) => s.lugar)].filter(Boolean);
  return [...new Set([...enTextos(post), ...enLugares(ids), ...problemasDeAlcoholEnPieza(guionDe(post, stem), stem)])];
}
