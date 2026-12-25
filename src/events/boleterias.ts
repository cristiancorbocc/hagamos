// Lector de boleterías (dueño, 12/12/2026: "Armalos"): Livepass y AllAccess publican en cada ficha de venta un bloque
// schema.org Event (lo que leen Google y los buscadores). El robot toma de ahí solo hechos: qué, cuándo (día y hora),
// dónde (sala y dirección) y el link a la ficha, que es también el link para comprar. Nunca textos, fotos ni precios.
//
// Cómo lee, sin cargar a nadie (1 pedido cada 2 s, tope de fichas por día):
// 1. los listados de cada boletería (home, rubros y salas) → links a fichas;
// 2. elige qué fichas leer hoy: primero las que nunca leyó, después las más viejas. Una ficha ya cargada se vuelve a
//    leer a los 7 días y una descartada (fuera de CABA, sin fecha) a los 30. En AllAccess, la que estaba a más de 90
//    días también vuelve a los 7, aunque ya no esté en los listados (dueño, 25/12/2026: así faltaba U2). Lo leído queda anotado en
//    content/curaduria/boleterias-leidas.json; lo ya cargado sigue en la agenda hasta que termina (mergeEvents);
// 3. cada ficha pasa por el filtro de CABA estricto: "Buenos Aires" como provincia no alcanza (Livepass vende mucho
//    en La Plata, Quilmes y San Miguel).
// Ticketek, Tuentrada, Plateanet y Atrápalo arman la página con JavaScript: este lector no las ve (12/12/2026).

import { normalize, normalizeCategory, validateEvent, type AgendaEvent } from './importer.ts';
import { findJsonLdEvents, localDate, normalizeJsonLdEvent } from './jsonld.ts';
import { zoneOfBarrio } from './zones.ts';

type Json = Record<string, unknown>;

export interface Boleteria {
  id: 'livepass' | 'allaccess' | 'alpogo' | 'eventbrite' | 'flashpass';
  nombre: string;
  base: string;
  /** Páginas con links a fichas y el rubro que se asume si la ficha no dice uno más preciso. */
  listados: Array<{ url: string; categoria: string }>;
  /** Camino de una ficha (sin dominio), para sacar los links de los listados. */
  ficha: RegExp;
  /**
   * Sitemaps con las URLs de las fichas (17/12/2026), para las boleterías que los declaran en su robots.txt. Se leen en
   * lugar de los listados (el .gz se descomprime). Las fichas son los <loc> del dominio que cumplen `ficha`.
   */
  sitemaps?: string[];
  /** Pasa el startDate de la ficha a ISO, si la boletería lo escribe con palabras. */
  fechaIso?: (texto: string) => string | null;
  /** Fecha AAAA-MM-DD que trae el link de la ficha, si la trae (para no pedir lo que ya pasó). */
  fechaEnLink?: (camino: string) => string | null;
  /** Volver a leer cada semana lo que estaba a más de 90 días, siga o no en los listados (dueño, 25/12/2026). */
  relecturaLejanas?: true;
}

const MESES_CORTOS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
/** "SÁB, 26 DE DIC 2026 | 23:55 - 06:00" → "2026-12-26T23:55:00-03:00" (Flashpass). */
export function fechaConPalabras(texto: string): string | null {
  const m = /(\d{1,2}) DE ([A-Z]{3})[A-Z]*\.? (\d{4})(?:\s*\|\s*(\d{2}:\d{2}))?/.exec(texto.toUpperCase());
  const mes = m ? MESES_CORTOS.indexOf(m[2] === 'SET' ? 'SEP' : m[2]!) + 1 : 0;
  if (!m || mes === 0) return null;
  const dia = `${m[3]}-${String(mes).padStart(2, '0')}-${m[1]!.padStart(2, '0')}`;
  return m[4] ? `${dia}T${m[4]}:00-03:00` : dia;
}

