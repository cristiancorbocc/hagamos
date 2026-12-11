// "Mandar al grupo" (#18, aprobado 09/12/2026): el texto de WhatsApp con las 3 primeras ideas del finde y el link con UTM.
// Sale de la agenda verificada del día; sin precios ni horarios (regla de la casa). Máximo 3 ideas.
import { SITE_URL } from '../config/site';
import { filterEvents } from './agenda';
import type { AgendaEvent } from './importer';
import { label } from './landingSummary';

export const FINDE_PATH = '/agenda/este-finde';

export function findeShareUrl(): string {
  const u = new URL(`${SITE_URL}${FINDE_PATH}`);
  u.searchParams.set('utm_source', 'whatsapp');
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', 'finde');
  return u.toString();
}

/** Texto para el grupo: hasta 3 ideas distintas (una por categoría si se puede, gratis primero) y el link. null si no hay planes. */
export function mensajeFinde(events: readonly AgendaEvent[], today: string): string | null {
  const list = filterEvents(events, 'weekend', today);
  if (list.length === 0) return null;
  const orden = [...list.filter((e) => e.free === true), ...list.filter((e) => e.free !== true)];
  const elegidas: AgendaEvent[] = [];
  const cats = new Set<string>();
  for (const e of orden) {
    if (elegidas.length === 3) break;
    if (cats.has(String(e.category))) continue;
    cats.add(String(e.category));
    elegidas.push(e);
  }
  for (const e of orden) {
    if (elegidas.length === 3) break;
    if (!elegidas.includes(e)) elegidas.push(e);
  }
  const lineas = elegidas.map((e) => `• ${label(e)}`).join('\n');
  return `Che, ¿qué hacemos este finde? Mirá estas ideas:\n${lineas}\nMás planes: ${findeShareUrl()}`;
}
