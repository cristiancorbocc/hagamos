// Coordenadas de los lugares del sitio (src/places/coords.ts, que sale de OpenStreetMap), para los scripts de redes.
import { existsSync, readFileSync } from 'node:fs';

/** @type {Record<string, number[]> | null} */
let COORDS = null;
/** [lat, lon] de un lugar por su id; null si no tiene. @param {string} id @returns {number[] | null} */
export function coordsLugar(id) {
  if (!COORDS) {
    COORDS = {};
    const f = 'src/places/coords.ts';
    if (existsSync(f)) for (const [, k, la, lo] of readFileSync(f, 'utf8').matchAll(/'([a-z0-9-]+)':\s*\[(-?\d+\.\d+),\s*(-?\d+\.\d+)\]/g)) COORDS[k] = [Number(la), Number(lo)];
  }
  return COORDS[id] ?? null;
}
