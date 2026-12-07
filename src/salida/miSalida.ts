// "Mi salida" (dueño, 06/12/2026): hasta 5 paradas (lugares, actividades de la agenda y escapadas) guardadas en este
// navegador, sin registrarse. Solo ids y el tipo: nunca datos personales. Este módulo es chico a propósito (va en la
// primera carga, lo usan el botón "Sumar a mi salida" y el acceso flotante); los datos de cada parada se resuelven en
// `resolve.ts`, que se baja aparte.

export type StopKind = 'lugar' | 'evento' | 'escapada';

export interface Stop {
  k: StopKind;
  id: string;
}

export const SALIDA_KEY = 'hagamos:salida';
export const SALIDA_MAX = 5;
/** Para votar hacen falta al menos 2 opciones; más de 4 ya no se compara de un vistazo en el celular. */
export const VOTO_MIN = 2;
export const VOTO_MAX = 4;
const CHANGE = 'hagamos:salida-cambio';

/** Ids de lugares (slug), escapadas (slug) y actividades ("pl-4mrbpo"): letras, números, guiones, puntos y guion bajo. */
const ID_OK = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const KINDS: readonly StopKind[] = ['lugar', 'evento', 'escapada'];
const PREFIX: Record<StopKind, string> = { lugar: 'l', evento: 'e', escapada: 'x' };

export const sameStop = (a: Stop, b: Stop) => a.k === b.k && a.id === b.id;

/** Limpia lo leído (del almacenamiento o de un link): tipo conocido, id válido, sin repetidos y hasta `max`. */
export function cleanStops(raw: unknown, max = SALIDA_MAX): Stop[] {
  if (!Array.isArray(raw)) return [];
  const out: Stop[] = [];
  for (const s of raw) {
    const k = (s as Stop | null)?.k;
    const id = (s as Stop | null)?.id;
    if (!KINDS.includes(k as StopKind) || typeof id !== 'string' || !ID_OK.test(id)) continue;
    const stop = { k: k as StopKind, id };
    if (!out.some((o) => sameStop(o, stop))) out.push(stop);
    if (out.length >= max) break;
  }
  return out;
}

function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

const EMPTY: Stop[] = [];
let cache: { raw: string | null; stops: Stop[] } = { raw: null, stops: EMPTY };

/** Paradas guardadas (la misma lista mientras no cambie: sirve para useSyncExternalStore). */
export function readSalida(): Stop[] {
  let raw: string | null = null;
  try {
    raw = store()?.getItem(SALIDA_KEY) ?? null;
  } catch {
    raw = null;
  }
  if (raw === cache.raw) return cache.stops;
  let stops = EMPTY;
  try {
    stops = raw ? cleanStops(JSON.parse(raw)) : EMPTY;
  } catch {
    stops = EMPTY;
  }
  cache = { raw, stops };
  return stops;
}

/** Guarda y avisa a todo lo que muestra la salida. false si el navegador no deja guardar. */
export function writeSalida(stops: readonly Stop[]): boolean {
  const s = store();
  if (!s) return false;
  try {
    const clean = cleanStops(stops);
    if (clean.length) s.setItem(SALIDA_KEY, JSON.stringify(clean));
    else s.removeItem(SALIDA_KEY);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(CHANGE));
  return true;
}

export type AddResult = 'sumada' | 'quitada' | 'llena' | 'error';

/** Suma la parada al final o, si ya estaba, la saca. Con 5 paradas no suma más. */
export function toggleStop(stop: Stop): AddResult {
  const now = readSalida();
  if (now.some((s) => sameStop(s, stop))) return writeSalida(now.filter((s) => !sameStop(s, stop))) ? 'quitada' : 'error';
  if (now.length >= SALIDA_MAX) return 'llena';
  return writeSalida([...now, stop]) ? 'sumada' : 'error';
}

/** Mueve una parada un lugar para arriba (-1) o para abajo (+1). */
export function moveStop(stops: readonly Stop[], index: number, dir: -1 | 1): Stop[] {
  const to = index + dir;
  if (to < 0 || to >= stops.length) return [...stops];
  const next = [...stops];
  [next[index], next[to]] = [next[to]!, next[index]!];
  return next;
}

export function subscribeSalida(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const onStorage = (e: StorageEvent) => {
    if (e.key === SALIDA_KEY) cb();
  };
  window.addEventListener(CHANGE, cb);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener('storage', onStorage);
  };
}

/** Para el link de votación: "l-plaza-de-mayo,e-pl-4mrbpo,x-tigre" (2 a 4 opciones). */
export function encodeVoto(stops: readonly Stop[], max = VOTO_MAX): string {
  return stops
    .slice(0, max)
    .map((s) => `${PREFIX[s.k]}-${s.id}`)
    .join(',');
}

/** Lee ?p= del link de votación. Lo que no se entiende se ignora (nunca se muestra tal cual). */
export function decodeVoto(param: string | null, max = VOTO_MAX): Stop[] {
  if (!param) return [];
  const byPrefix = Object.fromEntries(Object.entries(PREFIX).map(([k, p]) => [p, k as StopKind]));
  const raw = param
    .split(',')
    .slice(0, 12)
    .map((part) => {
      const m = /^([lex])-(.+)$/.exec(part.trim());
      return m ? { k: byPrefix[m[1]!], id: m[2] } : null;
    });
  return cleanStops(raw, max);
}

export const VOTAR_PATH = '/votar';
export const votarPath = (stops: readonly Stop[]) => `${VOTAR_PATH}?p=${encodeVoto(stops)}`;
/** Link completo para el grupo, con las comas a la vista (se lee mejor en el chat) y la marca de GA4 de cada voto. */
export const votarShareUrl = (stops: readonly Stop[], siteUrl: string) => `${siteUrl}${votarPath(stops)}&utm_source=whatsapp&utm_medium=share&utm_campaign=votar`;

/** Salida armada para compartir (dueño, 06/12/2026): el itinerario completo, en orden, hasta 5 paradas. */
export const SALIDA_ARMADA_PATH = '/salida-armada';
export const salidaArmadaPath = (stops: readonly Stop[]) => `${SALIDA_ARMADA_PATH}?p=${encodeVoto(stops, SALIDA_MAX)}`;
export const salidaArmadaShareUrl = (stops: readonly Stop[], siteUrl: string) =>
  `${siteUrl}${salidaArmadaPath(stops)}&utm_source=whatsapp&utm_medium=share&utm_campaign=salida_armada`;

/** Suma varias paradas al final de la salida guardada (sin repetir, hasta 5). Devuelve cuántas entraron o null si no se pudo guardar. */
export function addStops(stops: readonly Stop[]): { sumadas: number; faltaron: number } | null {
  const now = readSalida();
  const nuevas = stops.filter((s) => !now.some((o) => sameStop(o, s)));
  const next = [...now, ...nuevas].slice(0, SALIDA_MAX);
  if (!writeSalida(next)) return null;
  return { sumadas: next.length - now.length, faltaron: nuevas.length - (next.length - now.length) };
}

/** Pide abrir el panel de "Mi salida" desde cualquier parte (lo escucha el acceso flotante). */
export const ABRIR_SALIDA = 'hagamos:abrir-salida';
export const abrirSalida = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ABRIR_SALIDA));
};
