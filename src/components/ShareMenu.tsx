import { useSyncExternalStore } from 'react';
import { useAnnounce } from '../state/AppState';
import { shareLinks, withShareUtm, type ShareNetwork } from '../domain/shareLinks';

const sinCambios = () => () => {};
const hayHojaNativa = () => typeof navigator.share === 'function';

/**
 * Compartir en redes (dueño, 11/12/2026: "compartir los planes por redes sociales, inclusive las guías, en todos los
 * placements"). Un menú sin JavaScript (details/summary), al lado del botón de WhatsApp, con Facebook, Threads, Telegram, X y copiar el link;
 * en el celular suma "Instagram y más" (la hoja de compartir del teléfono: Instagram no tiene link para compartir desde
 * la web). Cada red lleva su UTM para medir qué trae visitas. Solo se comparte lo público: título y link.
 */
export function ShareMenu({
  path,
  text,
  type,
  id,
  campaign = 'plan',
  en = false,
  icon = false,
  className = 'btn btn--secondary',
}: {
  /** Ruta del sitio, por ejemplo "/escapadas/tigre". */
  path: string;
  /** Texto corto que acompaña al link (título y gancho). */
  text: string;
  type: string;
  id: string;
  campaign?: string;
  en?: boolean;
  /** Ícono redondo (tarjetas compactas). */
  icon?: boolean;
  className?: string;
}) {
  const announce = useAnnounce();
  // La hoja del teléfono solo existe en el navegador: el HTML prerenderizado no la trae y aparece al hidratar.
  const nativo = useSyncExternalStore(sinCambios, hayHojaNativa, () => false);
  const links = shareLinks(path, text, campaign);
  const external = en ? ' (opens in a new tab)' : ' (se abre en otra pestaña)';
  const ev = (label: ShareNetwork) => ({ 'data-ev': 'share', 'data-ev-type': type, 'data-ev-id': id, 'data-ev-label': label });

  const copiar = async () => {
    const url = withShareUtm(path, 'copy', campaign);
    try {
      await navigator.clipboard.writeText(url);
      announce(en ? 'Link copied.' : 'Link copiado. Pegalo donde quieras.');
    } catch {
      window.prompt(en ? 'Copy the link:' : 'Copiá el link:', url);
    }
  };
  const compartirNativo = async () => {
    try {
      await navigator.share({ title: text, text, url: withShareUtm(path, 'nativo', campaign) });
    } catch {
      // Cancelado: no pasa nada.
    }
  };

  return (
    <details className="cal-menu share-menu">
      <summary className={icon ? 'icon-btn' : className}>
        {icon ? (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
          </svg>
        ) : en ? (
          'Share'
        ) : (
          'Compartir'
        )}
        <span className="visually-hidden">{icon ? (en ? 'Share' : 'Compartir') : ''}: “{text}”</span>
      </summary>
      <div className="cal-menu-list share-menu-list">
        {nativo && (
          <button type="button" className="btn btn--quiet" onClick={() => void compartirNativo()} {...ev('nativo')}>
            {en ? 'Instagram and more' : 'Instagram y más'}
          </button>
        )}
        {links.map((l) => (
          <a key={l.network} className="btn btn--quiet" href={l.href} target="_blank" rel="noopener noreferrer" {...ev(l.network)}>
            {l.label}
            <span className="visually-hidden">{external}</span>
          </a>
        ))}
        <button type="button" className="btn btn--quiet" onClick={() => void copiar()} {...ev('copy')}>
          {en ? 'Copy link' : 'Copiar link'}
        </button>
      </div>
    </details>
  );
}
