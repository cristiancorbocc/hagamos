import { describe, expect, it } from 'vitest';
import { memoryStore } from '../test/fixtures';
import {
  GUEST_SCHEMA_VERSION,
  GUEST_STORAGE_KEY,
  MAX_ITEMS,
  clearGuestData,
  emptyGuestData,
  loadGuestData,
  migrate,
  probeStorage,
  saveGuestData,
  sortedItems,
  withBackToLater,
  withDone,
  withFeedback,
  withRestored,
  withSaved,
  withoutItem,
} from './guestStorage';

const T1 = new Date('2026-11-10T10:00:00Z');
const T2 = new Date('2026-11-10T11:00:00Z');

describe('operaciones puras', () => {
  it('guardar, marcar hecha, volver, feedback, quitar y deshacer', () => {
    let d = withSaved(emptyGuestData(), 'carta-001', T1);
    expect(d.items['carta-001']).toEqual({ id: 'carta-001', status: 'saved', savedAt: T1.toISOString() });

    expect(withSaved(d, 'carta-001', T2)).toBe(d); // idempotente

    d = withDone(d, 'carta-001', T2);
    expect(d.items['carta-001']?.status).toBe('done');
    expect(d.items['carta-001']?.doneAt).toBe(T2.toISOString());
    expect(d.items['carta-001']?.savedAt).toBe(T1.toISOString());

    d = withFeedback(d, 'carta-001', 'liked');
    expect(d.items['carta-001']?.feedback).toBe('liked');

    d = withBackToLater(d, 'carta-001');
    expect(d.items['carta-001']).toEqual({ id: 'carta-001', status: 'saved', savedAt: T1.toISOString() });

    const prev = d.items['carta-001']!;
    d = withoutItem(d, 'carta-001');
    expect(d.items['carta-001']).toBeUndefined();
    d = withRestored(d, prev);
    expect(d.items['carta-001']).toEqual(prev);
  });

  it('marcar hecha sin haber guardado crea el registro', () => {
    const d = withDone(emptyGuestData(), 'carta-002', T1);
    expect(d.items['carta-002']?.status).toBe('done');
  });

  it('ordena por más reciente', () => {
    let d = withSaved(emptyGuestData(), 'a', T1);
    d = withSaved(d, 'b', T2);
    expect(sortedItems(d, 'saved').map((i) => i.id)).toEqual(['b', 'a']);
  });

  it('respeta un límite de ítems', () => {
    let d = emptyGuestData();
    for (let i = 0; i < MAX_ITEMS + 5; i += 1) d = withSaved(d, `idea-${i}`, T1);
    expect(Object.keys(d.items)).toHaveLength(MAX_ITEMS);
  });
});

describe('migraciones y datos corruptos', () => {
  it('JSON inválido → vacío y recovered', () => {
    const store = memoryStore({ [GUEST_STORAGE_KEY]: '{no es json' });
    expect(loadGuestData(store)).toEqual({ data: emptyGuestData(), status: 'recovered' });
  });

  it('versión desconocida → vacío y recovered', () => {
    expect(migrate({ version: 99, items: {} })).toEqual({ data: emptyGuestData(), recovered: true });
    expect(migrate(null).recovered).toBe(true);
    expect(migrate('texto').recovered).toBe(true);
  });

  it('v1 con ítems inválidos conserva solo los sanos', () => {
    const raw = {
      version: GUEST_SCHEMA_VERSION,
      items: {
        'carta-001': { id: 'carta-001', status: 'saved', savedAt: T1.toISOString() },
        'carta-002': { id: 'carta-002', status: 'perdida', savedAt: T1.toISOString() },
        'carta-003': { id: 'otro-id', status: 'saved', savedAt: T1.toISOString() },
        'Mal ID': { id: 'Mal ID', status: 'saved', savedAt: T1.toISOString() },
        'carta-004': { id: 'carta-004', status: 'done', savedAt: 'ayer' },
      },
      lastPreferences: { duration: 'short', budget: 'free_required', setting: 'home', energy: 'calm', environment: 'both' },
    };
    const { data, recovered } = migrate(raw);
    expect(Object.keys(data.items)).toEqual(['carta-001']);
    expect(data.lastPreferences?.duration).toBe('short');
    expect(recovered).toBe(true);
  });

  it('descarta campos no previstos (no guarda datos extra)', () => {
    const raw = {
      version: 1,
      items: { a: { id: 'a', status: 'saved', savedAt: T1.toISOString(), email: 'x@y.z' } },
    };
    expect(migrate(raw).data.items.a).toEqual({ id: 'a', status: 'saved', savedAt: T1.toISOString() });
  });

  it('preferencias inválidas se descartan', () => {
    const { data, recovered } = migrate({ version: 1, items: {}, lastPreferences: { duration: 'eterno' } });
    expect(data.lastPreferences).toBeUndefined();
    expect(recovered).toBe(true);
  });

  it('ida y vuelta guardar → cargar', () => {
    const store = memoryStore();
    const d = withSaved(emptyGuestData(), 'carta-001', T1);
    expect(saveGuestData(store, d)).toBe('ok');
    expect(loadGuestData(store)).toEqual({ data: d, status: 'ok' });
  });

  it('sin datos previos → empty', () => {
    expect(loadGuestData(memoryStore()).status).toBe('empty');
  });
});

