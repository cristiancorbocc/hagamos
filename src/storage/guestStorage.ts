// Persistencia de invitado (04 §6): solo IDs de idea, estado, timestamps locales y
// preferencias no sensibles. Schema versionado, migración y fallback si el storage falla.

import { ID_PATTERN } from '../domain/schema';
import type { SelectorPreferences } from '../domain/types';

export const GUEST_STORAGE_KEY = 'hagamos:guest';
/** Lista vieja de "Mi salida" (hasta el 11/12/2026). Se migra a las guardadas y se borra: ver `absorberSalidaVieja`. */
/** Aviso (evento de window) de que cambió la lista de guardadas: lo mandan AppState y el módulo de la salida al guardar. */
export const SALIDA_CAMBIO = 'hagamos:salida-cambio';
export const LEGACY_SALIDA_KEY = 'hagamos:salida';
export const GUEST_SCHEMA_VERSION = 1;

export type ItemStatus = 'saved' | 'done';
export type Feedback = 'liked' | 'meh' | 'not-for-us';

export interface SavedItem {
  id: string;
  status: ItemStatus;
  savedAt: string;
  doneAt?: string;
  feedback?: Feedback;
}

/** Actividades de la agenda y lugares guardados ("Mi finde"). Los planes siguen en `items`, como siempre. */
export type BookmarkKind = 'evento' | 'lugar' | 'escapada';
export interface Bookmark {
  kind: BookmarkKind;
  id: string;
  savedAt: string;
}

export interface GuestData {
  version: typeof GUEST_SCHEMA_VERSION;
  items: Record<string, SavedItem>;
  /** Clave: "evento:<id>" o "lugar:<id>". Opcional: lo guardado antes del 04/12/2026 no lo tiene y se lee igual. */
  bookmarks?: Record<string, Bookmark>;
  lastPreferences?: SelectorPreferences;
}

export const bookmarkKey = (kind: BookmarkKind, id: string) => `${kind}:${id}`;

export type LoadStatus = 'ok' | 'empty' | 'recovered' | 'unavailable';
export type SaveStatus = 'ok' | 'quota' | 'unavailable' | 'error';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const MAX_ITEMS = 500;

export function emptyGuestData(): GuestData {
  return { version: GUEST_SCHEMA_VERSION, items: {} };
}

/** Devuelve el storage solo si realmente se puede escribir (modo privado/bloqueado → null). */
export function probeStorage(getter: () => Storage | undefined): KeyValueStore | null {
  try {
    const s = getter();
    if (!s) return null;
    const probe = '__hagamos_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

const PREF_VALUES: Record<keyof SelectorPreferences, readonly string[]> = {
  audience: ['couple', 'friends', 'group', 'family'],
  ages: ['baby', 'toddler', 'preschool', 'kid', 'any'],
  duration: ['short', 'medium', 'long', 'any'],
  budget: ['free_required', 'low_optional_cost', 'flexible'],
  setting: ['home', 'out', 'either'],
  energy: ['calm', 'active', 'mixed', 'any'],
  environment: ['indoors', 'outdoors', 'both'],
};

export function sanitizePreferences(raw: unknown): SelectorPreferences | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  // Preferencias guardadas antes de existir “¿Quiénes van?” equivalen a pareja (migración sin pérdida).
  // Ídem con la edad de los chicos: lo guardado antes de “En familia” no tenía edad.
  const r = { audience: 'couple', ages: 'any', ...(raw as Record<string, unknown>) } as Record<string, unknown>;
  for (const [key, allowed] of Object.entries(PREF_VALUES)) {
    if (typeof r[key] !== 'string' || !allowed.includes(r[key])) return undefined;
  }
  return {
    audience: r.audience,
    ages: r.ages,
    duration: r.duration,
    budget: r.budget,
    setting: r.setting,
    energy: r.energy,
    environment: r.environment,
  } as SelectorPreferences;
}

function isIsoDate(v: unknown): v is string {
  return typeof v === 'string' && !Number.isNaN(Date.parse(v));
}

/** Ids de lugares, escapadas y actividades ("pl-4mrbpo"): los mismos que aceptaba "Mi salida", para no perder ninguno al migrar. */
const BOOKMARK_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;

function sanitizeBookmark(raw: unknown): Bookmark | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.kind !== 'evento' && r.kind !== 'lugar' && r.kind !== 'escapada') return null;
  if (typeof r.id !== 'string' || !BOOKMARK_ID.test(r.id) || !isIsoDate(r.savedAt)) return null;
  return { kind: r.kind, id: r.id, savedAt: r.savedAt };
}

