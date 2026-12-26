// Lector genérico de eventos schema.org (JSON-LD), el formato que muchas ticketeras y salas
// publican para Google. Se usa SOLO con fuentes que dieron permiso (ver sources.ts).

import { normalizeCategory, todayInBuenosAires, validateEvent, type AgendaEvent } from './importer.ts';

type Json = Record<string, unknown>;

const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const str = (v: unknown) => (typeof v === 'string' ? v.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '');
const isType = (node: Json, type: string) => asArray(node['@type']).some((t) => typeof t === 'string' && t.endsWith(type));

/** Todos los nodos de tipo *Event (Event, TheaterEvent, MusicEvent...) del HTML, incluso dentro de @graph. */
export function findJsonLdEvents(html: string): Json[] {
  const found: Json[] = [];
  const visit = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (typeof node !== 'object' || node === null) return;
    const obj = node as Json;
    if (isType(obj, 'Event')) found.push(obj);
    if (obj['@graph']) visit(obj['@graph']);
    // Salas (MusicVenue, TheaterVenue…) que listan sus funciones dentro de la ficha del lugar: { "@type": "MusicVenue", "event": [...] }.
    if (obj.event) visit(obj.event);
  };
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      visit(JSON.parse(m[1]!));
    } catch {
      // JSON-LD roto en la fuente: se ignora ese bloque.
    }
  }
  return found;
}

/** Fecha local de Buenos Aires de un datetime ISO con o sin zona horaria. */
export function localDate(value: unknown): string | null {
  const s = str(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return /[zZ]|[+-]\d{2}:?\d{2}$/.test(s) ? todayInBuenosAires(d) : s.slice(0, 10);
}

export function hashId(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export interface JsonLdSource {
  id: string;
  name: string;
  license: string;
  pageUrl: string;
  defaultCategory: string;
}

/** Normaliza un nodo Event. Requiere nombre, fecha de inicio válida y lugar en CABA o sin localidad. */
/**
 * Último día del plan. Una función que empieza a la noche y termina a la madrugada siguiente (23:00 a 2:00) es de un solo
 * día: con el fin tal cual, la ficha decía "del 26 al 27" y perdía la hora (dueño, 26/12/2026).
 */
export function finDeFuncion(startDate: unknown, endDate: unknown): string | null {
  const start = localDate(startDate);
  const end = localDate(endDate) ?? start;
  if (!start || !end || end <= start) return end;
  const horas = (new Date(str(endDate)).getTime() - new Date(str(startDate)).getTime()) / 3_600_000;
  const conHora = /T\d{2}:\d{2}/.test(str(startDate)) && /T\d{2}:\d{2}/.test(str(endDate));
  const desde = Number(/T(\d{2})/.exec(str(startDate))?.[1]);
  return conHora && horas > 0 && horas <= 14 && (desde >= 15 || /[zZ]$/.test(str(startDate))) ? start : end;
}

export function normalizeJsonLdEvent(
  node: Json,
  source: JsonLdSource,
  fetchedAt: string,
): { event: AgendaEvent } | { rejected: string } {
  const title = str(node.name);
  const start = localDate(node.startDate);
  if (!title) return { rejected: 'sin nombre' };
  if (!start) return { rejected: 'sin fecha de inicio' };
  const end = finDeFuncion(node.startDate, node.endDate) ?? start;
  if (end < start) return { rejected: 'fin anterior al inicio' };

  const location = (asArray(node.location)[0] ?? {}) as Json;
  const address = (typeof location.address === 'object' && location.address !== null ? location.address : {}) as Json;
  const locality = str(address.addressLocality) + str(address.addressRegion);
  if (locality && !/buenos aires|caba|capital federal/i.test(locality)) return { rejected: 'fuera de CABA' };
  const geo = (location.geo ?? {}) as Json;
  const lat = Number(geo.latitude);
  const lng = Number(geo.longitude);

  const offers = asArray(node.offers) as Json[];
  const free =
    node.isAccessibleForFree === true || (offers.length > 0 && offers.every((o) => o.price !== '' && o.price !== null && o.price !== undefined && Number(o.price) === 0)) ? true : null;
  const url = str(node.url) || source.pageUrl;
  const ticket = str(offers.find((o) => str(o.url))?.url);

  const event: AgendaEvent = {
    id: `${source.id}-${hashId(`${title}|${start}|${str(location.name)}`)}`,
    title,
    description: str(node.description).slice(0, 400),
    category:
      normalizeCategory(source.defaultCategory) === 'Otros'
        ? normalizeCategory(asArray(node['@type']).join(' '))
        : normalizeCategory(source.defaultCategory), // el tipo de la fuente manda; @type solo si es genérica
    venue: str(location.name),
    address: str(address.streetAddress),
    barrio: '',
    lat: Number.isFinite(lat) && lat !== 0 ? lat : null,
    lng: Number.isFinite(lng) && lng !== 0 ? lng : null,
    free,
    start,
    end,
    schedule: start === end ? 'Ver horario en la fuente' : 'Varias funciones: ver horarios en la fuente',
    sourceUrl: /^https?:\/\//.test(url) ? url : source.pageUrl,
    sourceName: source.name,
    sourceLicense: source.license,
    fetchedAt,
  };
  if (/^https?:\/\//.test(ticket)) event.ticketUrl = ticket;
  const errors = validateEvent(event);
  return errors.length ? { rejected: errors.join(', ') } : { event };
}
