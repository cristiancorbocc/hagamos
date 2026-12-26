// Páginas temáticas de la agenda: responden búsquedas reales (“qué hacer hoy en Buenos Aires”,
// “qué hacer gratis”, “qué hacer en Palermo”). Son la misma agenda abierta con un filtro puesto.
import { whenRange, type When } from './agenda';
import type { FechaEspecial } from './fechas';
import { FECHAS, fechaLanding } from './fechas';
import { addDays, todayInBuenosAires, type AgendaEvent } from './importer';
import { STAND_UP_PATH, esStandUp } from './standUp';
import { ZONES, type Zone } from './zones';

export interface Landing {
  /** Ruta pública. */
  path: string;
  /** Archivo pre-renderizado. */
  file: string;
  /** Título visible (h1). */
  title: string;
  /** Título para buscadores. */
  seoTitle: string;
  /** Qué responde la página, en una frase. */
  description: string;
  /** Atajo (hoy, finde, todo) o un día puntual (AAAA-MM-DD, en las páginas de fechas especiales). */
  when: When;
  /** Página de una fecha especial (feriado, Navidad…): ver fechas.ts. */
  fecha?: FechaEspecial;
  /** La fecha especial ya pasó (AAAA-MM-DD de la última vez) y la próxima está lejos: la página deriva a lo que sigue. */
  pasada?: string;
  free?: boolean;
  zone?: Zone;
  /** Tema con página propia que no es una categoría (stand-up): qué actividades entran. */
  tema?: (e: Pick<AgendaEvent, 'title' | 'description' | 'category'>) => boolean;
}

export const ZONE_SLUG: Record<Zone, string> = {
  Centro: 'centro',
  'Palermo y Chacarita': 'palermo-y-chacarita',
  Norte: 'norte',
  Sur: 'sur',
  Oeste: 'oeste',
};

/** Barrios que la gente busca, por zona (para el texto de cada página). */
export const ZONE_BARRIOS: Record<Zone, string> = {
  Centro: 'San Nicolás, Monserrat, Retiro, Puerto Madero y Balvanera',
  'Palermo y Chacarita': 'Palermo, Chacarita, Colegiales y Villa Crespo',
  Norte: 'Recoleta, Belgrano, Núñez, Saavedra y Villa Urquiza',
  Sur: 'San Telmo, La Boca, Barracas y Parque Patricios',
  Oeste: 'Almagro, Boedo, Caballito, Flores, Mataderos y Villa Devoto',
};

export const zonePath = (zone: Zone) => `/agenda/zona/${ZONE_SLUG[zone]}`;
export const zoneFromSlug = (slug: string): Zone | null => ZONES.find((z) => ZONE_SLUG[z] === slug) ?? null;

export const LANDINGS: Landing[] = [
  {
    path: '/agenda/hoy',
    file: 'agenda/hoy.html',
    title: 'Qué hacer hoy en Buenos Aires',
    seoTitle: 'Qué hacer hoy en Buenos Aires',
    description: 'Lo que hay hoy en la Ciudad de Buenos Aires: teatro, música, cine, muestras y paseos, con horario y cómo llegar.',
    when: 'today',
  },
  {
    path: '/agenda/este-finde',
    file: 'agenda/este-finde.html',
    title: 'Qué hacer este finde en Buenos Aires',
    seoTitle: 'Qué hacer este fin de semana en Buenos Aires',
    description: 'Actividades para el sábado y el domingo en la Ciudad de Buenos Aires: teatro, recitales, ferias, muestras y planes con chicos.',
    when: 'weekend',
  },
  {
    path: '/agenda/gratis',
    file: 'agenda/gratis.html',
    title: 'Qué hacer gratis en Buenos Aires',
    seoTitle: 'Qué hacer gratis en Buenos Aires',
    description: 'Actividades con entrada gratuita en la Ciudad de Buenos Aires para los próximos 90 días, según lo que informa cada fuente.',
    when: 'all',
    free: true,
  },
  {
    path: STAND_UP_PATH,
    file: 'agenda/stand-up.html',
    title: 'Stand-up en Buenos Aires',
    seoTitle: 'Stand-up en Buenos Aires: shows de hoy, del finde y próximas fechas',
    description: 'Shows de stand-up en la Ciudad de Buenos Aires con fecha, sala y enlace a la fuente oficial de cada uno.',
    when: 'all',
    tema: esStandUp,
  },
  ...ZONES.map<Landing>((zone) => ({
    path: zonePath(zone),
    file: `agenda/zona/${ZONE_SLUG[zone]}.html`,
    title: `Qué hacer en ${zone === 'Centro' ? 'el Centro' : zone === 'Norte' ? 'zona Norte' : zone === 'Sur' ? 'zona Sur' : zone === 'Oeste' ? 'zona Oeste' : zone}`,
    // Agenda de la zona (eventos con fecha): no compite con las guías «Qué hacer en <barrio>» del blog (SEO 11/12/2026).
    seoTitle: zone === 'Palermo y Chacarita' ? 'Agenda de Palermo y Chacarita: teatro, música y salidas con fecha' : `Agenda de ${zone === 'Centro' ? 'el Centro' : `zona ${zone}`}: eventos en ${ZONE_BARRIOS[zone].split(',').slice(0, 2).map((b) => b.trim()).join(' y ')}`,
    description: `Actividades en ${ZONE_BARRIOS[zone]}: teatro, música, cine y más para los próximos 90 días.`,
    when: 'all',
    zone,
  })),
];

