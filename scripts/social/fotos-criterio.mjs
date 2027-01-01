// Criterio de las fotos de redes (dueño, 29/12/2026: «doble chequea las fotos… tienen que ser las mejores», después de ver en un
// video de «3 planes gratis» la sala de un teatro en obra). Hasta acá el robot miraba licencia, autor y tamaño; nadie miraba la
// imagen: 187 de las 206 fotos de Commons usadas desde el 25/12 no las había visto nadie. Desde ahora frena:
//   1. un lugar en obra, cerrado o clausurado, si el nombre o las categorías lo dicen;
//   2. una foto que alguien miró y descartó en el banco (apto:false);
//   3. una foto de Commons sin mirar (piezas desde el 4/1/2027): tiene que estar ✓ en el banco, en miradas.json o traer en la pieza "ve": qué se ve;
//   4. una foto estirada a más del doble (piezas desde el 4/1/2027; lo mide el armador con la foto ya bajada).
// Lo que ninguna regla puede ver (si es linda, si muestra lo que dice la voz) lo decide quien la mira: BRIEF_AGENTE.md, punto 4c.
import { existsSync, readFileSync } from 'node:fs';

export const CRITERIO_DESDE = '2026-12-30';
export const MIRADA_DESDE = '2027-01-04';
export const ESTIRADA_MAX = 2;

/** Obra, cierre o refacción. «Obras Sanitarias», «obra de teatro» y «obra de arte» no son una obra en construcción. */
export const EN_OBRA = /\ben obras?\b|\bobras (?:en|de (?:restaur|refac|remodel|reforma|refuncion|ampliaci|puesta en valor))|restauraci[oó]n|restoration|renovation|refacci|remodel|refuncionaliza|andamio|scaffold|under construction|en construcci[oó]n|demolici|demolition|clausurad|persiana|cerrado por/i;

/** Las fichas de Commons, más las que alguien miró y no están en el banco (miradas.json: archivo → qué se ve). @returns {Map<string, any>} */
function leerFichas() {
  const leer = (/** @type {string} */ f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).fotos : {});
  const miradas = Object.entries(leer('content/social/banco/miradas.json')).map(([file, ve]) => [file, { file, ve, apto: true }]);
  return new Map([...miradas, ...Object.values(leer('content/social/banco/commons.json')).map((/** @type {any} */ f) => [f.file, f])]);
}
/** @type {Map<string, any> | undefined} */
let guardado;
const banco = () => guardado ??= leerFichas();

/** @param {string} stem @param {any} pieza @param {Map<string, any>} [fichas] @returns {string[]} */
export function problemasDeCriterio(stem, pieza, fichas = banco()) {
  const dia = /^\d{4}-\d\d-\d\d/.exec(stem)?.[0];
  if (dia && dia < CRITERIO_DESDE) return [];
  /** @type {string[]} */
  const e = [];
  for (const [k, f] of Object.entries(pieza?.fotos ?? {})) {
    if (!f?.file) continue;
    const b = fichas.get(f.file);
    if (b?.apto === true) continue; // alguien la miró: vale más que lo que diga el nombre
    if (EN_OBRA.test([f.file, ...(b?.cats ?? [])].join(' | '))) e.push(`la foto «${k}» (${f.file}) muestra el lugar en obra o cerrado: elegí otra`);
    else if (b?.apto === false) e.push(`la foto «${k}» (${f.file}) está descartada en el banco${b.nota ? `: ${b.nota}` : ''}`);
    else if (dia && dia >= MIRADA_DESDE && !(typeof f.ve === 'string' && f.ve.trim().split(/\s+/).length >= 4)) {
      e.push(`la foto «${k}» (${f.file}) no la miró nadie: elegí una con ✓ en el banco o abrila en grande y escribí en "ve" qué se ve (lugar, si está abierto, si es de día)`);
    }
  }
  return e;
}

/** Cuánto se estira una toma: 1 = un punto de la foto por punto de pantalla. `w` = parte del ancho que se ve. @param {[number, number]} medida @param {number} w */
export const estirada = ([iw, ih], w) => 1080 / (Math.min(w, (ih * 1080) / (iw * 1920)) * iw);

/** Tomas estiradas de más, con las medidas de las fotos ya bajadas. No cuentan la polaroid (va chica) ni «¿De qué barrio es?», que
 *  arranca a propósito con un detalle ampliado para que no se adivine. @param {any} pieza @param {Record<string, { medida: [number, number] } | undefined>} fotos */
export function problemasDeEstirada(pieza, fotos) {
  if (pieza.componente === 'barrio') return [];
  /** @type {Map<string, number>} */
  const peor = new Map();
  const ver = (/** @type {any} */ o) => {
    if (!o || typeof o !== 'object') return;
    const k = typeof o.foto === 'string' ? o.foto : /^@foto:(\w+)$/.exec(o.src ?? '')?.[1];
    const medida = k ? fotos[k]?.medida : undefined;
    if (k && medida && o.a?.w) for (const p of [o.a, o.b]) if (p?.w) peor.set(k, Math.max(peor.get(k) ?? 0, estirada(medida, p.w)));
    for (const [n, x] of Object.entries(o)) if (n !== 'polaroid') ver(x);
  };
  ver({ corte: pieza.corte, dias: pieza.dias });
  return [...peor].filter(([, x]) => x > ESTIRADA_MAX).map(([k, x]) => `la foto «${k}» se estira ${x.toFixed(1)} veces y sale borrosa: abrí el encuadre (w más grande) o elegí una de más resolución`);
}
