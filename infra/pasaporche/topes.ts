// Aparte de worker.ts: Cloudflare no arranca si el archivo principal exporta algo que no sea el programa.
/** Prueba cerrada: pocas cuentas hasta que la abogada apruebe los términos (Google no limita quién entra). Después, 500. */
export const TOPE_CUENTAS = 10;
export const TOPE_INTENTOS = 60;
/** Cambios de usuario por cuenta y por día. */
export const TOPE_USUARIO = 10;
/** Mails con código: por dirección y por hora, y en total por día (para que un abuso no salga caro). */
export const TOPE_MAILS = 3;
/** 90 por 31 días = 2.790: nunca pasa los 3.000 mails por mes incluidos en el plan de US$5 (dueño, 28/12/2026). */
export const TOPE_MAILS_DIA = 90;
/** Por día: a una misma dirección (5 códigos de 5 intentos: adivinar uno llevaría más de un siglo) y pedidos por una misma conexión. */
export const TOPE_MAILS_DIRECCION = 5;
export const TOPE_MAILS_CONEXION = 20;
/** Cada 15 minutos: contraseñas probadas por mail desde una conexión, por mail desde todas, y pedidos por conexión. */
export const TOPE_CLAVES = 10;
export const TOPE_CLAVES_MAIL = 50;
export const TOPE_CONEXION = 40;
export const TOPE_CODIGOS = 5;
export const TOPE_FOTOS_DIA = 60;
