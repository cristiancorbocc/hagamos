// Links para compartir en cada red (dueño, 11/12/2026). Solo lo público: texto corto y link con UTM por red.
import { SITE_URL } from '../config/site';

export type ShareNetwork = 'whatsapp' | 'facebook' | 'threads' | 'telegram' | 'x' | 'copy' | 'nativo';

/**
 * Tipo de página que se comparte (utm_campaign). Una sola lista para todo el sitio (MED-05, 12/12/2026): así GA4 puede
 * decir qué se comparte más (agenda, ideas, lugares…) y por qué canal.
 */
export type ShareCampaign =
  | 'agenda' | 'idea' | 'lugar' | 'escapada' | 'guia' | 'salida' | 'salida_armada' | 'votar' | 'finde' | 'test'
  | 'mapa' | 'lista' | 'barrio' | 'albus' | 'desafio-del-dia' | 'plan';

/** Canales que arman un link para compartir (utm_source). */
export type ShareSource = ShareNetwork | 'juego';

const YA_TIENE_UTM = /[?&]utm_source=/;

/**
 * Le agrega a un link ya armado la marca de compartir: utm_source = canal, utm_medium=share, utm_campaign = tipo de
 * página. Solo cambia lo que se manda, nunca el link canónico de la página. Si ya trae utm_source, queda como está.
 */
export function tagShareUrl(url: string, source: ShareSource, campaign: string): string {
  if (YA_TIENE_UTM.test(url)) return url;
  const hash = url.indexOf('#');
  const base = hash === -1 ? url : url.slice(0, hash);
  const tail = hash === -1 ? '' : url.slice(hash);
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}utm_source=${encodeURIComponent(source)}&utm_medium=share&utm_campaign=${encodeURIComponent(campaign)}${tail}`;
}

/** Link del sitio con la red de origen: así GA4 muestra cuántas visitas trae cada red. `path` puede traer ?consulta. */
export function withShareUtm(path: string, source: ShareSource, campaign: string): string {
  return tagShareUrl(`${SITE_URL}${path}`, source, campaign);
}

/** Todos los links del sitio dentro de un texto (mensaje de WhatsApp, "Mandar al grupo") quedan con la marca de compartir. */
export function tagShareText(text: string, source: ShareSource, campaign: string): string {
  const host = SITE_URL.replace(/^https?:\/\//, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(`https?://${host}[^\\s]*?(?=[.,:;)!?]*(?:\\s|$))`, 'g'), (u) => tagShareUrl(u, source, campaign));
}

/** wa.me con el mensaje armado: los links del sitio van con utm_source=whatsapp. Todo WhatsApp del sitio pasa por acá. */
export function whatsappHref(text: string, campaign: string): string {
  return `https://wa.me/?text=${encodeURIComponent(tagShareText(text, 'whatsapp', campaign))}`;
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
