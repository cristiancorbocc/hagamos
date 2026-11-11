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

  it("revisión editorial del CEO (2026-11-11): seeds curados, sin los descartados", () => {
    const seeds = seedRaw as unknown as Mission[];
    expect(seeds.map((m) => m.id)).toEqual(["carta-002", "carta-003", "carta-006"]);
    for (const s of seeds) expect(ALL_MISSIONS.find((m) => m.id === s.id)).toEqual(s);
  });

  it("los planes descartados no vuelven a aparecer", () => {
    for (const id of ["carta-001", "carta-004", "carta-005"]) expect(ALL_MISSIONS.find((m) => m.id === id)).toBeUndefined();
  });

  it("los 21 planes están aprobados y publicados (published solo con approved)", () => {
    expect(ALL_MISSIONS).toHaveLength(21);
    for (const m of ALL_MISSIONS) {
      expect(m.editorialStatus).toBe("approved");
      expect(m.published).toBe(true);
    }
  });

  it("hay planes para cada público", () => {
    const count = (a: string) =>
      ALL_MISSIONS.filter((m) => (m.audience === "couple" ? ["couple"] : m.audience).includes(a as never)).length;
    expect(count("couple")).toBeGreaterThanOrEqual(15);
    expect(count("friends")).toBeGreaterThanOrEqual(15);
    expect(count("group")).toBeGreaterThanOrEqual(10);
  });

  it('el archivo de borradores nuevos valida por sí solo', () => {
    expect(validateCatalog(claudeDrafts).errors).toEqual([]);
  });

  it('textos sin la palabra “gratis” ni montos de dinero', () => {
    const text = JSON.stringify(RAW_CATALOG).toLowerCase();
    expect(text).not.toMatch(/gratis/);
    expect(text).not.toMatch(/\$\s?\d|ars\s?\d|usd/);
  });

  it("en modo producción (solo publicadas) hay tres planes para pareja, amigos y grupo", () => {
    for (const audience of ["couple", "friends", "group"] as const) {
      expect(recommend(ALL_MISSIONS, makePrefs({ audience })).missions).toHaveLength(3);
    }
  });

  it('hay ideas para combinaciones básicas', () => {
    const combos = [
      makePrefs({ setting: 'home', budget: 'free_required', duration: 'short' }),
      makePrefs({ setting: 'out', budget: 'free_required' }),
      makePrefs({ duration: 'medium' }),
      makePrefs({ duration: 'long' }),
    ];
    for (const prefs of combos) {
      const res = recommend(ALL_MISSIONS, prefs);
      expect(res.missions.length).toBeGreaterThan(0);
    }
  });
});
