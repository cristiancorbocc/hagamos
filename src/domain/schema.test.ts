import { describe, expect, it } from 'vitest';
import { makeMission } from '../test/fixtures';
import { validateCatalog, validateMission } from './schema';

const valid = () => makeMission();

describe('validateMission', () => {
  it('acepta una idea válida', () => {
    expect(validateMission(valid())).toEqual([]);
  });

  it.each([
    ['id no kebab-case', { id: 'Carta_1' }],
    ['version 0', { version: 0 }],
    ['locale', { locale: 'en-US' }],
    ['audience', { audience: 'group' }],
    ['title vacío', { title: '  ' }],
    ['hook vacío', { hook: '' }],
    ['menos de 3 pasos', { steps: ['a', 'b'] }],
    ['más de 6 pasos', { steps: ['1', '2', '3', '4', '5', '6', '7'] }],
    ['minutos no enteros', { estimatedMinutes: 12.5 }],
    ['minutos 0', { estimatedMinutes: 0 }],
    ['sin durationBand', { durationBand: [] }],
    ['durationBand inválida', { durationBand: ['eterno'] }],
    ['durationBand incompatible', { estimatedMinutes: 200, durationBand: ['short'] }],
    ['budgetBand inválido', { budgetBand: 'gratis' }],
    ['free_required con requiredCost', { budgetBand: 'free_required', requiredCost: true }],
    ['free_required con costos', { budgetBand: 'free_required', optionalCosts: ['Algo'] }],
    ['low_optional_cost con requiredCost', { budgetBand: 'low_optional_cost', requiredCost: true }],
    ['setting inválido', { setting: 'oficina' }],
    ['environment inválido', { environment: 'space' }],
    ['energy inválido', { energy: 'hyper' }],
    ['sin styles', { styles: [] }],
    ['más de 3 styles', { styles: ['play', 'calm', 'creative', 'surprise'] }],
    ['style inválido', { styles: ['party'] }],
    ['styles repetidos', { styles: ['play', 'play'] }],
    ['prep negativa', { prepMinutes: -1 }],
    ['variante desconocida', { variants: { snow: 'x' } }],
    ['either sin variante home', { setting: 'either', variants: { outdoors: 'x' } }],
    ['either sin variante afuera', { setting: 'either', variants: { home: 'x' } }],
    ['published sin aprobar', { published: true, editorialStatus: 'draft' }],
    ['aprobada sin publicar', { published: false, editorialStatus: 'approved' }],
    ['estado inválido', { editorialStatus: 'live' }],
    ['timestamp no ISO', { createdAt: '03/11/2026' }],
    ['campo desconocido', { price: 100 }],
  ])('rechaza: %s', (_label, override) => {
    expect(validateMission({ ...valid(), ...override }).length).toBeGreaterThan(0);
  });

  it('rechaza campos requeridos ausentes', () => {
    const partial: Record<string, unknown> = { ...valid() };
    delete partial.title;
    expect(validateMission(partial)).toContain('title requerido');
  });

  it('acepta draft no publicado (permitido en CI)', () => {
    expect(validateMission({ ...valid(), editorialStatus: 'draft', published: false })).toEqual([]);
  });

  it('acepta timestamps ISO UTC opcionales', () => {
    expect(validateMission({ ...valid(), createdAt: '2026-11-03T00:00:00Z' })).toEqual([]);
  });
});

describe('validateCatalog', () => {
  it('detecta id duplicado', () => {
    const r = validateCatalog([makeMission({ id: 'a' }), makeMission({ id: 'a', title: 'Otro' })]);
    expect(r.errors.join()).toMatch(/id duplicado/);
    expect(r.missions).toHaveLength(1);
  });

  it('detecta título duplicado (sin importar mayúsculas)', () => {
    const r = validateCatalog([makeMission({ id: 'a', title: 'Hola' }), makeMission({ id: 'b', title: 'HOLA' })]);
    expect(r.errors.join()).toMatch(/título duplicado/);
  });

  it('rechaza JSON que no es lista', () => {
    expect(validateCatalog({}).errors).toEqual(['el catálogo debe ser una lista']);
  });

  it('no expone ideas inválidas', () => {
    const r = validateCatalog([makeMission({ id: 'ok' }), { id: 'roto' }]);
    expect(r.missions.map((m) => m.id)).toEqual(['ok']);
    expect(r.errors.length).toBeGreaterThan(0);
  });
});

describe('audience', () => {
  it('acepta "couple" (legado) y listas válidas', () => {
    expect(validateMission(makeMission({ audience: 'couple' }))).toEqual([]);
    expect(validateMission(makeMission({ audience: ['couple', 'friends', 'group'] }))).toEqual([]);
  });

  it.each([
    ['lista vacía', []],
    ['valor inválido', ['familia']],
    ['repetidos', ['friends', 'friends']],
    ['texto distinto de couple', 'friends'],
  ])('rechaza: %s', (_l, audience) => {
    expect(validateMission({ ...makeMission(), audience }).length).toBeGreaterThan(0);
  });
});
