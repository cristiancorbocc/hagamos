// Ideas que viajan aparte del JS de entrada (hoy: las de casa, catalogCasa.ts). El servidor las fija antes de
// renderizar y el navegador las baja en paralelo con la agenda, antes de montar (main.tsx): el primer render ya las
// tiene y coincide con el HTML pre-renderizado.
import type { Mission } from '../domain/types';

let extra: readonly Mission[] = [];
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function setCatalogExtra(missions: readonly Mission[]): void {
  extra = missions;
  for (const l of listeners) l();
}

export function loadCatalogExtra(): Promise<void> {
  loading ??= import('./catalogCasa').then((c) => setCatalogExtra(c.CASA_MISSIONS));
  return loading;
}

export function subscribeCatalogExtra(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getCatalogExtra = (): readonly Mission[] => extra;

