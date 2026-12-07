// Planes según el clima de hoy (dueño, 03/12/2026). El pronóstico de Buenos Aires sale de Open-Meteo: gratis, sin
// registro y sin clave. Se pide desde el navegador con coordenadas fijas del centro de la ciudad (nunca la ubicación
// de la persona), sin cookies, y se guarda 30 minutos en este navegador para no repetir pedidos.
// Si el pronóstico no llega, la persona elige el clima a mano: el bloque sirve igual.

export type ClimaKind = 'calor' | 'lluvia' | 'lindo' | 'frio';

export interface Clima {
  /** Temperatura ahora (°C). */
  temp: number;
  /** Máxima y mínima de hoy (°C). */
  max: number;
  min: number;
  /** Código WMO del momento. */
  code: number;
  /** Probabilidad máxima de lluvia de hoy (%). */
  rainProb: number;
}

export const CLIMA_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-34.61&longitude=-58.38&current=temperature_2m,weather_code' +
  '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=1';
export const CLIMA_KEY = 'hagamos:clima';
const TTL = 30 * 60 * 1000;

/** Códigos WMO de lluvia, llovizna, chaparrones y tormenta. */
const RAIN = (code: number) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;

/** Qué tipo de día es: la lluvia manda; después, la máxima. */
export function classify(c: Clima): ClimaKind {
  if (RAIN(c.code) || c.rainProb >= 60) return 'lluvia';
  if (c.max >= 29) return 'calor';
  if (c.max <= 15) return 'frio';
  return 'lindo';
}

/** Antes de tener pronóstico: lo más probable según el mes en Buenos Aires. */
export function seasonGuess(month: number): ClimaKind {
  if (month === 12 || month <= 2) return 'calor';
  if (month >= 6 && month <= 8) return 'frio';
  return 'lindo';
}

export function describe(code: number): string {
  if (code === 0) return 'despejado';
  if (code <= 2) return 'algo nublado';
  if (code === 3) return 'nublado';
  if (code === 45 || code === 48) return 'con niebla';
  if (code >= 51 && code <= 57) return 'con llovizna';
  if (code >= 95) return 'con tormenta';
  if (RAIN(code)) return 'con lluvia';
  return 'variable';
}

/** Una línea para la portada: “Ahora en Buenos Aires: 27°, despejado. Máxima de 31°.” */
// Si ahora no llueve pero puede llover, se dice así (dueño, 07/12/2026: “29°, despejado” al lado de “Lluvia” chocaba).
const rainNote = (c: Clima) =>
  c.rainProb < 30 ? '' : RAIN(c.code) ? `, ${Math.round(c.rainProb)} % de probabilidad de lluvia` : `; puede llover más tarde (${Math.round(c.rainProb)} %)`;

export const climaLine = (c: Clima) => `Ahora en Buenos Aires: ${Math.round(c.temp)}°, ${describe(c.code)}. Máxima de ${Math.round(c.max)}°${rainNote(c)}.`;

/** Lee la respuesta de Open-Meteo; null si falta algo (nunca muestra datos a medias). */
export function parseClima(json: unknown): Clima | null {
  const j = json as { current?: { temperature_2m?: number; weather_code?: number }; daily?: Record<string, number[] | undefined> };
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const temp = n(j?.current?.temperature_2m);
  const code = n(j?.current?.weather_code);
  const max = n(j?.daily?.temperature_2m_max?.[0]);
  const min = n(j?.daily?.temperature_2m_min?.[0]);
  const rainProb = n(j?.daily?.precipitation_probability_max?.[0]) ?? 0;
  if (temp === null || code === null || max === null || min === null) return null;
  return { temp, code, max, min, rainProb };
}

type Store = Pick<Storage, 'getItem' | 'setItem'> | null;

