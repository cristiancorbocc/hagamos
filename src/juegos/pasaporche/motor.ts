// Reglas del Pasaporche, sin pantallas ni navegador: las usa hoy la página y las puede usar mañana el servidor u otra
// versión del juego. Definiciones del dueño (27/12/2026) en DECISIONS.md.
import { BARRIOS, lugaresDe, type BarrioId, type Lugar, type Punto } from './lugares';
import type { AnimalId } from './reglasCuenta';

export const RADIO_METROS = 50;
/** Hasta acá se dice «Te queda cerca» (dueño, 29/12/2026); más lejos es «El próximo». */
export const CERCA_METROS = 1000;
/** Con peor precisión que esta, el celular no sabe bien dónde está: se pide probar de nuevo. */
export const PRECISION_MAXIMA = 60;
export const FOTOS_PARA_DORADO = 2;

export const CLASES = [
  { clase: 'A', sellos: 10, dias: 90 },
  { clase: 'B', sellos: 15, dias: 120 },
] as const;

export type Sello = { fecha: string; fotos: number };
export type Intento = { lugar: string; metros: number; precision: number; hora: string; valio: boolean };
/** A nombre de quién está el Pasaporche: lo que la persona elige al crearlo. */
export type Titular = { usuario: string; animal: AnimalId; desde: string };
export type Estado = {
  v: 1;
  /** Sin titular todavía no hay Pasaporche. Con cuenta, el titular es el de la cuenta. */
  titular?: Titular;
  sellos: Record<string, Sello>;
  /** Mediciones de la prueba en la calle: lugar más cercano, distancia y precisión. Nunca el punto exacto. */
  intentos: Intento[];
  /** Días que se adelantó el calendario en la prueba. */
  adelanto: number;
};

export const ESTADO_VACIO: Estado = { v: 1, sellos: {}, intentos: [], adelanto: 0 };

const METROS_POR_GRADO = 111_320;

/** Metros desde un punto hasta el borde del lugar; 0 si está adentro. Plano local: a esta escala el error es de centímetros. */
export function distancia(desde: Punto, contorno: readonly Punto[]): number {
  const kx = METROS_POR_GRADO * Math.cos((desde[0] * Math.PI) / 180);
  const p = contorno.map(([lat, lng]) => [(lng - desde[1]) * kx, (lat - desde[0]) * METROS_POR_GRADO] as const);
  const [primero] = p;
  if (!primero) return Infinity;
  if (p.length === 1) return Math.hypot(primero[0], primero[1]);
  let min = Infinity;
  let adentro = false;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1]!;
    const [bx, by] = p[i]!;
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    min = Math.min(min, Math.hypot(ax + t * dx, ay + t * dy));
    if (ay > 0 !== by > 0 && ax - (ay * dx) / dy > 0) adentro = !adentro;
  }
  const ultimo = p[p.length - 1]!;
  const cerrado = p.length > 3 && primero[0] === ultimo[0] && primero[1] === ultimo[1];
  return cerrado && adentro ? 0 : min;
}

