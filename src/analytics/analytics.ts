// Medición con Google Analytics 4, solo con permiso.
// - Sin ID configurado (GA_MEASUREMENT_ID vacío) no se carga nada y el sitio no muestra el aviso.
// - Con ID: el aviso pregunta una vez; GA se carga solo si la persona dice que sí.
// - Nunca se mandan datos de lo que alguien guarda o busca: solo qué páginas se ven.
import { GA_MEASUREMENT_ID } from '../config/site';

export type Consent = 'granted' | 'denied';
export const CONSENT_KEY = 'hagamos:medicion';

export const analyticsEnabled = () => GA_MEASUREMENT_ID.trim() !== '';

type Gtag = (...args: unknown[]) => void;
interface AnalyticsWindow {
  dataLayer?: unknown[];
  gtag?: Gtag;
}

export function readConsent(store: Pick<Storage, 'getItem'> | null): Consent | null {
  try {
    const v = store?.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(store: Pick<Storage, 'setItem'> | null, consent: Consent): void {
  try {
    store?.setItem(CONSENT_KEY, consent);
  } catch {
    // Sin almacenamiento: la elección vale solo para esta visita.
  }
}

let loaded = false;

/** Carga gtag.js una sola vez. Las páginas se mandan a mano (es una app de una sola página). */
export function loadAnalytics(id = GA_MEASUREMENT_ID, w: Window & AnalyticsWindow = window as Window & AnalyticsWindow): boolean {
  if (loaded || !id || typeof document === 'undefined') return false;
  loaded = true;
  w.dataLayer = w.dataLayer ?? [];
  const gtag: Gtag = function gtag() {
    // gtag.js espera el objeto `arguments`, no un array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  return true;
}

/** Una página vista. Solo la ruta, sin la búsqueda (?q=) para no mandar lo que la persona escribió. */
export function trackPageview(path: string, title: string, w: AnalyticsWindow = window as AnalyticsWindow): void {
  if (!loaded || !w.gtag) return;
  w.gtag('event', 'page_view', { page_path: path, page_title: title, page_location: `${window.location.origin}${path}` });
}

/** Para tests. */
export function resetAnalyticsForTests(): void {
  loaded = false;
}
