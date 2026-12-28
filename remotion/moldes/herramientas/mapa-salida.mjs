// Mapa real de «Armá tu salida» (componente salida): calles de OpenStreetMap y recorrido a pie de verdad entre las tres
// paradas (routing.openstreetmap.de, perfil a pie). Las coordenadas salen de src/places/coords.ts por el id de cada parada.
// Si el mapa o el recorrido no se consiguen, el robot frena: nunca se dibuja un camino inventado.
//
// Uso: node remotion/moldes/herramientas/mapa-salida.mjs <pieza.json>   → baja el mapa y lo guarda para armar sin red.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { coordsLugar } from '../../../scripts/social/coords-lugar.mjs';
import { archivoMapa, overpass } from './mapa-rincon.mjs';

const COS = Math.cos((-34.6 * Math.PI) / 180), M_POR_GRADO = 111320;
/** Más de esto entre dos paradas no es una salida a pie. */
export const MAX_MINUTOS = 22;
/** El molde pone el borde norte del recuadro en y = 300 y el ancho del recuadro en 1080 px (Salida.tsx). */
const TOP = 300, ANCHO = 1080;
/** Dónde tienen que caer las paradas y el recorrido: abajo del título y arriba de los subtítulos. */
const LIBRE = { ancho: 700, alto: 640, centroY: 900 };
/** Una salida muy corta no se acerca más que esto (metros que ocupa el ancho de la pantalla). */
const ANCHO_MIN_M = 900;

/** Recuadro [sur, oeste, norte, este] que deja el recorrido entero en la zona libre de la pantalla (puro). */
export function recuadroDeSalida(puntos) {
  const la = puntos.map((p) => p[0]), lo = puntos.map((p) => p[1]);
  const medio = (x) => (Math.min(...x) + Math.max(...x)) / 2, largo = (x) => (Math.max(...x) - Math.min(...x)) * M_POR_GRADO;
  const mPorPx = Math.max((largo(lo) * COS) / LIBRE.ancho, largo(la) / LIBRE.alto, ANCHO_MIN_M / ANCHO);
  const norte = medio(la) + ((LIBRE.centroY - TOP) * mPorPx) / M_POR_GRADO;
  const lado = (ANCHO * mPorPx) / M_POR_GRADO / COS;
  const r = (x) => +x.toFixed(6);
  return [r(norte - ((1920 - TOP) * mPorPx) / M_POR_GRADO), r(medio(lo) - lado / 2), r(norte), r(medio(lo) + lado / 2)];
}

/** Texto del cartel: «1,4 KM A PIE», o en metros si es menos de un kilómetro (puro). */
export const distanciaEnPantalla = (tramos) => {
  const m = tramos.reduce((s, t) => s + t.m, 0);
  return m < 1000 ? `${Math.round(m / 50) * 50} M A PIE` : `${(m / 1000).toFixed(1).replace('.', ',')} KM A PIE`;
};

async function tramo(a, b) {
  const u = `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`;
  let falla;
  for (const espera of [0, 10, 30]) {
    if (espera) await new Promise((r) => setTimeout(r, espera * 1000));
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'chehagamos-mapas/1.0' }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`respondió ${r.status}`);
      const x = (await r.json()).routes?.[0];
      if (!x) throw new Error('sin recorrido');
      return { m: Math.round(x.distance), s: Math.round(x.duration), p: x.geometry.coordinates.map(([lo, la]) => [+la.toFixed(5), +lo.toFixed(5)]) };
    } catch (e) { falla = e.message; }
  }
  throw new Error(`no se pudo calcular el recorrido a pie: ${falla}`);
}

/** El mapa de la pieza: el guardado si es de las mismas paradas; si no, se baja. */
export async function mapaSalida(pieza) {
  const ids = pieza.salida.paradas;
  const guardado = archivoMapa(pieza.stem);
  if (existsSync(guardado)) {
    const m = JSON.parse(readFileSync(guardado, 'utf8'));
    if (String(m.ids) === String(ids)) return m;
  }
  const paradas = ids.map((id) => coordsLugar(id));
  const tramos = [await tramo(paradas[0], paradas[1]), await tramo(paradas[1], paradas[2])];
  tramos.forEach((t, i) => { if (t.s > MAX_MINUTOS * 60) throw new Error(`de «${ids[i]}» a «${ids[i + 1]}» hay ${Math.round(t.s / 60)} minutos a pie (máximo ${MAX_MINUTOS}): acercá las paradas`); });
  const bbox = recuadroDeSalida([...paradas, ...tramos.flatMap((t) => t.p)]);
  // Se pide un poco más que la pantalla: arriba del título también hay calles y la cámara se mueve siguiendo el camino.
  const [s, o, n, e] = bbox, dLa = (n - s) * 0.25, dLo = (e - o) * 0.2;
  const calles = await overpass([s, o - dLo, n + dLa, e + dLo]);
  if (calles.vias.length < 20) throw new Error('OpenStreetMap devolvió muy pocas calles para ese barrio');
  return { ids, bbox, ...calles, paradas, tramos };
}

/**
 * Deja el corte listo para Salida.tsx: la distancia real en el cartel y, entre paradas, el tiempo mínimo para leer
 * «N MIN A PIE» aunque la voz nombre el lugar enseguida (puro).
 */
export function prepararSalida(c, m) {
  c.gancho.km = distanciaEnPantalla(m.tramos);
  c.planes.forEach((p, i) => { p.tFoto = i ? Math.min(Math.max(p.tFoto ?? 0, p.t + MIN_CAMINO_S), p.fin - 2) : p.t; });
  return c;
}
export const MIN_CAMINO_S = 1.3;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pieza = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const m = await mapaSalida(pieza), destino = archivoMapa(pieza.stem);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, JSON.stringify(m));
  console.log(`mapa de ${pieza.stem}: ${m.vias.length} calles · ${distanciaEnPantalla(m.tramos)} · ${m.tramos.map((t) => `${Math.round(t.s / 60)} min`).join(' + ')}`);
}
