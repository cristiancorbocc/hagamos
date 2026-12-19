// “Armá tu salida”: lo que se elige (cuándo, con quién, zona y gratis), el rango de fechas y la dirección. El plan en sí
// (antes, el plan y después, con los minutos a pie) se arma en src/salida/plan.ts (18/12/2026).
import type { Audience } from '../domain/types';
import { addDays } from './importer';
import { filterRange } from './agenda';
import type { Zone } from './zones';
import { WHO_SLUG } from './salidaUrl';

export type SalidaWhen = 'hoy' | 'manana' | 'finde';
export const SALIDA_WHEN: Record<SalidaWhen, string> = { hoy: 'Hoy', manana: 'Mañana', finde: 'Este finde' };
export const SALIDA_WHO: Record<Audience, string> = { couple: 'En pareja', friends: 'Con amigos', group: 'En grupo', family: 'Con chicos' };

export interface SalidaInput {
  when: SalidaWhen;
  who: Audience;
  zone: Zone | null;
  free: boolean;
}

export function salidaRange(when: SalidaWhen, today: string): [string, string] {
  if (when === 'hoy') return [today, today];
  if (when === 'manana') return [addDays(today, 1), addDays(today, 1)];
  return filterRange('weekend', today);
}

const SLUG_ZONE: Record<string, Zone> = { centro: 'Centro', palermo: 'Palermo y Chacarita', norte: 'Norte', sur: 'Sur', oeste: 'Oeste' };
export const zoneSlug = (z: Zone | null) => (z ? Object.entries(SLUG_ZONE).find(([, v]) => v === z)![0] : null);

/** Elección ↔ query string (?cuando=finde&con=amigos&zona=sur&gratis=1): la salida se puede compartir tal cual. */
export function salidaFromQuery(search: string): SalidaInput {
  const q = new URLSearchParams(search);
  const when = q.get('cuando');
  const who = Object.entries(WHO_SLUG).find(([, s]) => s === q.get('con'))?.[0] as Audience | undefined;
  return {
    when: when === 'manana' || when === 'finde' ? when : 'hoy',
    who: who ?? 'couple',
    zone: SLUG_ZONE[q.get('zona') ?? ''] ?? null,
    free: q.get('gratis') === '1',
  };
}

export function salidaQuery(input: SalidaInput): string {
  const q = new URLSearchParams();
  if (input.when !== 'hoy') q.set('cuando', input.when);
  if (input.who !== 'couple') q.set('con', WHO_SLUG[input.who]);
  const z = zoneSlug(input.zone);
  if (z) q.set('zona', z);
  if (input.free) q.set('gratis', '1');
  const s = q.toString();
  return s ? `?${s}` : '';
}
