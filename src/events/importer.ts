// Importador de la agenda oficial de Turismo BA (Ente de Turismo, GCBA; licencia CC BY 2.5 AR).
// Autocontenido a propósito: lo ejecuta Node directamente (scripts/import-events.ts) y también la app/tests.
// Regla de oro: si una fecha no se puede determinar sin ambigüedad, la actividad NO se publica.

// Única dependencia: la tabla de fechas especiales (datos puros), para no adivinar Nochebuena, Navidad, el 31 y el 1/1.
import { DIAS_ESTRICTOS } from './fechas.ts';
import { hoyBA } from '../lib/fechaBA.ts';
import { scheduleSegments } from './horario.ts';

export const SOURCE_URL = 'https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana';
export const SOURCE_NAME = 'Turismo BA (Ente de Turismo de la Ciudad de Buenos Aires)';
export const SOURCE_LICENSE = 'CC BY 2.5 AR';
export const WINDOW_DAYS = 90;

export interface AgendaEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  address: string;
  barrio: string;
  lat: number | null;
  lng: number | null;
  /** true solo si la fuente lo marca gratis; null = no informado (nunca se asume pago). */
  free: boolean | null;
  /** Optativo: true si la fuente dice que se paga entrada (el monto nunca se guarda ni se muestra). No es requisito. */
  pago?: true;
  /** Optativo: true si la fuente dice que es a la gorra (dueño, 26/12/2026). Los carteles salen de costo.ts. */
  gorra?: true;
  /** Primer y último día (YYYY-MM-DD, hora de Buenos Aires). */
  start: string;
  end: string;
  /** Días puntuales si la fuente los enumera (p. ej. miércoles 28 y jueves 29). */
  days?: string[];
  /** Días y horarios tal como los publica la fuente. */
  schedule: string;
  sourceUrl: string;
  sourceName: string;
  sourceLicense: string;
  /** Fecha (YYYY-MM-DD) en que se leyó de la fuente. */
  fetchedAt: string;
  /** Link de compra publicado por la fuente (opcional). */
  ticketUrl?: string;
  /** Función recurrente sin fechas concretas (“Jueves a domingos”): en cartelera esta semana. */
  recurring?: boolean;
  /** Días de la semana con función (0 = domingo), si la fuente los indica. */
  weekdays?: number[];
  /**
   * Noches y feriados de fin de año (Nochebuena, Navidad, 31/12, Año Nuevo: `estricta` en fechas.ts) en que la fuente
   * CONFIRMA que hay función o que abre. Esos días no se adivinan: lo que va de corrido o en días de la semana solo
   * cuenta si el día está acá (o en `days`). Dueño, 09/12/2026 (SEO-01).
   */
  abre?: string[];
  /** Días en que la fuente dice que cierra o no hay función (feriado, fiestas): ese día no aparece en ninguna lista. */
  cierra?: string[];
  /** Página donde la fuente dice lo de `abre` o `cierra`, si no es `sourceUrl` (p. ej. la de horarios del museo). */
  fuenteFechas?: string;
  /**
   * Último día CONFIRMADO: solo si la fuente dice que cierra («hasta el 17 de enero»). `end` no alcanza: muchas veces es
   * hasta dónde hay funciones a la venta. Sin esto nada dice "Últimos días" (dueño y UX, 26/12/2026). Igual a `end`.
   */
  cierre?: string;
  /** false = solo web: no se publica en redes (dueño, 08/12/2026; p. ej. propuestas que llegan por mail). */
  redes?: false;
  /**
   * Foto enviada por el organizador para difundir su actividad (dueño, 08/12/2026: "tomá el adjunto que envían").
   * Ruta en /fotos/agenda/<id>.webp, 640×400, sin metadatos. Gana sobre la foto de sala y la de referencia.
   */
  foto?: string;
  /**
   * "Destacar mi evento" (dueño, 20/12/2026): servicio pago y marcado. Mientras hoy <= hasta, la tarjeta lleva la marca
   * «Destacado» y el plan sube al principio de la lista (máx. 3 por lista; src/events/destacadoPago.ts). Lo carga una
   * persona solo con el evento verificado y el pago confirmado (docs/PROPUESTAS_DIFUSION.md). Nunca guarda montos.
   */
  destacado?: { hasta: string };
}

export interface RawTurismoItem {
  nombre_actividad?: string;
  descripcion?: string;
  categoria_actividad_filtro?: string;
  proveedor?: string;
  calle_altura?: string;
  barrio?: string;
  latitud?: string | number;
  longitud?: string | number;
  precio_filtro?: string;
  tags?: string;
  dias_horarios?: string;
  url_boton?: string;
}

export interface ImportReport {
  fetchedAt: string;
  sourceWeek: { start: string; end: string } | null;
  stale: boolean;
  totalInSource: number;
  accepted: number;
  inWindow: number;
  rejected: Array<{ title: string; schedule: string; reason: string }>;
}

// ---------- Fechas (cadenas YYYY-MM-DD, aritmética en UTC para evitar husos) ----------

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

const pad = (n: number) => String(n).padStart(2, '0');
export const toIso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const fromIso = (s: string) => new Date(`${s}T00:00:00Z`);
export const addDays = (s: string, n: number) => {
  const d = fromIso(s);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
};
const daysBetween = (a: string, b: string) => Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 86400000);

