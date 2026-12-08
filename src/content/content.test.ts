// Validación del catálogo real (corre en CI con `npm test` y `npm run validate:content`).
import { describe, expect, it } from 'vitest';
import seedRaw from '../../content/missions_seed.json';
import { recommend } from '../domain/recommender';
import { validateCatalog } from '../domain/schema';
import type { Mission } from '../domain/types';
import { makePrefs } from '../test/fixtures';
import { ALL_MISSIONS, CATALOG_ERRORS, RAW_CATALOG } from './catalog';
import claudeDrafts from './missions_drafts_claude.json';
import familyDrafts from './missions_family_claude.json';
import casaDrafts from './missions_casa_claude.json';
import { CASA_ERRORS, CASA_MISSIONS } from './catalogCasa';

describe('catálogo', () => {
  it('ningún plan llama “app” al sitio (somos un sitio web)', () => {
    for (const raw of [seedRaw, claudeDrafts, familyDrafts, casaDrafts]) expect(JSON.stringify(raw)).not.toMatch(/\bapps?\b/i);
  });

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

  it("los 27 planes revisados están aprobados; los nuevos esperan revisión (published solo con approved)", () => {
    const curated = ALL_MISSIONS.filter((m) => !m.id.startsWith("familia-") && !m.id.startsWith("casa-"));
    const approved = curated.filter((m) => m.editorialStatus === "approved");
    // 21 revisados el 2026-11-11 + 6 de la mejora semanal, aprobados por el dueño el 2026-11-30.
    expect(approved).toHaveLength(27);
    for (const m of approved) expect(m.published).toBe(true);
    for (const m of curated.filter((x) => x.editorialStatus !== "approved")) {
      expect(m.editorialStatus).toBe("draft");
      expect(m.published).toBe(false);
    }
  });

  it("hay planes para cada público", () => {
    const count = (a: string) =>
      ALL_MISSIONS.filter((m) => (m.audience === "couple" ? ["couple"] : m.audience).includes(a as never)).length;
    expect(count("couple")).toBeGreaterThanOrEqual(15);
    expect(count("friends")).toBeGreaterThanOrEqual(15);
    expect(count("group")).toBeGreaterThanOrEqual(10);
  });

  it("familia: 20 planes aprobados por el dueño (2026-11-13), todos con edades y nota de seguridad", () => {
    const family = ALL_MISSIONS.filter((m) => m.id.startsWith("familia-"));
    expect(validateCatalog(familyDrafts).errors).toEqual([]);
    expect(family).toHaveLength(20);
    for (const m of family) {
      expect(m.audience).toEqual(["family"]);
      expect(m.editorialStatus).toBe("approved");
      expect(m.published).toBe(true);
      expect(m.ages?.length).toBeGreaterThan(0);
      expect(m.safetyNotes.length).toBeGreaterThan(0);
      expect(m.requiredCost).toBe(false);
    }
  });

  it("familia: cada edad tiene tres planes, también sin gastar, en casa y afuera", () => {
    for (const ages of ["baby", "toddler", "preschool", "kid"] as const) {
      const base = { audience: "family", ages } as const;
      expect(recommend(ALL_MISSIONS, makePrefs(base), { allowUnpublished: true }).missions).toHaveLength(3);
      expect(recommend(ALL_MISSIONS, makePrefs({ ...base, budget: "free_required" }), { allowUnpublished: true }).missions.length).toBeGreaterThanOrEqual(2);
      for (const setting of ["home", "out"] as const) {
        const res = recommend(ALL_MISSIONS, makePrefs({ ...base, setting }), { allowUnpublished: true });
        expect(res.missions.length).toBeGreaterThan(0);
        for (const m of res.missions) expect(m.ages).toContain(ages);
      }
    }
  });

  it("familia: “Exploradores de un barrio nuevo” quedó solo para 6 o más", () => {
    expect(ALL_MISSIONS.find((m) => m.id === "familia-020")?.ages).toEqual(["kid"]);
  });

  it("familia: un plan para otra edad nunca aparece (regla dura)", () => {
    const res = recommend(ALL_MISSIONS, makePrefs({ audience: "family", ages: "baby" }), { allowUnpublished: true });
    for (const m of res.missions) expect(m.ages).toContain("baby");
    const couple = recommend(ALL_MISSIONS, makePrefs({ audience: "couple" }), { allowUnpublished: true });
    for (const m of couple.missions) expect(m.id.startsWith("familia-")).toBe(false);
  });

  it('planes en casa (dueño, 07/12/2026): valen solos, son de casa y los de chicos traen edades y seguridad', () => {
    expect(CASA_ERRORS).toEqual([]);
    // Viajan aparte, pero con el catálogo base no repiten ids ni títulos.
    expect(validateCatalog([...RAW_CATALOG, ...casaDrafts]).errors).toEqual([]);
    const casa = CASA_MISSIONS;
    expect(casa).toHaveLength(casaDrafts.length);
    expect(casa.length).toBeGreaterThanOrEqual(30);
    for (const m of casa) {
      expect(m.setting).toBe('home');
      expect(m.published).toBe(true);
      expect(m.requiredCost).toBe(false);
      if (Array.isArray(m.audience) && m.audience.includes('family')) expect(m.safetyNotes.length).toBeGreaterThan(0);
    }
  });

  it('el archivo de borradores nuevos valida por sí solo', () => {
    expect(validateCatalog(claudeDrafts).errors).toEqual([]);
  });

  it('textos sin la palabra “gratis” ni montos de dinero', () => {
    const text = JSON.stringify([...RAW_CATALOG, ...casaDrafts]).toLowerCase();
    expect(text).not.toMatch(/gratis/);
    expect(text).not.toMatch(/\$\s?\d|ars\s?\d|usd/);
  });

  it("en modo producción (solo publicadas) hay tres planes para pareja, amigos y grupo", () => {
    for (const audience of ["couple", "friends", "group"] as const) {
      expect(recommend(ALL_MISSIONS, makePrefs({ audience })).missions).toHaveLength(3);
    }
  });

  it('al menos tres planes para salidas cortas afuera y planes largos sin gastar en casa', () => {
    // Huecos detectados en la mejora semanal del 2026-11-23 (había 0 a 2 planes).
    for (const audience of ['couple', 'friends', 'group'] as const) {
      for (const budget of ['free_required', 'low_optional_cost', 'flexible'] as const) {
        const shortOut = makePrefs({ audience, budget, duration: 'short', setting: 'out' });
        expect(recommend(ALL_MISSIONS, shortOut, { allowUnpublished: true }).missions).toHaveLength(3);
      }
      const longFreeHome = makePrefs({ audience, budget: 'free_required', duration: 'long', setting: 'home' });
      expect(recommend(ALL_MISSIONS, longFreeHome, { allowUnpublished: true }).missions).toHaveLength(3);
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
