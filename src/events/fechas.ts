// Fechas especiales (feriados y fiestas): una página de agenda por fecha, que se arma sola con la agenda verificada.
// La ruta no cambia de un año a otro (/agenda/feriado-8-de-diciembre) y siempre muestra la próxima vez que toca.
// Feriados: calendario oficial de feriados nacionales (argentina.gob.ar/feriados; inamovibles en 2026 y 2027).
// Sumar el año siguiente acá cuando el Gobierno lo publique; el test avisa si a una fecha le falta su próximo año.
//
// Tres estados (SEO-01, 09/12/2026; la página del 8/12 trajo 73 sesiones de Google en un día):
//   - cercana: toca en DIAS_ANTES días o menos → la agenda de ese día; se indexa con MINIMO_ACTIVIDADES planes o más;
//   - pasada: ya tocó y la próxima está lejos → la misma URL sigue indexada, dice que ya pasó, cuándo vuelve y deriva a
//     las fechas que siguen (no pierde lo ganado en Google y le pasa ese peso a Navidad, Año Nuevo…);
//   - lejana: todavía no tocó nunca y falta → la página existe pero no se indexa (noindex, follow).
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
  /**
   * Noche o feriado de fin de año en que muchos museos, teatros y salas cierran o cambian el horario (Nochebuena,
   * Navidad, 31/12 y Año Nuevo). Ese día no se adivina, como los feriados de los lugares (horarios.ts): un plan cuenta
   * solo si su fuente lo confirma (`days`, un plan de ese solo día o `abre` en la agenda). Dueño, 09/12/2026.
   */
  estricta?: true;
}

export const FERIADOS_FUENTE = 'https://www.argentina.gob.ar/feriados';

export const FECHAS: readonly FechaEspecial[] = [
  { slug: 'feriado-8-de-diciembre', name: 'el 8 de diciembre', motivo: 'Día de la Inmaculada Concepción de María', feriado: true, dates: ['2026-12-08', '2027-12-08'] },
  { slug: 'nochebuena', name: 'Nochebuena', motivo: 'la víspera de Navidad', feriado: false, dates: ['2026-12-24', '2027-12-24'], estricta: true },
  { slug: 'navidad', name: 'Navidad', motivo: 'Navidad', feriado: true, dates: ['2026-12-25', '2027-12-25'], estricta: true },
  { slug: 'fin-de-ano', name: 'el 31 de diciembre', motivo: 'la última noche del año', feriado: false, dates: ['2026-12-31', '2027-12-31'], estricta: true },
  { slug: 'ano-nuevo', name: 'Año Nuevo', motivo: 'Año Nuevo', feriado: true, dates: ['2027-01-01', '2028-01-01'], estricta: true },
  { slug: 'dia-de-reyes', name: 'el Día de Reyes', motivo: 'la Epifanía, cuando los chicos esperan a los Reyes Magos', feriado: false, dates: ['2027-01-06', '2028-01-06'] },
  { slug: 'feriado-24-de-marzo', name: 'el 24 de marzo', motivo: 'Día Nacional de la Memoria por la Verdad y la Justicia', feriado: true, dates: ['2027-03-24'] },
  { slug: 'feriado-2-de-abril', name: 'el 2 de abril', motivo: 'Día del Veterano y de los Caídos en la Guerra de Malvinas', feriado: true, dates: ['2027-04-02'] },
];

/**
 * Cuántos días antes la página se indexa y aparece en la portada, la agenda y "Fechas que vienen". 45 desde el
 * 09/12/2026 (eran 30): Google necesita unas semanas para encontrar y ordenar una página de temporada.
 */
export const DIAS_ANTES = 45;
/** Con menos actividades ese día, la página no se lista (sería flaca). Nunca bajarlo para que entre una fecha. */
export const MINIMO_ACTIVIDADES = 8;

/** Días de las fechas estrictas (Nochebuena, Navidad, 31/12, Año Nuevo): la agenda los mira con lupa (agenda.ts). */
export const DIAS_ESTRICTOS: ReadonlySet<string> = new Set(FECHAS.filter((f) => f.estricta).flatMap((f) => f.dates));

const LARGO = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
/** "viernes 25 de diciembre" (acá y no en agenda.ts, que importa esta tabla). */
export const diaLargo = (iso: string) => LARGO.format(new Date(`${iso}T12:00:00Z`)).replace(',', '');

const sumarDias = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** La próxima vez que toca (hoy incluido) o null si la tabla no tiene una fecha futura. */
export const proximaFecha = (f: FechaEspecial, today: string): string | null => f.dates.find((d) => d >= today) ?? null;

/** La última vez que tocó (antes de hoy) o null si todavía no tocó nunca. */
export const ultimaFecha = (f: FechaEspecial, today: string): string | null => [...f.dates].reverse().find((d) => d < today) ?? null;

export type EstadoFecha = 'cercana' | 'pasada' | 'lejana';

/** Cercana (toca en DIAS_ANTES días o menos), pasada (ya tocó y la próxima está lejos) o lejana. */
export function estadoFecha(f: FechaEspecial, today: string, dias = DIAS_ANTES): EstadoFecha {
  const proxima = proximaFecha(f, today);
  if (proxima && proxima <= sumarDias(today, dias)) return 'cercana';
  return ultimaFecha(f, today) ? 'pasada' : 'lejana';
}

/** El nombre lleva el día ("el 8 de diciembre") o no ("Navidad", "el Día de Reyes"): a estas se les suma el día. */
export const conDia = (f: FechaEspecial) => /\d/.test(f.name);
/** "el 8 de diciembre" / "en Navidad": cómo va después de "Qué hacer". */
export const enFecha = (f: FechaEspecial) => (f.name.startsWith('el ') ? f.name : `en ${f.name}`);