function sanitizeItem(raw: unknown): SavedItem | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !ID_PATTERN.test(r.id)) return null;
  if (r.status !== 'saved' && r.status !== 'done') return null;
  if (!isIsoDate(r.savedAt)) return null;
  const item: SavedItem = { id: r.id, status: r.status, savedAt: r.savedAt };
  if (isIsoDate(r.doneAt)) item.doneAt = r.doneAt;
  if (r.feedback === 'liked' || r.feedback === 'meh' || r.feedback === 'not-for-us')
    item.feedback = r.feedback;
  return item;
}

/**
 * Migra cualquier contenido previo al schema actual.
 * - v1: se sanea campo a campo (descarta lo inválido, conserva lo válido).
 * - versión desconocida/corrupta: se vuelve a vacío y se informa 'recovered'.
 */
export function migrate(raw: unknown): { data: GuestData; recovered: boolean } {
  if (typeof raw !== 'object' || raw === null) return { data: emptyGuestData(), recovered: true };
  const r = raw as Record<string, unknown>;
  if (r.version !== GUEST_SCHEMA_VERSION) return { data: emptyGuestData(), recovered: true };

  const data = emptyGuestData();
  let recovered = false;
  if (typeof r.items === 'object' && r.items !== null) {
    for (const [key, value] of Object.entries(r.items as Record<string, unknown>)) {
      const item = sanitizeItem(value);
      if (item && item.id === key) data.items[key] = item;
      else recovered = true;
    }
  } else if (r.items !== undefined) {
    recovered = true;
  }
  if (typeof r.bookmarks === 'object' && r.bookmarks !== null) {
    for (const [key, value] of Object.entries(r.bookmarks as Record<string, unknown>)) {
      const b = sanitizeBookmark(value);
      if (b && bookmarkKey(b.kind, b.id) === key) (data.bookmarks ??= {})[key] = b;
      else recovered = true;
    }
  } else if (r.bookmarks !== undefined) {
    recovered = true;
  }
  if (r.lastPreferences !== undefined) {
    const prefs = sanitizePreferences(r.lastPreferences);
    if (prefs) data.lastPreferences = prefs;
    else recovered = true;
  }
  return { data, recovered };
}

/**
 * Pasa lo que la gente tenía en "Mi salida" (`hagamos:salida`, lista de {k, id}) a las guardadas (`bookmarks`), en el mismo
 * orden y sin repetir, y borra la clave vieja. Una sola lista (PRO-03, 11/12/2026): nada de lo guardado se pierde.
 */
export function absorberSalidaVieja(data: GuestData, legacyText: string | null, now: Date): { data: GuestData; migrado: boolean } {
  if (!legacyText) return { data, migrado: false };
  let raw: unknown;
  try {
    raw = JSON.parse(legacyText);
  } catch {
    return { data, migrado: true };
  }
  if (!Array.isArray(raw)) return { data, migrado: true };
  const bookmarks = { ...(data.bookmarks ?? {}) };
  let n = 0;
  for (const s of raw) {
    const k = (s as { k?: unknown } | null)?.k;
    const id = (s as { id?: unknown } | null)?.id;
    const kind: BookmarkKind | null = k === 'lugar' || k === 'evento' || k === 'escapada' ? k : null;
    if (!kind || typeof id !== 'string' || !BOOKMARK_ID.test(id)) continue;
    const key = bookmarkKey(kind, id);
    if (bookmarks[key]) continue;
    // Un milisegundo de diferencia por parada: la lista sigue en el orden en que la armaron.
    bookmarks[key] = { kind, id, savedAt: new Date(now.getTime() + n++).toISOString() };
  }
  return { data: { ...data, bookmarks }, migrado: true };
}

export function loadGuestData(store: KeyValueStore | null): { data: GuestData; status: LoadStatus } {
  if (!store) return { data: emptyGuestData(), status: 'unavailable' };
  let text: string | null;
  let legacy: string | null = null;
  try {
    text = store.getItem(GUEST_STORAGE_KEY);
    legacy = store.getItem(LEGACY_SALIDA_KEY);
  } catch {
    return { data: emptyGuestData(), status: 'unavailable' };
  }
  let loaded: { data: GuestData; status: LoadStatus };
  if (text === null) loaded = { data: emptyGuestData(), status: 'empty' };
  else {
    try {
      const { data, recovered } = migrate(JSON.parse(text));
      loaded = { data, status: recovered ? 'recovered' : 'ok' };
    } catch {
      loaded = { data: emptyGuestData(), status: 'recovered' };
    }
  }
  if (legacy !== null) {
    const m = absorberSalidaVieja(loaded.data, legacy, new Date());
    // Primero se guarda la lista nueva y recién después se borra la vieja: si algo falla, no se pierde nada.
    if (m.migrado && saveGuestData(store, m.data) === 'ok') {
      try {
        store.removeItem(LEGACY_SALIDA_KEY);
      } catch {
        /* la clave vieja queda y se vuelve a intentar: no duplica nada */
      }
      loaded = { data: m.data, status: loaded.status === 'empty' ? 'ok' : loaded.status };
    }
  }
  return loaded;
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}