describe('storage no disponible o lleno', () => {
  it('probeStorage devuelve null si setItem lanza (modo privado/bloqueado)', () => {
    const broken = {
      setItem: () => {
        throw new Error('SecurityError');
      },
      removeItem: () => undefined,
      getItem: () => null,
    } as unknown as Storage;
    expect(probeStorage(() => broken)).toBeNull();
    expect(
      probeStorage(() => {
        throw new Error('acceso denegado');
      }),
    ).toBeNull();
  });

  it('load sin store → unavailable; save sin store → unavailable', () => {
    expect(loadGuestData(null).status).toBe('unavailable');
    expect(saveGuestData(null, emptyGuestData())).toBe('unavailable');
  });

  it('cuota excedida se informa como quota', () => {
    const store = memoryStore();
    store.setItem = () => {
      throw new DOMException('lleno', 'QuotaExceededError');
    };
    expect(saveGuestData(store, emptyGuestData())).toBe('quota');
  });

  it('otro error de escritura se informa como error', () => {
    const store = memoryStore();
    store.setItem = () => {
      throw new Error('raro');
    };
    expect(saveGuestData(store, emptyGuestData())).toBe('error');
  });

  it('getItem que lanza → unavailable', () => {
    const store = memoryStore();
    store.getItem = () => {
      throw new Error('bloqueado');
    };
    expect(loadGuestData(store).status).toBe('unavailable');
  });
});

describe('borrar datos', () => {
  it('elimina las claves de todos los stores', () => {
    const a = memoryStore({ k1: '1', otro: 'x' });
    const b = memoryStore({ k2: '2' });
    expect(clearGuestData([a, b, null], ['k1', 'k2'])).toBe(true);
    expect(a.data.has('k1')).toBe(false);
    expect(a.data.get('otro')).toBe('x'); // no toca datos ajenos
    expect(b.data.size).toBe(0);
  });

  it('informa si no pudo borrar', () => {
    const a = memoryStore({ k1: '1' });
    a.removeItem = () => {
      throw new Error('bloqueado');
    };
    expect(clearGuestData([a], ['k1'])).toBe(false);
  });
});

describe('migración de preferencias sin “¿Quiénes van?”', () => {
  it('preferencias guardadas antes del cambio se leen como pareja, sin aviso de datos dañados', () => {
    const raw = {
      version: 1,
      items: {},
      lastPreferences: { duration: 'short', budget: 'free_required', setting: 'home', energy: 'calm', environment: 'both' },
    };
    const { data, recovered } = migrate(raw);
    expect(data.lastPreferences?.audience).toBe('couple');
    expect(recovered).toBe(false);
  });

  it('acepta amigos y grupo', () => {
    const prefs = { audience: 'group', duration: 'any', budget: 'flexible', setting: 'either', energy: 'any', environment: 'both' };
    expect(migrate({ version: 1, items: {}, lastPreferences: prefs }).data.lastPreferences?.audience).toBe('group');
  });
});
