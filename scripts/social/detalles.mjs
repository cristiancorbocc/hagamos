// Detalles que se controlan antes de publicar (dueño, 22/12/2026: «Necesito que estos detalles lo consideres antes de
// subir estos vídeos a las redes sociales siempre»). Se miran en las tres versiones de cada pieza:
//   1. «Mandáselo» siempre dice a quién («… a quien no te lo va a creer», «… a tu amigo fierrero»).
//   2. Si la voz habla de una persona por lo que hizo o fue («un exrector», «un arquitecto»), dice nombre y apellido.
//   3. Lo que se anuncia con un número se muestra entero: «las tres plazas» lleva los tres carteles.
// La pronunciación («guardálo») la resuelve remotion/moldes/herramientas/voz.py.
export const DETALLES_DESDE = '2026-12-23';

const ENVIAR = /(?:mand|pas|envi|compart|reenvi)[áí]sel[oa]s?\b(?!\s+(?:a|al)\s)/iu;
const PERSONA = /(?:^|[^\p{L}])(?:un|una)\s+(?:solo\s+|sola\s+)?(?:ex\s?)?(?:rector|presidente|intendente|arquitect|ingenier|pintor|escultor|artista|coleccionista|escritor|poeta|músic|cantante|actor|actriz|futbolista|médic|empresari|inmigrante|vecin)\p{L}*/iu;
const NOMBRE = /(?:rector|president|intendent|arquitect|ingenier|pintor|escultor|artista|coleccionista|escritor|poeta|músic|cantante|actor|actriz|futbolista|médic|empresari|inmigrante|vecin)\p{L}*(?:\s+\p{Ll}+){0,2}\s+\p{Lu}\p{L}+\s+\p{Lu}\p{L}+|\p{Lu}\p{L}+\s+\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?,\s+(?:un|una|el|la)?\s*(?:ex\s?)?\p{Ll}+/u;

const NUMEROS = /** @type {Record<string, number>} */ ({ dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 });
/**
 * Pasos o paradas que anuncian una cantidad y muestran menos carteles (dueño, 22/12/2026: «nombras 3 plazas, pero sólo
 * aparecen 2 en la imagen»). La cantidad sale del título («POR TRES») o de la voz («las tres plazas: …»).
 * @param {any} pieza
 */
export function problemasDeListas(pieza) {
  const c = pieza.corte ?? {};
  /** @type {string[]} */
  const e = [];
  for (const x of [...(c.pasos ?? []), ...(c.paradas ?? []), c.yapa].filter((/** @type {any} */ y) => y?.titulo && Array.isArray(y.chips))) {
    const voz = (pieza.segmentos ?? []).find((/** @type {any} */ s) => `@${s.k}` === x.t)?.texto ?? '';
    const palabra = x.titulo.join(' ').toLowerCase().match(/(?:^|\s)(dos|tres|cuatro|cinco|seis)(?=\s|$)/)?.[1]
      ?? voz.toLowerCase().match(/\s(dos|tres|cuatro|cinco|seis)\s+\p{L}+:/u)?.[1];
    if (palabra && x.chips.length < NUMEROS[palabra]) e.push(`«${x.titulo.join(' ')}» anuncia ${palabra} y en pantalla hay ${x.chips.length}: mostralos todos (chips)`);
  }
  return e;
}

/** Problemas de un guion (lista de textos). @param {string[]} textos */
export function problemasDeTexto(textos) {
  /** @type {string[]} */
  const e = [];
  for (const t of textos.filter(Boolean)) {
    if (ENVIAR.test(t)) e.push(`«${t}» no dice a quién mandárselo: completalo («mandáselo a …»)`);
    if (PERSONA.test(t) && !NOMBRE.test(t)) e.push(`«${t}» habla de una persona sin nombrarla: poné nombre y apellido (con fuente oficial) o sacala`);
  }
  return e;
}

/**
 * Problemas de una pieza de molde en el principal y en cada corte.
 * @param {string} stem @param {any} pieza @param {(p: any, c: string) => any} conCorte
 */
export function problemasDeDetalles(stem, pieza, conCorte) {
  if (!pieza || (/^\d{4}/.test(stem) && stem.slice(0, 10) < DETALLES_DESDE)) return [];
  const versiones = [['principal', pieza], ...Object.keys(pieza.cortes ?? {}).map((c) => [c, conCorte(pieza, c)])];
  // La pantalla también: «GUARDALO Y MANDÁSELO» solo deja la misma pregunta sin responder aunque la voz lo diga.
  const cartel = (pieza.corte?.fin?.lineas ?? []).join(' ');
  const pantalla = ENVIAR.test(cartel) ? [`pantalla: «${cartel}» no dice a quién mandárselo (corte.fin.lineas)`] : [];
  return pantalla.concat(problemasDeListas(pieza).map((x) => `pantalla: ${x}`), versiones.flatMap(([n, p]) => problemasDeTexto((p.segmentos ?? []).map((/** @type {any} */ s) => s.texto ?? '')).map((x) => `${n}: ${x}`)));
}
