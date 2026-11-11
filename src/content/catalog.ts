// Catálogo estático: seeds originales del paquete (sin modificar) + borradores de prueba.
// El módulo virtual ya viene filtrado por build (ver vite.config.ts y selectCatalog.ts):
// en `npm run build` solo contiene ideas aprobadas y publicadas (hoy: ninguna).

import catalogData from 'virtual:hagamos-catalog';
import { isPublished } from '../domain/recommender';
import { validateCatalog } from '../domain/schema';
import type { Mission } from '../domain/types';

/** Vista de borradores: dev server, `npm run build:drafts` y tests. Nunca `npm run build`. */
export const INCLUDE_DRAFTS: boolean = __INCLUDE_DRAFTS__;

export const RAW_CATALOG: unknown[] = catalogData;

const validation = validateCatalog(RAW_CATALOG);

export const CATALOG_ERRORS: readonly string[] = validation.errors;

/** Ideas válidas presentes en este build. */
export const ALL_MISSIONS: readonly Mission[] = validation.missions;

/** Ideas que esta build puede mostrar (doble control además del filtro de build). */
export const AVAILABLE_MISSIONS: readonly Mission[] = INCLUDE_DRAFTS
  ? ALL_MISSIONS
  : ALL_MISSIONS.filter(isPublished);