export function saveGuestData(store: KeyValueStore | null, data: GuestData): SaveStatus {
  if (!store) return 'unavailable';
  try {
    store.setItem(GUEST_STORAGE_KEY, JSON.stringify(data));
    return 'ok';
  } catch (error) {
    return isQuotaError(error) ? 'quota' : 'error';
  }
}

export function clearGuestData(stores: Array<KeyValueStore | null>, keys: string[]): boolean {
  let ok = true;
  for (const store of stores) {
    if (!store) continue;
    for (const key of keys) {
      try {
        store.removeItem(key);
      } catch {
        ok = false;
      }
    }
  }
  return ok;
}

// --- Operaciones puras sobre GuestData ---

export function savedCount(data: GuestData): number {
  return Object.keys(data.items).length + Object.keys(data.bookmarks ?? {}).length;
}

export const isBookmarked = (data: GuestData, kind: BookmarkKind, id: string) => Boolean(data.bookmarks?.[bookmarkKey(kind, id)]);

export function withBookmark(data: GuestData, kind: BookmarkKind, id: string, now: Date): GuestData {
  const key = bookmarkKey(kind, id);
  if (data.bookmarks?.[key] || savedCount(data) >= MAX_ITEMS || !ID_PATTERN.test(id)) return data;
  return { ...data, bookmarks: { ...data.bookmarks, [key]: { kind, id, savedAt: now.toISOString() } } };
}

export function withoutBookmark(data: GuestData, kind: BookmarkKind, id: string): GuestData {
  const key = bookmarkKey(kind, id);
  if (!data.bookmarks?.[key]) return data;
  const bookmarks = { ...data.bookmarks };
  delete bookmarks[key];
  return { ...data, bookmarks };
}

export function withRestoredBookmark(data: GuestData, b: Bookmark): GuestData {
  return { ...data, bookmarks: { ...data.bookmarks, [bookmarkKey(b.kind, b.id)]: b } };
}

export function withSaved(data: GuestData, id: string, now: Date): GuestData {
  if (data.items[id]) return data;
  if (savedCount(data) >= MAX_ITEMS) return data;
  return {
    ...data,
    items: { ...data.items, [id]: { id, status: 'saved', savedAt: now.toISOString() } },
  };
}

export function withDone(data: GuestData, id: string, now: Date): GuestData {
  const prev = data.items[id];
  const base: SavedItem = prev ?? { id, status: 'saved', savedAt: now.toISOString() };
  return {
    ...data,
    items: { ...data.items, [id]: { ...base, status: 'done', doneAt: now.toISOString() } },
  };
}

export function withBackToLater(data: GuestData, id: string): GuestData {
  const prev = data.items[id];
  if (!prev) return data;
  const next: SavedItem = { id: prev.id, status: 'saved', savedAt: prev.savedAt };
  return { ...data, items: { ...data.items, [id]: next } };
}

export function withFeedback(data: GuestData, id: string, feedback: Feedback): GuestData {
  const prev = data.items[id];
  if (!prev) return data;
  return { ...data, items: { ...data.items, [id]: { ...prev, feedback } } };
}

export function withoutItem(data: GuestData, id: string): GuestData {
  if (!data.items[id]) return data;
  const items = { ...data.items };
  delete items[id];
  return { ...data, items };
}

export function withRestored(data: GuestData, item: SavedItem): GuestData {
  return { ...data, items: { ...data.items, [item.id]: item } };
}

export function sortedItems(data: GuestData, status: ItemStatus): SavedItem[] {
  return Object.values(data.items)
    .filter((i) => i.status === status)
    .sort((a, b) => {
      const ka = status === 'done' ? (a.doneAt ?? a.savedAt) : a.savedAt;
      const kb = status === 'done' ? (b.doneAt ?? b.savedAt) : b.savedAt;
      return kb.localeCompare(ka) || a.id.localeCompare(b.id);
    });
}
