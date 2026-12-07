// "Abierto ahora" en /lugares (dueño, 06/12/2026): cruza la hora real de Buenos Aires con horarios CONFIRMADOS.
// Regla de verdad: nunca un horario inventado. Un lugar entra al filtro solo si:
//   1. tiene su horario en PLACE_HOURS, copiado de la fuente oficial, con link y fecha de verificación (vence a los
//      45 días, como la verificación de los lugares volátiles), o
//   2. es una calle o un barrio para recorrer a pie (espacio público sin rejas): cuenta como abierto de 8 a 21, la
//      franja en la que lo recomendamos. Las plazas y parques enrejados NO entran: muchos cierran de noche.
// Los feriados no se adivinan: un lugar con horario confirmado cuenta como abierto un feriado solo si la fuente lo dice
// (`feriados: 'abre'`). Los curadores suman horarios (skill hagamos-lugares); el sitio nunca muestra el horario en la
// tarjeta (cambia seguido), solo lo usa para el filtro, con el aviso "confirmalo en la fuente".

import type { OpeningHoursSpecification } from 'schema-dts';
import FERIADOS from '../../content/feriados-ar.json';
import { PLACE_VERIFY_DAYS } from './places';

/** ¿Es feriado nacional en Buenos Aires esa fecha (AAAA-MM-DD)? Según content/feriados-ar.json. */
export const esFeriado = (fecha: string) => (FERIADOS.dias as ReadonlyArray<{ fecha: string }>).some((d) => d.fecha === fecha);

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
  /** Qué abre en ese horario si no es el lugar entero ("Visitas guiadas", "Parque"). */
  que?: string;
  /** Aviso de la fuente que vale repetir ("puede cambiar por partidos"). */
  nota?: string;
}

const todos = (f: Franja): Horario['dias'] => ({ 0: [f], 1: [f], 2: [f], 3: [f], 4: [f], 5: [f], 6: [f] });

/**
 * Horarios confirmados en la fuente oficial, copiados tal cual de la página (link y fecha de lectura). Los suma el
 * curador (skill hagamos-lugares). Primera tanda: 07/12/2026. Las páginas de buenosaires.gob.ar bloquean la lectura
 * automática (403): esos museos y parques se cargan a mano desde un navegador.
 */
export const PLACE_HOURS: Readonly<Record<string, Horario>> = {
  malba: {
    dias: { 0: [{ desde: '12:00', hasta: '20:00' }], 1: [{ desde: '12:00', hasta: '20:00' }], 3: [{ desde: '11:00', hasta: '20:00' }], 4: [{ desde: '12:00', hasta: '20:00' }], 5: [{ desde: '12:00', hasta: '20:00' }], 6: [{ desde: '12:00', hasta: '20:00' }] },
    fuente: 'https://www.malba.org.ar/visita/',
    verificado: '2026-12-07',
  },
  'museo-evita': {
    dias: { 0: [{ desde: '11:00', hasta: '19:00' }], 2: [{ desde: '11:00', hasta: '19:00' }], 3: [{ desde: '11:00', hasta: '19:00' }], 4: [{ desde: '11:00', hasta: '19:00' }], 5: [{ desde: '11:00', hasta: '19:00' }], 6: [{ desde: '11:00', hasta: '19:00' }] },
    fuente: 'https://museoevita.org.ar/',
    verificado: '2026-12-07',
  },
  'jardin-japones': {
    dias: todos({ desde: '10:00', hasta: '18:45' }),
    feriados: 'abre',
    fuente: 'https://jardinjapones.org.ar/',
    verificado: '2026-12-07',
  },
  'museo-pasion-boquense': {
    dias: todos({ desde: '10:00', hasta: '18:00' }),
    fuente: 'https://museoboquense.com/',
    verificado: '2026-12-07',
    nota: 'Puede cambiar por entrenamientos o partidos del plantel.',
  },
  'teatro-colon': {
    dias: todos({ desde: '10:00', hasta: '16:45' }),
    fuente: 'https://teatrocolon.org.ar/visitas-guiadas/',
    verificado: '2026-12-07',
    que: 'Visitas guiadas (salen cada 15 minutos)',
    nota: 'No hay visitas el 1 de mayo, 24, 25 y 31 de diciembre ni el 1 de enero.',
  },
  'parque-memoria': {
    dias: { 0: [{ desde: '10:00', hasta: '19:00' }], 1: [{ desde: '10:00', hasta: '18:00' }], 2: [{ desde: '10:00', hasta: '18:00' }], 3: [{ desde: '10:00', hasta: '18:00' }], 4: [{ desde: '10:00', hasta: '18:00' }], 5: [{ desde: '10:00', hasta: '18:00' }], 6: [{ desde: '10:00', hasta: '19:00' }] },
    fuente: 'https://parquedelamemoria.org.ar/',
    verificado: '2026-12-07',
    que: 'Parque (la sala de exposiciones tiene su propio horario)',
  },
};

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

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const;
const hora = (h: string) => (h.endsWith(':00') ? `${Number(h.slice(0, 2))} h` : `${Number(h.slice(0, 2))}:${h.slice(3)} h`);

/** Horario confirmado y vigente de un lugar (null si no hay o venció). */
export function horarioDe(id: string, now: Date = new Date(), hours: Readonly<Record<string, Horario>> = PLACE_HOURS): Horario | null {
  const h = hours[id];
  return h && vigente(h, ahoraEnBA(now).fecha) ? h : null;
}

/** Filas para mostrar: lunes primero, días seguidos con el mismo horario juntos ("Lunes a viernes: 10 a 18 h"). */
export function horarioFilas(h: Horario): Array<{ dias: string; horas: string }> {
  const orden = [1, 2, 3, 4, 5, 6, 0] as const;
  const texto = (d: (typeof orden)[number]) => {
    const fs = h.dias[d];
    return fs?.length ? fs.map((f) => `${hora(f.desde)} a ${hora(f.hasta)}`.replace(' h a', ' a')).join(' y ') : 'Cerrado';
  };
  const filas: Array<{ desde: number; hasta: number; horas: string }> = [];
  for (const d of orden) {
    const horas = texto(d);
    const last = filas[filas.length - 1];
    if (last && last.horas === horas) last.hasta = d;
    else filas.push({ desde: d, hasta: d, horas });
  }
  return filas.map((f) => ({
    dias: f.desde === f.hasta ? DIAS[f.desde]! : `${DIAS[f.desde]} a ${DIAS[f.hasta]!.toLowerCase()}`,
    horas: f.horas,
  }));
}

const SCHEMA_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

/** openingHoursSpecification de schema.org (solo horarios confirmados y vigentes). */
export function openingHoursLd(h: Horario): OpeningHoursSpecification[] {
  return Object.entries(h.dias).flatMap(([d, fs]) =>
    (fs ?? []).map((f) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${SCHEMA_DAY[Number(d)]!}`, opens: f.desde, closes: f.hasta }) as OpeningHoursSpecification),
  );
}