/** Página de agenda de una fecha especial: la de su próxima fecha o, si ya pasó y la próxima está lejos, la de "ya pasó". */
export function fechaLanding(f: FechaEspecial, today: string): Landing | null {
  const date = proximaFecha(f, today);
  if (!date) return null;
  const path = `/agenda/${f.slug}`;
  const file = `agenda/${f.slug}.html`;
  const ultima = ultimaFecha(f, today);
  if (ultima && estadoFecha(f, today) === 'pasada') {
    // Ya pasó: título sin año (la búsqueda de siempre), la agenda de los próximos 7 días y lo que sigue.
    const title = `Qué hacer ${enFecha(f)} en Buenos Aires`;
    return {
      path,
      file,
      title,
      seoTitle: title,
      description: `${f.name.charAt(0).toUpperCase()}${f.name.slice(1)} de ${ultima.slice(0, 4)} ya pasó; la próxima es el ${diaLargo(date)} de ${date.slice(0, 4)}. Mientras tanto, las fechas que siguen y la agenda de esta semana en la Ciudad de Buenos Aires.`,
      when: 'week',
      fecha: f,
      pasada: ultima,
    };
  }
  const year = date.slice(0, 4);
  // Las fechas que no llevan el día en el nombre (Navidad, Año Nuevo, Reyes…) lo suman: "viernes 25 de diciembre".
  const exacta = conDia(f) ? '' : `: ${diaLargo(date)}`;
  const para = f.name.startsWith('el ') ? `${f.name} de ${year}` : `${f.name} ${year}`;
  return {
    path,
    file,
    title: `Qué hacer ${enFecha(f)} en Buenos Aires${exacta}`,
    seoTitle: `Qué hacer ${f.name.startsWith('el ') ? '' : 'en '}${para} en Buenos Aires${exacta}`,
    description: f.estricta
      ? `Qué hacer ${f.name.startsWith('el ') ? '' : 'en '}${para} en la Ciudad de Buenos Aires${f.feriado ? ' (feriado nacional)' : ''}: solo planes con función confirmada ese día por su fuente oficial, con horario y lugar.`
      : `Actividades para ${para} en la Ciudad de Buenos Aires${f.feriado ? ' (feriado nacional)' : ''}: teatro, música, muestras y paseos, con horario y fuente oficial.`,
    when: date,
    fecha: f,
  };
}

/** Texto corto para un botón: "8 de diciembre", "Navidad", "Día de Reyes". */
export const fechaChip = (f: FechaEspecial) => {
  const n = f.name.replace(/^el /, '');
  return n.charAt(0).toUpperCase() + n.slice(1);
};

/** "Nochebuena (jueves 24 de diciembre)" o "31 de diciembre (jueves)": sin repetir el día que ya está en el nombre. */
export const fechaConDia = (f: FechaEspecial, date: string) => `${fechaChip(f)} (${conDia(f) ? diaLargo(date).split(' ')[0] : diaLargo(date)})`;

/** Todas las rutas de fechas (fijas: el router las reconoce siempre). */
export const FECHA_PATHS = FECHAS.map((f) => `/agenda/${f.slug}`);

/** Fechas que tocan en los próximos DIAS_ANTES días (para el sitemap, la portada y la agenda). */
export function fechasCercanas(today: string, dias = DIAS_ANTES): Array<{ fecha: FechaEspecial; date: string }> {
  const until = sumarDias(today, dias);
  return FECHAS.map((fecha) => ({ fecha, date: proximaFecha(fecha, today) }))
    .filter((x): x is { fecha: FechaEspecial; date: string } => x.date !== null && x.date <= until)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Lo que sigue: las próximas fechas especiales en orden, sin la de la página (`excluir`). Primero las cercanas; si no
 * hay ninguna, igual las `max` próximas, así una fecha que ya pasó siempre deriva a la siguiente.
 */
export function fechasQueSiguen(today: string, excluir?: string, max = 5): Array<{ fecha: FechaEspecial; date: string }> {
  const todas = FECHAS.filter((f) => f.slug !== excluir)
    .map((fecha) => ({ fecha, date: proximaFecha(fecha, today) }))
    .filter((x): x is { fecha: FechaEspecial; date: string } => x.date !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const cerca = todas.filter((x) => x.date <= sumarDias(today, DIAS_ANTES));
  return (cerca.length > 0 ? cerca : todas).slice(0, max);
}

/** Cuántas semanas antes aparece la cuenta regresiva de la portada (#22). */
export const DIAS_CUENTA = 30;

export interface Cuenta {
  fecha: FechaEspecial;
  /** Días que faltan (0 = es hoy). */
  dias: number;
  /** "Faltan 3 días para Navidad" o "Hoy es Navidad". */
  texto: string;
}

/**
 * Cuenta regresiva de la portada (#22, 11/12/2026): hasta el 1/1 cuenta las fechas de fin de año (las estrictas:
 * Nochebuena, Navidad, el 31 y Año Nuevo). null si no toca ninguna en los próximos DIAS_CUENTA días.
 */
export function cuentaRegresiva(today: string): Cuenta | null {
  const proximas = FECHAS.filter((f) => f.estricta)
    .map((fecha) => ({ fecha, date: proximaFecha(fecha, today) }))
    .filter((x): x is { fecha: FechaEspecial; date: string } => x.date !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const sig = proximas[0];
  if (!sig) return null;
  const dias = Math.round((Date.parse(`${sig.date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
  if (dias > DIAS_CUENTA) return null;
  const texto = dias === 0 ? `Hoy es ${sig.fecha.name}` : dias === 1 ? `Falta 1 día para ${sig.fecha.name}` : `Faltan ${dias} días para ${sig.fecha.name}`;
  return { fecha: sig.fecha, dias, texto };
}
