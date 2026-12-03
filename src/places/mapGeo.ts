// Cuentas del mapa (/mapa): pasar latitud y longitud a puntos sobre public/mapa/base.webp (Mercator) y elegir el
// encuadre de cada zona. Sin librerías ni servicios externos.
import { MAP_BOUNDS } from './mapBounds';

const mx = (lng: number) => (lng + 180) / 360;
const my = (lat: number) => {
  const r = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
};
const X0 = mx(MAP_BOUNDS.west);
const X1 = mx(MAP_BOUNDS.east);
const Y0 = my(MAP_BOUNDS.north);
const Y1 = my(MAP_BOUNDS.south);

export const MAP_W = MAP_BOUNDS.width;
export const MAP_H = MAP_BOUNDS.height;

/** Punto en el mapa (en píxeles de la imagen base), o null si cae fuera. */
export function toMap(lat: number, lng: number): { x: number; y: number } | null {
  const x = ((mx(lng) - X0) / (X1 - X0)) * MAP_W;
  const y = ((my(lat) - Y0) / (Y1 - Y0)) * MAP_H;
  return x >= 0 && x <= MAP_W && y >= 0 && y <= MAP_H ? { x: Math.round(x), y: Math.round(y) } : null;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const FULL: Box = { x: 0, y: 0, w: MAP_W, h: MAP_H };

/** Encuadre que muestra todos los puntos con margen, con la forma del mapa, sin salirse de la imagen. */
export function frame(points: ReadonlyArray<{ x: number; y: number }>, minWidth = 380): Box {
  if (points.length === 0) return FULL;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  let w = Math.max(minWidth, (Math.max(...xs) - Math.min(...xs)) * 1.35);
  let h = Math.max((Math.max(...ys) - Math.min(...ys)) * 1.35, (w * MAP_H) / MAP_W);
  w = Math.max(w, (h * MAP_W) / MAP_H);
  w = Math.min(w, MAP_W);
  h = Math.min(h, MAP_H);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const x = Math.min(Math.max(0, cx - w / 2), MAP_W - w);
  const y = Math.min(Math.max(0, cy - h / 2), MAP_H - h);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}