export const BOLETERIAS: Record<Boleteria['id'], Boleteria> = {
  livepass: {
    id: 'livepass',
    nombre: 'Livepass',
    base: 'https://livepass.com.ar',
    listados: [
      { url: 'https://livepass.com.ar/', categoria: 'Música' },
      { url: 'https://livepass.com.ar/t/teatro', categoria: 'Teatro' },
      { url: 'https://livepass.com.ar/t/show', categoria: 'Música' },
      { url: 'https://livepass.com.ar/t/fiesta', categoria: 'Fiesta' },
    ],
    ficha: /^\/events\/[a-z0-9-]+$/,
    // /events/hilda-lizarazu-en-cafe-berlin-2027-01-21-20-45-00-0300
    fechaEnLink: (camino) => /-(\d{4}-\d{2}-\d{2})-\d{2}-\d{2}-\d{2}-\d{4}$/.exec(camino)?.[1] ?? null,
  },
  allaccess: {
    id: 'allaccess',
    nombre: 'AllAccess',
    base: 'https://www.allaccess.com.ar',
    listados: [
      { url: 'https://www.allaccess.com.ar/', categoria: 'Música' },
      { url: 'https://www.allaccess.com.ar/page/especial-fiestas', categoria: 'Fiesta' },
      { url: 'https://www.allaccess.com.ar/venue/teatro-vorterix', categoria: 'Música' },
      { url: 'https://www.allaccess.com.ar/venue/the-roxy-bar-live', categoria: 'Música' },
    ],
    ficha: /^\/event\/[a-z0-9-]+$/,
    relecturaLejanas: true,
  },
  // Sitemap en lugar de listados (17/12/2026). Alpogo: su robots.txt deja todo a los robots comunes (bloquea solo a los
  // de IA). Eventbrite Argentina: el propio robots.txt declara el sitemap de eventos y las fichas /e/ no están vedadas.
  // El filtro de CABA lo hace cada ficha (localidad y coordenadas). Ambos publican schema.org Event en cada ficha.
  alpogo: {
    id: 'alpogo',
    nombre: 'Alpogo',
    base: 'https://alpogo.com',
    listados: [],
    sitemaps: ['https://alpogo.com/sitemap-dynamic.xml'],
    ficha: /^\/evento\/[a-z0-9-]+$/,
  },
  eventbrite: {
    id: 'eventbrite',
    nombre: 'Eventbrite',
    base: 'https://www.eventbrite.com.ar',
    listados: [],
    sitemaps: ['https://www.eventbrite.com.ar/sitemap_xml/event_pages00.xml.gz'],
    ficha: /^\/e\/[a-z0-9-]+$/,
  },
  // Flashpass (21/12/2026): unas 270 fichas en el sitemap, 1 de cada 8 en la Ciudad (el resto, la costa y el exterior).
  // Trae coordenadas, así que el filtro de CABA es firme.
  flashpass: {
    id: 'flashpass',
    nombre: 'Flashpass',
    base: 'https://events.flashpass.com.ar',
    listados: [],
    sitemaps: ['https://events.flashpass.com.ar/sitemap.xml'],
    ficha: /^\/eventos\/[a-z0-9-]+$/,
    fechaIso: fechaConPalabras,
  },
};

export const BOLETERIA_LICENSE = 'Datos de hecho (qué, cuándo, dónde) con link a la ficha de venta; robots.txt lo permite';
/** Fichas por boletería y por día (con 2 s entre pedidos, ~1,5 min cada una). */
export const TOPE_FICHAS = 40;
export const PAUSA_FICHAS_MS = 2000;

