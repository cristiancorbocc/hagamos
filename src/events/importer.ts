// Importador de la agenda oficial de Turismo BA (Ente de Turismo, GCBA; licencia CC BY 2.5 AR).
// Autocontenido a propósito: lo ejecuta Node directamente (scripts/import-events.ts) y también la app/tests.
// Regla de oro: si una fecha no se puede determinar sin ambigüedad, la actividad NO se publica.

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
  /** false = solo web: no se publica en redes (dueño, 08/12/2026; p. ej. propuestas que llegan por mail). */
  redes?: false;
  /**
   * Foto enviada por el organizador para difundir su actividad (dueño, 08/12/2026: "tomá el adjunto que envían").
   * Ruta en /fotos/agenda/<id>.webp, 640×400, sin metadatos. Gana sobre la foto de sala y la de referencia.
   */
  foto?: string;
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
  return toIso(new Date(now.getTime() - 3 * 3600000));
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

const MONTH_RE = MONTHS.join('|');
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
  | { ok: true; start: string; end: string; days?: string[]; recurring?: true; weekdays?: number[] }
  | { ok: false; reason: string };

/**
 * Interpreta “dias_horarios”. Acepta solo:
 * - “DD de mes” (año inferido),
 * - “díaDeSemana DD” resuelto contra la semana publicada con el día de la semana verificado,
 * - textos recurrentes sin números de día (“Jueves a domingos, 20 h.”) → válidos solo esa semana.
 * Los números de horario (“20 h”, “de 16 a 20 h”) nunca se toman como fechas.
 */
export function parseSchedule(text: string, week: { start: string; end: string }): ScheduleResult {
  const t = normalize(text);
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
  const free = raw.precio_filtro?.trim() === '0' || /\bgratis\b/i.test(raw.tags ?? '') ? true : null;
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

/** Cuánto aporta una ficha: entradas, descripción, dirección y la lectura más reciente. */
const richness = (e: AgendaEvent) =>
  (e.ticketUrl ? 4 : 0) + (e.address ? 2 : 0) + (e.lat !== null ? 1 : 0) + Math.min(e.description.length, 400) / 400;

/**
 * Una actividad aparece una sola vez aunque la fuente cambie un detalle del horario (id nuevo)
 * o la publiquen dos fuentes. Mismo título con fechas que se superponen = misma actividad:
 * de la misma fuente gana la lectura más reciente; entre fuentes, la ficha más completa.
 */
export function dedupeEvents(events: AgendaEvent[]): AgendaEvent[] {
  const kept: AgendaEvent[] = [];
  for (const e of events) {
    const i = kept.findIndex((k) => titleKey(k.title) === titleKey(e.title) && overlaps(k, e));
    if (i === -1) {
      kept.push(e);
      continue;
    }
    const k = kept[i]!;
    const better =
      k.sourceName === e.sourceName
        ? e.fetchedAt > k.fetchedAt || (e.fetchedAt === k.fetchedAt && richness(e) > richness(k))
        : richness(e) > richness(k) || (richness(e) === richness(k) && e.fetchedAt > k.fetchedAt);
    if (better) kept[i] = e;
  }
  return kept;
}

/** Combina lo nuevo con lo existente: actualiza por id, descarta lo vencido y ordena. */
// Erratas de las fuentes (dueño, 04/12/2026: best-in-class también es escribir sin errores).
// La agenda se importa tal como la publica cada fuente; si trae una errata, acá se corrige sola en cada
// importación. Cuando `npm run ortografia` marca una palabra mal escrita que viene de la agenda importada, se suma
// a esta lista (no se toca content/events.json a mano: la próxima importación lo pisaría).

/** Palabra mal escrita → palabra correcta (en minúscula; se respeta la mayúscula inicial). */
export const ERRATAS: Record<string, string> = {
  catidad: 'cantidad',
  filósoficos: 'filosóficos',
  guieadas: 'guiadas',
  pronpone: 'propone',
  turísiticos: 'turísticos',
  reirte: 'reírte',
  sigmud: 'Sigmund',
  gonzado: 'Gonzalo',
};

const LETTER = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const ERRATA_RE = new RegExp(`(?<![${LETTER}])(${Object.keys(ERRATAS).join('|')})(?![${LETTER}])`, 'giu');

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
  if (typeof r.sourceUrl === 'string' && !/^https?:\/\//.test(r.sourceUrl)) errors.push('sourceUrl debe ser http(s)');
  if (r.recurring !== undefined && r.recurring !== true) errors.push('recurring debe ser true');
  if (r.pago !== undefined && r.pago !== true) errors.push('pago debe ser true');
  if (r.pago === true && r.free === true) errors.push('no puede ser gratis y pago a la vez');
  if (r.weekdays !== undefined && !(Array.isArray(r.weekdays) && r.weekdays.length > 0 && r.weekdays.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)))
    errors.push('weekdays inválido');
  if (r.ticketUrl !== undefined && !(typeof r.ticketUrl === 'string' && /^https?:\/\//.test(r.ticketUrl)))
    errors.push('ticketUrl debe ser http(s)');
  if (r.days !== undefined && !(Array.isArray(r.days) && r.days.every((d) => typeof d === 'string' && ISO_DATE.test(d))))
    errors.push('days inválido');
  return errors;
}
