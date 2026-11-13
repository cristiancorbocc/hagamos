// Validación del catálogo según 13_MOTOR_Y_MODELO.md §1 (tipos + coherencias).
// Sin dependencias: errores legibles en español para CI y revisión editorial.

import { withinDurationTolerance } from './recommender';
import type { Mission } from './types';

const DURATION_BANDS = ['short', 'medium', 'long'] as const;
const BUDGET_BANDS = ['free_required', 'low_optional_cost', 'flexible'] as const;
const SETTINGS = ['home', 'out', 'either'] as const;
const ENVIRONMENTS = ['indoors', 'outdoors', 'both'] as const;
const ENERGIES = ['calm', 'active', 'mixed'] as const;
const STYLES = [
  'play',
  'conversation',
  'creative',
  'surprise',
  'teamwork',
  'exploration',
  'calm',
] as const;
const STATUSES = ['draft', 'reviewed', 'approved'] as const;
const VARIANT_KEYS = ['rain', 'lowEnergy', 'home', 'outdoors'] as const;
const AUDIENCES = ['couple', 'friends', 'group', 'family'] as const;
const AGE_BANDS = ['baby', 'toddler', 'preschool', 'kid'] as const;

const ALLOWED_KEYS = new Set([
  'id',
  'version',
  'locale',
  'audience',
  'ages',
  'title',
  'hook',
  'steps',
  'estimatedMinutes',
  'durationBand',
  'requiredCost',
  'budgetBand',
  'optionalCosts',
  'setting',
  'environment',
  'energy',
  'styles',
  'prepMinutes',
  'materialsOptional',
  'variants',
  'safetyNotes',
  'accessibilityNotes',
  'editorialStatus',
  'published',
  'createdAt',
  'updatedAt',
]);

export const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isNonEmptyString = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => isNonEmptyString(x));
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === 'string' && (list as readonly string[]).includes(v);

