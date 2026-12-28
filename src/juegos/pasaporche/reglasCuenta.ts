// Lo que comparten la página y el servidor (infra/pasaporche/worker.ts) sobre las cuentas.

/** De 3 a 20 letras minúsculas sin tilde, números o guion bajo; empieza con letra. */
export const USUARIO = /^[a-z][a-z0-9_]{2,19}$/;
/** Versión del texto que aceptó cada persona. Cambia cuando la abogada apruebe los términos definitivos. */
export const TERMINOS = 'prueba-2026-12-27';
