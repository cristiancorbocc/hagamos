// Lo que comparten la página y el servidor (infra/pasaporche/worker.ts) sobre las cuentas.

/** De 3 a 20 letras minúsculas sin tilde, números o guion bajo; empieza con letra. */
export const USUARIO = /^[a-z][a-z0-9_]{2,19}$/;
/** Versión del texto que aceptó cada persona. Cambia cuando la abogada apruebe los términos definitivos. */
export const TERMINOS = 'prueba-2026-12-29b';

/** Control de forma: que el mail exista lo prueba el código que mandamos. */
export const MAIL = /^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(?:[.][a-z0-9-]+)*[.][a-z]{2,24}$/;
export const CLAVE_MIN = 10;
export const CLAVE_MAX = 100;

/** Las fotos se achican en el celular antes de salir: lado mayor en píxeles y peso máximo que acepta el servidor. */
export const FOTO_LADO = 1600;
export const FOTO_BYTES = 1_500_000;
export const FOTOS_POR_LUGAR = 3;
/** La copia chica que queda de recuerdo en el Pasaporche (dueño, 28/12/2026): el original se puede borrar después de la revisión. */
export const RECUERDO_LADO = 640;
export const RECUERDO_BYTES = 200_000;

/** Quién sale en la foto del Pasaporche (dueño, 27/12/2026): un animal porteño, nunca la cara de la persona. */
export const ANIMALES = [
  { id: 'carpincho', nombre: 'Carpincho' },
  { id: 'paloma', nombre: 'Paloma' },
  { id: 'cotorra', nombre: 'Cotorra' },
  { id: 'perro', nombre: 'Perro' },
  { id: 'tortuga', nombre: 'Tortuga' },
  { id: 'albus', nombre: 'Albus' },
] as const;
export type AnimalId = (typeof ANIMALES)[number]['id'];
export const esAnimal = (x: unknown): x is AnimalId => ANIMALES.some((a) => a.id === x);
