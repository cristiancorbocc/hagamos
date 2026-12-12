import type { ReactNode } from 'react';
import { guideShareUrl } from './ShareGuide';
import { ShareMenu } from './ShareMenu';

/**
 * Fila de íconos de las tarjetas (dueño, 11/12/2026: "las escapadas y las guías no tienen los botones como los
 * planes"): mandar por WhatsApp, compartir en redes y, si se puede, guardar. Es la misma fila que la tarjeta de la
 * agenda, para que todas las tarjetas del sitio se usen igual.
 */
export function CardIconActions({
  path,
  title,
  type,
  id,
  campaign,
  en = false,
  children,
}: {
  path: string;
  /** Título visible de la tarjeta: va en el mensaje y en el texto para lectores de pantalla. */
  title: string;
  type: string;
  id: string;
  campaign: 'guia' | 'escapada';
  en?: boolean;
  /** Botón de guardar (opcional): va último, como en la agenda. */
  children?: ReactNode;
}) {
  const external = en ? ' (opens in a new tab)' : ' (se abre en otra pestaña)';
  const text = `${en ? '' : 'Che, mirá esto: '}${title}\n${guideShareUrl(path, 'whatsapp', campaign)}`;
  return (
    <div className="card-actions card-actions--row card-icon-actions">
      <a
        className="icon-btn"
        href={`https://wa.me/?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        data-ev="share"
        data-ev-type={type}
        data-ev-id={id}
        data-ev-label="whatsapp"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" />
        </svg>
        <span className="visually-hidden">
          {en ? 'Share on WhatsApp' : 'Mandar por WhatsApp'}: “{title}”{external}
        </span>
      </a>
      <ShareMenu path={path} text={title} type={type} id={id} campaign={campaign} en={en} icon />
      {children}
    </div>
  );
}
