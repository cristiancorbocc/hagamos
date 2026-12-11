// Cortes de los subtítulos (sin Remotion): así los tests y el CI lo prueban sin instalar remotion/node_modules.
import type { Palabra } from './marca';
import { partirFrase } from './maqueta';

const DEBIL = /^[¿¡]?(el|la|los|las|un|una|unos|unas|de|del|al|a|en|y|e|o|u|que|se|para|con|por|sin|su|sus|mi|tu|lo|le|les|me|te|nos|muy|más|tan)$/i;

/**
 * Frases de hasta 4 palabras, cortadas en los signos del guion (. , ; : ? !) o en una pausa de la voz. Nunca terminan
 * en artículo, preposición o conjunción (se estira hasta 6) ni dejan una palabra sola al final de la oración.
 */
export function frasesDe(palabras: Palabra[], max = 4) {
  const out: Palabra[][] = [];
  let cur: Palabra[] = [];
  // Una marca con dos palabras ("casi nadie") se separa en dos, repartiendo el tiempo por letras.
  const sueltas = palabras.flatMap((p) => {
    const ws = p.w.trim().split(/\s+/).filter(Boolean);
    if (ws.length < 2) return [p];
    const n = ws.reduce((s, w) => s + w.length, 0);
    let t = p.t0;
    return ws.map((w) => {
      const t1 = t + ((p.t1 - p.t0) * w.length) / n;
      const x = { w, t0: t, t1 };
      t = t1;
      return x;
    });
  });
  const cierra = (w: string) => /[.,;:?!…]$/.test(w);
  sueltas.forEach((p, i) => {
    if (cur.length && p.t0 - cur[cur.length - 1]!.t1 > 0.3) {
      out.push(cur);
      cur = [];
    }
    cur.push(p);
    const sig = sueltas[i + 1];
    // Si lo que queda de la oración es una sola palabra, va en este renglón ("de 1951." no queda huérfano).
    const huerfana = sig && cierra(sig.w) && !cierra(p.w) && cur.length < max + 2;
    if (cierra(p.w) || (cur.length >= max && !huerfana && (!DEBIL.test(p.w) || cur.length >= max + 2))) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
}

/** Las frases de los subtítulos tal como se dibujan: ninguna pasa de dos renglones (maqueta.ts; dueño, 11/12/2026). */
export const frasesSubs = (palabras: Palabra[], max = 4) => frasesDe(palabras, max).flatMap(partirFrase);
