// Validación del catálogo real (corre en CI con `npm test` y `npm run validate:content`).
import { describe, expect, it } from 'vitest';
import seedRaw from '../../content/missions_seed.json';
import { recommend } from '../domain/recommender';
import { validateCatalog } from '../domain/schema';
import type { Mission } from '../domain/types';
import { makePrefs } from '../test/fixtures';
import { ALL_MISSIONS, CATALOG_ERRORS, RAW_CATALOG } from './catalog';
import claudeDrafts from './missions_drafts_claude.json';

describe('catálogo', () => {
  it('todas las ideas cumplen el schema', () => {
    expect(CATALOG_ERRORS).toEqual([]);
    expect(ALL_MISSIONS).toHaveLength(RAW_CATALOG.length);
  });

  it('incluye los 6 seeds del paquete sin modificarlos', () => {
    const seeds = seedRaw as unknown as Mission[];
    expect(seeds).toHaveLength(6);
    for (const s of seeds) {
      expect(ALL_MISSIONS.find((m) => m.id === s.id)).toEqual(s);
    }
  });

  it('nada está publicado ni aprobado: seeds y borradores siguen en draft', () => {
    for (const m of ALL_MISSIONS) {
      expect(m.published).toBe(false);
      expect(m.editorialStatus).toBe('draft');
    }
  });

  it('el archivo de borradores nuevos valida por sí solo', () => {
    expect(validateCatalog(claudeDrafts).errors).toEqual([]);
  });

  it('textos sin la palabra “gratis” ni montos de dinero', () => {
    const text = JSON.stringify(RAW_CATALOG).toLowerCase();
    expect(text).not.toMatch(/gratis/);
    expect(text).not.toMatch(/\$\s?\d|ars\s?\d|usd/);
  });

  it('en modo producción (solo publicadas) el motor no devuelve nada hoy', () => {
    const res = recommend(ALL_MISSIONS, makePrefs());
    expect(res.missions).toEqual([]);
  });

  it('en vista de borradores hay ideas para combinaciones básicas', () => {
    const combos = [
      makePrefs({ setting: 'home', budget: 'free_required', duration: 'short' }),
      makePrefs({ setting: 'out', budget: 'free_required' }),
      makePrefs({ duration: 'medium' }),
      makePrefs({ duration: 'long' }),
    ];
    for (const prefs of combos) {
      const res = recommend(ALL_MISSIONS, prefs, { allowUnpublished: true });
      expect(res.missions.length).toBeGreaterThan(0);
    }
  });
});
