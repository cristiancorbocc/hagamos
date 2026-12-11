// "Mandar al grupo" (#18, aprobado 09/12/2026): el texto de WhatsApp con las 3 primeras ideas del finde y el link con UTM.
// Sale de la agenda verificada del día; sin precios ni horarios (regla de la casa). Máximo 3 ideas.
import { SITE_URL } from '../config/site';
import { filterEvents } from './agenda';
import type { FechaEspecial } from './fechas';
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

/** Hasta 3 ideas distintas: una por categoría si se puede, gratis primero. */
function elegirIdeas(list: readonly AgendaEvent[]): AgendaEvent[] {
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
  return elegidas;
}

/** Texto para el grupo: hasta 3 ideas distintas (una por categoría si se puede, gratis primero) y el link. null si no hay planes. */
export function mensajeFinde(events: readonly AgendaEvent[], today: string): string | null {
  const list = filterEvents(events, 'weekend', today);
  if (list.length === 0) return null;
  const lineas = elegirIdeas(list).map((e) => `• ${label(e)}`).join('\n');
  return `Che, ¿qué hacemos este finde? Mirá estas ideas:\n${lineas}\nMás planes: ${findeShareUrl()}`;
}

/** Link de una fecha especial (/agenda/<slug>) con UTM: la campaña es el slug (fin-de-ano, nochebuena…). */
export function fechaShareUrl(slug: string): string {
  const u = new URL(`${SITE_URL}/agenda/${slug}`);
  u.searchParams.set('utm_source', 'whatsapp');
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', slug);
  return u.toString();
}

/** "Che, ¿nos vemos el 31?" / "Che, ¿qué hacemos en Navidad?": cómo abre el mensaje de cada fecha. */
const PREGUNTA: Readonly<Record<string, string>> = { 'fin-de-ano': '¿nos vemos el 31?' };
const pregunta = (f: FechaEspecial) => PREGUNTA[f.slug] ?? `¿qué hacemos ${f.name.startsWith('el ') ? f.name : `en ${f.name}`}?`;

/** Igual que mensajeFinde, pero para una fecha especial: `date` es el día o "sáb..dom" (solo planes de esos días). null si no hay. */
export function mensajeFecha(events: readonly AgendaEvent[], today: string, fecha: FechaEspecial, date: string): string | null {
  const list = filterEvents(events, date, today);
  if (list.length === 0) return null;
  const lineas = elegirIdeas(list).map((e) => `• ${label(e)}`).join('\n');
  return `Che, ${pregunta(fecha)} Mirá estas ideas:\n${lineas}\nMás planes: ${fechaShareUrl(fecha.slug)}`;
}
