// Estado global: catálogo de esta build, datos de invitado (localStorage), sesión
// (sessionStorage), selector y avisos accesibles. Todo local: la única salida es la medición con permiso.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { trackEvent } from '../analytics/analytics';
import { abrirSalida, LISTA_PRIMERA_VEZ, primeraVezEnLista } from '../salida/miSalida';
import { getCatalogAll, subscribeCatalogExtra } from '../content/catalogExtra';
import { personalizationFrom } from '../domain/personalization';
import { DEFAULT_PREFERENCES, MAX_RESULTS, recommend } from '../domain/recommender';
import type { Mission, SelectorPreferences } from '../domain/types';
import {
  GUEST_STORAGE_KEY,
  LEGACY_SALIDA_KEY,
  SALIDA_CAMBIO,
  clearGuestData,
  emptyGuestData,
  loadGuestData,
  probeStorage,
  saveGuestData,
  withBackToLater,
  withDone,
  withFeedback,
  withRestored,
  withSaved,
  withoutItem,
  withBookmark,
  withoutBookmark,
  withRestoredBookmark,
  isBookmarked,
  type BookmarkKind,
  type Feedback,
  type GuestData,
  type KeyValueStore,
  type SavedItem,
} from '../storage/guestStorage';
import {
  SESSION_STORAGE_KEY,
  loadSession,
  newSession,
  saveSession,
  type SessionData,
} from '../storage/sessionStorage';

export type StorageHealth = 'ok' | 'unavailable' | 'failed';

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

export type SelectorPhase = 'selector' | 'results';

export interface AppStateValue {
  catalog: readonly Mission[];
  includesDrafts: boolean;
  guest: GuestData;
  storageHealth: StorageHealth;
  recoveredNotice: boolean;
  dismissRecoveredNotice: () => void;
  session: SessionData;
  phase: SelectorPhase;
  setPhase: (phase: SelectorPhase) => void;
  draftPrefs: SelectorPreferences;
  setDraftPrefs: (prefs: SelectorPreferences) => void;
  runRecommendation: (prefs: SelectorPreferences) => void;
  seeAgain: () => void;
  save: (id: string) => void;
  unsave: (id: string) => void;
  /** Guarda o saca una actividad de la agenda o un lugar ("Mi finde"). */
  toggleBookmark: (kind: BookmarkKind, id: string) => void;
  markDone: (id: string) => void;
  backToLater: (id: string) => void;
  setFeedback: (id: string, feedback: Feedback) => void;
  remove: (id: string) => void;
  clearAll: () => void;
  toast: Toast | null;
  announce: (message: string, action?: Toast['action']) => void;
  dismissToast: () => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export interface AppStateProviderProps {
  children: ReactNode;
  /** Inyectables para tests. */
  catalog?: readonly Mission[];
  includesDrafts?: boolean;
  localStore?: KeyValueStore | null;
  sessionStore?: KeyValueStore | null;
  now?: () => Date;
}

const defaultNow = () => new Date();

function defaultLocal(): KeyValueStore | null {
  return probeStorage(() => (typeof window === 'undefined' ? undefined : window.localStorage));
}
function defaultSession(): KeyValueStore | null {
  return probeStorage(() => (typeof window === 'undefined' ? undefined : window.sessionStorage));
}

export function AppStateProvider({
  children,
  catalog: catalogProp,
  includesDrafts = __INCLUDE_DRAFTS__,
  localStore,
  sessionStore,
  now = defaultNow,
}: AppStateProviderProps) {
  // Catálogo base + ideas de casa: viajan aparte del JS de entrada (catalogExtra.ts), salvo que un test inyecte el suyo.
  const loaded = useSyncExternalStore(subscribeCatalogExtra, getCatalogAll, getCatalogAll);
  const catalog = catalogProp ?? loaded;
  // Se resuelven una sola vez por montaje (lazy state, no refs durante el render).
  const [initial] = useState(() => {
    const local = localStore === undefined ? defaultLocal() : localStore;
    const sessionKV = sessionStore === undefined ? defaultSession() : sessionStore;
    return { local, sessionKV, loaded: loadGuestData(local), sess: loadSession(sessionKV) };
  });
  const { local, sessionKV } = initial;

  const [guest, setGuest] = useState<GuestData>(initial.loaded.data);
  const [storageHealth, setStorageHealth] = useState<StorageHealth>(
    initial.loaded.status === 'unavailable' ? 'unavailable' : 'ok',
  );
  const [recoveredNotice, setRecoveredNotice] = useState(initial.loaded.status === 'recovered');
  const [session, setSession] = useState<SessionData>(initial.sess);
  const [phase, setPhase] = useState<SelectorPhase>(initial.sess.result ? 'results' : 'selector');
  const [draftPrefs, setDraftPrefs] = useState<SelectorPreferences>(
    initial.sess.result?.prefs ?? initial.loaded.data.lastPreferences ?? DEFAULT_PREFERENCES,
  );
  const [toast, setToast] = useState<Toast | null>(null);
  const toastId = useRef(0);

  const announce = useCallback((message: string, action?: Toast['action']) => {
    toastId.current += 1;
    setToast(action ? { id: toastId.current, message, action } : { id: toastId.current, message });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  // Persistencia: cada cambio de datos de invitado se escribe y se informa si falla.
  const guestRef = useRef<GuestData>(initial.loaded.data);
  const commitGuest = useCallback(
    (updater: (prev: GuestData) => GuestData) => {
      const prev = guestRef.current;
      const next = updater(prev);
      if (next === prev) return;
      guestRef.current = next;
      setGuest(next);
      const status = saveGuestData(local, next);
      if (status === 'quota' || status === 'error') setStorageHealth('failed');
      // Las guardadas y "Mi salida" son una sola lista: el acceso flotante y los botones "Guardar" se enteran.
      else if (status === 'ok' && typeof window !== 'undefined') window.dispatchEvent(new Event(SALIDA_CAMBIO));
    },
    [local],
  );

  // Si la lista cambió por otro camino (el panel de la salida, otra pestaña), se vuelve a leer: nunca se pisa con lo viejo.
  useEffect(() => {
    if (!local) return;
    const releer = () => {
      const { data } = loadGuestData(local);
      if (JSON.stringify(data) === JSON.stringify(guestRef.current)) return;
      guestRef.current = data;
      setGuest(data);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === GUEST_STORAGE_KEY || e.key === null) releer();
    };
    window.addEventListener(SALIDA_CAMBIO, releer);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SALIDA_CAMBIO, releer);
      window.removeEventListener('storage', onStorage);
    };
  }, [local]);

