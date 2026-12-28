// Lectores de datos que las propias salas publican ordenados (pedido del dueño, 17/12/2026: "más funciones de salas de
// la Ciudad, gratis y sin gastar créditos de Firecrawl"). Solo hechos: título, día, hora, sala, dirección, barrio y
// link a la ficha de la fuente; nunca textos largos, fotos ni precios. Todo pasa después por el Quality Gate.
//
// Formatos, todos sin JavaScript ni claves:
// - 'tribe': plugin The Events Calendar de WordPress → /wp-json/tribe/events/v1/events (start_date, end_date, venue, url).
// - 'ics': calendario iCalendar público (VEVENT: SUMMARY, DTSTART, DTEND, LOCATION, URL).
// - 'jsonld': bloques schema.org Event en la página de la cartelera de una sala (importCartelera).
// - Venti (venti.live): su API pública de la portada, que su robots.txt deja leer explícitamente (/api/home/*).
//
// Relevamiento del 17/12/2026 (curl, ~130 sitios de content/fuentes-curaduria.json y centros culturales): ninguna sala
// de la Ciudad publica hoy la API de The Events Calendar ni un .ics (los que respondían 200 devolvían HTML). Los
// lectores quedan listos y probados; sumar una sala es agregar una fila a SALAS_ABIERTAS cuando aparezca una.

import { decodeEntities, normalizeCategory, validateEvent, type AgendaEvent } from './importer.ts';
import { horaLocal, horarioDeFicha, lugarEnCaba } from './boleterias.ts';
import { findJsonLdEvents, hashId, localDate } from './jsonld.ts';

type Json = Record<string, unknown>;

export const SALAS_LICENSE = 'Datos de hecho (qué, cuándo, dónde) que la sala publica';
/** Tope de eventos por sala y por corrida: nunca una lluvia de fichas de una sola fuente. */
export const TOPE_POR_SALA = 80;

export type FormatoSala = 'tribe' | 'ics' | 'jsonld';

export interface SalaAbierta {
  id: string;
  nombre: string;
  formato: FormatoSala;
  /** tribe: base del sitio (https://sala.com.ar); ics: link al .ics; jsonld: la página de la cartelera. */
  url: string;
  /** La sala está en la Ciudad: barrio fijo y dirección si la fuente no la trae. */
  barrio: string;
  direccion?: string;
  categoria: string;
  /** La sala está en la Ciudad (verificado a mano): no se exige localidad en cada evento. */
  siempreCaba?: boolean;
  /** La cartelera trae solo el día: la hora está en el texto de la ficha de cada función. */
  horaEnFicha?: true;
}

/**
 * Salas con datos propios ordenados. Cada una dejó verificado el formato (17/12/2026) y su robots.txt deja leerlo.
 * Tribe e ICS: ninguna de las ~130 salas y centros culturales relevados los publica todavía.
 */
export const SALAS_ABIERTAS: readonly SalaAbierta[] = [
  {
    id: 'bebop-club',
    nombre: 'Bebop Club',
    formato: 'jsonld',
    url: 'https://bebopclub.com.ar/',
    barrio: 'Palermo',
    direccion: 'Uriarte 1658',
    categoria: 'Música',
    siempreCaba: true,
    horaEnFicha: true,
  },
];

export interface InformeSala {
  totalInSource: number;
  accepted: number;
  rejected: Array<{ title: string; reason: string }>;
}

const limpio = (v: unknown, max = 160): string =>
  decodeEntities(String(v ?? ''))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
