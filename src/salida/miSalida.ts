// Guardadas + "Mi salida" (dueño, 06/12/2026; unificadas el 11/12/2026, PRO-03): UNA sola lista de lugares, actividades de la
// agenda y escapadas guardadas en este navegador, sin registrarse (`bookmarks` de `hagamos:guest`). La salida armada (recorrido,
// WhatsApp, votación) usa las primeras 5 en el orden que le des. Solo ids y el tipo: nunca datos personales. Este módulo es
// chico a propósito (va en la primera carga); los datos de cada parada se resuelven en `resolve.ts`, que se baja aparte.
import { GUEST_STORAGE_KEY, LEGACY_SALIDA_KEY, MAX_ITEMS, SALIDA_CAMBIO, bookmarkKey, emptyGuestData, loadGuestData, saveGuestData, type Bookmark } from '../storage/guestStorage';

export type StopKind = 'lugar' | 'evento' | 'escapada';

export interface Stop {
  k: StopKind;
  id: string;
}

/** La lista vive en las guardadas del invitado. La clave vieja (`hagamos:salida`) se migra sola al primer uso. */
export const SALIDA_KEY = GUEST_STORAGE_KEY;
/** Paradas de la salida armada (recorrido, WhatsApp, votación): las primeras 5 de la lista. */
export const SALIDA_MAX = 5;
/** Para votar hacen falta al menos 2 opciones; más de 4 ya no se compara de un vistazo en el celular. */
export const VOTO_MIN = 2;
export const VOTO_MAX = 4;
const CHANGE = SALIDA_CAMBIO;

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

export function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

const EMPTY: Stop[] = [];
let cache: { raw: string | null; stops: Stop[] } = { raw: null, stops: EMPTY };

const byOrder = (a: Bookmark, b: Bookmark) => (a.savedAt < b.savedAt ? -1 : a.savedAt > b.savedAt ? 1 : 0);

/** Guardadas (en el orden en que se armaron; la misma lista mientras no cambie: sirve para useSyncExternalStore). */
export function readSalida(): Stop[] {
  const s = store();
  let raw: string | null = null;
  try {
    // Si quedó la clave vieja, se migra ahora (y se guarda la nueva): ver absorberSalidaVieja.
    if (s?.getItem(LEGACY_SALIDA_KEY) != null) loadGuestData(s);
    raw = s?.getItem(GUEST_STORAGE_KEY) ?? null;
  } catch {
    raw = null;
  }
  if (raw === cache.raw) return cache.stops;
  let stops = EMPTY;
  try {
    const marks = raw ? loadGuestData(s).data.bookmarks : undefined;
    stops = marks ? cleanStops(Object.values(marks).sort(byOrder).map((b) => ({ k: b.kind, id: b.id })), MAX_ITEMS) : EMPTY;
  } catch {
    stops = EMPTY;
  }
  cache = { raw, stops };
  return stops;
}

/**
 * Deja las guardadas (actividades, lugares, escapadas) exactamente como `stops`, en ese orden. Lo que no está se saca; los
 * planes de Ideas no se tocan. false si el navegador no deja guardar.
 */
export function writeSalida(stops: readonly Stop[]): boolean {
  const s = store();
  if (!s) return false;
  try {
    const clean = cleanStops(stops, MAX_ITEMS);
    const data = loadGuestData(s).data ?? emptyGuestData();
    const before = data.bookmarks ?? {};
    // El orden es el de savedAt: se reparten las mismas fechas en el orden nuevo (y las paradas nuevas van al final).
    const fechas = clean
      .map((c) => before[bookmarkKey(c.k, c.id)]?.savedAt)
      .filter((f): f is string => typeof f === 'string')
      .sort();
    const now = Date.now();
    const next: Record<string, Bookmark> = {};
    clean.forEach((c, i) => {
      const prev = before[bookmarkKey(c.k, c.id)];
      const savedAt = prev ? (fechas.shift() as string) : new Date(now + i).toISOString();
      next[bookmarkKey(c.k, c.id)] = { kind: c.k, id: c.id, savedAt };
    });
    const out = { ...data };
    if (Object.keys(next).length) out.bookmarks = next;
    else delete out.bookmarks;
    if (saveGuestData(s, out) !== 'ok') return false;
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(CHANGE));
  return true;
}

export type AddResult = 'sumada' | 'quitada' | 'error';

/** Guarda la parada al final o, si ya estaba, la saca. */
export function toggleStop(stop: Stop): AddResult {
  const now = readSalida();
  if (now.some((s) => sameStop(s, stop))) return writeSalida(now.filter((s) => !sameStop(s, stop))) ? 'quitada' : 'error';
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

/** Suma varias paradas al final de las guardadas (sin repetir). Devuelve cuántas entraron o null si no se pudo guardar. */
export function addStops(stops: readonly Stop[]): { sumadas: number; faltaron: number } | null {
  const now = readSalida();
  const nuevas = stops.filter((s) => !now.some((o) => sameStop(o, s)));
  const next = [...now, ...nuevas];
  if (!writeSalida(next)) return null;
  const sumadas = cleanStops(next, MAX_ITEMS).length - now.length;
  return { sumadas, faltaron: nuevas.length - sumadas };
}

/** Pide abrir el panel de las guardadas desde cualquier parte (lo escucha el acceso flotante). */
export const ABRIR_SALIDA = 'hagamos:abrir-salida';
export const abrirSalida = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ABRIR_SALIDA));
};

/**
 * La primera vez que alguien suma un plan se le explica cómo funciona la lista (dueño, 15/12/2026: "hay que explicar bien
 * cómo funciona"). Se anota en este navegador para no repetirlo; si no se puede anotar, se explica igual.
 */
export const LISTA_PRIMERA_VEZ = 'Lo sumaste a Mi lista. Juntá todos los planes que quieras y mandá la lista entera por WhatsApp, con la fecha y el link de cada uno.';
const LISTA_EXPLICADA_KEY = 'hagamos:lista-explicada';
export function primeraVezEnLista(): boolean {
  const s = store();
  try {
    if (s?.getItem(LISTA_EXPLICADA_KEY)) return false;
    s?.setItem(LISTA_EXPLICADA_KEY, '1');
  } catch {
    // Sin almacenamiento: se explica cada vez, mejor que nunca.
  }
  return true;
}
