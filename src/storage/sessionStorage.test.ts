import { describe, expect, it } from 'vitest';
import { memoryStore } from '../test/fixtures';
import { SESSION_STORAGE_KEY, loadSession, newSession, saveSession } from './sessionStorage';

describe('sesión', () => {
  it('genera semilla nueva si no hay datos', () => {
    const s = loadSession(memoryStore());
    expect(s.seed).toMatch(/^[0-9a-f]+$/);
    expect(s.seen).toEqual([]);
    expect(s.result).toBeNull();
  });

  it('persiste la semilla para que refrescar no cambie resultados', () => {
    const store = memoryStore();
    const s = { ...newSession('abc123'), seen: ['carta-001'] };
    expect(saveSession(store, s)).toBe(true);
    const loaded = loadSession(store);
    expect(loaded.seed).toBe('abc123');
    expect(loaded.seen).toEqual(['carta-001']);
  });

  it('datos corruptos → sesión nueva', () => {
    expect(loadSession(memoryStore({ [SESSION_STORAGE_KEY]: 'xx' })).seen).toEqual([]);
    expect(loadSession(memoryStore({ [SESSION_STORAGE_KEY]: '{"version":7}' })).result).toBeNull();
  });

  it('resultado inválido se descarta', () => {
    const raw = JSON.stringify({ version: 1, seed: 's', seen: [], result: { prefs: { duration: 'x' }, ids: [] } });
    expect(loadSession(memoryStore({ [SESSION_STORAGE_KEY]: raw })).result).toBeNull();
  });

  it('sin storage funciona en memoria', () => {
    expect(loadSession(null).seed).toBeTruthy();
    expect(saveSession(null, newSession())).toBe(false);
  });
});
