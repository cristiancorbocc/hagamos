// Detalles que se controlan antes de publicar (dueño, 22/12/2026: «Necesito que estos detalles lo consideres antes de
// subir estos vídeos a las redes sociales siempre»). Se miran en las tres versiones de cada pieza:
//   1. «Mandáselo» siempre dice a quién («… a quien no te lo va a creer», «… a tu amigo fierrero»).
//   2. Si la voz habla de una persona por lo que hizo o fue («un exrector», «un arquitecto»), dice nombre y apellido.
//   3. Lo que se anuncia con un número se muestra entero: «las tres plazas» lleva los tres carteles.
//   4. Relato, no palabras sueltas (dueño, 22/12/2026: «palabras sueltas en la locución sin una narrativa marcada»): cada
//      frase tiene su verbo. «Calles adoquinadas.» no; «está entre calles adoquinadas» sí. Rige desde el 24/12.
// La pronunciación («guardálo») la resuelve remotion/moldes/herramientas/voz.py.
import { problemasDeCriterio } from './fotos-criterio.mjs';
import { problemasDeAlcoholEnPieza } from './sin-alcohol.mjs';

export const DETALLES_DESDE = '2026-12-23';
export const RELATO_DESDE = '2026-12-24';
/** Desde qué día rige la variedad de fotos (dueño, 28/12/2026). */
const FOTOS_DESDE = '2026-12-30';

const VERBOS = new Set(('es son era eran fue fueron ser hay hubo había tiene tienen tenés tenían tuvo mide miden queda quedan abre abren cierra cierran '
  + 'cuesta sale salen llega llegan lleva llevan toca suena funciona funcionó va van vas voy viene vienen ve ven ves muestra muestran guarda guardan '
  + 'forman forma arma arman llena llenan suma suman conserva conservan ocupa ocupan encierran pasa pasan nace vive viven espera esperan sirve sirven '
  + 'hace hacen hizo dice dicen puede pueden podés querés sabés conocés acordate perdete quedate cruzate subite bajate date tomate andate sentate animate '
  + 'sigue siguen seguimos muestro ubican bancate juntó juntaron arrancamos armás armá '
  + 'guardalo guardala contalo comentalo dejalo buscala buscalo mandalo mandáselo pasáselo decime contame contanos suscribite abrió une unen cruza bordea rodea rodean '
  + 'termina terminan empieza empiezan acompañan acompaña apoya nació donó regaló diseñaron creó sos son estás vio vino dio').split(' '));
const NO_VERBO = new Set('así acá ahí allí allá también quizá quizás más detrás además atrás jamás café té ombú perú josé belén panamá aquí mamá papá sofá canapé paté comité después través qué sí mí maté bebé jacarandá'.split(' '));
/** ¿La frase tiene un verbo? Reconoce los comunes, el voseo (andá, subí, seguí) y los pasados (abrió, donaron). @param {string} frase */
const tieneVerbo = (frase) => (frase.toLowerCase().match(/\p{L}+/gu) ?? []).some((w) => VERBOS.has(w) || (!NO_VERBO.has(w) && /(?:[áéíó]|[áéí]s|aron|ieron|aban?|ían|aste|iste|amos|emos|[aei]ndo|(?:á|é|í)[ln][ao]s?)$/u.test(w)));
/** Frases sin verbo de un guion: listas y datos tirados. No cuentan preguntas, exclamaciones, «Mito.», «Verdad.», «No.» ni la respuesta a una pregunta. @param {string[]} textos */
export function frasesSueltas(textos) {
  return textos.filter(Boolean).flatMap((t) => String(t).replace(/chehagamos punto com/gi, '').match(/[^.!?]+[.!?]*/g) ?? [])
    .map((x) => x.trim()).filter((x, i, l) => !(i && /\?$/.test(l[i - 1])) && /\p{L}/u.test(x) && !/[!?]$/.test(x) && !/^(?:mito|verdad|no|sí)\.?$/i.test(x) && !tieneVerbo(x));
}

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
  // Cabildo (22/12/2026): «tres piezas clave: el Estandarte Real, el Arca…» y en pantalla solo «3 PIEZAS CLAVE».
  const desg = (pieza.segmentos ?? []).find((/** @type {any} */ s) => s.k === 'desg')?.texto ?? '';
  const lista = desg.match(/(?:^|\s)(dos|tres|cuatro|cinco|seis)(?:\s+\p{L}+){0,3}[.:]\s+([^.]*\sy\s[^.]*)/iu);
  const nombres = (c.desg?.partes ?? []).flatMap((/** @type {any} */ p) => p.nombres ?? []).length;
  if (c.desg && lista && nombres < NUMEROS[lista[1].toLowerCase()]) e.push(`la voz nombra ${lista[1].toLowerCase()} («${lista[2].trim()}») y en pantalla se ven ${nombres}: sumalos en desg.partes[].nombres`);
  // Casa Mínima (22/12/2026): «DESDE 380» era la altura de la calle.
  if (c.prot?.anio && !c.prot.etiqueta && !/^(1[5-9]|20)\d\d$/.test(c.prot.anio)) e.push(`«DESDE ${c.prot.anio}» no es un año: decí qué es en prot.etiqueta`);
  return e;
}

/**
 * El «Sí» o «No» con que la voz contesta la pregunta del gancho, para el sello de la pantalla. Dueño, 27/12/2026 («decís sí,
 * y la placa dice no»): el sello era un «NO.» fijo y la Biblioteca Miguel Cané contestaba «Sí».
 * @param {any} pieza (con su corte ya aplicado) @returns {'SÍ' | 'NO'}
 */
