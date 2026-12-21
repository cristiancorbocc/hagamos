// Un corte de video por red (dueño, 19/12/2026: «una forma diferente de armar el mismo contenido para TikTok, para
// Instagram y para YouTube»). La pieza lleva, opcional, "cortes": { tiktok: {...}, youtube: {...} }; Instagram, Facebook y
// Threads usan el principal. Cada corte cambia solo la voz (otro guion y otro ritmo): la composición, las fotos y la
// música son las mismas, así los datos verificados no se tocan.
//   "cortes": { "tiktok": { "rate": "+20%", "bloques": ["…", "…"] }, "youtube": { "rate": "+8%", "segmentos": [{ "k": "a", "texto": "…" }] } }
// - "bloques": un texto por segmento, en el mismo orden (misma cantidad que "segmentos" de la pieza).
// - "segmentos": solo los que cambian, por "k" (los demás quedan como en el principal).
// Las buenas prácticas de cada red (rate, duración máxima, zona segura) salen de scripts/social/video-por-red.json (dueño 20/12/2026).
// - Sin ninguno de los dos, se usa el guion principal con otro "rate".

import { NOMBRES_CORTE, rateDe, redDelCorte, zonaAbajoDe } from '../../../scripts/social/video-por-red.mjs';

/** Velocidad de la voz de todas las piezas (dueño, 19/12/2026: «voz +18 %»). */
export const RATE_PRINCIPAL = redDelCorte('principal').voz.rate;
/** Velocidad por defecto de cada corte si la pieza no la dice. */
/** @type {Record<string, string>} */
export const RATE_CORTE = { tiktok: rateDe('tiktok'), youtube: rateDe('youtube') };
export { NOMBRES_CORTE };

/**
 * La pieza con el corte aplicado (no toca la original).
 * @param {any} pieza contenido de remotion/moldes/auto/piezas/<stem>.json
 * @param {string} nombre 'tiktok' | 'youtube'
 */
export function conCorte(pieza, nombre) {
  if (!NOMBRES_CORTE.includes(nombre)) throw new Error(`corte desconocido: ${nombre}`);
  const c = pieza?.cortes?.[nombre];
  if (!c) throw new Error(`la pieza no tiene el corte "${nombre}"`);
  /** @type {any[]} */
  let segmentos = pieza.segmentos;
  if (Array.isArray(c.bloques)) {
    if (c.bloques.length !== segmentos.length) throw new Error(`cortes.${nombre}.bloques tiene ${c.bloques.length} textos y la pieza ${segmentos.length} segmentos`);
    segmentos = segmentos.map((seg, i) => ({ ...seg, texto: c.bloques[i] }));
  }
  if (Array.isArray(c.segmentos)) {
    for (const x of c.segmentos) if (!segmentos.some((seg) => seg.k === x.k)) throw new Error(`cortes.${nombre}.segmentos: no existe el segmento "${x.k}"`);
    segmentos = segmentos.map((seg) => {
      const x = c.segmentos.find((/** @type {any} */ y) => y.k === seg.k);
      // "minBeats" y "gap" opcionales: un corte rápido (TikTok) puede acortar el mínimo de pulsos y la pausa que el principal da a la escena.
      return x ? { ...seg, texto: x.texto ?? seg.texto, ...(typeof x.minBeats === 'number' ? { minBeats: x.minBeats } : {}), ...(typeof x.gap === 'number' ? { gap: x.gap } : {}) } : seg;
    });
  }
  // La zona segura de abajo es la de ESA red (TikTok 480, YouTube Shorts 560); el principal sigue con la suya.
  return { ...pieza, segmentos, rate: c.rate ?? RATE_CORTE[nombre], zonaAbajo: Math.max(pieza.zonaAbajo ?? 0, zonaAbajoDe(nombre)), corteRed: nombre };
}
