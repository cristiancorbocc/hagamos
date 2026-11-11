// Textos es-AR separados de la lógica (11 §6). Nunca la palabra “gratis”.

import type { Audience, Energy, Environment, Mission, RelaxedDimension, Setting, Style } from './types';

export const AUDIENCE_LABEL: Record<Audience, string> = {
  couple: 'En pareja',
  friends: 'Con amigos',
  group: 'En grupo',
};

export const AUDIENCE_HINT: Record<Audience, string> = {
  couple: 'Dos personas',
  friends: 'De 2 a 4',
  group: '5 o más',
};

export const SETTING_LABEL: Record<Setting, string> = {
  home: 'En casa',
  out: 'Afuera',
  either: 'En casa o afuera',
};

export const ENERGY_LABEL: Record<Energy, string> = {
  calm: 'Tranqui',
  active: 'Con movimiento',
  mixed: 'Energía mixta',
};

export const ENVIRONMENT_LABEL: Record<Environment, string> = {
  indoors: 'Bajo techo',
  outdoors: 'Al aire libre',
  both: 'Bajo techo o al aire libre',
};

export const STYLE_LABEL: Record<Style, string> = {
  play: 'Juego',
  conversation: 'Conversación',
  creative: 'Creatividad',
  surprise: 'Sorpresa',
  teamwork: 'En equipo',
  exploration: 'Exploración',
  calm: 'Calma',
};

export const RELAXED_LABEL: Record<RelaxedDimension, string> = {
  environment: 'adentro/afuera',
  energy: 'energía',
};

export const VARIANT_LABEL = {
  rain: 'Si llueve',
  lowEnergy: 'Con poca energía',
  home: 'En casa',
  outdoors: 'Afuera',
} as const;

export function costLabel(m: Pick<Mission, 'budgetBand' | 'requiredCost'>): string {
  if (m.requiredCost) return 'Requiere gasto';
  switch (m.budgetBand) {
    case 'free_required':
      return 'Sin gasto obligatorio';
    case 'low_optional_cost':
      return 'Gasto bajo y opcional';
    case 'flexible':
      return 'Gasto opcional';
  }
}

export function minutesLabel(minutes: number): string {
  if (minutes >= 120 && minutes % 60 === 0) return `unas ${minutes / 60} h`;
  if (minutes > 90) {
    const h = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest === 0 ? `unas ${h} h` : `unas ${h} h ${rest} min`;
  }
  return `unos ${minutes} min`;
}

export function prepLabel(minutes: number): string {
  if (minutes === 0) return 'Sin preparación';
  if (minutes < 5) return 'Preparación espontánea (menos de 5 min)';
  return `Preparación: unos ${minutes} min`;
}

export function listToText(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}
