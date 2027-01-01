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
  /**
   * Finde entero (#23, 11/12/2026): `dates` trae el sábado y la página cubre sábado y domingo. Se indexa solo con
   * MINIMO_ACTIVIDADES planes o más para esos dos días; si no, queda en noindex y fuera del sitemap.
   */
  finde?: true;
}

export const FERIADOS_FUENTE = 'https://www.argentina.gob.ar/feriados';

/**
 * Fábrica de findes (22/12/2026, antes una lista a mano hasta febrero): todos los sábados desde el 2/1/2027 hasta fin de
 * 2028. Cada página aparece sola DIAS_ANTES días antes, si junta MINIMO_ACTIVIDADES planes, y cuando pasa redirige a
 * /agenda/este-finde (`findesPasados`). La ruta no lleva año: un mismo par de días no se repite en ese lapso (test).
 */
const SABADOS: readonly string[] = Array.from({ length: 104 }, (_, i) => new Date(Date.UTC(2027, 0, 2 + i * 7)).toISOString().slice(0, 10));
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** "el finde del 2 y 3 de enero", "el finde del 30 y 31 de enero": el nombre del finde que arranca ese sábado. */
const nombreFinde = (sabado: string) => {
  const d = new Date(`${sabado}T12:00:00Z`);
  const dom = new Date(d.getTime() + 86_400_000);
  const mes = (x: Date) => MESES[x.getUTCMonth()]!;
  return mes(d) === mes(dom)
    ? `el finde del ${d.getUTCDate()} y ${dom.getUTCDate()} de ${mes(d)}`
    : `el finde del ${d.getUTCDate()} de ${mes(d)} y ${dom.getUTCDate()} de ${mes(dom)}`;
};

const FINDES: readonly FechaEspecial[] = SABADOS.map((sabado) => {
  const name = nombreFinde(sabado);
  // "el finde del 2 y 3 de enero" → "finde-2-y-3-de-enero"; "…del 31 de julio y 1 de agosto" → "finde-31-de-julio-y-1-de-agosto".
  const slug = name.replace('el finde del ', 'finde ').replace(/ /g, '-');
  return { slug, name, motivo: `un fin de semana de ${MESES[Number(sabado.slice(5, 7)) - 1]!}`, feriado: false, dates: [sabado], finde: true };
});