  const commitSession = useCallback(
    (next: SessionData) => {
      setSession(next);
      saveSession(sessionKV, next);
    },
    [sessionKV],
  );

  const persistNote = storageHealth === 'ok' ? 'en este dispositivo' : 'solo mientras esté abierta esta pestaña';

  const runWith = useCallback(
    (prefs: SelectorPreferences, base: SessionData) => {
      const options = {
        allowUnpublished: includesDrafts,
        personalization: personalizationFrom(Object.values(guestRef.current.items), catalog),
      };
      const fresh = recommend(catalog, { ...prefs, seed: base.seed, excludedIds: base.seen }, options);
      // Nunca una pantalla vacía si hay planes para esta búsqueda: si quedan pocos sin ver,
      // se completa con los que mejor encajan; si ya se vieron todos, se vuelve a empezar.
      let result = fresh;
      let recycled = false;
      if (fresh.missions.length < MAX_RESULTS) {
        const full = recommend(catalog, { ...prefs, seed: base.seed, excludedIds: [] }, options);
        const have = new Set(fresh.missions.map((m) => m.id));
        const missions = [...fresh.missions, ...full.missions.filter((m) => !have.has(m.id))].slice(0, MAX_RESULTS);
        recycled = fresh.missions.length === 0 && missions.length > 0;
        if (missions.length > fresh.missions.length) {
          const from = fresh.missions.length > 0 ? fresh : full;
          result = { ...from, missions, allSeen: false };
          if (missions.length === MAX_RESULTS && result.messageKey === 'fewer-than-three') delete result.messageKey;
        }
      }
      const ids = result.missions.map((m) => m.id);
      const seen = recycled ? ids : Array.from(new Set([...base.seen, ...ids]));
      const next: SessionData = {
        ...base,
        seen,
        result: {
          prefs,
          ids,
          relaxed: result.relaxed,
          allSeen: result.allSeen,
          ...(recycled ? { recycled: true } : {}),
          ...(result.messageKey ? { messageKey: result.messageKey } : {}),
        },
      };
      trackEvent(result.missions.length > 0 ? 'generate_plans' : 'no_results', {
        content_type: 'plan',
        audience: prefs.audience,
        ages: prefs.ages,
        duration: prefs.duration,
        budget: prefs.budget,
        setting: prefs.setting,
        results: result.missions.length,
        recycled,
      });
      commitSession(next);
      setDraftPrefs(prefs);
      setPhase('results');
      commitGuest((prev) => ({ ...prev, lastPreferences: prefs }));
    },
    [catalog, includesDrafts, commitSession, commitGuest],
  );

  const runRecommendation = useCallback(
    (prefs: SelectorPreferences) => runWith(prefs, session),
    [runWith, session],
  );

  const seeAgain = useCallback(() => {
    const prefs = session.result?.prefs ?? draftPrefs;
    runWith(prefs, { ...session, seen: [] });
  }, [runWith, session, draftPrefs]);

  const save = useCallback(
    (id: string) => {
      commitGuest((prev) => withSaved(prev, id, now()));
      trackEvent('save_plan', { content_type: 'plan', item_id: id });
      announce(`Listo, quedó en “Para después” (${persistNote}).`);
    },
    [commitGuest, now, announce, persistNote],
  );

  const restoreItem = useCallback(
    (item: SavedItem) => {
      commitGuest((prev) => withRestored(prev, item));
      announce('Listo, volvió.');
    },
    [commitGuest, announce],
  );

  const removeWithUndo = useCallback(
    (id: string, message: string) => {
      const prevItem = guestRef.current.items[id];
      commitGuest((prev) => withoutItem(prev, id));
      announce(
        message,
        prevItem ? { label: 'Deshacer', run: () => restoreItem(prevItem) } : undefined,
      );
    },
    [commitGuest, announce, restoreItem],
  );

