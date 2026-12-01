import { SITE_URL } from '../config/site';
import { buildShareData, whatsappUrl } from '../domain/share';
import type { Mission } from '../domain/types';

/** Abre WhatsApp con el plan listo para mandar. La persona elige a quién. */
export function WhatsAppButton({ mission, className = 'btn btn--secondary' }: { mission: Mission; className?: string }) {
  return (
    <a
      className={className}
      href={whatsappUrl(buildShareData(mission, SITE_URL))}
      target="_blank"
      rel="noopener noreferrer"
      data-ev="share"
      data-ev-type="plan"
      data-ev-id={mission.id}
      data-ev-label="whatsapp"
    >
      WhatsApp<span className="visually-hidden">: mandar “{mission.title}” (se abre en otra pestaña)</span>
    </a>
  );
}