export function respuestaDelGancho(pieza) {
  const texto = String(pieza?.segmentos?.[0]?.texto ?? '');
  const dicha = texto.match(/\?\s*(sí|no)(?=[\s.,:!])/iu)?.[1].toLowerCase();
  if (!dicha) throw new Error(`el gancho no contesta «Sí» o «No» después de la pregunta («${texto}»)`);
  const marca = String(pieza?.corte?.gancho?.tNo ?? '').split(':')[1]?.toLowerCase();
  if (marca !== dicha) throw new Error(`el sello del gancho entra con «${marca}» y la voz contesta «${dicha}» (corte.gancho.tNo)`);
  return dicha === 'sí' ? 'SÍ' : 'NO';
}

/** La placa y la voz contestan lo mismo: el sello del rincón y los veredictos de «¿Mito o verdad?». @param {any} pieza */
export function problemasDeRespuesta(pieza) {
  /** @type {string[]} */
  const e = [];
  if (pieza.componente === 'rincon') {
    try { respuestaDelGancho(pieza); } catch (/** @type {any} */ err) { e.push(err.message); }
  }
  // Dueño, 27/12/2026 (Basílica del Pilar): «+294» en pantalla y «294» en la voz no son lo mismo. El «+» va solo si la voz dice «más de».
  const abre = String(pieza.segmentos?.[0]?.texto ?? '');
  if (pieza.corte?.gancho?.mas && !/(?:^|[^\p{L}])(?:más de|unos|unas)(?=\s)/iu.test(abre)) e.push(`la pantalla dice «+${pieza.corte.gancho.numero}» y la voz da el número justo: sacá el «+» (corte.gancho.mas)`);
  // «¿De qué barrio es?» reusa el campo por dentro y muestra el barrio, no el veredicto.
  if (pieza.componente !== 'barrio') for (const x of (pieza.corte?.items ?? []).filter((/** @type {any} */ y) => y?.veredicto)) {
    const voz = String((pieza.segmentos ?? []).find((/** @type {any} */ s) => `@${s.k}` === x.tVer)?.texto ?? '');
    if (voz && !voz.toLowerCase().startsWith(x.veredicto.toLowerCase())) e.push(`la placa dice «${x.veredicto}» y la voz «${voz}»`);
  }
  return e;
}

/** Variedad de fotos (dueño, 28/12/2026, Parque de los Niños: dos fotos se repetían durante casi todo el video): al menos una
 *  foto distinta cada tres tomas, ninguna más de 3 veces, dos por lado en «A o B» y dos por día en «Gratis y bueno». @param {any} pieza */
export function problemasDeFotos(pieza) {
  /** @type {string[]} */
  const e = [];
  /** @param {any} o @returns {string[]} */
  const usadas = (o) => (JSON.stringify(o ?? {}).match(/"src":"@foto:\w+"/g) ?? []).map((x) => x.slice(13, -1));
  const tomas = usadas(pieza.corte), distintas = new Set(tomas).size, hacen = Math.ceil(tomas.length / 3);
  if (distintas < hacen) e.push(`${distintas} fotos para ${tomas.length} tomas: se ven repetidas, hacen falta ${hacen} distintas`);
  for (const k of new Set(tomas)) { const n = tomas.filter((x) => x === k).length; if (n > 3) e.push(`la foto «${k}» sale ${n} veces: 3 como mucho`); }
  for (const l of pieza.corte?.lados ?? []) if (new Set(usadas(l)).size < 2) e.push(`el lado ${l.letra} muestra una sola foto: sumá otra del lugar`);
  for (const d of pieza.dias ?? []) if (new Set((d.planos ?? []).map((/** @type {any} */ p) => p.foto)).size < 2) e.push(`${d.dia} muestra una sola foto: sumá otra`);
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
  const fotos = /^\d{4}/.test(stem) && stem.slice(0, 10) >= FOTOS_DESDE ? [...problemasDeFotos(pieza), ...problemasDeCriterio(stem, pieza)].map((x) => `fotos: ${x}`) : [];
  // Una sola frase sin verbo por versión se permite (un golpe: «Sin tibios.»); con dos ya es una lista y no un relato.
  const relato = !/^\d{4}/.test(stem) || stem.slice(0, 10) >= RELATO_DESDE ? versiones.flatMap(([n, p]) => {
    const s = frasesSueltas((p.segmentos ?? []).filter((/** @type {any} */ x) => !/^(?:cierre|c\d)$/.test(x.k)).map((/** @type {any} */ x) => x.texto ?? ''));
    return s.length > 1 ? [`${n}: palabras sueltas, no un relato: ${s.map((x) => `«${x}»`).join(', ')}. Escribilas como frase entera, enganchada con la anterior`] : [];
  }) : [];
  const alcohol = /^\d{4}/.test(stem) ? problemasDeAlcoholEnPieza(pieza, stem) : [];
  return pantalla.concat(alcohol, relato, fotos, problemasDeListas(pieza).map((x) => `pantalla: ${x}`), versiones.flatMap(([n, p]) => (stem === '2026-12-27-3' ? [] : problemasDeRespuesta(p)) // ya publicada antes de la regla
    .map((x) => `${n}: ${x}`)), versiones.flatMap(([n, p]) => problemasDeTexto((p.segmentos ?? []).map((/** @type {any} */ s) => s.texto ?? '')).map((x) => `${n}: ${x}`)));
}
