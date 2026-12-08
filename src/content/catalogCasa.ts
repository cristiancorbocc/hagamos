// Ideas para hacer en casa (dueño, 07/12/2026). Van en su propio trozo de JS, aparte del catálogo base, para no
// pasar el presupuesto de JS de entrada: las bajan solo las rutas que las usan (ver catalogExtra.ts y preloadRoute).
import casaRaw from './missions_casa_claude.json';
import { isPublished } from '../domain/recommender';
import { validateCatalog } from '../domain/schema';
import type { Mission } from '../domain/types';
import { INCLUDE_DRAFTS } from './catalog';

const validation = validateCatalog(casaRaw);

export const CASA_ERRORS: readonly string[] = validation.errors;
export const CASA_MISSIONS: readonly Mission[] = INCLUDE_DRAFTS ? validation.missions : validation.missions.filter(isPublished);
