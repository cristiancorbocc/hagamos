// Puestos de un ranking: el número que se ve en la placa y el que dice la voz salen de la misma fuente.
// Dueño, 12/12/2026: "el contenido en redes sociales tiene una disociación entre la locución y el número de las placas…
// en las pizzerías arranca la locución de tercera a primera pero las placas van de 1 a 3. Necesito no vuelva a ocurrir."
// Causa: render.mjs numeraba cada placa por su lugar en la fila (01, 02, 03 y "1/3") y solo usaba "numero" si la pieza
// lo traía; las piezas de ranking del 10, 11 y 12/12 no lo traían y la voz contaba 3, 2, 1.
// Ahora:
//  1. puestoDe(slide) da el puesto de la placa: "numero", o el "3." del título, o el ordinal con que arranca el título o
//     el primer renglón ("Tercera: …"). render.mjs dibuja ese número (y "#3" arriba del título en vez de "1/3").
//  2. puestosProblems(post) frena la pieza (validate.mjs) si el número que se va a ver y el ordinal que dice la voz en
//     el bloque de esa placa no coinciden, si un ranking tiene una placa sin puesto o si el "numero" contradice el texto.
//   node scripts/social/puestos.mjs <AAAA-MM-DD[-N]|archivo.json>
import { existsSync, readFileSync } from 'node:fs';

/** Desde esta fecha validate.mjs frena el desfase (las piezas ya publicadas quedan como registro). */
export const PUESTOS_DESDE = '2026-12-13';

/**
 * @param {any} t
 */
const norm = (t) => String(t ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[*_]/g, '').toLowerCase().trim();

const PALABRAS = /** @type {Record<string, number>} */ ({ primer: 1, primero: 1, primera: 1, segundo: 2, segunda: 2, tercer: 3, tercero: 3, tercera: 3, cuarto: 4, cuarta: 4, quinto: 5, quinta: 5, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 });

