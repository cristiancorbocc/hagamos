// "¿Fuiste? ¿Valió la pena?" (dueño, 27/12/2026: «una puntuación y opcional el comentario»). El puntaje va a GA4 como un
// evento por nota (opinion_1 … opinion_5, sin nada personal) y el robot los suma en content/producto/opiniones.json. El
// comentario va al Worker infra/fichas, que lo manda por mail a chehagamos@gmail.com: se lee, no se publica solo.
import OPINIONES from '../../content/producto/opiniones.json';
import { store } from '../salida/miSalida';

/** 'juego': el botón de opinión de Famoso por barrio (dueño, 29/12/2026: «sumá un botón de feedback en el juego»). */
export type TipoOpinado = 'event' | 'place' | 'juego';
export const OPINION_API = '/api/opinion';
export const MAX_COMENTARIO = 500;
/** Con menos opiniones, un promedio no dice nada: no se muestra. */
export const MIN_OPINIONES = 5;
export const NOTAS = [
  [1, 'Ni ahí'],
  [2, 'Flojo'],
  [3, 'Zafó'],
  [4, 'Muy bueno'],
  [5, 'Un golazo'],
] as const;
export type Nota = (typeof NOTAS)[number][0];

export const rutaOpinada = (tipo: TipoOpinado, id: string) => `/${{ event: 'agenda', place: 'lugares', juego: 'juegos' }[tipo]}/${id}`;

/** Promedio y cantidad de una ficha, o null si todavía no llega al mínimo. */
export function promedioDe(tipo: TipoOpinado, id: string, datos: Readonly<Record<string, readonly number[]>> = OPINIONES.fichas): { promedio: string; total: number } | null {
  const n = datos[rutaOpinada(tipo, id)];
  const total = n?.reduce((a, b) => a + b, 0) ?? 0;
  if (!n || n.length !== 5 || total < MIN_OPINIONES) return null;
  const suma = n.reduce((a, b, i) => a + b * (i + 1), 0);
  return { promedio: (suma / total).toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), total };
}

export const OPINE_KEY = 'hagamos:opine';
const leer = (): string[] => {
  try {
    const raw: unknown = JSON.parse(store()?.getItem(OPINE_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
export const yaOpino = (tipo: TipoOpinado, id: string) => leer().includes(rutaOpinada(tipo, id));
export function anotarOpinion(tipo: TipoOpinado, id: string): void {
  try {
    store()?.setItem(OPINE_KEY, JSON.stringify([...new Set([...leer(), rutaOpinada(tipo, id)])].slice(-200)));
  } catch {
    // Sin almacenamiento: a lo sumo se lo volvemos a preguntar.
  }
}
