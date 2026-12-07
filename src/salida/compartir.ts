// Texto para mandar una salida armada por WhatsApp: las paradas en orden y el link con el recorrido.
import { salidaArmadaShareUrl, SALIDA_MAX } from './miSalida';
import type { ResolvedStop } from './resolve';

export function salidaWhatsappText(stops: readonly ResolvedStop[], siteUrl: string, intro = 'Che, armé esta salida:'): string {
  const lista = stops
    .slice(0, SALIDA_MAX)
    .map((s, i) => `${i + 1}. ${s.title} (${s.where})`)
    .join('\n');
  return `${intro}\n${lista}\nMirala con el recorrido a pie: ${salidaArmadaShareUrl(
    stops.map((s) => s.stop),
    siteUrl,
  )}`;
}