export function validateMission(input: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(input)) return ['no es un objeto'];
  const m = input;

  for (const key of Object.keys(m)) {
    if (!ALLOWED_KEYS.has(key)) errors.push(`campo desconocido "${key}"`);
  }

  if (!isNonEmptyString(m.id) || !ID_PATTERN.test(m.id)) errors.push('id debe ser kebab-case');
  if (!isInt(m.version) || m.version < 1) errors.push('version debe ser entero >= 1');
  if (m.locale !== 'es-AR') errors.push('locale debe ser es-AR');
  if (m.audience !== 'couple') {
    if (!Array.isArray(m.audience) || m.audience.length === 0)
      errors.push('audience debe ser "couple" o una lista de públicos');
    else {
      if (!m.audience.every((a) => oneOf(AUDIENCES, a))) errors.push('audience contiene valor inválido');
      if (new Set(m.audience).size !== m.audience.length) errors.push('audience tiene repetidos');
    }
  }
  // Edades: obligatorias si el plan es para familia; no se aceptan en otro caso.
  const forFamily = Array.isArray(m.audience) && m.audience.includes('family');
  if (forFamily) {
    if (!Array.isArray(m.ages) || m.ages.length === 0) errors.push('un plan para familia requiere ages');
    else {
      if (!m.ages.every((a) => oneOf(AGE_BANDS, a))) errors.push('ages contiene valor inválido');
      if (new Set(m.ages).size !== m.ages.length) errors.push('ages tiene repetidos');
    }
    if (!isStringArray(m.safetyNotes) || m.safetyNotes.length === 0)
      errors.push('un plan para familia requiere al menos una nota de seguridad');
  } else if (m.ages !== undefined) errors.push('ages solo aplica a planes para familia');
  if (!isNonEmptyString(m.title)) errors.push('title requerido');
  else if (m.title.length > 80) errors.push('title demasiado largo (>80)');
  if (!isNonEmptyString(m.hook)) errors.push('hook requerido');

  if (!isStringArray(m.steps)) errors.push('steps debe ser lista de textos');
  else if (m.steps.length < 3 || m.steps.length > 6) errors.push('steps debe tener entre 3 y 6');

  if (!isInt(m.estimatedMinutes) || m.estimatedMinutes <= 0)
    errors.push('estimatedMinutes debe ser entero > 0');

  if (!Array.isArray(m.durationBand) || m.durationBand.length === 0) {
    errors.push('durationBand requiere al menos una banda');
  } else {
    if (!m.durationBand.every((b) => oneOf(DURATION_BANDS, b)))
      errors.push('durationBand contiene valor inválido');
    if (new Set(m.durationBand).size !== m.durationBand.length)
      errors.push('durationBand tiene repetidos');
    if (isInt(m.estimatedMinutes)) {
      for (const b of m.durationBand) {
        if (oneOf(DURATION_BANDS, b) && !withinDurationTolerance(m.estimatedMinutes, b)) {
          errors.push(`durationBand "${b}" incompatible con ${m.estimatedMinutes} min`);
        }
      }
    }
  }

  if (typeof m.requiredCost !== 'boolean') errors.push('requiredCost debe ser boolean');
  if (!oneOf(BUDGET_BANDS, m.budgetBand)) errors.push('budgetBand inválido');
  if (!isStringArray(m.optionalCosts)) errors.push('optionalCosts debe ser lista de textos');

  // Coherencia de presupuesto (13 §1).
  if (m.budgetBand === 'free_required') {
    if (m.requiredCost !== false) errors.push('free_required implica requiredCost=false');
    if (Array.isArray(m.optionalCosts) && m.optionalCosts.length > 0)
      errors.push('free_required no debe listar costos (aunque sean optativos)');
  }
  if (m.budgetBand === 'low_optional_cost' && m.requiredCost !== false)
    errors.push('low_optional_cost implica requiredCost=false');

  if (!oneOf(SETTINGS, m.setting)) errors.push('setting inválido');
  if (!oneOf(ENVIRONMENTS, m.environment)) errors.push('environment inválido');
  if (!oneOf(ENERGIES, m.energy)) errors.push('energy inválido');

  if (!Array.isArray(m.styles) || m.styles.length < 1 || m.styles.length > 3) {
    errors.push('styles debe tener entre 1 y 3');
  } else {
    if (!m.styles.every((s) => oneOf(STYLES, s))) errors.push('styles contiene valor inválido');
    if (new Set(m.styles).size !== m.styles.length) errors.push('styles tiene repetidos');
  }

  if (!isInt(m.prepMinutes) || m.prepMinutes < 0) errors.push('prepMinutes debe ser entero >= 0');
  if (!isStringArray(m.materialsOptional)) errors.push('materialsOptional debe ser lista de textos');

  if (!isRecord(m.variants)) {
    errors.push('variants debe ser objeto');
  } else {
    for (const [k, v] of Object.entries(m.variants)) {
      if (!oneOf(VARIANT_KEYS, k)) errors.push(`variante desconocida "${k}"`);
      if (!isNonEmptyString(v)) errors.push(`variante "${k}" vacía`);
    }
    // Coherencia de escenario (13 §1).
    if (m.setting === 'either') {
      if (!isNonEmptyString(m.variants.home)) errors.push('setting either requiere variants.home');
      if (!isNonEmptyString(m.variants.outdoors))
        errors.push('setting either requiere variants.outdoors (variante para salir)');
    }
  }

  if (!isStringArray(m.safetyNotes)) errors.push('safetyNotes debe ser lista de textos');
  if (!isStringArray(m.accessibilityNotes))
    errors.push('accessibilityNotes debe ser lista de textos');

  if (!oneOf(STATUSES, m.editorialStatus)) errors.push('editorialStatus inválido');
  if (typeof m.published !== 'boolean') errors.push('published debe ser boolean');
  else if (m.published !== (m.editorialStatus === 'approved'))
    errors.push('published debe ser true solo si editorialStatus=approved');

  for (const key of ['createdAt', 'updatedAt'] as const) {
    if (m[key] !== undefined && !(typeof m[key] === 'string' && ISO_UTC.test(m[key])))
      errors.push(`${key} debe ser ISO UTC`);
  }

  return errors;
}

export interface CatalogValidation {
  missions: Mission[];
  errors: string[];
}

/** Valida el catálogo completo. Las ideas inválidas no se exponen. */
export function validateCatalog(input: unknown): CatalogValidation {
  if (!Array.isArray(input)) return { missions: [], errors: ['el catálogo debe ser una lista'] };
  const errors: string[] = [];
  const missions: Mission[] = [];
  const ids = new Set<string>();
  const titles = new Set<string>();

  input.forEach((raw, index) => {
    const label = isRecord(raw) && typeof raw.id === 'string' ? raw.id : `#${index}`;
    const own = validateMission(raw);
    if (isRecord(raw)) {
      if (typeof raw.id === 'string') {
        if (ids.has(raw.id)) own.push('id duplicado');
        ids.add(raw.id);
      }
      if (typeof raw.title === 'string') {
        const t = raw.title.trim().toLocaleLowerCase('es-AR');
        if (titles.has(t)) own.push('título duplicado');
        titles.add(t);
      }
    }
    if (own.length > 0) errors.push(...own.map((e) => `${label}: ${e}`));
    else missions.push(raw as unknown as Mission);
  });

  return { missions, errors };
}