const httpUrl = (v: unknown): string => (typeof v === 'string' && /^https?:\/\//.test(v.trim()) ? v.trim() : '');
const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Las fuentes publican la hora de Buenos Aires sin zona: se le pone la de ART. */
const conZonaArt = (s: string) => (/[zZ]|[+-]\d{2}:?\d{2}$/.test(s) || !/T/.test(s) ? s : `${s}-03:00`);

interface Hecho {
  idBase: string;
  nombre: string;
  titulo: string;
  inicio: string;
  fin?: string;
  venue: string;
  direccion: string;
  barrio: string;
  categoria: string;
  url: string;
  hoy: string;
}
type Descartado = { motivo: string; titulo: string };

/** El evento con solo hechos; si no pasa la validación vuelve el motivo. */
function armar(h: Hecho): { event: AgendaEvent } | { motivo: string } {
  if (!h.titulo) return { motivo: 'sin título' };
  const start = localDate(conZonaArt(h.inicio));
  if (!start) return { motivo: 'sin fecha de inicio' };
  const end = h.fin ? (localDate(conZonaArt(h.fin)) ?? start) : start;
  const fin = end < start ? start : end;
  const event: AgendaEvent = {
    id: `${h.idBase}-${hashId(`${h.titulo}|${start}|${h.venue}`)}`,
    title: h.titulo,
    description: '',
    category: normalizeCategory(h.categoria),
    venue: h.venue,
    address: h.direccion,
    barrio: h.barrio,
    lat: null,
    lng: null,
    free: null,
    start,
    end: fin,
    schedule: horarioDeFicha(start, fin, horaLocal(conZonaArt(h.inicio)), h.nombre),
    sourceUrl: h.url,
    sourceName: h.nombre,
    sourceLicense: SALAS_LICENSE,
    fetchedAt: h.hoy,
  };
  const errores = validateEvent(event);
  return errores.length ? { motivo: errores.join(', ') } : { event };
}

function juntar(hechos: Array<Hecho | Descartado>): { events: AgendaEvent[]; report: InformeSala } {
  const events: AgendaEvent[] = [];
  const rejected: InformeSala['rejected'] = [];
  for (const h of hechos) {
    if ('motivo' in h) {
      rejected.push({ title: h.titulo, reason: h.motivo });
      continue;
    }
    const r = armar(h);
    if ('event' in r) events.push(r.event);
    else rejected.push({ title: h.titulo, reason: r.motivo });
  }
  const unicos = [...new Map(events.map((e) => [e.id, e])).values()].slice(0, TOPE_POR_SALA);
  return { events: unicos, report: { totalInSource: hechos.length, accepted: unicos.length, rejected } };
}

// ---------- The Events Calendar (WordPress) ----------

const CIUDAD = /^(caba|c a b a|capital federal|ciudad (autonoma )?de buenos aires|buenos aires|ciudad autonoma buenos aires)$/;

/** Primera página de la API de una sala con The Events Calendar: solo lo que viene (desde hoy), 50 por página. */
export const urlTribe = (sala: Pick<SalaAbierta, 'url'>, hoy: string) =>
  `${sala.url.replace(/\/$/, '')}/wp-json/tribe/events/v1/events?per_page=50&start_date=${hoy}`;

/** Una página de la API (JSON ya leído). `siguiente` es el link de la página que sigue, o ''. */
export function importTribe(json: unknown, sala: SalaAbierta, hoy: string): { events: AgendaEvent[]; report: InformeSala; siguiente: string } {
  const raiz = (typeof json === 'object' && json !== null ? json : {}) as Json;
  const lista = Array.isArray(raiz.events) ? (raiz.events as Json[]) : [];
  const siguiente = httpUrl(raiz.next_rest_url);
  const hechos = lista.map((e): Hecho | Descartado => {
    const titulo = limpio(e.title, 120);
    const venue = ((Array.isArray(e.venue) ? e.venue[0] : e.venue) ?? {}) as Json;
    const ciudad = sinTildes(limpio(venue.city)).toLowerCase();
    // La ciudad del lugar manda: un evento en La Plata o Quilmes no entra aunque la sala sea porteña.
    if (ciudad && !CIUDAD.test(ciudad)) return { motivo: `fuera de CABA (${ciudad})`, titulo };
    const todoElDia = e.all_day === true;
    const inicio = limpio(e.start_date, 30).replace(' ', 'T');
    const fin = limpio(e.end_date, 30).replace(' ', 'T');
    return {
      idBase: sala.id,
      nombre: sala.nombre,
      titulo,
      inicio: todoElDia ? inicio.slice(0, 10) : inicio,
      fin: todoElDia ? fin.slice(0, 10) : fin,
      venue: limpio(venue.venue, 80) || sala.nombre,
      direccion: limpio(venue.address, 100) || sala.direccion || '',
      barrio: sala.barrio,
      categoria: sala.categoria,
      url: httpUrl(e.url) || sala.url,
      hoy,
    };
  });
  return { ...juntar(hechos), siguiente };
}

// ---------- iCalendar (.ics) ----------

/** Líneas lógicas de un .ics: une las que siguen con un espacio o tabulación (RFC 5545 §3.1). */
const lineasIcs = (texto: string) => texto.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
const desescapar = (v: string) => v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');

/** DTSTART/DTEND → ISO ('2026-12-20T21:00:00', '…Z' o solo el día); null si no se entiende. */
export function fechaIcs(valor: string): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(valor.trim());
  if (!m) return null;
  const dia = `${m[1]}-${m[2]}-${m[3]}`;
  if (m[4] === undefined) return dia;
  return `${dia}T${m[4]}:${m[5]}:${m[6] ?? '00'}${m[7] ? 'Z' : ''}`;
}