// Ordinal al principio de un texto: "Tercera: …", "Y primera, …", "En tercer lugar", "Puesto 2", "Número tres", "#1",
// "3. Lezama". Un número suelto ("9 de Julio", "36 Billares") o "Dos cuadras…" no es un puesto.
const ORDINAL =
  /^[¡¿"“(]*\s*(?:y\s+)?(?:en\s+)?(?:(?:el|la)\s+)?(?:(?:puesto|lugar|numero)\s+(?<num>[1-9]|uno|dos|tres|cuatro|cinco)(?![a-z0-9])|#\s*(?<hash>[1-9])(?![0-9])|(?<dig>[1-9])[.)º°](?=\s|$)|(?:(?:puesto|lugar)\s+)?(?<pal>primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa])(?![a-z]))/;

/** El puesto que nombra un texto al principio, o null.
 * @param {any} texto
 */
export function ordinalEn(texto) {
  const g = norm(texto).match(ORDINAL)?.groups;
  if (!g) return null;
  const w = g.num ?? g.hash ?? g.dig ?? g.pal;
  return /^\d$/.test(w) ? Number(w) : (PALABRAS[w] ?? null);
}

/** El ordinal que dice un bloque de voz (al principio de alguna de sus oraciones), o null.
 * @param {any} bloque
 */
export function ordinalDicho(bloque) {
  for (const parte of norm(bloque).split(/[.!?;:]\s+/)) {
    const n = ordinalEn(parte);
    if (n != null) return n;
  }
  return null;
}

/** Puesto de una placa de ítem: "numero" > "3." o "Tercera" al principio del título > ordinal del primer renglón.
 * @param {any} slide
 * @returns {number | null}
 */
export function puestoDe(slide) {
  if (Number.isInteger(slide?.numero) && slide.numero > 0) return slide.numero;
  return ordinalEn(slide?.title) ?? ordinalEn(slide?.lines?.[0]);
}

/** El número que se ve en cada placa de ítem (el puesto, o su lugar en la fila si no hay puesto).
 * @param {any[]} slides
 */
export const numerosVisibles = (slides = []) => slides.filter((s) => s?.kind === 'item').map((s, i) => puestoDe(s) ?? i + 1);

/** ¿La pieza muestra puestos distintos del lugar en la fila (un ranking 3, 2, 1)? Solo esas se controlan en los sellos.
 * @param {any[]} slides
 */
export const cuentaPuestos = (slides = []) => numerosVisibles(slides).some((/** @type {number} */ n, /** @type {number} */ i) => n !== i + 1);

/** ¿Lo dibujado (sello.numeros de placas o video) muestra los números que corresponden hoy a la pieza?
 * @param {any} sello
 * @param {any[]} slides
 */
export const numerosAlDia = (sello, slides = []) => !cuentaPuestos(slides) || JSON.stringify(sello?.numeros ?? null) === JSON.stringify(numerosVisibles(slides));

/**
 * @param {any} post
 * @returns {string[]}
 */
export function puestosProblems(post) {
  if ((post?.date ?? '') < PUESTOS_DESDE || post?.borrado) return [];
  /** @type {string[]} */
  const e = [];
  const ranking = post.formatoEditorial === 'ranking';
  const bloques = Array.isArray(post.voz?.bloques) ? post.voz.bloques : [];
  if (post.remotion) {
    // Remotion dibuja el número de cada parada por su lugar en la fila (01, 02, 03): la voz tiene que contar igual.
    (post.remotion.paradas ?? []).forEach((/** @type {any} */ p, /** @type {number} */ i) => {
      const dicho = ordinalDicho(bloques[i + 1]);
      if (dicho != null && dicho !== i + 1) e.push(`voz.bloques[${i + 1}] dice "${ordinalNombre(dicho)}" pero la parada "${p.nombre}" sale con el ${String(i + 1).padStart(2, '0')} (en Remotion el número es el lugar en la fila): poné las paradas en el orden en que las cuenta la voz o cambiá la voz`);
    });
    return e;
  }
  const items = (post.slides ?? []).filter((/** @type {any} */ s) => s?.kind === 'item');
  // Placas: un bloque de voz para la portada y uno por placa de ítem (partesConVozPlacas en validate.mjs).
  const conPortada = (post.slides ?? []).some((/** @type {any} */ s) => s?.kind === 'cover') ? 1 : 0;
  // La voz se compara cuando la pieza cuenta puestos: ranking, alguna placa con puesto o dos bloques con ordinal
  // (así un "Primero, pasá por…" suelto de un paseo no frena la pieza).
  const dichos = items.map((/** @type {any} */ _s, /** @type {number} */ i) => ordinalDicho(bloques[i + conPortada]));
  const cuenta = ranking || items.some((/** @type {any} */ s) => puestoDe(s) != null) || dichos.filter((/** @type {number | null} */ d) => d != null).length >= 2;
  items.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
    const puesto = puestoDe(s);
    const visto = puesto ?? i + 1;
    const delTexto = ordinalEn(s.title) ?? ordinalEn(s.lines?.[0]);
    if (Number.isInteger(s.numero) && delTexto != null && delTexto !== s.numero) e.push(`placa "${s.title}": "numero" ${s.numero} y el texto dice "${ordinalNombre(delTexto)}"`);
    if (ranking && puesto == null) e.push(`ranking: la placa "${s.title}" no tiene puesto. Poné "numero" (3, 2, 1 en el orden en que lo cuenta la voz) para que el número grande y la voz digan lo mismo`);
    const dicho = dichos[i];
    if (cuenta && dicho != null && dicho !== visto) e.push(`placa "${s.title}" sale con el ${String(visto).padStart(2, '0')} pero voz.bloques[${i + conPortada}] dice "${ordinalNombre(dicho)}": la voz y el número de la placa tienen que coincidir (poné "numero": ${dicho} en la placa o cambiá la voz)`);
  });
  const vistos = numerosVisibles(post.slides);
  if (new Set(vistos).size !== vistos.length) e.push(`dos placas con el mismo número (${vistos.join(', ')})`);
  return e;
}

/**
 * @param {number} n
 */
const ordinalNombre = (n) => ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta'][n] ?? `#${n}`;

if (process.argv[1]?.endsWith('puestos.mjs')) {
  const a = process.argv[2];
  const f = a?.endsWith('.json') ? a : `content/social/cola/${a}.json`;
  if (!a || !existsSync(f)) throw new Error('Uso: node scripts/social/puestos.mjs <AAAA-MM-DD[-N]|archivo.json>');
  const post = JSON.parse(readFileSync(f, 'utf8'));
  const p = puestosProblems({ ...post, date: post.date && post.date >= PUESTOS_DESDE ? post.date : PUESTOS_DESDE });
  console.log(`números en pantalla: ${numerosVisibles(post.slides).join(', ') || '—'}`);
  console.log(p.length ? p.map((x) => `- ${x}`).join('\n') : 'ok: la voz y el número de cada placa dicen lo mismo');
  process.exit(p.length ? 1 : 0);
}