export const FECHAS: readonly FechaEspecial[] = [
  { slug: 'feriado-8-de-diciembre', name: 'el 8 de diciembre', motivo: 'Día de la Inmaculada Concepción de María', feriado: true, dates: ['2026-12-08', '2027-12-08'] },
  { slug: 'nochebuena', name: 'Nochebuena', motivo: 'la víspera de Navidad', feriado: false, dates: ['2026-12-24', '2027-12-24'], estricta: true },
  { slug: 'navidad', name: 'Navidad', motivo: 'Navidad', feriado: true, dates: ['2026-12-25', '2027-12-25'], estricta: true },
  { slug: 'fin-de-ano', name: 'el 31 de diciembre', motivo: 'la última noche del año', feriado: false, dates: ['2026-12-31', '2027-12-31'], estricta: true },
  { slug: 'ano-nuevo', name: 'Año Nuevo', motivo: 'Año Nuevo', feriado: true, dates: ['2027-01-01', '2028-01-01'], estricta: true },
  { slug: 'dia-de-reyes', name: 'el Día de Reyes', motivo: 'la Epifanía, cuando los chicos esperan a los Reyes Magos', feriado: false, dates: ['2027-01-06', '2028-01-06'] },
  // Desde el 18/12/2026 (camino B): las fechas grandes de 2027 con decreto (content/feriados-ar.json). Carnaval y
  // Semana Santa cambian de día cada año: la página mira los feriados (lunes y martes de Carnaval, Viernes Santo).
  // Con el año siguiente cargado (22/12/2026): sin próxima fecha la página dejaba de existir al día siguiente (404).
  { slug: 'carnaval', name: 'Carnaval', motivo: 'Carnaval', feriado: true, dates: ['2027-02-08', '2027-02-09', '2028-02-28', '2028-02-29'] },
  { slug: 'san-valentin', name: 'San Valentín', motivo: 'el Día de los Enamorados', feriado: false, dates: ['2027-02-14', '2028-02-14'] },
  { slug: 'feriado-24-de-marzo', name: 'el 24 de marzo', motivo: 'Día Nacional de la Memoria por la Verdad y la Justicia', feriado: true, dates: ['2027-03-24', '2028-03-24'] },
  { slug: 'semana-santa', name: 'Semana Santa', motivo: 'el Viernes Santo', feriado: true, dates: ['2027-03-26', '2028-04-14'] },
  { slug: 'feriado-2-de-abril', name: 'el 2 de abril', motivo: 'Día del Veterano y de los Caídos en la Guerra de Malvinas', feriado: true, dates: ['2027-04-02', '2028-04-02'] },
  { slug: 'feriado-1-de-mayo', name: 'el 1 de mayo', motivo: 'el Día del Trabajador', feriado: true, dates: ['2027-05-01', '2028-05-01'] },
  { slug: 'feriado-25-de-mayo', name: 'el 25 de mayo', motivo: 'la Revolución de Mayo', feriado: true, dates: ['2027-05-25', '2028-05-25'] },
  { slug: 'feriado-9-de-julio', name: 'el 9 de julio', motivo: 'el Día de la Independencia', feriado: true, dates: ['2027-07-09', '2028-07-09'] },
  ...FINDES,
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

/** Lo que mira la página de la fecha: el día, o "sábado..domingo" si es un finde (ver `finde`). */
export const cuandoDe = (f: FechaEspecial, date: string): string => (f.finde ? `${date}..${sumarDias(date, 1)}` : date);

/** La próxima vez que toca (hoy incluido; un finde vale también el domingo) o null si la tabla no tiene una fecha futura. */
export const proximaFecha = (f: FechaEspecial, today: string): string | null => f.dates.find((d) => (f.finde ? sumarDias(d, 1) : d) >= today) ?? null;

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

/**
 * Títulos de buscador de las fechas de fin de año (21/12/2026, M-2112): la búsqueda al principio y el día exacto,
 * más cortos para que entre la marca. Search Console: Año Nuevo pos. 10,3 con 0 clics; Navidad pos. 8,8; Nochebuena pos. 7,6.
 */
const SEO_TITULO_ESTRICTA: Record<string, (year: string) => string> = {
  navidad: (y) => `Qué hacer en Navidad ${y} en Buenos Aires: planes del 25/12`,
  nochebuena: (y) => `Qué hacer en Nochebuena ${y} en Buenos Aires: planes del 24/12`,
  // 23/12/2026 (SA-01): las que salen primero dicen "Año Nuevo 2027"; la noche del 31 se busca con el año que llega.
  'fin-de-ano': (y) => `Qué hacer el 31 de diciembre en Buenos Aires: Año Nuevo ${Number(y) + 1}`,
  'ano-nuevo': (y) => `Qué hacer el 1 de enero de ${y} en Buenos Aires: Año Nuevo`,
};

/**
 * Carnaval son dos feriados seguidos (lunes y martes): el título de buscador dice los dos días ("feriados 8 y 9 de
 * febrero"), que es como se busca (29/12/2026). Solo desde el primer día: el martes la página ya es del 9.
 */
function tituloDosDias(f: FechaEspecial, date: string, year: string): string | null {
  if (f.slug !== 'carnaval' || !f.dates.includes(sumarDias(date, 1)) || f.dates.includes(sumarDias(date, -1))) return null;
  const segundo = sumarDias(date, 1);
  const mes = diaLargo(segundo).split(' de ')[1];
  return `Qué hacer en Carnaval ${year} en Buenos Aires: feriados ${Number(date.slice(8))} y ${Number(segundo.slice(8))} de ${mes}`;
}

/** Página de agenda de una fecha especial: la de su próxima fecha o, si ya pasó y la próxima está lejos, la de "ya pasó". */
export function fechaLanding(f: FechaEspecial, today: string): Landing | null {
  const date = proximaFecha(f, today);
  if (!date) return null;
  const path = `/agenda/${f.slug}`;
  const file = `agenda/${f.slug}.html`;
  const ultima = ultimaFecha(f, today);
  if (ultima && estadoFecha(f, today) === 'pasada') {
    // Ya pasó (17/12/2026): el título no promete algo vencido ("Qué hacer el 8 de diciembre" seguía trayendo clics con
    // el feriado ya pasado); dice qué se hizo y qué viene. Misma URL, 200 e indexada.
    const title = `${fechaChip(f)} en Buenos Aires: qué se hizo y qué viene`;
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
    seoTitle: SEO_TITULO_ESTRICTA[f.slug]?.(year) ?? tituloDosDias(f, date, year) ?? `Qué hacer ${f.name.startsWith('el ') ? '' : 'en '}${para} en Buenos Aires${exacta}`,
    description: f.estricta
      ? `Qué hacer ${f.name.startsWith('el ') ? '' : 'en '}${para} en la Ciudad de Buenos Aires${f.feriado ? ' (feriado nacional)' : ''}: solo planes con función confirmada ese día por su fuente oficial, con horario y lugar.`
      : `Actividades para ${para} en la Ciudad de Buenos Aires${f.feriado ? ' (feriado nacional)' : ''}: teatro, música, muestras y paseos, con horario y fuente oficial.`,
    when: cuandoDe(f, date),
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

/** Fechas que tocan en los próximos DIAS_ANTES días (para el sitemap, la portada y la agenda). Los findes (`finde`) van aparte: solo se enlazan si tienen planes (`findesListados`). */
export function fechasCercanas(today: string, dias = DIAS_ANTES, conFindes = false): Array<{ fecha: FechaEspecial; date: string }> {
  const until = sumarDias(today, dias);
  return FECHAS.filter((f) => conFindes || !f.finde).map((fecha) => ({ fecha, date: proximaFecha(fecha, today) }))
    .filter((x): x is { fecha: FechaEspecial; date: string } => x.date !== null && x.date <= until)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Lo que sigue: las próximas fechas especiales en orden, sin la de la página (`excluir`). Primero las cercanas; si no
 * hay ninguna, igual las `max` próximas, así una fecha que ya pasó siempre deriva a la siguiente.
 */
export function fechasQueSiguen(today: string, excluir?: string, max = 5): Array<{ fecha: FechaEspecial; date: string }> {
  const todas = FECHAS.filter((f) => f.slug !== excluir && !f.finde)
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

/** Findes que hoy se indexan (cercanos y con MINIMO_ACTIVIDADES planes o más): los únicos que se enlazan. */
export function findesListados(today: string, cuenta: (cuando: string) => number): Array<{ fecha: FechaEspecial; date: string }> {
  return fechasCercanas(today, DIAS_ANTES, true).filter((x) => x.fecha.finde && cuenta(cuandoDe(x.fecha, x.date)) >= MINIMO_ACTIVIDADES);
}

/**
 * El finde listado que cae dentro de un fin de semana largo (31/12/2026: el 6 y 7 de febrero es el arranque de
 * Carnaval y no lo enlazaban ni /agenda/carnaval ni /agenda/findes-largos).
 */
export const findesEntre = (from: string, to: string, today: string, cuenta: (cuando: string) => number): Array<{ fecha: FechaEspecial; date: string }> =>
  findesListados(today, cuenta).filter((x) => x.date >= from && x.date <= to);

/** Findes que ya pasaron: su ruta no tiene más página y redirige a la del finde que viene (scripts/prerender.mjs). */
export const findesPasados = (today: string): string[] => FECHAS.filter((f) => f.finde && proximaFecha(f, today) === null).map((f) => f.slug);
