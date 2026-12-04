// Páginas temáticas de la agenda: responden búsquedas reales (“qué hacer hoy en Buenos Aires”,
// “qué hacer gratis”, “qué hacer en Palermo”). Son la misma agenda abierta con un filtro puesto.
import type { When } from './agenda';
import type { FechaEspecial } from './fechas';
import { FECHAS, fechaLanding } from './fechas';
import { todayInBuenosAires } from './importer';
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
  free?: boolean;
  zone?: Zone;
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
  ...ZONES.map<Landing>((zone) => ({
    path: zonePath(zone),
    file: `agenda/zona/${ZONE_SLUG[zone]}.html`,
    title: `Qué hacer en ${zone === 'Centro' ? 'el Centro' : zone === 'Norte' ? 'zona Norte' : zone === 'Sur' ? 'zona Sur' : zone === 'Oeste' ? 'zona Oeste' : zone}`,
    seoTitle: `Qué hacer en ${ZONE_BARRIOS[zone].split(',')[0]} y alrededores`,
    description: `Actividades en ${ZONE_BARRIOS[zone]}: teatro, música, cine y más para los próximos 90 días.`,
    when: 'all',
    zone,
  })),
];

/** Página temática por ruta; las de fechas especiales se arman con su próxima fecha (desde hoy). */
export function landingFromPath(path: string, today: string = todayInBuenosAires()): Landing | null {
  const fixed = LANDINGS.find((l) => l.path === path);
  if (fixed) return fixed;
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
