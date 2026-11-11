// Personalización en el propio dispositivo: aprende de “¡Un golazo!” / “Ni ahí” sin enviar datos a ningún lado.
// Nunca salta las reglas duras: solo reordena entre ideas válidas y evita repetir lo que no les gustó.

import type { Mission, Style } from './types';

export type Affinity = Partial<Record<Style, number>>;

export interface Personalization {
  affinity: Affinity;
  /** Ideas marcadas “Ni ahí”: se evitan mientras haya alternativas. */
  disliked: string[];
}

interface FeedbackItem {
  id: string;
  feedback?: 'liked' | 'meh' | 'not-for-us';
}

const WEIGHT = { liked: 1, meh: 0, 'not-for-us': -1 } as const;

export function personalizationFrom(items: readonly FeedbackItem[], catalog: readonly Mission[]): Personalization {
  const affinity: Affinity = {};
  const disliked: string[] = [];
  for (const item of items) {
    if (!item.feedback) continue;
    if (item.feedback === 'not-for-us') disliked.push(item.id);
    const mission = catalog.find((m) => m.id === item.id);
    if (!mission) continue;
    for (const style of mission.styles) affinity[style] = (affinity[style] ?? 0) + WEIGHT[item.feedback];
  }
  return { affinity, disliked };
}

/** Bonus de orden por afinidad de estilos, acotado a ±2 para que nunca domine sobre lo que pidió el usuario. */
export function affinityBonus(mission: Pick<Mission, 'styles'>, affinity: Affinity | undefined): number {
  if (!affinity) return 0;
  const raw = mission.styles.reduce((sum, s) => sum + (affinity[s] ?? 0), 0);
  return Math.max(-2, Math.min(2, raw));
}
