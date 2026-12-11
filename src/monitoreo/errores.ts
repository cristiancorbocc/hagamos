// Errores reales del sitio con Sentry (dueño, 11/12/2026: "Avancemos con Sentry").
// - Solo en producción y en www.chehagamos.com (nada en local, previews ni robots de prueba).
// - Se baja aparte y después de que la página ya se ve: no suma al JS inicial (presupuesto de 150 kB).
// - Sin datos personales: nada de usuario, IP, cookies, cabeceras, cuerpos ni parámetros de la URL (dataCollection), sin grabación de sesiones y sin tracing.
// - Los errores que pasan antes de que cargue se guardan (hasta 10) y se mandan al cargar.
// El DSN es público por diseño (va dentro del JS de cualquier sitio que usa Sentry); no es un secreto.

export const SENTRY_DSN = 'https://aab97b248038fe8985a67e02b4547878@o4512583501217792.ingest.de.sentry.io/4512583507116112';
/** Host al que el navegador manda los errores: es el único que se suma a connect-src de la CSP. */
export const SENTRY_HOST = 'https://o4512583501217792.ingest.de.sentry.io';

const HOSTS_PROPIOS = new Set(['www.chehagamos.com', 'chehagamos.com']);
const MAX_PENDIENTES = 10;

export function debeMonitorear(opts: { prod: boolean; host: string; webdriver?: boolean }): boolean {
  return opts.prod && HOSTS_PROPIOS.has(opts.host) && !opts.webdriver;
}

export function iniciarMonitoreo(prod: boolean = import.meta.env.PROD): void {
  if (typeof window === 'undefined') return;
  if (!debeMonitorear({ prod, host: window.location.hostname, webdriver: navigator.webdriver })) return;

  const pendientes: unknown[] = [];
  const guardar = (e: unknown) => {
    if (pendientes.length < MAX_PENDIENTES) pendientes.push(e);
  };
  const alError = (ev: ErrorEvent) => guardar(ev.error ?? ev.message);
  const alRechazo = (ev: PromiseRejectionEvent) => guardar(ev.reason);
  window.addEventListener('error', alError);
  window.addEventListener('unhandledrejection', alRechazo);

  const cargar = () => {
    import('@sentry/browser')
      .then((Sentry) => {
        window.removeEventListener('error', alError);
        window.removeEventListener('unhandledrejection', alRechazo);
        Sentry.init({
          dsn: SENTRY_DSN,
          environment: 'production',
          dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
          // Solo errores de nuestro propio JS (no de extensiones del navegador ni scripts de terceros).
          allowUrls: [/https:\/\/(www\.)?chehagamos\.com\//],
          ignoreErrors: ['ResizeObserver loop limit exceeded', 'ResizeObserver loop completed with undelivered notifications'],
        });
        for (const e of pendientes) Sentry.captureException(e);
      })
      .catch(() => {
        // Si Sentry no carga (bloqueador, sin conexión), el sitio sigue igual.
      });
  };
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const cuandoListo = () => (ric ? ric(cargar, { timeout: 5000 }) : window.setTimeout(cargar, 2000));
  if (document.readyState === 'complete') cuandoListo();
  else window.addEventListener('load', cuandoListo, { once: true });
}
