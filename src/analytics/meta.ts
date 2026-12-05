// Píxel de Meta (dueño, 04/12/2026): mide visitas y tres acciones (compartir por WhatsApp, guardar y agregar a la
// pantalla de inicio) para saber qué traen Instagram y Facebook. Mismas reglas que Google Analytics:
// - se apaga con el mismo interruptor de Cómo funciona (hagamos:medicion = denied);
// - nunca datos personales ni lo que alguien escribe: sin coincidencia avanzada y sin recolección automática de botones
//   y metadatos (autoConfig apagado); solo la página y eventos con valores cerrados;
// - en Europa (zona horaria Europe/*) no se carga, porque ahí haría falta un aviso de consentimiento.
// Se carga sin script en línea (la CSP no permite 'unsafe-inline'): el mismo cargador de Meta, escrito acá.
import { META_PIXEL_ID } from '../config/site';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[]; push: unknown; loaded: boolean; version: string };
export interface MetaWindow {
  fbq?: Fbq;
  _fbq?: Fbq;
}

/** Las tres conversiones que pidió el dueño (mismos nombres en Meta y en GA4). */
export type Conversion = 'compartir_whatsapp' | 'guardar' | 'agregar_pantalla_inicio';

let loaded = false;

export const enEuropa = (tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') => tz.startsWith('Europe/');

export function loadMetaPixel(id = META_PIXEL_ID, w: Window & MetaWindow = window as Window & MetaWindow, tz?: string): boolean {
  if (loaded || !id || typeof document === 'undefined' || enEuropa(tz)) return false;
  loaded = true;
  if (!w.fbq) {
    const q: unknown[] = [];
    const fbq = function () {
      // fbevents.js espera el objeto `arguments` en la cola, igual que el cargador oficial.
      // eslint-disable-next-line prefer-rest-params
      if (fbq.callMethod) fbq.callMethod(...Array.from(arguments));
      // eslint-disable-next-line prefer-rest-params
      else q.push(arguments);
    } as Fbq;
    fbq.queue = q;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    w.fbq = fbq;
    if (!w._fbq) w._fbq = fbq;
  }
  w.fbq!('set', 'autoConfig', false, id);
  w.fbq!('init', id);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  return true;
}

export function metaPageview(w: MetaWindow = window as MetaWindow): void {
  if (loaded && w.fbq) w.fbq('track', 'PageView');
}

export function metaConversion(name: Conversion, params: Record<string, string> = {}, w: MetaWindow = window as MetaWindow): void {
  if (loaded && w.fbq) w.fbq('trackCustom', name, params);
}

/** Para tests. */
export function resetMetaForTests(): void {
  loaded = false;
}
