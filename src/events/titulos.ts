/**
 * Títulos que se entienden solos (UX-14, 22/12/2026). La fuente a veces manda «22/12», «Rip» o «WASABI FEST en
 * CHIVILCOY»: acá se completan y se les baja el tono. Solo para mostrar: los JSON de contenido no se tocan.
 */

const SMALL_WORDS = new Set(['a', 'al', 'con', 'de', 'del', 'el', 'en', 'la', 'las', 'lo', 'los', 'o', 'para', 'por', 'un', 'una', 'y']);
/** Siglas que tienen vocales; las que no (DJ, NPV, CMB, R&B) se reconocen solas. */
const SIGLAS = new Set(['caba', 'nye', 'ccnu', 'bafici', 'fiba', 'malba', 'uba', 'usa', 'ee.uu.']);
/** Del I al XXXIX: «DI» o «MIX» no son números romanos. */
const ROMANO = /^(?=[ivx])x{0,3}(ix|iv|v?i{0,3})$/;
const VOCAL = /[aeiouáéíóúü]/i;
const LETRAS = /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g;

const esSigla = (palabra: string) => {
  const letras = palabra.replace(LETRAS, '');
  return letras.length > 1 && letras.length <= 5 && (!VOCAL.test(letras) && !/^y$/i.test(letras) || SIGLAS.has(letras.toLowerCase()));
};

const conInicial = (palabra: string) =>
  palabra
    .replace(/^([^a-záéíóúüñ]*)([a-záéíóúüñ])/, (_m, pre: string, ch: string) => pre + ch.toLocaleUpperCase('es-AR'))
    // «SELF-TITLED» → «Self-Titled»: cada parte de un compuesto lleva su mayúscula.
    .replace(/([a-záéíóúüñ][-/])([a-záéíóúüñ])(?=[a-záéíóúüñ]{2})/g, (_m, pre: string, ch: string) => pre + ch.toLocaleUpperCase('es-AR'))
    .replace(/^([Oo]['’´])([a-z])/, (_m, o: string, ch: string) => o + ch.toUpperCase());

/** Baja una palabra gritada; `primera` = arranca el título o una de sus partes. */
function bajar(palabra: string, primera: boolean): string {
  if (/\d/.test(palabra) || esSigla(palabra)) return palabra;
  const w = palabra.toLocaleLowerCase('es-AR');
  if (!primera && ROMANO.test(w)) return w.toUpperCase();
  return !primera && SMALL_WORDS.has(w) ? w : conInicial(w);
}

/** Título en MAYÚSCULAS, entero o en parte → «Título Así», con siglas, números romanos y códigos como están. */
export function sinGritos(title: string): string {
  const letras = title.replace(LETRAS, '');
  const todo = letras === letras.toUpperCase();
  if (todo && !/\s/.test(title.trim()) && letras.length <= 6) return title;
  const palabras = title.split(/(\s+)/);
  const gritada = (w: string) => {
    const l = w.replace(LETRAS, '');
    return l.length > 0 && l === l.toUpperCase();
  };
  // Mezclados: con una sola palabra larga en mayúsculas puede ser el nombre propio («Fiesta BRESH»); dos ya es gritar.
  if (!todo && palabras.filter((w) => gritada(w) && w.replace(LETRAS, '').length >= 4 && !/\d/.test(w) && !esSigla(w)).length < 2) return title;
  return palabras
    .map((w, i) => (/^\s*$/.test(w) || !gritada(w) ? w : bajar(w, i === 0 || /[|:–—-]$/.test(palabras[i - 2]!) || !gritada(palabras[i - 2]!) && /\p{L}/u.test(palabras[i - 2]!))))
    .join('');
}

const TIPO: Record<string, string> = { Música: 'música', Fiesta: 'fiesta', Cine: 'cine', Teatro: 'teatro', Danza: 'danza', Exposición: 'exposición', Infantil: 'plan para chicos', Feria: 'feria', Festival: 'festival' };

/** Menos de cinco letras: no alcanza para saber qué es. */
export const tituloCorto = (title: string) => title.replace(/[^\p{L}]/gu, '').length < 5;

/** «22/12» → «Fiesta en La Yerra»; «Rip» → «Rip: música en Strummer Bar». Solo con datos que la fuente da. */
export function completarTitulo(e: { title: string; category: string; venue: string; description: string }): string {
  if (!tituloCorto(e.title)) return e.title;
  const tipo = /\bmilonga\b/i.test(e.description) ? 'milonga' : TIPO[e.category];
  if (!tipo) return e.title;
  const sala = (e.venue ?? '').split(/ [/·|] |,/)[0]!.trim();
  const nombre = e.title.trim();
  const sinNombre = !/\p{L}/u.test(nombre);
  // Una dirección no es una sala, y si la sala se llama igual que el plan no se repite.
  const donde = sala && !/\d{3,}/.test(sala) && sala.toLowerCase() !== nombre.toLowerCase() ? ` en ${sinGritos(sala)}` : '';
  if (sinNombre) return donde ? conInicial(tipo) + donde : e.title;
  return donde.toLowerCase().includes(tipo) ? `${nombre}${donde}` : `${nombre}: ${tipo}${donde}`;
}