/** Fecha de hoy en Buenos Aires (UTC-3, sin horario de verano). */
export function todayInBuenosAires(now: Date = new Date()): string {
  return hoyBA(now);
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Día y mes explícitos: elige el año que deja la fecha más cerca de la referencia. */
function resolveDayMonth(day: number, monthIndex: number, reference: string): string | null {
  const refYear = fromIso(reference).getUTCFullYear();
  let best: string | null = null;
  for (const y of [refYear - 1, refYear, refYear + 1]) {
    const d = new Date(Date.UTC(y, monthIndex, day));
    if (d.getUTCMonth() !== monthIndex) return null; // día inexistente (31 de noviembre)
    const iso = toIso(d);
    if (best === null || Math.abs(daysBetween(reference, iso)) < Math.abs(daysBetween(reference, best))) best = iso;
  }
  return best;
}

/** Día de la semana + número (“sábado 31”): única fecha a ±45 días de la semana publicada. */
function resolveWeekdayDay(weekday: number, day: number, week: { start: string; end: string }): string | null {
  const matches: string[] = [];
  for (let i = -45; i <= 45 + daysBetween(week.start, week.end); i += 1) {
    const iso = addDays(week.start, i);
    const d = fromIso(iso);
    if (d.getUTCDate() === day && d.getUTCDay() === weekday) matches.push(iso);
  }
  return matches.length === 1 ? matches[0]! : null;
}

// /* @__PURE__ */: si el sitio no usa el lector de fechas, el bundler la saca del JS de entrada (presupuesto de 150 kB).
const MONTH_RE = /* @__PURE__ */ MONTHS.join('|');
const WEEKDAY_RE = 'lunes|martes|miercoles|jueves|viernes|sabados?|domingos?';

/**
 * Días con función en textos recurrentes: “Jueves a domingos”, “Miércoles a sábados… Domingos”,
 * “Jueves y viernes”, “Todos los días”. Devuelve 0 = domingo … 6 = sábado, o undefined si no se puede saber.
 */
export function parseWeekdays(text: string): number[] | undefined {
  const t = normalize(text);
  if (/todos los dias/.test(t)) return [0, 1, 2, 3, 4, 5, 6];
  const idx = (name: string) => WEEKDAYS.indexOf(name.replace(/^(sabado|domingo)s$/, '$1'));
  const found = new Set<number>();
  for (const m of t.matchAll(new RegExp(`\\b(${WEEKDAY_RE}) a (${WEEKDAY_RE})\\b`, 'g'))) {
    const from = idx(m[1]!);
    const to = idx(m[2]!);
    for (let d = from; ; d = (d + 1) % 7) {
      found.add(d);
      if (d === to) break;
    }
  }
  for (const m of t.matchAll(new RegExp(`\\b(${WEEKDAY_RE})\\b`, 'g'))) found.add(idx(m[1]!));
  return found.size > 0 ? [...found].sort((a, b) => a - b) : undefined;
}

/** Semana que declara la página: “Desde el lunes 26 de octubre al domingo 1 de noviembre”. */
export function parseSourceWeek(pageText: string, reference: string): { start: string; end: string } | null {
  const t = normalize(pageText);
  // Acepta “Desde el lunes 26 de octubre al domingo 1 de noviembre” y también
  // “Desde el jueves 12 al domingo 15 de noviembre” (sin mes en el primer día).
  const m = new RegExp(
    `desde el (${WEEKDAY_RE}) (\\d{1,2})(?: de (${MONTH_RE}))? al (${WEEKDAY_RE}) (\\d{1,2}) de (${MONTH_RE})`,
  ).exec(t);
  if (!m) return null;
  const day1 = Number(m[2]);
  const day2 = Number(m[5]);
  const month2 = MONTHS.indexOf(m[6]!);
  // Sin mes en el primer día: el del segundo; si el primer día es mayor, la semana cruza de mes.
  const month1 = m[3] ? MONTHS.indexOf(m[3]) : day1 > day2 ? (month2 + 11) % 12 : month2;
  const end = resolveDayMonth(day2, month2, reference);
  const startGuess = end ? resolveDayMonth(day1, month1, end) : null;
  if (!startGuess || !end || startGuess > end || daysBetween(startGuess, end) > 13) return null;
  // Verificación: los días de la semana publicados tienen que coincidir con el calendario.
  const weekdayOf = (name: string) => WEEKDAYS.indexOf(name.replace(/^(sabado|domingo)s$/, '$1'));
  if (fromIso(startGuess).getUTCDay() !== weekdayOf(m[1]!) || fromIso(end).getUTCDay() !== weekdayOf(m[4]!)) return null;
  return { start: startGuess, end };
}

export type ScheduleResult =
  | { ok: true; start: string; end: string; days?: string[]; recurring?: true; weekdays?: number[]; cierra?: string[] }
  | { ok: false; reason: string };

const UNA_FECHA = `(?:(?:${WEEKDAY_RE}) )?\\d{1,2}(?: de (?:${MONTH_RE}))?`;
const FECHAS = `${UNA_FECHA}(?:(?: y |, )(?:el )?${UNA_FECHA})*`;
/** “Viernes 25, cerrado”, “25 de diciembre: cerrado” y “cerrado el 25”. Un número suelto sin día ni mes no cuenta antes de “cerrado” (es un horario). */
const CERRADO_RE = new RegExp(
  `(?<!\\b(?:al|del) )\\b(?=(?:${WEEKDAY_RE}) \\d|\\d{1,2} (?:de|y) )(${FECHAS})\\s*[,:–-]?\\s*(?:permanecera |estara )?cerrad[oa]s?\\b|\\bcerrad[oa]s?:? (?:el|los dias|los) (${FECHAS})\\b(?!\\s*(?:h\\b|hs\\b|:\\d))`,
  'g',
);

/** Saca del texto los días que la fuente da cerrados (23/12/2026: “Viernes 25, cerrado” figuraba como día con función). */
function separarCerrados(t: string, week: { start: string; end: string }): { resto: string; cerrados: string[] } {
  const cerrados = new Set<string>();
  const resto = t.replace(CERRADO_RE, (_m, antes?: string, despues?: string) => {
    const fechas = [...(antes ?? despues ?? '').matchAll(new RegExp(`(?:(${WEEKDAY_RE}) )?(\\d{1,2})(?: de (${MONTH_RE}))?`, 'g'))];
    let mes: string | undefined;
    // De atrás para adelante: en “24 y 25 de diciembre” el mes del último vale para el anterior.
    for (const [, dia, numero, propio] of fechas.reverse()) {
      mes = propio ?? mes;
      const n = Number(numero);
      const iso = mes
        ? resolveDayMonth(n, MONTHS.indexOf(mes), week.start)
        : dia
          ? resolveWeekdayDay(WEEKDAYS.indexOf(dia.replace(/^(sabado|domingo)s$/, '$1')), n, week)
          : (Array.from({ length: 38 }, (_v, i) => addDays(week.start, i - 7)).find((d) => fromIso(d).getUTCDate() === n) ?? null);
      if (iso) cerrados.add(iso);
    }
    return ' ';
  });
  return { resto: resto.replace(/\s+/g, ' ').trim(), cerrados: [...cerrados].sort() };
}

/**
 * Interpreta “dias_horarios”. Acepta solo:
 * - “DD de mes” (año inferido),
 * - “díaDeSemana DD” resuelto contra la semana publicada con el día de la semana verificado,
 * - textos recurrentes sin números de día (“Jueves a domingos, 20 h.”) → válidos solo esa semana.
 * Los números de horario (“20 h”, “de 16 a 20 h”) nunca se toman como fechas.
 * Los días que el texto da cerrados no cuentan como fecha y salen en `cierra`; si no queda ninguno, se rechaza.
 */
export function parseSchedule(text: string, week: { start: string; end: string }): ScheduleResult {
  const completo = normalize(text);
  if (!completo) return { ok: false, reason: 'sin días ni horarios' };
  const { resto, cerrados } = separarCerrados(completo, week);
  if (cerrados.length === 0) return leerFechas(completo, week);
  const leido = leerFechas(resto, week);
  const sinDias = { ok: false as const, reason: 'solo figuran días cerrados' };
  if (!leido.ok) return resto ? leido : sinDias;
  // Sin fechas abiertas ni días de la semana con función, no queda nada para ir.
  if (leido.recurring && !leido.weekdays && !/\d{1,2} de |todos los/.test(resto)) return sinDias;
  const days = leido.days?.filter((d) => !cerrados.includes(d));
  if (days && days.length === 0) return sinDias;
  if (!leido.recurring && leido.start === leido.end && cerrados.includes(leido.start)) return sinDias;
  return { ...leido, ...(days ? { days } : {}), cierra: cerrados };
}

function leerFechas(t: string, week: { start: string; end: string }): ScheduleResult {
  if (!t) return { ok: false, reason: 'sin días ni horarios' };

  const dates = new Set<string>();
  // “del 12 al 25 de noviembre”, “7 y 8 de noviembre”: el mes del segundo día vale para el primero.
  for (const m of t.matchAll(new RegExp(`\\b(\\d{1,2}) (?:al|y) (?:el )?(?:(?:${WEEKDAY_RE}) )?\\d{1,2} de (${MONTH_RE})`, 'g'))) {
    const iso = resolveDayMonth(Number(m[1]), MONTHS.indexOf(m[2]!), week.start);
    if (!iso) return { ok: false, reason: `fecha inexistente: ${m[0]}` };
    dates.add(iso);
  }
  for (const m of t.matchAll(new RegExp(`(\\d{1,2}) de (${MONTH_RE})`, 'g'))) {
    const iso = resolveDayMonth(Number(m[1]), MONTHS.indexOf(m[2]!), week.start);
    if (!iso) return { ok: false, reason: `fecha inexistente: ${m[0]}` };
    dates.add(iso);
  }
  for (const m of t.matchAll(new RegExp(`\\b(${WEEKDAY_RE}) (\\d{1,2})\\b(?!\\s*(?:h|hs|:|\\.\\d))`, 'g'))) {
    // Solo “sábados” y “domingos” tienen plural con -s; “viernes”, “lunes”, etc. ya terminan en s.
    const weekday = WEEKDAYS.indexOf(m[1]!.replace(/^(sabado|domingo)s$/, '$1'));
    const after = t.slice((m.index ?? 0) + m[0].length);
    const explicitMonth = new RegExp(`^ de (${MONTH_RE})`).exec(after);
    const iso = explicitMonth
      ? resolveDayMonth(Number(m[2]), MONTHS.indexOf(explicitMonth[1]!), week.start)
      : resolveWeekdayDay(weekday, Number(m[2]), week);
    if (!iso) return { ok: false, reason: `fecha ambigua: ${m[0]}` };
    if (fromIso(iso).getUTCDay() !== weekday) return { ok: false, reason: `el día no coincide: ${m[0]}` };
    dates.add(iso);
  }

  if (dates.size === 0) {
    // Recurrente sin días concretos: la fuente lo propone para su semana publicada.
    if (/\d{1,2}\s+(?:al|y)\s+\d{1,2}\b(?!\s*(?:h|hs|:))/.test(t) && !/\bde \d{1,2} a \d{1,2}\b/.test(t))
      return { ok: false, reason: 'números de día sin mes ni día de la semana' };
    const weekdays = parseWeekdays(t);
    return weekdays
      ? { ok: true, start: week.start, end: week.end, recurring: true, weekdays }
      : { ok: true, start: week.start, end: week.end, recurring: true };
  }

  const sorted = [...dates].sort();
  let start = sorted[0]!;
  let end = sorted[sorted.length - 1]!;
  if (/\bhasta\b/.test(t) && sorted.length === 1) start = week.start < end ? week.start : end;
  // “A partir del 5 de noviembre” / “Desde el 5”: sin fin conocido → vigente hasta el final de la semana de referencia.
  if (sorted.length === 1 && /\b(a partir del?|desde el?)\b/.test(t) && !/\bhasta\b/.test(t)) {
    end = start > week.end ? start : week.end;
    return { ok: true, start, end, recurring: true };
  }
  if (daysBetween(start, end) > 366) return { ok: false, reason: 'rango mayor a un año' };

  const isRange = /\b(del|desde|hasta)\b/.test(t) || /\bal\b/.test(t);
  return isRange || sorted.length === 1 ? { ok: true, start, end } : { ok: true, start, end, days: sorted };
}

// ---------- Tipos de actividad (conjunto fijo para filtros claros) ----------

export const CATEGORIES = [
  'Teatro',
  'Música',
  'Cine',
  'Danza',
  'Fiesta',
  'Infantil',
  'Exposición',
  'Feria',
  'Gastronomía',
  'Deporte',
  'Paseo',
  'Otros',
] as const;
export type Category = (typeof CATEGORIES)[number];

const CATEGORY_MAP: Array<[RegExp, Category]> = [
  [/teatr|theat|fiba|microteatr|stand ?up|comedia|comedy|impro/, 'Teatro'],
  [/music|opera|concierto|recital|jazz|tango|rock/, 'Música'],
  [/cine|pelicul|film/, 'Cine'],
  [/danza|ballet/, 'Danza'],
  [/fiesta|boliche|club|electronic|dj|noche/, 'Fiesta'],
  [/infantil|titere|nin/, 'Infantil'],
  [/exposici|muestra|artes visuales|fotogaler|museo/, 'Exposición'],
  [/feria|mercado/, 'Feria'],
  [/gastronom|cena|vino|cerveza/, 'Gastronomía'],
  [/deport|carrera|maraton/, 'Deporte'],
  [/visita|recorrido|paseo|tour|aire libre/, 'Paseo'],
];

/** Lleva cualquier categoría de una fuente al conjunto fijo. Lo desconocido va a “Otros”. */
export function normalizeCategory(raw: string): Category {
  const t = normalize(raw);
  for (const [re, cat] of CATEGORY_MAP) if (re.test(t)) return cat;
  return 'Otros';
}

// ---------- Extracción y normalización ----------

/** La página incluye `const json = \`[...]\`` con las actividades. Si cambia el formato, falla explícitamente. */
export function extractRawItems(html: string): RawTurismoItem[] {
  const marker = 'const json = `';
  const startIndex = html.indexOf(marker);
  if (startIndex === -1) throw new Error('Formato de la fuente cambió: no se encontró el listado de actividades');
  const from = startIndex + marker.length;
  const to = html.indexOf('`', from);
  const data: unknown = JSON.parse(html.slice(from, to));
  if (!Array.isArray(data)) throw new Error('Formato de la fuente cambió: el listado no es una lista');
  return data as RawTurismoItem[];
}

export function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');
}

