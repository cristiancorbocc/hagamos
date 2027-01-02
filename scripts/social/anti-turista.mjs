// Regla anti-turista de redes (dueño, 06/12/2026): "el contenido es para porteños que viven en Buenos Aires y buscan
// salir de lo de siempre". Prohibido armar recorridos con paradas de postal turística (Mafalda, Caminito, Obelisco,
// Puerto Madero clásico…) salvo un evento puntual nuevo, que se declara en la parada: "postalEvento": "<qué pasa>".
// Se priorizan bares de barrio, cafés de especialidad, centros culturales, ciclos de música o cine, librerías y
// gastronomía real de locales. Lo controla validate.mjs desde EDITORIAL_DESDE.
//
// También es el selector de lugares para guionar: solo lugares del sitio con foto real (Wikimedia Commons, verificada
// en src/places/photos.ts), sin postales y sin foto usada en los últimos 45 días.
//   node scripts/social/anti-turista.mjs --lugares [AAAA-MM-DD] [--barrio "Villa Crespo"]
import { existsSync, readFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/** Postales turísticas: ids del sitio y nombres (sin tildes, en minúscula). */
export const POSTALES = [
  ['caminito', /caminito/],
  ['obelisco', /obelisco/],
  ['paseo-de-la-historieta', /mafalda|paseo de la historieta/],
  ['puerto-madero', /puerto madero|puente de la mujer|fragata sarmiento/],
  ['casa-rosada', /casa rosada/],
  ['plaza-de-mayo', /plaza de mayo/],
  ['cementerio-de-la-recoleta', /cementerio de (la )?recoleta/],
  ['cafe-tortoni', /tortoni/],
  ['el-ateneo-grand-splendid', /ateneo grand splendid/],
  ['floralis-generica', /floralis/],
  ['la-bombonera', /bombonera/],
  ['feria-de-san-telmo', /feria de san telmo/],
  ['teatro-colon', /teatro colon/],
  ['palacio-barolo', /barolo/],
];

/** Lo que sí buscamos, sin coctelerías ni cervecerías (nada de alcohol en redes, dueño 02/01/2027): tipos de lugar de porteños (src/places/places.ts → kind). */
/** Tipos de lugar que no cuentan como entretenimiento (dueño, 28/12/2026): los usan el plan del día y «Armá tu salida». */
export const TIPOS_CULTURALES = new Set(['Museo', 'Cultura', 'Teatro', 'Parque', 'Paseo', 'Mirador']);
export const KINDS_PORTENOS = ['Café y bar', 'Bar notable', 'Café de especialidad', 'Cultura', 'Música en vivo', 'Bodegón', 'Pizzería', 'Heladería', 'Peña', 'Milonga', 'Stand-up', 'Teatro', 'Restaurante', 'Parrilla', 'Feria y mercado', 'Terraza', 'Museo', 'Parque', 'Paseo', 'Experiencia', 'Mirador', 'Clases'];

/**
 * @param {any} t
 */
const sinTildes = (t) => String(t ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** ¿Es una postal turística? Acepta un id del sitio o un nombre.
 * @param {any} x
 */
export function esPostal(x) {
  const t = sinTildes(x);
  return POSTALES.some(([id, re]) => t === id || re.test(t));
}

/** Paradas de la pieza (video y carrusel) que son postal turística sin evento puntual declarado.
 * @param {Post} post
 */
export function postalesProblems(post) {
  const paradas = [
    ...(post.remotion?.paradas ?? []).map((/** @type {any} */ p) => ({ nombre: `${p.antes ?? ''} ${p.nombre}`, lugar: p.lugar, evento: p.postalEvento })),
    ...(post.slides ?? []).filter((/** @type {any} */ s) => s.kind === 'item').map((/** @type {any} */ s) => ({ nombre: s.title, lugar: s.lugar, evento: s.postalEvento })),
  ];
  return paradas
    .filter((p) => !p.evento && (esPostal(p.lugar) || esPostal(p.nombre)))
    .map((p) => `parada de postal turística (${(p.lugar ?? p.nombre).trim()}): el contenido es para porteños; cambiala por un lugar de barrio o, si es un evento puntual nuevo, declaralo con "postalEvento"`);
}

/** Lugares del sitio: { id, name, barrio, kind, ilustrativa } (ilustrativa: la foto del sitio no es de ese lugar).
 * @param {any} [file]
 */
export function lugaresDelSitio(file = 'src/places/places.ts') {
  const src = readFileSync(file, 'utf8');
  const out = [];
  for (const m of src.matchAll(/\{\s*id: '([\w-]+)', name: '((?:[^'\\]|\\.)*)', barrio: '([^']+)', zone: '[^']+', kind: '([^']+)'(.*)/g))
    out.push({ id: m[1], name: m[2].replace(/\\'/g, "'"), barrio: m[3], kind: m[4], ilustrativa: m[5].includes('photoIllustrative: true') });
  return out;
}

/**
 * Ids con foto REAL del lugar: en src/places/photos.ts (Wikimedia Commons) y sin "photoIllustrative" (las ilustrativas
 * muestran otra cosa: un café cualquiera, una pizza). Solo estas valen como foto de la parada en un video.
 * @param {any} [fotos]
 * @param {any} [lugares]
 */
export function conFotoReal(fotos = 'src/places/photos.ts', lugares = 'src/places/places.ts') {
  if (!existsSync(fotos)) return new Set();
  const ilustrativas = new Set(lugaresDelSitio(lugares).filter((l) => l.ilustrativa).map((l) => l.id));
  return new Set([...readFileSync(fotos, 'utf8').matchAll(/^ {2}"([\w-]+)":\s*\{\s*"file"/gm)].map((m) => m[1]).filter((id) => !ilustrativas.has(id)));
}

/** Selector: lugares de porteños con foto real libre (sin usar en 45 días), sin postales.
 * @param {Record<string, any>} opts
 */
export async function lugaresPortenos({ fecha = fechaBA(), barrio = null } = {}) {
  const { todosLosUsos, BLOQUEO_DIAS } = await import('./visual-history.mjs');
  const dias = (/** @type {any} */ a, /** @type {any} */ b) => Math.abs(Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 864e5;
  const usadas = new Set(todosLosUsos().filter((u) => dias(u.date, fecha) < BLOQUEO_DIAS).map((u) => u.clave));
  const fotos = conFotoReal();
  return lugaresDelSitio()
    .filter((l) => KINDS_PORTENOS.includes(l.kind) && fotos.has(l.id) && !esPostal(l.id) && !esPostal(l.name) && !usadas.has(`sitio:${l.id}`))
    .filter((l) => !barrio || sinTildes(l.barrio) === sinTildes(barrio));
}

if (process.argv[1]?.endsWith('anti-turista.mjs')) {
  const i = process.argv.indexOf('--lugares');
  if (i < 0) throw new Error('Uso: node scripts/social/anti-turista.mjs --lugares [AAAA-MM-DD] [--barrio "Villa Crespo"]');
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(process.argv[i + 1] ?? '') ? process.argv[i + 1] : undefined;
  const b = process.argv.indexOf('--barrio');
  const ls = await lugaresPortenos({ fecha, barrio: b > 0 ? process.argv[b + 1] : null });
  const porBarrio = Object.groupBy(ls, (/** @type {any} */ l) => l.barrio);
  console.log(`# Lugares de porteños con foto real libre (${ls.length}); en Remotion la foto es "id": "<id del lugar>"\n`);
  for (const [barrio, xs] of Object.entries(porBarrio).sort((a, b) => b[1].length - a[1].length)) console.log(`- ${barrio}: ${xs.map((/** @type {any} */ l) => `${l.id} (${l.kind})`).join(', ')}`);
}