export function importIcs(texto: string, sala: SalaAbierta, hoy: string): { events: AgendaEvent[]; report: InformeSala } {
  const hechos: Array<Hecho | Descartado> = [];
  let actual: Record<string, string> | null = null;
  for (const linea of lineasIcs(texto)) {
    if (/^BEGIN:VEVENT/i.test(linea)) {
      actual = {};
      continue;
    }
    if (/^END:VEVENT/i.test(linea)) {
      const v = actual;
      actual = null;
      if (!v) continue;
      const titulo = limpio(desescapar(v.SUMMARY ?? ''), 120);
      if (v.RRULE) {
        // Una regla de repetición no enumera días: no se inventan fechas.
        hechos.push({ motivo: 'evento recurrente sin fechas concretas', titulo });
        continue;
      }
      const inicio = fechaIcs(v.DTSTART ?? '');
      if (!inicio) {
        hechos.push({ motivo: 'sin fecha de inicio', titulo });
        continue;
      }
      const fin = fechaIcs(v.DTEND ?? '');
      // En un evento de día completo el DTEND es el día siguiente (exclusivo).
      const finDia =
        fin && !/T/.test(inicio) && !/T/.test(fin) ? new Date(Date.parse(`${fin}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10) : (fin ?? undefined);
      const [nombreLugar = '', ...resto] = limpio(desescapar(v.LOCATION ?? ''), 160).split(',');
      hechos.push({
        idBase: sala.id,
        nombre: sala.nombre,
        titulo,
        inicio,
        fin: finDia,
        venue: nombreLugar.trim() || sala.nombre,
        direccion: resto.join(',').trim().slice(0, 100) || sala.direccion || '',
        barrio: sala.barrio,
        categoria: sala.categoria,
        url: httpUrl(v.URL) || sala.url,
        hoy,
      });
      continue;
    }
    if (!actual) continue;
    const m = /^([A-Z-]+)(?:;[^:]*)?:(.*)$/i.exec(linea);
    if (m) actual[m[1]!.toUpperCase()] = m[2]!;
  }
  return juntar(hechos);
}

// ---------- JSON-LD de la cartelera de una sala ----------

/** La página de cartelera de una sala con bloques schema.org Event: un evento por función, con el link de cada una. */
export function importCartelera(html: string, sala: SalaAbierta, hoy: string): { events: AgendaEvent[]; report: InformeSala } {
  const hechos = findJsonLdEvents(html).map((n): Hecho | Descartado => {
    const titulo = limpio(n.name, 120);
    const lugar = (Array.isArray(n.location) ? n.location[0] : (n.location ?? {})) as Json;
    if (!sala.siempreCaba) {
      const r = lugarEnCaba(lugar);
      if (!r.ok) return { motivo: r.motivo, titulo };
    }
    const dir = lugar.address;
    const direccion = typeof dir === 'string' ? limpio(dir, 100) : limpio((dir as Json | undefined)?.streetAddress, 100);
    return {
      idBase: sala.id,
      nombre: sala.nombre,
      titulo,
      inicio: limpio(n.startDate, 30),
      fin: limpio(n.endDate, 30) || undefined,
      venue: limpio(lugar.name, 80) || sala.nombre,
      direccion: sala.direccion ?? direccion,
      barrio: sala.barrio,
      categoria: sala.categoria,
      url: httpUrl(n.url) || sala.url,
      hoy,
    };
  });
  return juntar(hechos);
}

// ---------- Hora escrita en la ficha de la función ----------

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/**
 * Las horas que la ficha muestra para ese día ("Dom 07 Febrero · HORARIOS · 19:00 hs Show", Bebop Club, 28/12/2026).
 * Solo las escritas en la tarjeta de ese día; las de puertas o apertura no son la del show.
 */
export function horasDeFicha(html: string, dia: string): string[] {
  const texto = html
    .replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  const tarjeta = new RegExp(`(?<!\\d)0?${Number(dia.slice(8, 10))} ${MESES[Number(dia.slice(5, 7)) - 1]} HORARIOS((?: \\d{1,2}:\\d{2} ?hs\\.?(?: (?:Show|Puertas|Apertura|Cena))?)+)`, 'gi');
  const horas = new Set<string>();
  for (const m of texto.matchAll(tarjeta)) {
    for (const h of m[1]!.matchAll(/(\d{1,2}):(\d{2}) ?hs\.?(?: (Show|Puertas|Apertura|Cena))?/gi)) {
      if (!h[3] || /show/i.test(h[3])) horas.add(`${h[1]!.padStart(2, '0')}:${h[2]}`);
    }
  }
  return [...horas].sort();
}

/** La función con la hora de su ficha; la misma si la ficha no la dice o si ya la tenía. */
export function conHoraDeFicha(e: AgendaEvent, html: string, nombre: string): AgendaEvent {
  if (e.start !== e.end) return e;
  const horas = horasDeFicha(html, e.start);
  if (horas.length === 0) return e;
  const juntas = horas.length === 1 ? horas[0]! : `${horas.slice(0, -1).join(', ')} y ${horas[horas.length - 1]}`;
  return { ...e, schedule: horarioDeFicha(e.start, e.end, juntas, nombre) };
}

// ---------- Venti (API pública de la portada) ----------

export const VENTI_ID = 'venti';
export const VENTI_NOMBRE = 'Venti';
export const VENTI_API = 'https://venti.live/api/home/events';
export const VENTI_FICHA = 'https://venti.live/evento/';
const CAJA_CABA = { latMin: -34.71, latMax: -34.52, lngMin: -58.54, lngMax: -58.33 };

/** Una página de /api/home/events: solo lo que tiene lugar con coordenadas dentro de la Ciudad. */
export function importVenti(json: unknown, hoy: string): { events: AgendaEvent[]; report: InformeSala; paginas: number } {
  const raiz = (typeof json === 'object' && json !== null ? json : {}) as Json;
  const lista = Array.isArray(raiz.events) ? (raiz.events as Json[]) : [];
  const hechos = lista.map((e): Hecho | Descartado => {
    const titulo = limpio(e.name, 120);
    const venue = (typeof e.venue === 'object' && e.venue !== null ? e.venue : null) as Json | null;
    const lat = Number(venue?.latitude);
    const lng = Number(venue?.longitude);
    if (!venue || !Number.isFinite(lat) || !Number.isFinite(lng)) return { motivo: 'sin lugar con coordenadas', titulo };
    if (lat < CAJA_CABA.latMin || lat > CAJA_CABA.latMax || lng < CAJA_CABA.lngMin || lng > CAJA_CABA.lngMax) return { motivo: 'fuera de CABA (coordenadas)', titulo };
    const urlName = limpio(e.urlName, 200);
    if (!/^[a-z0-9-]+$/i.test(urlName)) return { motivo: 'sin link a la ficha', titulo };
    return {
      idBase: VENTI_ID,
      nombre: VENTI_NOMBRE,
      titulo,
      inicio: limpio(e.startDate, 30), // viene en UTC ("…Z"): localDate y horaLocal lo pasan a hora de Buenos Aires
      venue: limpio(venue.placeName, 80) || limpio(e.placeName, 80) || VENTI_NOMBRE,
      direccion: limpio(venue.readableAddress, 100),
      barrio: '',
      categoria: 'Fiesta',
      url: `${VENTI_FICHA}${urlName}`,
      hoy,
    };
  });
  const paginas = Number.isInteger(raiz.totalPages) ? Math.min(Number(raiz.totalPages), 20) : 1;
  return { ...juntar(hechos), paginas };
}