const NAMED_ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };

/** “&#34;Bosques&#34;” → “"Bosques"”: algunas fuentes mandan el texto con entidades HTML. */
export const decodeEntities = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_m, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? m);

const clean = (s: unknown, max = 400) => {
  const text = decodeEntities(String(s ?? ''))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

function hashId(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

const coordinate = (v: unknown): number | null => {
  const n = Number(String(v ?? '').trim());
  return Number.isFinite(n) && n !== 0 ? n : null;
};

const BOLETERIA_RE = /^https?:\/\/([^/?#]*\.)?[a-z]*(passline|ticket|tuentrada|plateanet|livepass|allaccess|entradaya)[a-z]*\./i;

/** Solo enlaces http(s); si falta, se usa la página de la fuente. */
const safeUrl = (u: unknown) => {
  const s = String(u ?? '').trim();
  return /^https?:\/\//i.test(s) ? s : SOURCE_URL;
};

export function normalizeItem(
  raw: RawTurismoItem,
  week: { start: string; end: string },
  fetchedAt: string,
): { event: AgendaEvent } | { rejected: string } {
  const title = clean(raw.nombre_actividad, 120);
  if (!title) return { rejected: 'sin nombre' };
  const schedule = clean(raw.dias_horarios, 240);
  const parsed = parseSchedule(schedule, week);
  if (!parsed.ok) return { rejected: parsed.reason };
  // El “0” del filtro de precio no alcanza si el enlace es una boletería: ahí se venden entradas (23/12/2026).
  const free = /\bgratis\b/i.test(raw.tags ?? '') || (raw.precio_filtro?.trim() === '0' && !BOLETERIA_RE.test(safeUrl(raw.url_boton))) ? true : null;
  const event: AgendaEvent = {
    // Estable entre semanas: título + lugar + horario publicado.
    id: `tba-${hashId(`${title}|${raw.proveedor ?? ''}|${schedule}`)}`,
    title,
    description: clean(raw.descripcion, 400),
    category: normalizeCategory(clean(raw.categoria_actividad_filtro, 40)),
    venue: clean(raw.proveedor, 120),
    address: clean(raw.calle_altura, 160),
    barrio: clean(raw.barrio, 60),
    lat: coordinate(raw.latitud),
    lng: coordinate(raw.longitud),
    free,
    start: parsed.start,
    end: parsed.end,
    schedule,
    sourceUrl: safeUrl(raw.url_boton),
    sourceName: SOURCE_NAME,
    sourceLicense: SOURCE_LICENSE,
    fetchedAt,
  };
  if (parsed.days) event.days = parsed.days;
  if (parsed.recurring) event.recurring = true;
  if (parsed.weekdays) event.weekdays = parsed.weekdays;
  // Solo los cerrados dentro de sus fechas: uno de afuera (abre el 24, "25 cerrado") hacía fallar la importación entera.
  const cierra = parsed.cierra?.filter((d) => d >= parsed.start && d <= parsed.end) ?? [];
  if (cierra.length > 0) event.cierra = cierra;
  return { event };
}

/** Superpone con [hoy, hoy + 90]. */
export const inWindow = (e: Pick<AgendaEvent, 'start' | 'end'>, today: string, windowDays = WINDOW_DAYS) =>
  e.end >= today && e.start <= addDays(today, windowDays);

/** Título comparable: sin tildes, mayúsculas ni signos. */
export const titleKey = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const overlaps = (a: AgendaEvent, b: AgendaEvent) => a.start <= b.end && b.start <= a.end;

/** El lugar sin la sala: lo que va antes de "·" o de un paréntesis ("Teatro Colón · Salón Dorado" → "teatro colon"). */
const lugarBase = (venue: string | null | undefined) => titleKey((venue ?? '').split(/[·(]/)[0] ?? '');

/** Un texto comparable con sus palabras ya separadas. */
type Clave = { texto: string; lista: readonly string[]; palabras: ReadonlySet<string> };
const clave = (texto: string): Clave => {
  const lista = texto.split(' ');
  return { texto, lista, palabras: new Set(lista) };
};

/** Título y lugar de una actividad, listos para comparar: se calculan una vez por actividad, no una vez por par. */
type Claves = { titulo: Clave; lugar: Clave; calle: string };
const clavesDe = (e: AgendaEvent): Claves => ({
  titulo: clave(titleKey(e.title)),
  lugar: clave(lugarBase(e.venue)),
  // Calle y altura, sin piso ni sala ("Florida 165, subsuelo" → "florida 165"); '' si no tiene altura.
  calle: /^.*?[a-z] \d{2,5}(?= |$)/.exec(titleKey(e.address ?? ''))?.[0] ?? '',
});

/** Palabras que no distinguen un plan de otro: "Visita guiada a la AMIA" y "Visita guiada al edificio de AMIA". */
const VACIAS = new Set(['a', 'al', 'de', 'del', 'el', 'en', 'la', 'las', 'los', 'y', 'un', 'una']);

/** ¿Todas las palabras de `corta` están en `larga`? */
const palabrasDentro = (corta: Clave, larga: Clave) => corta.lista.every((p) => larga.palabras.has(p) || VACIAS.has(p));

/** Palabras que comparten muchos planes distintos de una misma sala: solas no alcanzan para decir que es el mismo. */
const GENERICAS = /^(stand|teatro|musica|concierto|recital|fiesta|noche|taller|visita|guiada|feria|muestra|tributo|homenaje|sabado|domingo)$/;

/** Si el plan tiene una sola función en sus fechas, qué día es; null si tiene varias o no se sabe. */
function unicoDia(e: AgendaEvent): string | null {
  if (e.days) return e.days.length === 1 ? e.days[0]! : null;
  if (e.start === e.end) return e.start;
  if (e.weekdays?.length !== 1 || daysBetween(e.start, e.end) > 6) return null;
  for (let d = e.start; d <= e.end; d = addDays(d, 1)) if (fromIso(d).getUTCDay() === e.weekdays[0]) return d;
  return null;
}
/** Las horas de inicio del horario, juntas ("18:00", "20:30|22:00"); '' si no hay. */
const horasDe = (e: AgendaEvent) => scheduleSegments(e.schedule).map((s) => (s.info.kind === 'times' ? s.info.times.join('|') : s.info.from)).join('|');

/** Dos fichas de la misma lectura. La curada y la que trae el robot del mismo sitio son dos lecturas distintas. */
const mismaFuente = (a: AgendaEvent, b: AgendaEvent) => a.sourceName === b.sourceName && a.id.startsWith('cur-') === b.id.startsWith('cur-');

/** Lo que va entre paréntesis suele ser el ciclo, y un ciclo tiene muchos títulos. */
const cicloDe = (e: AgendaEvent) => titleKey(/\(.*\)/.exec(e.title)?.[0] ?? '');

/**
 * Dos fuentes con otro título para lo mismo (26/12/2026): la misma sala, el mismo único día, la misma hora y una palabra
 * propia en común ("Cosmic Funk en Café Berlín" y "Cosmic Funk: tributo a Jamiroquai"). Dentro de una misma fuente no:
 * una sala puede dar dos obras a la vez.
 */
function mismaFuncion(a: AgendaEvent, ca: Claves, b: AgendaEvent, cb: Claves): boolean {
  if (mismaFuente(a, b)) return false;
  const dia = unicoDia(a);
  if (!dia || dia !== unicoDia(b)) return false;
  const ciclo = cicloDe(a);
  const propias = ca.titulo.lista.filter((p) => p.length >= 5 && cb.titulo.palabras.has(p) && !GENERICAS.test(p) && !ciclo.includes(p) && !ca.lugar.palabras.has(p) && !cb.lugar.palabras.has(p)).length;
  const [ha, hb] = [horasDe(a), horasDe(b)];
  // Si una de las dos no trae la hora, hacen falta dos palabras propias.
  return ha && hb ? propias > 0 && ha === hb : propias > 1;
}

/** ¿Las funciones de `a` son parte de las de `b`, que dice qué días tiene? ("mié 30/12" y "los miércoles"). */
const funcionDe = (a: AgendaEvent, b: AgendaEvent) =>
  !!(b.days ?? b.weekdays) && (a.days ?? (a.start === a.end ? [a.start] : [])).some((d) => ocurreEnRango(b, d, d));

/**
 * Lo que va antes de los dos puntos, la barra o un paréntesis es igual (26/12/2026): "BEBOP R&B COLLECTIVE | TODOS LOS
 * MIÉRCOLES" y "Bebop R&B Collective: miércoles de diciembre". Entre fuentes distintas, el mismo día y sin horas que se
 * contradigan; en una misma fuente, solo si cambia el paréntesis (las tandas de entradas de una fiesta).
 */
function mismaCabeza(a: AgendaEvent, b: AgendaEvent): boolean {
  const misma = mismaFuente(a, b);
  const cabeza = (e: AgendaEvent) => titleKey(e.title.split(misma ? '(' : /[:|(]/)[0]!);
  const c = cabeza(a);
  if (c.split(' ').length < 3 || c !== cabeza(b) || !(a.start === b.start || funcionDe(a, b) || funcionDe(b, a))) return false;
  const [ha, hb] = [horasDe(a), horasDe(b)];
  return ha === hb || (!misma && (!ha || !hb));
}

/** Mismo lugar aunque una fuente sume la sala o el nombre completo ("Palacio Libertad" y "Palacio Libertad Domingo F. Sarmiento"). */
const mismoLugar = (a: Clave, b: Clave) => {
  if (!a.texto || !b.texto) return false;
  return a.texto.length <= b.texto.length ? palabrasDentro(a, b) : palabrasDentro(b, a);
};

/**
 * Misma actividad: el mismo id, el mismo título con fechas que se superponen, o (canónicas duplicadas en Search
 * Console, 11/12/2026) el mismo lugar y un título que contiene todas las palabras del otro, con fechas que se tocan y
 * que empiezan con una semana de diferencia como mucho: "Árbol" y "Árbol: último show del año" en Konex el mismo
 * sábado, o "Atardecer en el Colón" y "Atardecer en el Teatro Colón". Una muestra de meses y una feria de un día con
 * el mismo nombre en la misma sala siguen siendo dos planes (empiezan lejos).
 */
export const mismoPlan = (a: AgendaEvent, b: AgendaEvent) => mismoPlanConClaves(a, clavesDe(a), b, clavesDe(b));

/** `mismoPlan` con las claves ya calculadas: corre en el navegador al abrir cada página (UX-01, 22/12/2026). */
function mismoPlanConClaves(a: AgendaEvent, ca: Claves, b: AgendaEvent, cb: Claves): boolean {
  if (a.id === b.id) return true;
  if (!overlaps(a, b)) return false;
  if (ca.titulo.texto === cb.titulo.texto) return true;
  const lugar = mismoLugar(ca.lugar, cb.lugar);
  if (!lugar && !(ca.calle && ca.calle === cb.calle)) return false;
  const [corto, largo] = ca.titulo.texto.length <= cb.titulo.texto.length ? [ca.titulo, cb.titulo] : [cb.titulo, ca.titulo];
  // La curada suma "en <sala>" al título: el mismo plan (regla del 09/12, sin límite de fechas).
  if (corto.lista.length >= 3 && largo.texto.startsWith(`${corto.texto} en `)) return true;
  // Lo mismo si una suma un detalle atrás de un título de tres palabras o más ("La Bomba de Tiempo: los lunes en el Konex").
  if (corto.lista.length >= 3 && largo.texto.startsWith(`${corto.texto} `)) return true;
  if (mismaCabeza(a, b)) return true;
  if (lugar && mismaFuncion(a, ca, b, cb)) return true;
  // Un título muy corto suelto ("Jazz") no alcanza para decir que es el mismo plan.
  if (corto.texto.replace(/ /g, '').length < 5) return false;
  return palabrasDentro(corto, largo) && (Math.abs(daysBetween(a.start, b.start)) <= 7 || (largo.texto.includes(corto.texto) && !`${cicloDe(a)} ${cicloDe(b)}`.includes(corto.texto) && (funcionDe(a, b) || funcionDe(b, a))));
}

/** Cuánto aporta una ficha: entradas, descripción, dirección y la lectura más reciente. */
const richness = (e: AgendaEvent) =>
  (e.ticketUrl ? 4 : 0) + (e.address ? 2 : 0) + (e.lat !== null ? 1 : 0) + Math.min(e.description.length, 400) / 400;

/**
 * ¿`e` es mejor copia que `k` del mismo plan? Dos lecturas de una misma fuente abierta (cambió un detalle del horario
 * y con él el id): la más reciente. Dos copias distintas (dos fuentes, o una curada): la que dura más (dueño,
 * 09/12/2026: "si un plan está dos veces, queda uno solo: el que dura más"); si terminan el mismo día, la más completa.
 */
function mejorCopia(e: AgendaEvent, k: AgendaEvent): boolean {
  const relectura = e.sourceName === k.sourceName && !e.id.startsWith('cur-') && !k.id.startsWith('cur-');
  // Una sola función: cuenta ese día, no el rango de la semana en que la fuente la publica.
  const fin = (x: AgendaEvent) => unicoDia(x) ?? x.end;
  if (!relectura && fin(e) !== fin(k)) return fin(e) > fin(k);
  if (relectura && e.fetchedAt !== k.fetchedAt) return e.fetchedAt > k.fetchedAt;
  // Terminan el mismo día y una es curada: gana la curada, que alguien revisó contra la fuente (dueño, 26/12/2026).
  if (e.id.startsWith('cur-') !== k.id.startsWith('cur-')) return e.id.startsWith('cur-');
  return richness(e) > richness(k) || (richness(e) === richness(k) && e.fetchedAt > k.fetchedAt);
}

export interface CopiaOculta {
  /** La copia que no se ve: sigue en los datos y vuelve sola si la otra termina o sale. */
  oculta: AgendaEvent;
  /** La que se ve en su lugar. */
  visible: AgendaEvent;
}

/**
 * Cada actividad una sola vez (`mismoPlan`, gana `mejorCopia`), sin borrar nada: `ocultas` son las copias que no se
 * ven, cada una con la que se ve en su lugar (las anota la bitácora del Quality Gate).
 */
export function dedupeDetallado(events: readonly AgendaEvent[]): { kept: AgendaEvent[]; ocultas: CopiaOculta[] } {
  const kept: AgendaEvent[] = [];
  const claves: Claves[] = [];
  const ocultas: Array<{ oculta: AgendaEvent; lugar: number }> = [];
  for (const e of events) {
    const ce = clavesDe(e);
    const i = kept.findIndex((k, n) => mismoPlanConClaves(k, claves[n]!, e, ce));
    if (i === -1) {
      kept.push(e);
      claves.push(ce);
    } else if (mejorCopia(e, kept[i]!)) {
      ocultas.push({ oculta: kept[i]!, lugar: i });
      kept[i] = e;
      claves[i] = ce;
    } else ocultas.push({ oculta: e, lugar: i });
  }
  return { kept, ocultas: ocultas.map(({ oculta, lugar }) => ({ oculta, visible: kept[lugar]! })) };
}

/** Una actividad aparece una sola vez aunque la fuente cambie un detalle del horario (id nuevo) o la publiquen dos fuentes. */
export const dedupeEvents = (events: readonly AgendaEvent[]): AgendaEvent[] => dedupeDetallado(events).kept;

/** ¿Hay función algún día del rango según sus días o su temporada? Sin mirar cierres ni las fechas especiales. */
function ocurreEnRango(e: AgendaEvent, from: string, to: string): boolean {
  if (e.days) return e.days.some((d) => d >= from && d <= to);
  if (e.end < from || e.start > to) return false;
  if (!e.weekdays) return true;
  // Recurrente con días conocidos: ¿hay función algún día del rango pedido?
  const last = e.end < to ? e.end : to;
  for (let d = e.start > from ? e.start : from; d <= last; d = addDays(d, 1)) {
    if (e.weekdays.includes(fromIso(d).getUTCDay())) return true;
  }
  return false;
}

const ESTRICTOS = /* @__PURE__ */ [...DIAS_ESTRICTOS].sort();

/**
 * ¿Ese día cuenta para el plan? (dueño, 09/12/2026: las páginas de fin de año con planes reales.) Un día que la fuente
 * da cerrado (`cierra`) nunca. Nochebuena, Navidad, el 31/12 y Año Nuevo (DIAS_ESTRICTOS: muchos museos, teatros y salas
 * cierran o cambian el horario) no se adivinan: cuentan solo si la fuente los confirma con días puntuales, con un plan
 * de ese solo día o con `abre`. Lo demás, como siempre.
 */
export const diaPermitido = (e: AgendaEvent, d: string): boolean =>
  !e.cierra?.includes(d) && (!DIAS_ESTRICTOS.has(d) || e.days?.includes(d) === true || (e.start === d && e.end === d) || e.abre?.includes(d) === true);

/** ¿Hay alguna función entre `from` y `to`? (días puntuales, rango o cartelera con días de la semana; ver `diaPermitido`). */
export function occursBetween(e: AgendaEvent, from: string, to: string): boolean {
  if (!ocurreEnRango(e, from, to)) return false;
  // Lo común (se llama miles de veces): ningún día especial en el rango.
  const enRango = (d: string) => d >= from && d <= to;
  if (!ESTRICTOS.some(enRango) && !e.cierra?.some(enRango)) return true;
  // Días del rango que hay que mirar uno por uno: las fechas estrictas y los cierres del plan.
  const especiales = [...new Set([...ESTRICTOS, ...(e.cierra ?? [])])].filter(enRango).sort();
  let desde = from;
  for (const d of especiales) {
    if (d > desde && ocurreEnRango(e, desde, addDays(d, -1))) return true;
    if (diaPermitido(e, d) && ocurreEnRango(e, d, d)) return true;
    desde = addDays(d, 1);
  }
  return desde <= to && ocurreEnRango(e, desde, to);
}

/**
 * La agenda que se ve (dueño, 09/12/2026): fuentes abiertas + agenda curada válidas, solo lo que tiene alguna función de
 * hoy en adelante y cada plan una sola vez, la copia que dura más. Primero la fecha y después los repetidos: una copia
 * vencida no le gana a una vigente (antes, si quedaba en events.json una copia semanal vencida y más completa, le ganaba
 * a la curada vigente y después el filtro de fecha la sacaba: desaparecían las dos). La usan el sitio (agenda.ts) y la
 * bitácora del Quality Gate (scripts/import-events.ts), así lo que dice la bitácora es lo que muestra el sitio.
 */
export function armarAgenda(raw: readonly unknown[], curated: readonly unknown[], today: string) {
  const validos = [...raw, ...curated].filter((e): e is AgendaEvent => validateEvent(e).length === 0);
  return dedupeDetallado(validos.filter((e) => occursBetween(e, today, e.end)));
}

/** Id de una actividad en /agenda/<id> (cur-, tba-, ct-, pl-…): minúsculas, números y guiones; el mismo patrón que acepta functions/_middleware.ts. */
export const ID_AGENDA = /^[a-z0-9][a-z0-9-]{0,159}$/;

/**
 * Un id viejo de /agenda/<id> y adónde va ahora (content/curaduria/alias-agenda.json; dueño, 09/12/2026: "que los ids
 * viejos redirijan en vez de dar 404"). Los suma solo el robot de las 03:30 (`aliasDelDia` en qualityGate.ts).
 */
export interface AliasAgenda {
  /** El id que lo reemplaza: una ficha con página, otra copia oculta u otro alias (se sigue la cadena). */
  destino: string;
  /** Desde cuándo (AAAA-MM-DD). */
  desde: string;
  /** Por qué: copia repetida, el mismo plan con otro id… */
  motivo: string;
}

/** El destino de cada alias bien formado: los dos ids con el patrón de /agenda/<id> y distintos. Lo demás se ignora. */
export function destinosDeAlias(alias: unknown): Map<string, string> {
  const destinos = new Map<string, string>();
  if (typeof alias !== 'object' || alias === null || Array.isArray(alias)) return destinos;
  for (const [viejo, entrada] of Object.entries(alias)) {
    const destino: unknown = typeof entrada === 'object' && entrada !== null ? (entrada as { destino?: unknown }).destino : undefined;
    if (ID_AGENDA.test(viejo) && typeof destino === 'string' && ID_AGENDA.test(destino) && destino !== viejo) destinos.set(viejo, destino);
  }
  return destinos;
}

/**
 * Lo que tiene página propia en el sitio: la agenda que se ve (`armarAgenda`) dentro de la ventana de 90 días, el mismo
 * criterio que `vigente` (agenda.ts) y que CURRENT_EVENTS (entry-server.tsx). Y, para cada id sin página que sigue
 * vivo con otro id, la ficha a la que va (dueño, 09/12/2026):
 * - la copia oculta de un plan repetido → la copia que se ve en su lugar;
 * - un id viejo de `alias` (content/curaduria/alias-agenda.json) → la ficha a la que llega su cadena de alias y copias
 *   ocultas. Si la cadena no llega a una ficha con página (el plan terminó), no redirige: queda el 404.
 * Con esto:
 * - el sitio redirige con 301 /agenda/<id> a /agenda/<ficha>, así no se pierden los links compartidos
 *   (scripts/prerender.mjs escribe las redirecciones y las aplica functions/_middleware.ts);
 * - las redes juzgan cada pieza contra la agenda que se ve (leerAgenda en scripts/social/threads.mjs): una pieza que
 *   cita una copia oculta o un id viejo no sale, y en su turno la cambia una reserva.
 * Solo redirige un id sin página propia a una ficha con página, directo (sin saltos) y nunca a sí mismo.
 */
export function agendaConPagina(raw: readonly unknown[], curated: readonly unknown[], today: string, alias?: unknown) {
  const { kept, ocultas } = armarAgenda(raw, curated, today);
  const eventos = kept.filter((e) => inWindow(e, today));
  const conPagina = new Set(eventos.map((e) => e.id));
  const redirecciones: Record<string, string> = {};
  for (const { oculta, visible } of ocultas) {
    if (ID_AGENDA.test(oculta.id) && !conPagina.has(oculta.id) && conPagina.has(visible.id)) redirecciones[oculta.id] = visible.id;
  }
  // Ids viejos: se sigue la cadena (alias → alias o copia oculta) hasta una ficha con página; con un ciclo o un plan
  // terminado no llega a ninguna y queda el 404. La copia oculta de hoy le gana a un alias del mismo id.
  const destinos = destinosDeAlias(alias);
  for (const [viejo, primero] of destinos) {
    if (conPagina.has(viejo) || Object.hasOwn(redirecciones, viejo)) continue;
    const vistos = new Set([viejo]);
    let actual: string | undefined = primero;
    while (actual !== undefined && !conPagina.has(actual) && !vistos.has(actual)) {
      vistos.add(actual);
      actual = Object.hasOwn(redirecciones, actual) ? redirecciones[actual] : destinos.get(actual);
    }
    if (actual !== undefined && conPagina.has(actual)) redirecciones[viejo] = actual;
  }
  return { eventos, redirecciones };
}

/** Combina lo nuevo con lo existente: actualiza por id, descarta lo vencido y ordena. */
// Erratas de las fuentes (dueño, 04/12/2026: best-in-class también es escribir sin errores).
// La agenda se importa tal como la publica cada fuente; si trae una errata, acá se corrige sola en cada
// importación. Cuando `npm run ortografia` marca una palabra mal escrita que viene de la agenda importada, se suma
// a esta lista (no se toca content/events.json a mano: la próxima importación lo pisaría).

/** Palabra mal escrita → palabra correcta (en minúscula; se respeta la mayúscula inicial). */
export const ERRATAS: Record<string, string> = {
  cafeteria: 'cafetería',
  'super luna': 'superluna',
  catidad: 'cantidad',
  reune: 'reúne',
  filósoficos: 'filosóficos',
  guieadas: 'guiadas',
  pronpone: 'propone',
  turísiticos: 'turísticos',
  reirte: 'reírte',
  sigmud: 'Sigmund',
  gonzado: 'Gonzalo',
};

const LETTER = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
// /* @__PURE__ */: el sitio no corrige erratas (lo hace el importador), así la lista no viaja en el JS de entrada.
const ERRATA_RE = /* @__PURE__ */ new RegExp(`(?<![${LETTER}])(${Object.keys(ERRATAS).join('|')})(?![${LETTER}])`, 'giu');

/** Corrige las erratas conocidas en un texto. */
export function corregirErratas(text: string): string {
  if (!text) return text;
  return text.replace(ERRATA_RE, (found) => {
    const fixed = ERRATAS[found.toLowerCase()];
    if (!fixed) return found;
    return found.charAt(0) === found.charAt(0).toUpperCase() ? fixed.charAt(0).toUpperCase() + fixed.slice(1) : fixed;
  });
}

export function mergeEvents(existing: AgendaEvent[], incoming: AgendaEvent[], today: string): AgendaEvent[] {
  const byId = new Map<string, AgendaEvent>();
  for (const e of existing) if (inWindow(e, today)) byId.set(e.id, e);
  for (const e of incoming) if (inWindow(e, today)) byId.set(e.id, e);
  const fixed = [...byId.values()].map((e) => ({ ...e, title: corregirErratas(e.title), description: corregirErratas(e.description) }));
  return dedupeEvents(fixed).sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title, 'es'));
}

/** Proceso completo sobre el HTML ya descargado. */
export function importFromHtml(
  html: string,
  existing: AgendaEvent[],
  now: Date = new Date(),
): { events: AgendaEvent[]; report: ImportReport } {
  const today = todayInBuenosAires(now);
  const items = extractRawItems(html);
  const sourceWeek = parseSourceWeek(htmlToText(html), today);
  const report: ImportReport = {
    fetchedAt: today,
    sourceWeek,
    stale: !sourceWeek || sourceWeek.end < today,
    totalInSource: items.length,
    accepted: 0,
    inWindow: 0,
    rejected: [],
  };
  if (!sourceWeek) {
    report.rejected.push({ title: '(página)', schedule: '', reason: 'no se pudo leer la semana publicada' });
    return { events: mergeEvents(existing, [], today), report };
  }

  const incoming: AgendaEvent[] = [];
  for (const raw of items) {
    const r = normalizeItem(raw, sourceWeek, today);
    if ('rejected' in r) {
      report.rejected.push({ title: clean(raw.nombre_actividad, 80), schedule: clean(raw.dias_horarios, 120), reason: r.rejected });
    } else {
      report.accepted += 1;
      if (inWindow(r.event, today)) incoming.push(r.event);
    }
  }
  report.inWindow = incoming.length;
  return { events: mergeEvents(existing, incoming, today), report };
}

// ---------- Validación (CI y app) ----------

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validateEvent(e: unknown): string[] {
  const errors: string[] = [];
  if (typeof e !== 'object' || e === null) return ['no es un objeto'];
  const r = e as Record<string, unknown>;
  for (const k of ['id', 'title', 'category', 'schedule', 'sourceUrl', 'sourceName', 'sourceLicense'] as const)
    if (typeof r[k] !== 'string' || !(r[k] as string).trim()) errors.push(`${k} requerido`);
  for (const k of ['description', 'venue', 'address', 'barrio'] as const)
    if (typeof r[k] !== 'string') errors.push(`${k} debe ser texto`);
  for (const k of ['start', 'end', 'fetchedAt'] as const)
    if (typeof r[k] !== 'string' || !ISO_DATE.test(r[k] as string)) errors.push(`${k} debe ser YYYY-MM-DD`);
  if (typeof r.start === 'string' && typeof r.end === 'string' && r.end < r.start) errors.push('end anterior a start');
  if (typeof r.category === 'string' && !(CATEGORIES as readonly string[]).includes(r.category)) errors.push('category fuera del conjunto fijo');
  if (!(r.free === true || r.free === null)) errors.push('free debe ser true o null');
  for (const k of ['lat', 'lng'] as const) if (!(r[k] === null || typeof r[k] === 'number')) errors.push(`${k} inválido`);
  for (const k of ['sourceUrl', 'ticketUrl', 'fuenteFechas'] as const)
    if (r[k] !== undefined && !(typeof r[k] === 'string' && /^https?:\/\//.test(r[k] as string))) errors.push(`${k} debe ser http(s)`);
  for (const k of ['recurring', 'pago', 'gorra'] as const) {
    if (r[k] !== undefined && r[k] !== true) errors.push(`${k} debe ser true`);
    if (k !== 'recurring' && r[k] && r.free) errors.push(`no puede ser gratis y ${k} a la vez`);
  }
  if (r.weekdays !== undefined && !(Array.isArray(r.weekdays) && r.weekdays.length > 0 && r.weekdays.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)))
    errors.push('weekdays inválido');
  if (r.days !== undefined && !(Array.isArray(r.days) && r.days.every((d) => typeof d === 'string' && ISO_DATE.test(d))))
    errors.push('days inválido');
  // Fechas especiales confirmadas o cerradas (09/12/2026): días AAAA-MM-DD dentro de la temporada del plan.
  for (const k of ['abre', 'cierra'] as const) {
    const v = r[k];
    if (v === undefined) continue;
    const ok =
      Array.isArray(v) &&
      v.length > 0 &&
      v.every((d) => typeof d === 'string' && ISO_DATE.test(d) && (typeof r.start !== 'string' || d >= r.start) && (typeof r.end !== 'string' || d <= r.end));
    if (!ok) errors.push(`${k} inválido (días AAAA-MM-DD entre start y end)`);
  }
  if (Array.isArray(r.abre) && Array.isArray(r.cierra) && r.abre.some((d) => (r.cierra as unknown[]).includes(d))) errors.push('un día no puede estar en abre y en cierra');
  if (r.destacado !== undefined) {
    const d = r.destacado as { hasta?: unknown } | null;
    if (!(typeof d === 'object' && d !== null && typeof d.hasta === 'string' && ISO_DATE.test(d.hasta))) errors.push('destacado inválido (hasta AAAA-MM-DD)');
  }
  if (r.cierre !== undefined && r.cierre !== r.end) errors.push('cierre debe ser igual a end');
  return errors;
}
