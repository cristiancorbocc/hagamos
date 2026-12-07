// "Qué hacer hoy en <barrio>" (dueño, 06/12/2026: "Avancemos"). Solo barrios con 6 lugares ubicados o más en la guía:
// con menos, la página sería flaca (regla de contenido best-in-class). Módulo chico: lo usan el router, las fichas de
// barrio y /planes para enlazar sin bajar el armador de salidas.

import { barrioSlug } from '../events/zones';
import { PLACE_COORDS } from '../places/coords';
import { PLACES } from '../places/places';

export const HOY_PATH = '/hoy';
export const HOY_MIN_LUGARES = 6;
export const hoyPath = (barrio: string) => `${HOY_PATH}/${barrioSlug(barrio)}`;

/** Barrios con página "hoy", de más a menos lugares (Palermo primero). */
export const HOY_BARRIOS: readonly string[] = (() => {
  const n = new Map<string, number>();
  for (const p of PLACES) if (p.zone !== 'Escapadas' && PLACE_COORDS[p.id]) n.set(p.barrio, (n.get(p.barrio) ?? 0) + 1);
  return [...n.entries()]
    .filter(([, c]) => c >= HOY_MIN_LUGARES)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
    .map(([b]) => b);
})();

export const hoyBarrioFromSlug = (slug: string): string | null => HOY_BARRIOS.find((b) => barrioSlug(b) === slug) ?? null;
export const tieneHoy = (barrio: string) => HOY_BARRIOS.includes(barrio);