  const unsave = useCallback((id: string) => removeWithUndo(id, 'Sacada de guardadas.'), [removeWithUndo]);

  const toggleBookmark = useCallback(
    (kind: BookmarkKind, id: string) => {
      const prev = guestRef.current.bookmarks?.[`${kind}:${id}`];
      if (prev) {
        commitGuest((d) => withoutBookmark(d, kind, id));
        announce('Sacado de tu lista.', {
          label: 'Deshacer',
          run: () => {
            commitGuest((d) => withRestoredBookmark(d, prev));
            announce('Listo, volvió.');
          },
        });
        return;
      }
      if (isBookmarked(guestRef.current, kind, id)) return;
      commitGuest((d) => withBookmark(d, kind, id, now()));
      trackEvent('save_plan', { content_type: kind === 'evento' ? 'event' : 'place', item_id: id });
      // La primera vez, cómo funciona Mi lista y el atajo para verla (dueño, 15/12/2026).
      if (primeraVezEnLista()) {
        announce(LISTA_PRIMERA_VEZ, { label: 'Ver mi lista', run: abrirSalida });
        return;
      }
      // Con Deshacer (07/12/2026): un toque de más en la lista no obliga a ir a Guardadas a sacarlo.
      announce(`Sumado a tu lista (${persistNote}).`, {
        label: 'Deshacer',
        run: () => {
          commitGuest((d) => withoutBookmark(d, kind, id));
          announce('Listo, lo sacamos.');
        },
      });
    },
    [commitGuest, now, announce, persistNote],
  );
  const remove = useCallback((id: string) => removeWithUndo(id, 'Sacada de la lista.'), [removeWithUndo]);

  const markDone = useCallback(
    (id: string) => {
      const prevItem = guestRef.current.items[id];
      commitGuest((prev) => withDone(prev, id, now()));
      announce('¡Bien ahí! Quedó en “Hechas”.', {
        label: 'Deshacer',
        run: () =>
          prevItem ? restoreItem(prevItem) : commitGuest((prev) => withoutItem(prev, id)),
      });
    },
    [commitGuest, now, announce, restoreItem],
  );

  const backToLater = useCallback(
    (id: string) => {
      commitGuest((prev) => withBackToLater(prev, id));
      announce('La volvimos a “Para después”.');
    },
    [commitGuest, announce],
  );

  const setFeedback = useCallback(
    (id: string, feedback: Feedback) => {
      commitGuest((prev) => withFeedback(prev, id, feedback));
      announce('Gracias por contarnos. Queda solo en tu dispositivo.');
    },
    [commitGuest, announce],
  );

  const clearAll = useCallback(() => {
    const ok = clearGuestData([local, sessionKV], [GUEST_STORAGE_KEY, LEGACY_SALIDA_KEY, SESSION_STORAGE_KEY, 'hagamos:lista-vista', 'hagamos:opine']);
    const empty = emptyGuestData();
    guestRef.current = empty;
    setGuest(empty);
    const fresh = newSession();
    setSession(fresh);
    setPhase('selector');
    setDraftPrefs(DEFAULT_PREFERENCES);
    setRecoveredNotice(false);
    announce(
      ok
        ? 'Listo, borramos todo lo del sitio en este dispositivo.'
        : 'No pudimos borrar todo el almacenamiento del navegador. Probá borrar los datos del sitio desde la configuración del navegador.',
    );
  }, [local, sessionKV, announce]);

  const value = useMemo<AppStateValue>(
    () => ({
      catalog,
      includesDrafts,
      guest,
      storageHealth,
      recoveredNotice,
      dismissRecoveredNotice: () => setRecoveredNotice(false),
      session,
      phase,
      setPhase,
      draftPrefs,
      setDraftPrefs,
      runRecommendation,
      seeAgain,
      save,
      unsave,
      toggleBookmark,
      markDone,
      backToLater,
      setFeedback,
      remove,
      clearAll,
      toast,
      announce,
      dismissToast,
    }),
    [
      catalog,
      includesDrafts,
      guest,
      storageHealth,
      recoveredNotice,
      session,
      phase,
      draftPrefs,
      runRecommendation,
      seeAgain,
      save,
      unsave,
      toggleBookmark,
      markDone,
      backToLater,
      setFeedback,
      remove,
      clearAll,
      toast,
      announce,
      dismissToast,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

/** Avisos accesibles; fuera del proveedor (pruebas aisladas) no hace nada. */
export function useAnnounce(): AppStateValue['announce'] {
  return useContext(AppStateContext)?.announce ?? noopAnnounce;
}

const noopAnnounce: AppStateValue['announce'] = () => undefined;

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState fuera de AppStateProvider');
  return ctx;
}

/** Guardar actividades y lugares; fuera del proveedor (tests de componentes sueltos) devuelve null y no se muestra. */
export function useBookmarks(): Pick<AppStateValue, 'guest' | 'toggleBookmark'> | null {
  return useContext(AppStateContext);
}
