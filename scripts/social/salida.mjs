// «Armá tu salida» (molde 7, conectado al robot el 28/12/2026; dueño: «Dale, conectalo»). La pieza dice las tres paradas
// por su id del sitio y el robot pone las coordenadas, el mapa y el recorrido a pie. Acá se controla, sin red y 48 h antes,
// que la salida exista de verdad: tres lugares del sitio, en el barrio que anuncia, a pie y de entretenimiento.
import { TIPOS_CULTURALES, lugaresDelSitio } from './anti-turista.mjs';
import { coordsLugar } from './coords-lugar.mjs';

/** Línea recta máxima entre dos paradas (unos 20 minutos caminando por las calles). */
export const MAX_RECTA_M = 1200;
const plano = (/** @type {any} */ s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Distancia en metros entre dos puntos [lat, lon]. @param {number[]} a @param {number[]} b */
export const metros = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180)) * 111320;

/**
 * Problemas de una pieza de «Armá tu salida» (vacío = está bien).
 * @param {any} pieza ya con su corte aplicado, si corresponde
 * @param {any[]} [lugares] @param {(id: string) => number[] | null} [coords]
 */
export function problemasDeSalida(pieza, lugares = lugaresDelSitio(), coords = coordsLugar) {
  /** @type {string[]} */
  const e = [];
  const ids = pieza?.salida?.paradas ?? [];
  if (ids.length !== 3 || new Set(ids).size !== 3) return ['"salida": { "paradas": [...] } lleva 3 ids distintos de src/places/places.ts, en el orden en que se caminan'];
  if (pieza.corte?.planes?.length !== 3) e.push('corte.planes lleva 3 paradas, en el mismo orden que salida.paradas');
  const barrio = pieza.corte?.gancho?.barrio;
  /** @type {number[][]} */
  const puntos = [];
  for (const id of ids) {
    const l = lugares.find((x) => x.id === id), p = coords(id);
    if (!l) { e.push(`«${id}» no está en src/places/places.ts`); continue; }
    if (!p) e.push(`«${l.name}» no tiene coordenadas en src/places/coords.ts: el mapa no se puede dibujar`);
    else puntos.push(p);
    if (plano(l.barrio) !== plano(barrio)) e.push(`«${l.name}» queda en ${l.barrio} y la salida dice ${barrio}`);
    if (TIPOS_CULTURALES.has(l.kind)) e.push(`«${l.name}» es de tipo «${l.kind}»: la salida es de noche, elegí un bar, un lugar para comer, música en vivo o un boliche`);
  }
  if (puntos.length === 3) for (const i of [0, 1]) {
    const m = metros(puntos[i], puntos[i + 1]);
    if (m > MAX_RECTA_M) e.push(`de la parada ${i + 1} a la ${i + 2} hay ${Math.round(m)} m en línea recta (máximo ${MAX_RECTA_M}): no es una salida a pie`);
  }
  // Los minutos y los kilómetros los calcula el robot con el recorrido real y van en pantalla: si la voz los dice, pueden no coincidir.
  for (const s of pieza.segmentos ?? []) if (/\b(minutos?|cuadras?|metros|kil[oó]metros?)\b/iu.test(s.texto ?? '')) e.push(`la voz no dice minutos, cuadras ni kilómetros, los pone el robot en el mapa: «${s.texto}»`);
  return e;
}
