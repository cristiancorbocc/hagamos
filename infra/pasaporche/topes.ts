// Aparte de worker.ts: Cloudflare no arranca si el archivo principal exporta algo que no sea el programa.
/** Prueba cerrada: pocas cuentas hasta que la abogada apruebe los términos (Google no limita quién entra). Después, 500. */
export const TOPE_CUENTAS = 10;
export const TOPE_INTENTOS = 60;
/** Mails con código: por dirección y por hora, y en total por día (para que un abuso no salga caro). */
export const TOPE_MAILS = 3;
export const TOPE_MAILS_DIA = 200;
/** Contraseñas probadas por mail y pedidos por conexión, cada 15 minutos. */
export const TOPE_CLAVES = 10;
export const TOPE_CONEXION = 40;
export const TOPE_CODIGOS = 5;
export const TOPE_FOTOS_DIA = 60;
