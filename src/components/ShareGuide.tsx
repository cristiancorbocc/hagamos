import { SITE_URL } from '../config/site';
import { ShareMenu } from './ShareMenu';

/** Link para compartir, con UTM: así GA4 muestra cuántas visitas trae cada guía (o lugar) compartido. */
export function guideShareUrl(path: string, source: 'whatsapp', campaign: 'guia' | 'lugar' | 'escapada' = 'guia'): string {
  const u = new URL(`${SITE_URL}${path}`);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', campaign);
  return u.toString();
}

/** Mandar una guía por WhatsApp: la persona elige a quién (en Argentina, la forma en que más se comparte). */
export function ShareGuide({ path, title, en = false }: { path: string; title: string; en?: boolean }) {
  const text = en ? `${title}\n${guideShareUrl(path, 'whatsapp')}` : `Che, mirá esto: ${title}\n${guideShareUrl(path, 'whatsapp')}`;
  return (
    <div className="share-guide card-actions">
      <a
        className="btn btn--secondary btn--small"
        href={`https://wa.me/?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        data-ev="share"
        data-ev-type="post"
        data-ev-id={path}
        data-ev-label="whatsapp"
      >
        {en ? 'Share on WhatsApp' : 'Mandar por WhatsApp'}
        <span className="visually-hidden">{en ? ' (opens in a new tab)' : ' (se abre en otra pestaña)'}</span>
      </a>{' '}
      <ShareMenu path={path} text={title} type="post" id={path} campaign="guia" en={en} className="btn btn--secondary btn--small" />
    </div>
  );
}
