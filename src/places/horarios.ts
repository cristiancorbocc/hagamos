// "Abierto ahora" en /lugares (dueño, 06/12/2026): cruza la hora real de Buenos Aires con horarios CONFIRMADOS.
// Regla de verdad: nunca un horario inventado. Un lugar entra al filtro solo si:
//   1. tiene su horario en PLACE_HOURS, copiado de la fuente oficial, con link y fecha de verificación (vence a los
//      45 días, como la verificación de los lugares volátiles), o
//   2. es una calle o un barrio para recorrer a pie (espacio público sin rejas): cuenta como abierto de 8 a 21, la
//      franja en la que lo recomendamos. Las plazas y parques enrejados NO entran: muchos cierran de noche.
// Los feriados no se adivinan: un lugar con horario confirmado cuenta como abierto un feriado solo si la fuente lo dice
// (`feriados: 'abre'`). Los curadores suman horarios (skill hagamos-lugares); el sitio nunca muestra el horario en la
// tarjeta (cambia seguido), solo lo usa para el filtro, con el aviso "confirmalo en la fuente".

import { PLACE_VERIFY_DAYS } from './places';

/** "10:00"–"19:00"; si cierra después de medianoche, `hasta` es menor que `desde` ("20:00"–"02:00"). */
export interface Franja {
  desde: string;
  hasta: string;
}

export interface Horario {
  /** 0 = domingo … 6 = sábado. Día que no está = cerrado. */
  dias: Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, readonly Franja[]>>;
  /** Qué dice la fuente de los feriados. Sin dato: no cuenta como abierto ese día. */
  feriados?: 'abre' | 'cierra';
  fuente: string;
  /** AAAA-MM-DD. */
  verificado: string;
}

/** Horarios confirmados en la fuente oficial. Vacío hasta que el curador los cargue con link y fecha. */
export const PLACE_HOURS: Readonly<Record<string, Horario>> = {};

/** Calles y barrios para recorrer a pie: espacio público sin rejas (abierto de 8 a 21, la franja que recomendamos). */
export const PASEO_CALLEJERO: readonly string[] = [
  'puerto-madero',
  'palermo-soho',
  'caminito',
  'pasaje-lanin',
  'paseo-de-la-historieta',
  'parque-chas',
  'barrio-coreano',
  'barrio-boliviano-liniers',
  'versalles-esperando-la-carroza',
  'nueva-pompeya',
  'barrio-rawson',
];
const CALLE: Franja = { desde: '08:00', hasta: '21:00' };

/** Día de la semana, fecha y hora en Buenos Aires (UTC−3 todo el año). */
export function ahoraEnBA(now: Date = new Date()): { dia: number; fecha: string; hhmm: string } {
  const t = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    dia: t.getUTCDay(),
    fecha: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`,
    hhmm: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`,
  };
}

const dentro = (f: Franja, hhmm: string) => (f.hasta > f.desde ? hhmm >= f.desde && hhmm < f.hasta : hhmm >= f.desde || hhmm < f.hasta);
/** La parte de después de medianoche de la franja del día anterior ("viernes 20 a 2" sigue abierto el sábado a la 1). */
const trasMedianoche = (f: Franja, hhmm: string) => f.hasta < f.desde && hhmm < f.hasta;

const vigente = (h: Horario, fecha: string) => {
  const limite = new Date(`${h.verificado}T12:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() + PLACE_VERIFY_DAYS);
  return fecha <= limite.toISOString().slice(0, 10);
};

/**
 * ¿Está abierto ahora según un horario confirmado? `feriado`: hoy es feriado nacional (ver content/feriados-ar.json).
 * null = no lo sabemos (no entra al filtro).
 */
export function abiertoAhora(id: string, now: Date = new Date(), feriado = false, hours: Readonly<Record<string, Horario>> = PLACE_HOURS): boolean | null {
  const { dia, fecha, hhmm } = ahoraEnBA(now);
  if (PASEO_CALLEJERO.includes(id)) return dentro(CALLE, hhmm);
  const h = hours[id];
  if (!h || !vigente(h, fecha)) return null;
  if (feriado && h.feriados !== 'abre') return h.feriados === 'cierra' ? false : null;
  const hoy = h.dias[dia as 0] ?? [];
  const ayer = h.dias[((dia + 6) % 7) as 0] ?? [];
  return hoy.some((f) => dentro(f, hhmm) && !(f.hasta < f.desde && hhmm < f.hasta)) || ayer.some((f) => trasMedianoche(f, hhmm));
}

/** Cuántos lugares pueden entrar al filtro (con horario confirmado vigente o calles). */
export const conHorarioConocido = (ids: readonly string[], now: Date = new Date()) => ids.filter((id) => abiertoAhora(id, now) !== null).length;
