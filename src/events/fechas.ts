// Fechas especiales (feriados y fiestas): una página de agenda por fecha, que se arma sola con la agenda verificada.
// La ruta no cambia de un año a otro (/agenda/feriado-8-de-diciembre) y siempre muestra la próxima vez que toca.
// Feriados: calendario oficial de feriados nacionales (argentina.gob.ar/feriados; inamovibles en 2026 y 2027).
// Sumar el año siguiente acá cuando el Gobierno lo publique; el test avisa si a una fecha le falta su próximo año.
import { formatLongDay } from './agenda';
import type { Landing } from './landings';

export interface FechaEspecial {
  /** Ruta: /agenda/<slug>. Fija todos los años. */
  slug: string;
  /** "el 8 de diciembre", "Navidad": cómo se nombra en una frase. */
  name: string;
  /** Qué se celebra, para la respuesta directa. */
  motivo: string;
  /** Feriado nacional (o no: Nochebuena, Reyes, Nochevieja). */
  feriado: boolean;
  /** Días de cada año, AAAA-MM-DD. */
  dates: readonly string[];
}

export const FERIADOS_FUENTE = 'https://www.argentina.gob.ar/feriados';

export const FECHAS: readonly FechaEspecial[] = [
  { slug: 'feriado-8-de-diciembre', name: 'el 8 de diciembre', motivo: 'Día de la Inmaculada Concepción de María', feriado: true, dates: ['2026-12-08', '2027-12-08'] },
  { slug: 'nochebuena', name: 'Nochebuena', motivo: 'la víspera de Navidad', feriado: false, dates: ['2026-12-24', '2027-12-24'] },
  { slug: 'navidad', name: 'Navidad', motivo: 'Navidad', feriado: true, dates: ['2026-12-25', '2027-12-25'] },
  { slug: 'fin-de-ano', name: 'el 31 de diciembre', motivo: 'la última noche del año', feriado: false, dates: ['2026-12-31', '2027-12-31'] },
  { slug: 'ano-nuevo', name: 'Año Nuevo', motivo: 'Año Nuevo', feriado: true, dates: ['2027-01-01', '2028-01-01'] },
  { slug: 'dia-de-reyes', name: 'el Día de Reyes', motivo: 'la Epifanía o Día de Reyes', feriado: false, dates: ['2027-01-06', '2028-01-06'] },
  { slug: 'feriado-24-de-marzo', name: 'el 24 de marzo', motivo: 'Día Nacional de la Memoria por la Verdad y la Justicia', feriado: true, dates: ['2027-03-24'] },
  { slug: 'feriado-2-de-abril', name: 'el 2 de abril', motivo: 'Día del Veterano y de los Caídos en la Guerra de Malvinas', feriado: true, dates: ['2027-04-02'] },
];

/** Cuántos días antes aparece la página en el sitemap y en la agenda. */
export const DIAS_ANTES = 30;
/** Con menos actividades ese día, la página no se lista (sería flaca). */
export const MINIMO_ACTIVIDADES = 8;

/** La próxima vez que toca (hoy incluido) o null si la tabla no tiene una fecha futura. */
export const proximaFecha = (f: FechaEspecial, today: string): string | null => f.dates.find((d) => d >= today) ?? null;

/** Página de agenda de una fecha especial, en su próxima fecha. */
export function fechaLanding(f: FechaEspecial, today: string): Landing | null {
  const date = proximaFecha(f, today);
  if (!date) return null;
  const year = date.slice(0, 4);
  // Las fechas que no llevan el día en el nombre (Navidad, Año Nuevo…) lo suman: "viernes 25 de diciembre".
  const exacta = f.name.startsWith('el ') ? '' : `: ${formatLongDay(date)}`;
  const para = f.name.startsWith('el ') ? `${f.name} de ${year}` : `${f.name} ${year}`;
  return {
    path: `/agenda/${f.slug}`,
    file: `agenda/${f.slug}.html`,
    title: `Qué hacer ${f.name.startsWith('el ') ? f.name : `en ${f.name}`} en Buenos Aires${exacta}`,
    seoTitle: `Qué hacer ${f.name.startsWith('el ') ? '' : 'en '}${para} en Buenos Aires${exacta}`,
    description: `Actividades para ${para} en la Ciudad de Buenos Aires${f.feriado ? ' (feriado nacional)' : ''}: teatro, música, ferias, paseos y planes gratis, con horario y fuente oficial.`,
    when: date,
    fecha: f,
  };
}

/** Texto corto para un botón: "8 de diciembre", "Navidad", "Día de Reyes". */
export const fechaChip = (f: FechaEspecial) => {
  const n = f.name.replace(/^el /, '');
  return n.charAt(0).toUpperCase() + n.slice(1);
};

/** Todas las rutas de fechas (fijas: el router las reconoce siempre). */
export const FECHA_PATHS = FECHAS.map((f) => `/agenda/${f.slug}`);

/** Fechas que tocan en los próximos DIAS_ANTES días (para el sitemap, la portada y la agenda). */
export function fechasCercanas(today: string, dias = DIAS_ANTES): Array<{ fecha: FechaEspecial; date: string }> {
  const limit = new Date(`${today}T12:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + dias);
  const until = limit.toISOString().slice(0, 10);
  return FECHAS.map((fecha) => ({ fecha, date: proximaFecha(fecha, today) }))
    .filter((x): x is { fecha: FechaEspecial; date: string } => x.date !== null && x.date <= until)
    .sort((a, b) => a.date.localeCompare(b.date));
}
