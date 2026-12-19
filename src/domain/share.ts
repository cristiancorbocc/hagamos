// Compartir una idea: Web Share API → portapapeles → texto manual.
// El contenido compartido es solo la idea pública: nada de preferencias, historial ni IDs persistentes.

import type { Mission } from './types';
import { whatsappHref } from './shareLinks';

export interface ShareData {
  title: string;
  text: string;
  url: string;
}

export type ShareOutcome = 'shared' | 'copied' | 'manual' | 'cancelled';

export function ideaPath(id: string): string {
  return `/idea/${encodeURIComponent(id)}`;
}

export function buildShareData(m: Pick<Mission, 'id' | 'title' | 'hook'>, origin: string): ShareData {
  const url = `${origin.replace(/\/$/, '')}${ideaPath(m.id)}`;
  return {
    title: `Che, hagamos: ${m.title}`,
    text: `${m.title}. ${m.hook}`,
    url,
  };
}

export function shareText(data: ShareData): string {
  return `${data.text}\n${data.url}`;
}

/** Enlace a WhatsApp con el mensaje armado. Solo la idea pública; WhatsApp elige el destinatario. */
export function whatsappUrl(data: ShareData): string {
  const message = `Che, ¿hagamos esto? ${data.text}\n${data.url}`;
  return whatsappHref(message, 'idea');
}

interface ShareCapableNavigator {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: ShareData) => boolean;
  clipboard?: { writeText?: (text: string) => Promise<void> };
}

export async function shareIdea(
  data: ShareData,
  nav: ShareCapableNavigator | undefined = typeof navigator === 'undefined'
    ? undefined
    : (navigator as unknown as ShareCapableNavigator),
): Promise<ShareOutcome> {
  if (nav?.share && (!nav.canShare || nav.canShare(data))) {
    try {
      await nav.share(data);
      return 'shared';
    } catch (error) {
      if ((error as { name?: unknown } | null)?.name === 'AbortError') return 'cancelled';
      // Otro error: seguimos con el fallback.
    }
  }
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(shareText(data));
      return 'copied';
    } catch {
      // Permiso denegado o contexto inseguro: fallback manual.
    }
  }
  return 'manual';
}
