// Quality Gate de Escapadas (validación 5, dueño 06/12/2026): una escapada nueva o re-verificada se publica sola
// solo si la distancia y el tiempo en auto que declara coinciden con la realidad y dan 4 horas o menos desde el
// Obelisco. Nominatim (OpenStreetMap) confirma que las coordenadas son del lugar; OSRM mide la ruta.
// Funciones puras: la parte de red está en scripts/import-events.ts.

export const OBELISCO: readonly [number, number] = [-34.6037, -58.3816];
export const MAX_MINUTOS = 240;
/** Tolerancias contra la ruta real: el curador redondea y OSRM cambia un poco según el día. */
export const TOLERANCIA_KM = { relativa: 0.15, absoluta: 10 };
export const TOLERANCIA_MIN = { relativa: 0.2, absoluta: 15 };
/** Distancia máxima entre las coordenadas de la ficha y lo que encuentra Nominatim por nombre. */
export const MAX_DESVIO_GEO_KM = 30;

export interface Ruta {
  km: number;
  minutos: number;
}

/** Distancia en línea recta (km) entre dos puntos [lat, lng]. */
export function distanciaKm(a: readonly [number, number], b: readonly [number, number]): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

const cerca = (declarado: number, real: number, t: { relativa: number; absoluta: number }) =>
  Math.abs(declarado - real) <= Math.max(t.absoluta, real * t.relativa);

/** Lo único grave en una escapada: pasar las 4 h. El resto (km o minutos mal declarados, coordenadas) es aviso. */
export const esFallaGraveRuta = (motivo: string) => /más de 4 h/.test(motivo);

/** Fallas de la validación 5 (vacío = pasa). `geo` = lo que devolvió Nominatim para el nombre, o null si nada. */
export function revisarRuta(
  e: { km: number; minutos: number; coords: readonly [number, number] },
  ruta: Ruta,
  geo: readonly [number, number] | null,
): string[] {
  const f: string[] = [];
  if (ruta.minutos > MAX_MINUTOS) f.push(`la ruta real es de ${ruta.minutos} min (más de 4 h)`);
  if (e.minutos > MAX_MINUTOS) f.push(`declara ${e.minutos} min (más de 4 h)`);
  if (!cerca(e.km, ruta.km, TOLERANCIA_KM)) f.push(`declara ${e.km} km y la ruta real es de ${ruta.km} km`);
  if (!cerca(e.minutos, ruta.minutos, TOLERANCIA_MIN)) f.push(`declara ${e.minutos} min y la ruta real es de ${ruta.minutos} min`);
  if (!geo) f.push('Nominatim no encontró el lugar por su nombre');
  else if (distanciaKm(geo, e.coords) > MAX_DESVIO_GEO_KM)
    f.push(`las coordenadas quedan a ${Math.round(distanciaKm(geo, e.coords))} km de donde OpenStreetMap ubica el lugar`);
  return f;
}

/**
 * Saca una escapada de src/escapadas/escapadas.ts por su slug (descarte automático). Cada escapada es un bloque
 * `  {\n    slug: '…',` … `\n  },\n` dentro de ESCAPADAS. Devuelve el texto nuevo, o null si no la encontró.
 */
export function quitarEscapada(fuente: string, slug: string): string | null {
  const inicio = fuente.indexOf(`  {\n    slug: '${slug}',\n`);
  if (inicio === -1) return null;
  const fin = fuente.indexOf('\n  },\n', inicio);
  if (fin === -1) return null;
  return fuente.slice(0, inicio) + fuente.slice(fin + '\n  },\n'.length);
}
