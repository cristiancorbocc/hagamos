// Recomendador determinístico puro (13_MOTOR_Y_MODELO.md §3–5).
// Sin fetch, sin IA, sin geolocalización, sin analytics, sin precios en runtime.

import { fnv1a } from './hash';
import { affinityBonus, type Personalization } from './personalization';
import type {
  Audience,
  BudgetBand,
  DurationBand,
  Mission,
  Preferences,
  RecommendationResult,
  RelaxedDimension,
  SelectorPreferences,
  Setting,
} from './types';

export const MAX_RESULTS = 3;

/** Tolerancias fijas de duración (13 §3). Fronteras inclusivas. */
export const DURATION_TOLERANCE: Record<DurationBand, { min: number; max: number }> = {
  short: { min: 0, max: 75 },
  medium: { min: 45, max: 150 },
  long: { min: 90, max: Number.POSITIVE_INFINITY },
};

/** Defaults neutros para “Sorpréndannos”. Nunca incluye gasto obligatorio. */
export const SURPRISE_PREFERENCES: SelectorPreferences = {
  audience: 'couple',
  ages: 'any',
  duration: 'any',
  budget: 'low_optional_cost',
  setting: 'either',
  energy: 'any',
  environment: 'both',
};

export const DEFAULT_PREFERENCES: SelectorPreferences = { ...SURPRISE_PREFERENCES };

export interface RecommendOptions {
  /**
   * Solo para vista local de desarrollo/revisión editorial: permite ideas no publicadas.
   * No relaja ninguna otra regla dura. El build de producción usa false.
   */
  allowUnpublished?: boolean;
  /** Personalización en el dispositivo (ver personalization.ts): solo reordena y evita lo que no gustó. */
  personalization?: Personalization;
}

const BUDGET_RANK: Record<BudgetBand, number> = {
  free_required: 0,
  low_optional_cost: 1,
  flexible: 2,
};

/** Públicos de una idea: 'couple' (legado) → ['couple']; lista → lista; otro valor → ninguno. */
export function audiencesOf(m: Pick<Mission, 'audience'>): Audience[] {
  if (m.audience === 'couple') return ['couple'];
  return Array.isArray(m.audience) ? m.audience : [];
}

export function isPublished(m: Mission): boolean {
  return m.published && m.editorialStatus === 'approved';
}

export function withinDurationTolerance(minutes: number, band: DurationBand): boolean {
  const t = DURATION_TOLERANCE[band];
  return minutes >= t.min && minutes <= t.max;
}

export type DurationMatch = 'any' | 'exact' | 'tolerance' | null;

export function durationMatch(m: Mission, duration: Preferences['duration']): DurationMatch {
  if (duration === 'any') return 'any';
  if (!withinDurationTolerance(m.estimatedMinutes, duration)) return null;
  return m.durationBand.includes(duration) ? 'exact' : 'tolerance';
}

/** ¿La idea tiene una variante ejecutable en ese contexto? */
export function hasVariantFor(m: Mission, setting: Exclude<Setting, 'either'>): boolean {
  const text = setting === 'home' ? m.variants.home : m.variants.outdoors;
  return typeof text === 'string' && text.trim().length > 0;
}

export type SettingMatch = 'any' | 'exact' | 'variant' | null;

export function settingMatch(m: Mission, setting: Setting): SettingMatch {
  if (setting === 'either') return 'any';
  if (m.setting === setting) return 'exact';
  if (m.setting === 'either' && hasVariantFor(m, setting)) return 'variant';
  return null;
}

export function budgetAllowed(m: Mission, budget: BudgetBand): boolean {
  switch (budget) {
    case 'free_required':
      return !m.requiredCost && m.budgetBand === 'free_required';
    case 'low_optional_cost':
      return !m.requiredCost && BUDGET_RANK[m.budgetBand] <= BUDGET_RANK.low_optional_cost;
    case 'flexible':
      return true;
  }
}

function energyScore(m: Mission, energy: Preferences['energy']): number | null {
  if (energy === 'any') return 0;
  if (m.energy === energy) return 2;
  if (m.energy === 'mixed') return 1;
  return null;
}

function environmentScore(m: Mission, environment: Preferences['environment']): number | null {
  if (environment === 'both') return 0;
  if (m.environment === environment) return 2;
  if (m.environment === 'both') return 1;
  return null;
}

