/**
 * Fecha y hora de Buenos Aires: la única fuente de "hoy" del sitio y de los robots.
 * Argentina es UTC−3 todo el año (sin horario de verano), así que alcanza con restar 3 h y leer en UTC.
 * Nunca usar `new Date().toISOString().slice(0, 10)` para "hoy": da el día UTC y entre las 21:00 y las 24:00 se equivoca.
 * Sin sintaxis que Node no entienda sola: lo importan tanto `src/` como los `scripts/*.mjs`.
 */
const BA_MS = 3 * 3600e3;
const DIA_MS = 86400e3;

/** Un instante corrido −3 h: sus getters UTC leen la hora de pared de Buenos Aires. */
const pared = (d: Date): Date => new Date(d.getTime() - BA_MS);

/** Fecha de Buenos Aires del instante dado, "AAAA-MM-DD". */
export function fechaBA(d: Date | number = new Date()): string {
  return pared(new Date(d)).toISOString().slice(0, 10);
}

/** Hora de Buenos Aires del instante dado, "HH:MM". */
export function horaBA(d: Date | number = new Date()): string {
  return pared(new Date(d)).toISOString().slice(11, 16);
}

/** Fecha de hoy en Buenos Aires, "AAAA-MM-DD". */
export const hoyBA = (ahora: Date | number = new Date()): string => fechaBA(ahora);

/** Fecha, hora y día de la semana (0 = domingo) de Buenos Aires en un solo objeto. */
export function ahoraBA(d: Date | number = new Date()): { fecha: string; hora: string; dia: number; minutos: number } {
  const p = pared(new Date(d));
  const iso = p.toISOString();
  return { fecha: iso.slice(0, 10), hora: iso.slice(11, 16), dia: p.getUTCDay(), minutos: p.getUTCHours() * 60 + p.getUTCMinutes() };
}

/** Instante exacto (UTC) en que empieza el día de Buenos Aires del instante dado (00:00 BA = 03:00 UTC). */
export function inicioDelDiaBA(d: Date | number = new Date()): Date {
  return new Date(Date.parse(`${fechaBA(d)}T00:00:00-03:00`));
}

/** Suma `n` días (puede ser negativo) a una fecha "AAAA-MM-DD", sin depender de la zona horaria. */
export function sumarDiasBA(fecha: string, n: number): string {
  return new Date(Date.parse(`${fecha}T12:00:00Z`) + n * DIA_MS).toISOString().slice(0, 10);
}
