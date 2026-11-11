import { buildShareData, whatsappUrl } from '../domain/share';
import type { Mission } from '../domain/types';

/** Abre WhatsApp con el plan listo para mandar. La persona elige a quién. */
export function WhatsAppButton({ mission, className = 'btn btn--secondary' }: { mission: Mission; className?: string }) {
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  return (
    <a
      className={className}
      href={whatsappUrl(buildShareData(mission, origin))}
      target="_blank"
      rel="noopener noreferrer"
    >
      WhatsApp<span className="visually-hidden">: mandar “{mission.title}” (se abre en otra pestaña)</span>
    </a>
  );
}
