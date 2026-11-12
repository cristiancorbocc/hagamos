// Estado de sesión (pestaña): semilla y IDs ya mostrados, para que refrescar no cambie
// los resultados y “Otra tanda” no repita. Se guarda en sessionStorage; si no hay, en memoria.

import { createSessionSeed } from '../domain/hash';
import { ID_PATTERN } from '../domain/schema';
import type { MessageKey, RelaxedDimension, SelectorPreferences } from '../domain/types';
import { sanitizePreferences, type KeyValueStore } from './guestStorage';

export const SESSION_STORAGE_KEY = 'hagamos:session';
export const SESSION_SCHEMA_VERSION = 1;

export interface StoredResult {
  prefs: SelectorPreferences;
  ids: string[];
  relaxed: RelaxedDimension[];
  messageKey?: MessageKey;
  allSeen: boolean;
  /** Ya se habían visto todos los de esta búsqueda y se vuelven a mostrar los mejores. */
  recycled?: boolean;
}

export interface SessionData {
  version: typeof SESSION_SCHEMA_VERSION;
  seed: string;
  seen: string[];
  result: StoredResult | null;
}

export function newSession(seed = createSessionSeed()): SessionData {
  return { version: SESSION_SCHEMA_VERSION, seed, seen: [], result: null };
}

const MESSAGE_KEYS: readonly string[] = ['no-results', 'relaxed-secondary-filters', 'fewer-than-three'];

function sanitizeResult(raw: unknown): StoredResult | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const prefs = sanitizePreferences(r.prefs);
  if (!prefs) return null;
  if (!Array.isArray(r.ids) || !r.ids.every((id) => typeof id === 'string' && ID_PATTERN.test(id)))
    return null;
  if (!Array.isArray(r.relaxed) || !r.relaxed.every((d) => d === 'energy' || d === 'environment'))
    return null;
  const result: StoredResult = {
    prefs,
    ids: r.ids.slice(0, 3) as string[],
    relaxed: r.relaxed as RelaxedDimension[],
    allSeen: r.allSeen === true,
  };
  if (r.recycled === true) result.recycled = true;
  if (typeof r.messageKey === 'string' && MESSAGE_KEYS.includes(r.messageKey))
    result.messageKey = r.messageKey as MessageKey;
  return result;
}

export function loadSession(store: KeyValueStore | null): SessionData {
  if (!store) return newSession();
  try {
    const text = store.getItem(SESSION_STORAGE_KEY);
    if (!text) return newSession();
    const r = JSON.parse(text) as Record<string, unknown>;
    if (r.version !== SESSION_SCHEMA_VERSION || typeof r.seed !== 'string' || !r.seed) return newSession();
    const seen = Array.isArray(r.seen)
      ? r.seen.filter((id): id is string => typeof id === 'string' && ID_PATTERN.test(id))
      : [];
    return { version: SESSION_SCHEMA_VERSION, seed: r.seed, seen, result: sanitizeResult(r.result) };
  } catch {
    return newSession();
  }
}

export function saveSession(store: KeyValueStore | null, data: SessionData): boolean {
  if (!store) return false;
  try {
    store.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
