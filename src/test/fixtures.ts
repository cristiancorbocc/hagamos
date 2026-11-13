import type { Mission, Preferences } from '../domain/types';

/** Idea sintética aprobada y publicada (solo para tests). */
export function makeMission(overrides: Partial<Mission> = {}): Mission {
  return {
    id: 'test-mission',
    version: 1,
    locale: 'es-AR',
    audience: 'couple',
    title: 'Idea de prueba',
    hook: 'Una idea sintética para pruebas.',
    steps: ['Paso uno.', 'Paso dos.', 'Paso tres.'],
    estimatedMinutes: 45,
    durationBand: ['short'],
    requiredCost: false,
    budgetBand: 'free_required',
    optionalCosts: [],
    setting: 'home',
    environment: 'indoors',
    energy: 'calm',
    styles: ['play'],
    prepMinutes: 0,
    materialsOptional: [],
    variants: {},
    safetyNotes: [],
    accessibilityNotes: [],
    editorialStatus: 'approved',
    published: true,
    ...overrides,
  };
}

export function makePrefs(overrides: Partial<Preferences> = {}): Preferences {
  return {
    audience: 'couple',
    ages: 'any',
    duration: 'any',
    budget: 'flexible',
    setting: 'either',
    energy: 'any',
    environment: 'both',
    seed: 'seed-a',
    excludedIds: [],
    ...overrides,
  };
}

/** Store en memoria compatible con KeyValueStore. */
export function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
}
