// Foto de cada actividad de la agenda: siempre relacionada y NUNCA repetida (directiva del dueño, 02/12/2026).
// Sale del banco de fotos (scripts/photo-pool.mjs, Wikimedia Commons, revisadas a mano): primero una foto real de la
// sala si es una sala conocida; si no, una del tipo de actividad, marcada “Foto ilustrativa”. Cada foto se usa una
// sola vez en toda la agenda; si un banco se queda sin fotos, la actividad se muestra sin foto antes que repetir.
// Nunca fotos de las fuentes de la agenda (derechos no claros) ni generadas por IA.
import type { AgendaEvent, Category } from '../events/importer';
import { PHOTO_CREDITS_ID } from '../places/paths';
import { POOL_INDEX, REAL_POOLS } from './poolIndex';

export interface EventPhoto {
  src: string;
  /** true = foto del tipo de actividad, no de la sala. */
  illustrative: boolean;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const poolSrc = (pool: string, n: string) => `/fotos/pool/${pool}-${n}.webp`;

/** Salas con banco propio: patrón sobre el nombre de la sala → banco. */
const VENUE_POOLS: ReadonlyArray<readonly [RegExp, string]> = [
  [/palacio libertad|centro cultural kirchner/, 'sala-palacio-libertad'],
  [/teatro colon/, 'sala-teatro-colon'],
  [/san martin/, 'sala-san-martin'],
  [/usina del arte/, 'sala-usina'],
  [/centro cultural recoleta/, 'sala-recoleta'],
  [/planetario/, 'sala-planetario'],
  [/museo (de arte )?moderno/, 'sala-moderno'],
  [/movistar arena/, 'sala-movistar'],
];

const CATEGORY_POOL: Record<Category, string> = {
  Teatro: 'teatro',
  Música: 'musica',
  Cine: 'cine',
  Danza: 'danza',
  Fiesta: 'fiesta',
  Infantil: 'infantil',
  Exposición: 'exposicion',
  Feria: 'feria',
  Gastronomía: 'gastronomia',
  Deporte: 'deporte',
  Paseo: 'paseo',
  Otros: 'otros',
};

const venuePool = (venue: string) => VENUE_POOLS.find(([re]) => re.test(norm(venue)))?.[1];

/**
 * Reparte fotos sin repetir: recorre las actividades en orden fijo (fecha y id) y a cada una le da la primera foto libre
 * de su sala; si no hay, la primera libre de su tipo. Determinístico: misma agenda, mismas fotos.
 */
export function allocateEventPhotos(
  events: ReadonlyArray<Pick<AgendaEvent, 'id' | 'venue' | 'category' | 'start'>>,
  index: Readonly<Record<string, readonly string[]>> = POOL_INDEX,
): Map<string, EventPhoto> {
  const used = new Set<string>();
  const out = new Map<string, EventPhoto>();
  const take = (pool: string | undefined) => {
    for (const n of (pool && index[pool]) || []) {
      const src = poolSrc(pool!, n);
      if (!used.has(src)) {
        used.add(src);
        return src;
      }
    }
    return null;
  };
  const sorted = [...events].sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
  for (const e of sorted) {
    const vp = venuePool(e.venue ?? '');
    const real = take(vp);
    if (real) {
      out.set(e.id, { src: real, illustrative: !REAL_POOLS.includes(vp!) });
      continue;
    }
    const pool = CATEGORY_POOL[e.category as Category] ?? 'otros';
    const generic = take(pool);
    if (generic) out.set(e.id, { src: generic, illustrative: true });
  }
  return out;
}

let cache: { events: readonly unknown[]; map: Map<string, EventPhoto> } | null = null;

/** Foto de una actividad de la agenda (null si no le tocó ninguna: mejor sin foto que repetida). */
export function eventPhoto(e: Pick<AgendaEvent, 'id'>, all: ReadonlyArray<Pick<AgendaEvent, 'id' | 'venue' | 'category' | 'start'>>): EventPhoto | null {
  if (!cache || cache.events !== all) cache = { events: all, map: allocateEventPhotos(all) };
  return cache.map.get(e.id) ?? null;
}

export const PHOTO_CREDITS_HREF = `/lugares#${PHOTO_CREDITS_ID}`;