const WEEKDAY = new Intl.DateTimeFormat('es-AR', { weekday: 'long', timeZone: 'UTC' });
const NUM = new Intl.DateTimeFormat('es-AR', { day: 'numeric', timeZone: 'UTC' });
const DIA_MES = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** "domingo 6 de diciembre" */
export const dayLabel = (iso: string) => `${WEEKDAY.format(at(iso))} ${DIA_MES.format(at(iso))}`;

const pairLabel = (from: string, to: string) =>
  from.slice(5, 7) === to.slice(5, 7) ? `${NUM.format(at(from))} y ${DIA_MES.format(at(to))}` : `${DIA_MES.format(at(from))} y ${DIA_MES.format(at(to))}`;

/** "12 y 13 de diciembre", "31 de enero y 1 de febrero" o "domingo 6 de diciembre" (si el finde ya es hoy, domingo). */
export function weekendLabel(today: string): string {
  const [from, to] = whenRange('weekend', today);
  return from === to ? dayLabel(from) : pairLabel(from, to);
}

/** El próximo finde entero (sábado y domingo): el domingo ya mira al de la semana que viene. */
export function nextFullWeekendLabel(today: string): string {
  const [from, to] = whenRange('weekend', today);
  return from === to ? pairLabel(addDays(from, 6), addDays(from, 7)) : pairLabel(from, to);
}

/**
 * Hoy, finde y gratis con la fecha real en el título y el h1 (se recalcula en cada build y en el navegador):
 * "Qué hacer hoy en Buenos Aires: domingo 6 de diciembre". Las demás páginas quedan igual.
 */
export function datedLanding(l: Landing, today: string = todayInBuenosAires()): Landing {
  if (l.zone || l.fecha || l.tema) return l;
  if (l.when === 'today') {
    const t = `Qué hacer hoy en Buenos Aires: ${dayLabel(today)}`;
    return { ...l, title: t, seoTitle: t };
  }
  if (l.when === 'weekend') {
    const w = weekendLabel(today);
    return { ...l, title: `Qué hacer este finde en Buenos Aires: ${w}`, seoTitle: `Planes para este finde en Buenos Aires: ${w}` };
  }
  if (l.free) {
    const w = nextFullWeekendLabel(today);
    return { ...l, title: `Qué hacer gratis en Buenos Aires: el finde del ${w} y más`, seoTitle: `Planes gratis en Buenos Aires: finde del ${w}` };
  }
  return l;
}

/** Atajos cortos que llevan a las páginas de agenda (/hoy → /agenda/hoy). */
export const LANDING_ALIASES: Readonly<Record<string, string>> = { '/hoy': '/agenda/hoy', '/finde': '/agenda/este-finde', '/gratis': '/agenda/gratis', '/stand-up': '/agenda/stand-up' };

/** Página temática por ruta; las de fechas especiales se arman con su próxima fecha (desde hoy). */
/** Hoy, el finde (sin zona ni gratis) y las fechas especiales llevan respuesta directa y preguntas (ResumenLanding). */
export const tieneResumen = (l: Landing) => l.fecha !== undefined || l.tema !== undefined || ((l.when === 'today' || l.when === 'weekend') && !l.zone && !l.free) || (!!l.free && !l.zone && l.when === 'all');

export function landingFromPath(path: string, today: string = todayInBuenosAires()): Landing | null {
  const target = LANDING_ALIASES[path] ?? path;
  const fixed = LANDINGS.find((l) => l.path === target);
  if (fixed) return datedLanding(fixed, today);
  const fecha = FECHAS.find((f) => `/agenda/${f.slug}` === path);
  return fecha ? fechaLanding(fecha, today) : null;
}

/** Texto comparable para buscar: sin tildes, mayúsculas ni signos. */
export const searchKey = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** ¿La actividad coincide con todas las palabras buscadas? Mira título, sala, barrio, categoría y descripción. */
export function matchesSearch(
  e: { title: string; venue: string; barrio: string; category: string; description: string; address: string },
  query: string,
): boolean {
  const words = searchKey(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const haystack = searchKey(`${e.title} ${e.venue} ${e.barrio} ${e.category} ${e.address} ${e.description}`);
  return words.every((w) => haystack.includes(w));
}
