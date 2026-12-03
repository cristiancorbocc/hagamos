// Después de cada publicación del sitio, los trozos de JS cambian de nombre y los viejos dejan de existir. Quien tenía
// la página abierta (o el service worker con el HTML anterior) pide un trozo que ya no está: en vez de mostrar
// "algo se rompió", se recarga una vez y sigue con la versión nueva. Una sola vez cada 30 s, para no entrar en bucle.

const KEY = 'che:recarga-version';

/** ¿El error es un trozo de JS de una versión anterior que ya no existe? (mensajes de Chrome, Safari y Firefox) */
export function isStaleChunkError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(msg);
}

/** Recarga la página si no se recargó en los últimos 30 s. Devuelve si recargó. */
export function reloadOnce(reload: () => void = () => window.location.reload(), now = Date.now()): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (now - last < 30_000) return false;
    sessionStorage.setItem(KEY, String(now));
  } catch {
    // Sin sessionStorage (modo privado estricto): igual se recarga una vez; el bucle lo corta el navegador.
  }
  reload();
  return true;
}