/** Links a fichas de un listado, sin repetir y en el orden en que aparecen, como caminos (/events/…). */
export function linksAFichas(html: string, b: Boleteria): string[] {
  const host = new URL(b.base).host.replace(/^www\./, '');
  const out: string[] = [];
  for (const m of html.matchAll(/href=["']([^"'#?]+)/g)) {
    let camino = m[1]!;
    const abs = /^https?:\/\/(?:www\.)?([^/]+)(\/.*)$/.exec(camino);
    if (abs) {
      if (abs[1] !== host) continue;
      camino = abs[2]!;
    }
    camino = camino.replace(/\/$/, '');
    if (b.ficha.test(camino) && !out.includes(camino)) out.push(camino);
  }
  return out;
}

/** Caminos de ficha de un sitemap (XML ya leído): los <loc> del dominio de la boletería que cumplen `ficha`. */
export function linksDeSitemap(xml: string, b: Boleteria): string[] {
  const host = new URL(b.base).host.replace(/^www\./, '');
  const out: string[] = [];
  for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    const abs = /^https?:\/\/(?:www\.)?([^/?#]+)(\/[^?#]*)(?:[?#].*)?$/.exec(m[1]!);
    if (!abs || abs[1] !== host) continue;
    const camino = abs[2]!.replace(/\/$/, '');
    if (b.ficha.test(camino) && !out.includes(camino)) out.push(camino);
  }
  return out;
}

/** Resultado de una ficha en CABA cuya fecha todavía está fuera de la ventana de la agenda. */
export const FICHA_LEJANA = 'fuera de los próximos 90 días';

export interface FichaLeida {
  /** Día en que se leyó (AAAA-MM-DD). */
  leida: string;
  /** "ok" o el motivo del descarte. */
  resultado: string;
}
/** Anotador de fichas leídas: url completa → cuándo y qué dio. */
export type FichasLeidas = Record<string, FichaLeida>;

const sumarDias = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/**
 * Qué fichas leer hoy: las que nunca se leyeron (en el orden del listado), después las más viejas. Saltea las que
 * ya pasaron o están a más de 90 días (si el link trae la fecha), las cargadas hace menos de 7 días y las
 * descartadas hace menos de 30. Con `relecturaLejanas`, lo que estaba a más de 90 días vuelve a los 7, y se suma
 * aunque haya salido de los listados.
 */
export function elegirFichas(caminos: string[], b: Boleteria, leidas: FichasLeidas, hoy: string, tope = TOPE_FICHAS): string[] {
  const nuevas: string[] = [];
  const viejas: Array<{ url: string; leida: string }> = [];
  const limite = sumarDias(hoy, 90);
  const recordadas = b.relecturaLejanas
    ? Object.keys(leidas).filter((u) => u.startsWith(`${b.base}/`) && leidas[u]!.resultado === FICHA_LEJANA).map((u) => u.slice(b.base.length))
    : [];
  for (const camino of new Set([...caminos, ...recordadas])) {
    const fecha = b.fechaEnLink?.(camino);
    if (fecha && (fecha < hoy || fecha > limite)) continue;
    const url = `${b.base}${camino}`;
    const previa = leidas[url];
    if (!previa) nuevas.push(url);
    else if (previa.leida <= sumarDias(hoy, previa.resultado === 'ok' || (b.relecturaLejanas && previa.resultado === FICHA_LEJANA) ? -7 : -30)) viejas.push({ url, leida: previa.leida });
  }
  viejas.sort((x, y) => x.leida.localeCompare(y.leida));
  return [...nuevas, ...viejas.map((v) => v.url)].slice(0, tope);
}

/** Saca del anotador lo leído hace más de 60 días (el archivo no crece para siempre). */
export function podarLeidas(leidas: FichasLeidas, hoy: string): FichasLeidas {
  const corte = sumarDias(hoy, -60);
  return Object.fromEntries(Object.entries(leidas).filter(([, v]) => v.leida >= corte).sort(([a], [b]) => a.localeCompare(b)));
}

const CABA = /^(caba|c a b a|capital|capital federal|ciudad (autonoma )?de buenos aires|ciudad autonoma buenos aires|buenos aires|comuna \d{1,2})$/;
const CABA_REGION = /^(caba|c a b a|capital federal|ciudad (autonoma )?de buenos aires)$/;
const BBOX = { latMin: -34.71, latMax: -34.52, lngMin: -58.54, lngMax: -58.33 };
const limpio = (v: unknown) => (typeof v === 'string' ? normalize(v.replace(/[.,]/g, ' ')) : '');

/**
 * ¿El lugar de un Event está en la Ciudad? Mira la localidad (CABA, Comuna N, un barrio, "Buenos Aires" como ciudad),
 * la región solo si es la Ciudad y, si trae coordenadas, que caigan en la Ciudad.
 */
export function lugarEnCaba(location: unknown): { ok: true; barrio: string } | { ok: false; motivo: string } {
  const loc = (Array.isArray(location) ? location[0] : location) as Json | undefined;
  const address = (loc && typeof loc.address === 'object' && loc.address !== null ? loc.address : {}) as Json;
  const localidad = limpio(address.addressLocality);
  const region = limpio(address.addressRegion);
  const geo = (loc?.geo ?? {}) as Json;
  const lat = Number(geo.latitude);
  const lng = Number(geo.longitude);
  const conGeo = Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
  const geoEnCaba = conGeo && lat >= BBOX.latMin && lat <= BBOX.latMax && lng >= BBOX.lngMin && lng <= BBOX.lngMax;
  if (conGeo && !geoEnCaba) return { ok: false, motivo: 'fuera de CABA (coordenadas)' };
  const barrio = typeof address.addressLocality === 'string' && zoneOfBarrio(address.addressLocality) ? address.addressLocality.trim() : '';
  if (localidad) return CABA.test(localidad) || barrio ? { ok: true, barrio } : { ok: false, motivo: `fuera de CABA (${String(address.addressLocality).trim()})` };
  if (CABA_REGION.test(region) || geoEnCaba) return { ok: true, barrio: '' };
  return { ok: false, motivo: 'sin localidad' };
}

const HORA_BA = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Hora local "HH:MM" de un datetime ISO; null si no trae hora o es 00:00 (las boleterías lo usan para "sin hora"). */
export function horaLocal(value: unknown): string | null {
  const s = typeof value === 'string' ? value.trim() : '';
  const m = /T(\d{2}):(\d{2})/.exec(s);
  if (!m) return null;
  let hora = `${m[1]}:${m[2]}`;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return null;
    hora = HORA_BA.format(d).replace('.', ':');
  }
  return hora === '00:00' ? null : hora;
}

const DIA_CORTO = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const diaDe = (iso: string) => DIA_CORTO[new Date(`${iso}T12:00:00Z`).getUTCDay()]!;

/** Texto de horario propio, armado con los hechos de la ficha. */
export function horarioDeFicha(start: string, end: string, hora: string | null, nombre: string): string {
  if (start !== end) return `Del ${ddmm(start)} al ${ddmm(end)}. Días y horarios en ${nombre}.`;
  return hora ? `${diaDe(start)} ${ddmm(start)}, ${hora} h. Entradas en ${nombre}.` : `${diaDe(start)} ${ddmm(start)}. Hora a confirmar en la fuente.`;
}

const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/**
 * Las fechas de una gira escritas en la ficha: "23, 25, 27 y 29 DE MARZO 2027". AllAccess pone en schema.org una sola
 * (la última): se usan solo si la lista incluye ese día, así no se toman las de otra ciudad.
 */
export function fechasDeGira(html: string, dia: string): string[] {
  for (const m of html.matchAll(/((?:\d{1,2},\s*)*\d{1,2}\s+y\s+\d{1,2})\s+de\s+([a-z]+)(?:\s+de)?\s+(\d{4})/gi)) {
    const mes = MESES_LARGOS.indexOf(m[2]!.toLowerCase()) + 1;
    if (mes === 0) continue;
    const dias = m[1]!.match(/\d{1,2}/g)!.map((d) => `${m[3]}-${String(mes).padStart(2, '0')}-${d.padStart(2, '0')}`);
    if (dias.includes(dia)) return [...new Set(dias)].sort();
  }
  return [];
}

/** "Moscu Garden | Sabado 26 Diciembre" → "Moscu Garden": lo que sigue a la barra repite la fecha o el código interno. */
const tituloDeFiesta = (v: unknown) => String(v ?? '').split(' | ')[0]!.trim();

/**
 * Las actividades de una ficha de venta: cada Event en CABA, solo con hechos. Una ficha puede traer varias funciones.
 * Devuelve también por qué se descartó lo que no entra.
 */
export function eventosDeFicha(
  html: string,
  url: string,
  b: Boleteria,
  categoria: string,
  hoy: string,
): { events: AgendaEvent[]; motivos: string[] } {
  const nodos = findJsonLdEvents(html);
  if (nodos.length === 0) return { events: [], motivos: ['sin datos schema.org Event'] };
  const events: AgendaEvent[] = [];
  const motivos: string[] = [];
  for (const leido of nodos) {
    const nodo: Json = b.fechaIso ? { ...leido, name: tituloDeFiesta(leido.name), startDate: b.fechaIso(String(leido.startDate ?? '')), endDate: undefined } : leido;
    const lugar = lugarEnCaba(nodo.location);
    if (!lugar.ok) {
      motivos.push(lugar.motivo);
      continue;
    }
    const tipos = (Array.isArray(nodo['@type']) ? nodo['@type'] : [nodo['@type']]).join(' ');
    const porTipo = normalizeCategory(String(tipos));
    const r = normalizeJsonLdEvent(nodo, { id: b.id, name: b.nombre, license: BOLETERIA_LICENSE, pageUrl: url, defaultCategory: porTipo === 'Otros' ? categoria : porTipo }, hoy);
    if ('rejected' in r) {
      motivos.push(r.rejected);
      continue;
    }
    const start = localDate(nodo.startDate) ?? r.event.start;
    const gira = b.relecturaLejanas && nodos.length === 1 && start === r.event.end ? fechasDeGira(html, start) : [];
    const event: AgendaEvent = {
      ...r.event,
      ...(gira.length > 1 ? { start: gira[0]!, end: gira[gira.length - 1]!, days: gira } : {}),
      description: '', // nunca el texto de la boletería (trae precios y textos ajenos)
      barrio: lugar.barrio,
      schedule: gira.length > 1
        ? `${gira.slice(0, -1).map(ddmm).join(', ')} y ${ddmm(gira[gira.length - 1]!)}. Hora de cada función a confirmar en ${b.nombre}.`
        : horarioDeFicha(start, r.event.end, horaLocal(nodo.startDate), b.nombre),
      sourceUrl: url,
      ticketUrl: url,
    };
    const errors = validateEvent(event);
    if (errors.length) motivos.push(errors.join(', '));
    else events.push(event);
  }
  return { events, motivos };
}