export function sumarDias(iso: string, dias: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Desde cuántos días seguidos se festeja la racha (dueño, 30/12/2026: «3, 4, 5 en fila, que lo pueda compartir»). */
export const RACHA_MINIMA = 3;
/** Cuántos días seguidos, hasta hoy, sumó al menos un sello. */
export function racha(sellos: Estado['sellos'], hoy: string): number {
  const dias = new Set(Object.values(sellos).map((s) => s.fecha));
  let n = 0;
  while (dias.has(sumarDias(hoy, -n))) n++;
  return n;
}

export const diasEntre = (desde: string, hasta: string) =>
  Math.round((Date.parse(`${hasta}T12:00:00Z`) - Date.parse(`${desde}T12:00:00Z`)) / 86_400_000);

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
/** "9 ene 2027" */
export const fechaCorta = (iso: string) => `${Number(iso.slice(8, 10))} ${MESES[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

export const esDorado = (s: Sello) => s.fotos >= FOTOS_PARA_DORADO;

export type Licencia = { clase: 'A' | 'B'; sellos: number; desde: string; vence: string; vigente: boolean; dorada: boolean };

/** La licencia sale de los sellos: se entrega el día del último que faltaba. */
function licenciaDe(e: Estado, hoy: string, barrio: BarrioId, { clase, sellos, dias }: (typeof CLASES)[number]): Licencia | null {
  const pide = lugaresDe(barrio).slice(0, sellos).map((l) => e.sellos[l.id]);
  if (pide.length < sellos || !pide.every((s): s is Sello => !!s)) return null;
  const desde = pide.map((s) => s.fecha).sort().at(-1)!;
  const vence = sumarDias(desde, dias);
  return { clase, sellos, desde, vence, vigente: hoy < vence, dorada: pide.every(esDorado) };
}

export type Vista = {
  licencia: Licencia | null;
  /** Segunda página: no existe hasta tener la licencia A, ni en los barrios que todavía no tienen cinco lugares más;
   *  después muestra cuándo abre, y desde el día 91, los cinco. */
  segunda: 'oculta' | 'cerrada' | 'abierta';
  abre: string | null;
  faltanDias: number;
  activos: readonly Lugar[];
  hechos: number;
};

/** Cómo va un barrio. */
export function vista(e: Estado, hoy: string, barrio: BarrioId): Vista {
  const a = licenciaDe(e, hoy, barrio, CLASES[0]);
  const lugares = lugaresDe(barrio);
  const hayMas = lugares.some((l) => l.tanda === 2);
  const abierta = hayMas && !!a && hoy >= a.vence;
  const activos = abierta ? lugares : lugares.filter((l) => l.tanda === 1);
  return {
    licencia: licenciaDe(e, hoy, barrio, CLASES[1]) ?? a,
    segunda: !a || !hayMas ? 'oculta' : abierta ? 'abierta' : 'cerrada',
    abre: hayMas && a ? a.vence : null,
    faltanDias: hayMas && a && !abierta ? diasEntre(hoy, a.vence) : 0,
    activos,
    hechos: activos.filter((l) => e.sellos[l.id]).length,
  };
}

/** Todo lo que se puede sellar hoy, en cualquier barrio: el check-in no pregunta en cuál está la persona. */
export const activosHoy = (e: Estado, hoy: string): Lugar[] => BARRIOS.flatMap((b) => vista(e, hoy, b.id).activos);
export const licencias = (e: Estado, hoy: string) => BARRIOS.filter((b) => vista(e, hoy, b.id).licencia).length;

export type Lectura = { lat: number; lng: number; precision: number };
export type Resultado =
  | { tipo: 'impreciso'; precision: number }
  | { tipo: 'lejos'; lugar: Lugar; metros: number }
  | { tipo: 'aca'; opciones: { lugar: Lugar; metros: number }[] };

/** Qué lugares se pueden sellar desde donde está la persona (dos vecinos pueden valer a la vez). */
export function ubicar(l: Lectura, activos: readonly Lugar[]): Resultado {
  const orden = activos
    .map((x) => ({ lugar: x, metros: Math.round(distancia([l.lat, l.lng], x.contorno)) }))
    .sort((a, b) => a.metros - b.metros);
  const cerca = orden.filter((x) => x.metros <= RADIO_METROS);
  if (l.precision > PRECISION_MAXIMA) return { tipo: 'impreciso', precision: Math.round(l.precision) };
  if (cerca.length) return { tipo: 'aca', opciones: cerca };
  return { tipo: 'lejos', ...orden[0]! };
}

/** El lugar sin sellar que queda más cerca de un punto, en línea recta. */
export function proximo(desde: Punto, activos: readonly Lugar[], sellos: Estado['sellos']): { lugar: Lugar; metros: number } | null {
  const faltan = activos.filter((l) => !sellos[l.id]);
  if (!faltan.length) return null;
  const r = ubicar({ lat: desde[0], lng: desde[1], precision: 0 }, faltan);
  return r.tipo === 'aca' ? r.opciones[0]! : r.tipo === 'lejos' ? r : null;
}

/** Un lugar se sella una sola vez: volver a hacerlo no cambia la fecha. */
export const sellar = (e: Estado, id: string, hoy: string): Estado =>
  e.sellos[id] ? e : { ...e, sellos: { ...e.sellos, [id]: { fecha: hoy, fotos: 0 } } };

export function sumarFoto(e: Estado, id: string): Estado {
  const s = e.sellos[id];
  return s ? { ...e, sellos: { ...e.sellos, [id]: { ...s, fotos: Math.min(9, s.fotos + 1) } } } : e;
}

export const anotar = (e: Estado, i: Intento): Estado => ({ ...e, intentos: [...e.intentos, i].slice(-100) });

export const textoDistancia = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} metros`);

export function informe(e: Estado): string {
  if (!e.intentos.length) return 'Prueba del Pasaporche: todavía no hay check-ins.';
  return ['Prueba del Pasaporche', ...e.intentos.map((i) => `${i.hora} | ${i.lugar} | a ${i.metros} m | precisión ${i.precision} m | ${i.valio ? 'valió' : 'no valió'}`)].join('\n');
}
