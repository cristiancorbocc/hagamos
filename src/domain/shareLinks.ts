// Links para compartir en cada red (dueño, 11/12/2026). Solo lo público: texto corto y link con UTM por red.
import { SITE_URL } from '../config/site';

export type ShareNetwork = 'whatsapp' | 'facebook' | 'threads' | 'telegram' | 'x' | 'copy' | 'nativo';

/** Link del sitio con la red de origen: así GA4 muestra cuántas visitas trae cada red. */
export function withShareUtm(path: string, source: ShareNetwork, campaign: string): string {
  const u = new URL(`${SITE_URL}${path}`);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', campaign);
  return u.toString();
}

/** Las redes del menú. WhatsApp no va: tiene su propio botón al lado en todos los lugares donde aparece el menú. */
export function shareLinks(path: string, text: string, campaign: string): { network: ShareNetwork; label: string; href: string }[] {
  const url = (n: ShareNetwork) => withShareUtm(path, n, campaign);
  const enc = encodeURIComponent;
  return [
    { network: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url('facebook'))}` },
    { network: 'threads', label: 'Threads', href: `https://www.threads.net/intent/post?text=${enc(`${text} ${url('threads')}`)}` },
    { network: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${enc(url('telegram'))}&text=${enc(text)}` },
    { network: 'x', label: 'X', href: `https://x.com/intent/post?text=${enc(text)}&url=${enc(url('x'))}` },
  ];
}
