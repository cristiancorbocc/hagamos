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

/** Un pedido a Open-Meteo: del guardado si tiene menos de 30 minutos; si no, de la red (con 4 segundos de límite). */
async function pedir<T>(fetchFn: typeof fetch, store: Store, now: number, url: string, key: string, leer: (json: unknown) => T | null): Promise<T | null> {
  try {
    const saved = JSON.parse(store?.getItem(key) ?? 'null') as { at: number; data: T } | null;
    if (saved && now - saved.at < TTL && saved.data) return saved.data;
  } catch {
    // Guardado roto: se pide de nuevo.
  }
  const ctrl = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
  try {
    const res = await fetchFn(url, { signal: ctrl?.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) return null;
    const data = leer(await res.json());
    if (data) {
      try {
        store?.setItem(key, JSON.stringify({ at: now, data }));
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

/** Pronóstico de hoy. */
export const loadClima = (fetchFn: typeof fetch, store: Store, now = Date.now()) => pedir(fetchFn, store, now, CLIMA_URL, CLIMA_KEY, parseClima);

/** Aviso para el plan B de "Hoy" y "Este finde" (27/12/2026): solo con lluvia probable o calor fuerte. */
export interface Aviso {
  tipo: 'lluvia' | 'calor';
  /** Probabilidad de lluvia (%) o máxima (°C). */
  valor: number;
}
export const DIAS_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-34.61&longitude=-58.38' +
  '&daily=temperature_2m_max,precipitation_probability_max&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=7';
const DIAS_KEY = 'hagamos:clima-dias';

type Dias = Array<{ fecha: string; max: number; lluvia: number }>;

export function parseDias(json: unknown): Dias {
  const d = (json as { daily?: { time?: string[]; temperature_2m_max?: number[]; precipitation_probability_max?: number[] } })?.daily;
  return (d?.time ?? []).flatMap((fecha, i) => {
    const max = d?.temperature_2m_max?.[i];
    const lluvia = d?.precipitation_probability_max?.[i];
    return typeof max === 'number' && typeof lluvia === 'number' ? [{ fecha, max, lluvia }] : [];
  });
}

/** La lluvia manda; calor, desde 33°: en verano 30° es un día común y el aviso saldría siempre. */
export function avisoDe(dias: Dias, desde: string, hasta: string): Aviso | null {
  const rango = dias.filter((d) => d.fecha >= desde && d.fecha <= hasta);
  if (rango.length === 0) return null;
  const lluvia = Math.max(...rango.map((d) => d.lluvia));
  if (lluvia >= 60) return { tipo: 'lluvia', valor: Math.round(lluvia) };
  const max = Math.max(...rango.map((d) => d.max));
  return max >= 33 ? { tipo: 'calor', valor: Math.round(max) } : null;
}

let enCurso: Promise<Dias | null> | null = null;
/** El pronóstico de 7 días, una vez cada 30 minutos aunque lo pidan dos bloques. */
export async function loadAviso(fetchFn: typeof fetch, store: Store, desde: string, hasta: string): Promise<Aviso | null> {
  enCurso ??= pedir(fetchFn, store, Date.now(), DIAS_URL, DIAS_KEY, (j) => {
    const d = parseDias(j);
    return d.length > 0 ? d : null;
  }).finally(() => {
    enCurso = null;
  });
  const dias = await enCurso;
  return dias && avisoDe(dias, desde, hasta);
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
    places: [{ id: 'cafe-tortoni', name: 'Café Tortoni', barrio: 'Monserrat', kind: 'Café y bar' }, { id: 'bellas-artes', name: 'Museo Nacional de Bellas Artes', barrio: 'Recoleta', kind: 'Museo' }, { id: 'teatro-colon', name: 'Teatro Colón', barrio: 'San Nicolás', kind: 'Teatro' }],
    guide: { to: '/blog/tema/bajo-techo', label: 'Guías de planes bajo techo' },
  },
};

export const CLIMA_KINDS = Object.keys(CLIMA_PICKS) as ClimaKind[];
