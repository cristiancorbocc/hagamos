// Ideas que viajan aparte del JS de entrada (hoy: las de casa, catalogCasa.ts). El servidor las fija antes de
// renderizar y el navegador las baja en paralelo con la agenda, antes de montar (main.tsx): el primer render ya las
// tiene y coincide con el HTML pre-renderizado.
import type { Mission } from '../domain/types';

let base: readonly Mission[] = [];
let extra: readonly Mission[] = [];
let all: readonly Mission[] = base;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(): void {
  all = extra.length > 0 ? [...base, ...extra] : base;
  for (const l of listeners) l();
}

/** Catálogo base (ideas aprobadas del build): también viaja aparte del JS de entrada (12/2026, presupuesto de 150 kB). */
export function setCatalogBase(missions: readonly Mission[]): void {
  base = missions;
  publish();
}

export function setCatalogExtra(missions: readonly Mission[]): void {
  extra = missions;
  publish();
}

export function loadCatalogExtra(): Promise<void> {
  loading ??= Promise.all([import('./catalog'), import('./catalogCasa')]).then(([b, c]) => {
    base = b.AVAILABLE_MISSIONS;
    setCatalogExtra(c.CASA_MISSIONS);
  });
  return loading;
}

export function subscribeCatalogExtra(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Todo el catálogo (base + casa): referencia estable entre cambios, para useSyncExternalStore. */
export const getCatalogAll = (): readonly Mission[] => all;