/** Pronóstico de hoy: del guardado si tiene menos de 30 minutos; si no, de Open-Meteo (con 4 segundos de límite). */
export async function loadClima(fetchFn: typeof fetch, store: Store, now = Date.now()): Promise<Clima | null> {
  try {
    const saved = JSON.parse(store?.getItem(CLIMA_KEY) ?? 'null') as { at: number; data: Clima } | null;
    if (saved && now - saved.at < TTL && saved.data) return saved.data;
  } catch {
    // Guardado roto: se pide de nuevo.
  }
  const ctrl = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
  try {
    const res = await fetchFn(CLIMA_URL, { signal: ctrl?.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) return null;
    const data = parseClima(await res.json());
    if (data) {
      try {
        store?.setItem(CLIMA_KEY, JSON.stringify({ at: now, data }));
      } catch {
        // Sin espacio o modo privado: no pasa nada.
      }
    }
    return data;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Lo justo de cada lugar para la portada (sin cargar todo el catálogo; un test lo compara con src/places/places.ts). */
export interface ClimaPlace {
  id: string;
  name: string;
  barrio: string;
  kind: string;
}

export interface ClimaPicks {
  chip: string;
  title: string;
  text: string;
  places: ClimaPlace[];
  guide: { to: string; label: string };
}

/** Qué recomendar en cada tipo de día: lugares reales del sitio y la guía que lo resuelve. */
export const CLIMA_PICKS: Record<ClimaKind, ClimaPicks> = {
  calor: {
    chip: 'Calor',
    title: 'Planes para el calor',
    text: 'Sombra temprano, museo al mediodía y afuera cuando baja el sol.',
    places: [{ id: 'jardin-botanico', name: 'Jardín Botánico Carlos Thays', barrio: 'Palermo', kind: 'Parque' }, { id: 'malba', name: 'MALBA', barrio: 'Palermo', kind: 'Museo' }, { id: 'planetario', name: 'Planetario Galileo Galilei', barrio: 'Palermo', kind: 'Museo' }],
    guide: { to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Qué hacer un día de calor, hora por hora' },
  },
  lluvia: {
    chip: 'Lluvia',
    title: 'Planes bajo techo',
    text: 'Museos, juegos y cafés para que la lluvia no arruine el día.',
    places: [{ id: 'bellas-artes', name: 'Museo Nacional de Bellas Artes', barrio: 'Recoleta', kind: 'Museo' }, { id: 'museo-ciencias-naturales', name: 'Museo Argentino de Ciencias Naturales', barrio: 'Caballito', kind: 'Museo' }, { id: 'eureka-escape', name: 'Eureka, desafío de escape', barrio: 'Palermo', kind: 'Experiencia' }],
    guide: { to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Qué hacer en Buenos Aires con lluvia' },
  },
  lindo: {
    chip: 'Lindo día',
    title: 'Un día para estar afuera',
    text: 'Parques, río y paseos al aire libre, la mayoría gratis.',
    places: [{ id: 'rosedal', name: 'Rosedal y Bosques de Palermo', barrio: 'Palermo', kind: 'Parque' }, { id: 'reserva-costanera-sur', name: 'Reserva Ecológica Costanera Sur', barrio: 'Puerto Madero', kind: 'Parque' }, { id: 'caminito', name: 'Caminito', barrio: 'La Boca', kind: 'Paseo' }],
    guide: { to: '/blog/que-hacer-gratis-en-buenos-aires', label: 'Qué hacer gratis en Buenos Aires' },
  },
  frio: {
    chip: 'Frío',
    title: 'Planes para el frío',
    text: 'Un café histórico, un museo o una función en una sala para entrar en calor.',
    places: [{ id: 'cafe-tortoni', name: 'Café Tortoni', barrio: 'Monserrat', kind: 'Café y bar' }, { id: 'bellas-artes', name: 'Museo Nacional de Bellas Artes', barrio: 'Recoleta', kind: 'Museo' }, { id: 'teatro-colon', name: 'Teatro Colón', barrio: 'San Nicolás', kind: 'Cultura' }],
    guide: { to: '/blog/tema/bajo-techo', label: 'Guías de planes bajo techo' },
  },
};

export const CLIMA_KINDS = Object.keys(CLIMA_PICKS) as ClimaKind[];
