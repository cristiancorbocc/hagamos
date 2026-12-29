// Dónde vive el Pasaporche. En la prueba, solo en este navegador; cuando haya cuentas, se cambia este archivo y nada más.
import { LUGARES } from './lugares';
import { ESTADO_VACIO, type Estado, type Intento, type Sello, type Titular } from './motor';
import { USUARIO, esAnimal } from './reglasCuenta';

export const PASAPORCHE_KEY = 'hagamos.pasaporche.v1';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const entero = (x: unknown, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max;
const objeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export const esFecha = (x: unknown): x is string => typeof x === 'string' && FECHA.test(x) && !Number.isNaN(Date.parse(x));

function titularDe(x: unknown): Titular | null {
  return objeto(x) && typeof x.usuario === 'string' && USUARIO.test(x.usuario) && esAnimal(x.animal) && esFecha(x.desde) ? { usuario: x.usuario, animal: x.animal, desde: x.desde } : null;
}

/** Lo guardado se valida entero: un dato raro se descarta, nunca llega a la pantalla. */
export function leerTexto(raw: string | null): Estado {
  if (!raw) return ESTADO_VACIO;
  let j: unknown;
  try {
    j = JSON.parse(raw);
  } catch {
    return ESTADO_VACIO;
  }
  if (!objeto(j) || j.v !== 1) return ESTADO_VACIO;
  const guardados = objeto(j.sellos) ? j.sellos : {};
  const sellos: Record<string, Sello> = {};
  for (const { id } of LUGARES) {
    const s = Object.hasOwn(guardados, id) ? guardados[id] : null;
    if (objeto(s) && esFecha(s.fecha) && entero(s.fotos, 9)) {
      sellos[id] = { fecha: s.fecha, fotos: s.fotos };
    }
  }
  const nombres = new Set(LUGARES.map((l) => l.nombre));
  const intentos = (Array.isArray(j.intentos) ? j.intentos : []).slice(-100).filter(
    (i): i is Intento =>
      objeto(i) && typeof i.lugar === 'string' && nombres.has(i.lugar) && entero(i.metros, 30_000_000) && entero(i.precision, 30_000_000) &&
      typeof i.hora === 'string' && /^[\d/: ]{5,20}$/.test(i.hora) && typeof i.valio === 'boolean',
  );
  const titular = titularDe(j.titular);
  return { v: 1, ...(titular ? { titular } : {}), sellos, intentos, adelanto: entero(j.adelanto, 3650) ? j.adelanto : 0 };
}

let actual: Estado | null = null;
const oyentes = new Set<() => void>();

export function leer(): Estado {
  if (actual) return actual;
  try {
    actual = leerTexto(window.localStorage.getItem(PASAPORCHE_KEY));
  } catch {
    actual = ESTADO_VACIO;
  }
  return actual;
}

export function guardar(e: Estado): void {
  actual = e;
  try {
    window.localStorage.setItem(PASAPORCHE_KEY, JSON.stringify(e));
  } catch {
    /* sin almacenamiento: el Pasaporche dura lo que dura la página */
  }
  oyentes.forEach((f) => f());
}

export function suscribir(f: () => void): () => void {
  oyentes.add(f);
  return () => oyentes.delete(f);
}
