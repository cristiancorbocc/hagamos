// Tipos normativos según 13_MOTOR_Y_MODELO.md §1–2.

export type DurationBand = 'short' | 'medium' | 'long';
export type BudgetBand = 'free_required' | 'low_optional_cost' | 'flexible';
export type Setting = 'home' | 'out' | 'either';
export type Environment = 'indoors' | 'outdoors' | 'both';
export type Energy = 'calm' | 'active' | 'mixed';
export type Style =
  | 'play'
  | 'conversation'
  | 'creative'
  | 'surprise'
  | 'teamwork'
  | 'exploration'
  | 'calm';
export type EditorialStatus = 'draft' | 'reviewed' | 'approved';
/** Quiénes van. 'couple' = pareja; 'friends' = amigos (2 a 4); 'group' = grupo (5 o más); 'family' = con chicos. */
export type Audience = 'couple' | 'friends' | 'group' | 'family';
/** Edad de los chicos: 0 a 1 año, 1 a 3, 3 a 6 y 6 o más. */
export type AgeBand = 'baby' | 'toddler' | 'preschool' | 'kid';

export interface MissionVariants {
  rain?: string;
  lowEnergy?: string;
  home?: string;
  outdoors?: string;
}

export interface Mission {
  id: string;
  version: number;
  locale: 'es-AR';
  /** Legado v1.4: 'couple'. Desde el rumbo CABA: lista de públicos para los que funciona. */
  audience: 'couple' | Audience[];
  /** Solo planes para familia: edades de los chicos para las que funciona. */
  ages?: AgeBand[];
  title: string;
  hook: string;
  steps: [string, string, string, ...string[]];
  estimatedMinutes: number;
  durationBand: DurationBand[];
  requiredCost: boolean;
  budgetBand: BudgetBand;
  optionalCosts: string[];
  setting: Setting;
  environment: Environment;
  energy: Energy;
  styles: Style[];
  prepMinutes: number;
  materialsOptional: string[];
  variants: MissionVariants;
  safetyNotes: string[];
  accessibilityNotes: string[];
  editorialStatus: EditorialStatus;
  published: boolean;
  /** Opcionales en JSON estático (13 §1); se aceptan si vienen del seed. */
  createdAt?: string;
  updatedAt?: string;
}

export interface Preferences {
  audience: Audience;
  /** Solo aplica con audience 'family'. 'any' = cualquier edad. */
  ages: AgeBand | 'any';
  duration: DurationBand | 'any';
  /** Límite elegido: free_required | low_optional_cost | flexible. */
  budget: BudgetBand;
  /** 'either' = cualquiera. */
  setting: Setting;
  energy: Energy | 'any';
  /** 'both' = da igual. */
  environment: Environment;
  seed: string;
  excludedIds: string[];
}

export type SelectorPreferences = Omit<Preferences, 'seed' | 'excludedIds'>;

export type RelaxedDimension = 'energy' | 'environment';
export type MessageKey = 'no-results' | 'relaxed-secondary-filters' | 'fewer-than-three';

export interface RecommendationResult {
  missions: Mission[];
  relaxed: RelaxedDimension[];
  messageKey?: MessageKey;
  /**
   * true cuando existían ideas válidas pero todas ya se mostraron en la sesión.
   * La UI ofrece "Verlas de nuevo" en lugar de resetear sin aviso (13 §5.5).
   */
  allSeen: boolean;
}
