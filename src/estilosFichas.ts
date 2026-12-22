// Diseño de tarjetas y fichas (`fichas.css`), que se baja aparte. Si falla, primero actúa la recarga única de main.tsx
// (vite:preloadError); si vuelve a fallar, se reintenta una vez más acá y no se avisa a Sentry: la página se lee igual
// (21/12/2026). Repetir el import() no sirve: Vite recuerda el archivo como ya pedido y no lo vuelve a bajar.

const ESPERA_MS = 3000;

/** Vuelve a pedir el `<link>` de fichas que falló, con uno nuevo en su lugar. */
export function reintentarLinkFichas(doc: Document = document): boolean {
  const viejo = doc.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="/fichas-"]');
  if (!viejo) return false;
  const nuevo = doc.createElement('link');
  nuevo.rel = 'stylesheet';
  nuevo.href = viejo.href;
  viejo.replaceWith(nuevo);
  return true;
}

export async function cargarEstilosFichas(
  importar: () => Promise<unknown> = () => import('./styles/fichas.css'),
  esperaMs = ESPERA_MS,
): Promise<void> {
  try {
    await importar();
  } catch {
    window.setTimeout(() => reintentarLinkFichas(), esperaMs);
  }
}
