import { useSyncExternalStore } from 'react';
import { readSalida, subscribeSalida, type Stop } from './miSalida';

const EMPTY: Stop[] = [];

/** Paradas de "Mi salida". En el HTML pre-armado (y al hidratar) arranca vacía: nada de un visitante va al build. */
export function useMiSalida(): Stop[] {
  return useSyncExternalStore(subscribeSalida, readSalida, () => EMPTY);
}
