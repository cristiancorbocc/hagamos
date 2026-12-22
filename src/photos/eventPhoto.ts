// Foto EXACTA de cada actividad de la agenda: la de su sala, si es una sala conocida con banco propio (sala-*,
// Wikimedia Commons, revisadas a mano). Cada una se usa una sola vez en toda la agenda (dueño, 02/12/2026).
// Sin foto de la sala, la tarjeta lleva una foto de referencia de su tipo de actividad, sin repetir en la pantalla
// (src/photos/referencia.ts y `useCardImage`, dueño 06/12/2026). Nunca fotos de las fuentes de la agenda (derechos
// no claros) ni generadas por IA. Excepción: la imagen que el propio organizador nos manda para difundir su actividad
// (campo `foto`, dueño 08/12/2026), que va primero.
import type { AgendaEvent } from '../events/importer';
import { PHOTO_CREDITS_ID, PHOTO_CREDITS_PATH } from '../places/paths';
import { POOL_INDEX, REAL_POOLS } from './poolIndex';

export interface EventPhoto {
  src: string;
  /** true = foto del tipo de actividad, no de la sala. */
  illustrative: boolean;
  /** Imagen del organizador (no es de Commons): "Imagen: <organizador>". */
  credito?: string;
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
  // La Rural (dueño, 19/12/2026: Hot Wheels llevaba títeres de referencia): su entrada, foto de Commons.
  [/^(predio ferial )?la rural\b|\bla rural( predio| palermo)?$/, 'sala-la-rural'],
  // Otras fotos de salas con planes, distintas de la de su ficha (22/12/2026, dueño: «planes y lugares que todavía tienen
  // fotos ilustrativas»): interiores, fachadas y público lejano; nunca la banda de otra noche.
  [/cultural konex/, 'sala-konex'],
  [/^paseo la plaza/, 'sala-paseo-la-plaza'],
  [/teatro vorterix/, 'sala-vorterix'],
  [/^la trastienda/, 'sala-la-trastienda'],
  [/teatro metropolitan/, 'sala-metropolitan'],
  [/^teatro opera/, 'sala-opera'],
  [/gran rex/, 'sala-gran-rex'],
  [/^multiteatro/, 'sala-multiteatro'],
  [/cultural de la cooperacion/, 'sala-cooperacion'],
  [/^teatro coliseo/, 'sala-coliseo'],
  [/biblioteca nacional/, 'sala-biblioteca-nacional'],
  [/museo del cine/, 'sala-museo-del-cine'],
  [/museo nacional de bellas artes/, 'sala-bellas-artes'],
  [/^malba/, 'sala-malba'],
  [/alvear palace/, 'sala-alvear-palace'],
  [/^faena/, 'sala-faena'],
  [/four seasons/, 'sala-four-seasons'],
  [/^amia$/, 'sala-amia'],
  [/margarita xirgu/, 'sala-xirgu'],
  [/glorieta de belgrano/, 'sala-glorieta-belgrano'],
  [/palacio ceci/, 'sala-palacio-ceci'],
  [/tramway historico/, 'sala-tramway'],
  [/^parque centenario/, 'sala-parque-centenario'],
  [/^parque de los patricios/, 'sala-parque-patricios'],
  [/^ecoparque/, 'sala-ecoparque'],
  [/^parque rivadavia/, 'sala-parque-rivadavia'],
  [/^la biela/, 'sala-la-biela'],
  [/^autodromo/, 'sala-autodromo'],
  [/teatro presidente alvear/, 'sala-teatro-alvear'],
  [/fundacion proa/, 'sala-proa'],
  [/homero manzi/, 'sala-homero-manzi'],
  [/ateneo grand splendid/, 'sala-ateneo'],
  [/viejo almacen/, 'sala-viejo-almacen'],
  [/cafe de los angelitos/, 'sala-angelitos'],
];

/** Lo que el reparto de fotos necesita de cada actividad. */
type FotoInput = Pick<AgendaEvent, 'id' | 'venue' | 'category' | 'start' | 'foto'> & { sourceName?: string };

const venuePool = (venue: string) => VENUE_POOLS.find(([re]) => re.test(norm(venue)))?.[1];

/**
 * Reparte las fotos de sala sin repetir: recorre las actividades en orden fijo (fecha y id) y a cada una le da la
 * primera foto libre de su sala. Determinístico: misma agenda, mismas fotos.
 */
export function allocateEventPhotos(
  events: ReadonlyArray<FotoInput>,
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
    if (e.foto) {
      out.set(e.id, { src: e.foto, illustrative: false, credito: `Imagen: ${e.sourceName || 'el organizador'}` });
      continue;
    }
    const vp = venuePool(e.venue ?? '');
    const real = take(vp);
    if (real) out.set(e.id, { src: real, illustrative: !REAL_POOLS.includes(vp!) });
  }
  return out;
}

let cache: { events: readonly unknown[]; map: Map<string, EventPhoto> } | null = null;

/** Foto exacta (de la sala) de una actividad; null si no tiene: entonces va una de referencia (`useCardImage`). */
export function eventPhoto(e: Pick<AgendaEvent, 'id'>, all: ReadonlyArray<FotoInput>): EventPhoto | null {
  if (!cache || cache.events !== all) cache = { events: all, map: allocateEventPhotos(all) };
  return cache.map.get(e.id) ?? null;
}

export const PHOTO_CREDITS_HREF = `${PHOTO_CREDITS_PATH}#${PHOTO_CREDITS_ID}`;