/** Reglas duras salvo la exclusión de IDs vistos (que se aplica después). */
export function passesHardRules(
  m: Mission,
  prefs: Pick<Preferences, 'audience' | 'duration' | 'budget' | 'setting'> & Partial<Pick<Preferences, 'ages'>>,
  options: RecommendOptions = {},
): boolean {
  if (!options.allowUnpublished && !isPublished(m)) return false;
  if (m.locale !== 'es-AR') return false;
  if (!audiencesOf(m).includes(prefs.audience)) return false;
  // Con chicos, la edad es regla dura: nunca un plan pensado para otra edad.
  if (prefs.audience === 'family' && prefs.ages && prefs.ages !== 'any' && !(m.ages ?? []).includes(prefs.ages))
    return false;
  if (!budgetAllowed(m, prefs.budget)) return false;
  if (settingMatch(m, prefs.setting) === null) return false;
  if (durationMatch(m, prefs.duration) === null) return false;
  return true;
}

/** Puntuación solo para ordenar (13 §4). No se expone en la UI. */
export function scoreMission(m: Mission, prefs: Preferences, seen: ReadonlySet<string>): number {
  let score = 0;

  const d = durationMatch(m, prefs.duration);
  if (d === 'exact') score += 3;
  else if (d === 'tolerance') score += 1;

  const s = settingMatch(m, prefs.setting);
  if (s === 'exact') score += 4;
  else if (s === 'variant') score += 2;

  if (prefs.budget !== 'flexible') {
    score += m.budgetBand === prefs.budget ? 4 : 2;
  }

  score += energyScore(m, prefs.energy) ?? 0;
  score += environmentScore(m, prefs.environment) ?? 0;

  if (!seen.has(m.id)) score += 1;
  return score;
}

const RELAXATION_ORDER: RelaxedDimension[] = ['environment', 'energy'];

export function recommend(
  catalog: readonly Mission[],
  prefs: Preferences,
  options: RecommendOptions = {},
): RecommendationResult {
  const hard = catalog.filter((m) => passesHardRules(m, prefs, options));
  if (hard.length === 0) {
    return { missions: [], relaxed: [], messageKey: 'no-results', allSeen: false };
  }

  const excluded = new Set(prefs.excludedIds);
  const fresh = hard.filter((m) => !excluded.has(m.id));
  // Lo marcado “Ni ahí” se evita mientras quede alguna alternativa (nunca deja la tanda vacía por eso).
  const disliked = new Set(options.personalization?.disliked ?? []);
  const liked = fresh.filter((m) => !disliked.has(m.id));
  const pool = liked.length > 0 ? liked : fresh;
  if (pool.length === 0) {
    return { missions: [], relaxed: [], messageKey: 'no-results', allSeen: true };
  }

  // Relajación secundaria explícita: environment → energy. Nunca costo/setting/duración.
  // Solo se relaja (y se informa) una dimensión que la persona eligió; “da igual” no filtra.
  const active: RelaxedDimension[] = RELAXATION_ORDER.filter((d) =>
    d === 'environment' ? prefs.environment !== 'both' : prefs.energy !== 'any',
  );
  const stages = active.map((_, i) => active.slice(0, i + 1));
  stages.unshift([]);

  let relaxed: RelaxedDimension[] = [];
  let candidates: Mission[] = [];
  for (const stage of stages) {
    candidates = pool.filter(
      (m) =>
        (stage.includes('environment') || environmentScore(m, prefs.environment) !== null) &&
        (stage.includes('energy') || energyScore(m, prefs.energy) !== null),
    );
    relaxed = stage;
    if (candidates.length > 0) break;
  }

  const ranked = candidates
    .map((m) => ({
      m,
      score: scoreMission(m, prefs, excluded) + affinityBonus(m, options.personalization?.affinity),
      tie: fnv1a(`${prefs.seed}:${m.id}`),
    }))
    .sort((a, b) => b.score - a.score || a.tie - b.tie || a.m.id.localeCompare(b.m.id))
    .map((r) => r.m);

  const missions = pickDiverse(ranked, MAX_RESULTS);

  let messageKey: RecommendationResult['messageKey'];
  if (relaxed.length > 0) messageKey = 'relaxed-secondary-filters';
  else if (missions.length < MAX_RESULTS) messageKey = 'fewer-than-three';

  return { missions, relaxed: [...relaxed], messageKey, allSeen: false };
}

/**
 * Elige hasta `max` evitando repetir el style principal (styles[0]).
 * Segunda pasada: permite duplicar style solo si no hay alternativa (13 §5.4).
 */
export function pickDiverse(ranked: readonly Mission[], max: number): Mission[] {
  const picked: Mission[] = [];
  const usedStyles = new Set<string>();
  for (const m of ranked) {
    if (picked.length >= max) break;
    const primary = m.styles[0];
    if (primary !== undefined && usedStyles.has(primary)) continue;
    picked.push(m);
    if (primary !== undefined) usedStyles.add(primary);
  }
  for (const m of ranked) {
    if (picked.length >= max) break;
    if (!picked.includes(m)) picked.push(m);
  }
  return picked;
}
