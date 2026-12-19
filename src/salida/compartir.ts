// Texto para mandar una salida armada por WhatsApp: las paradas en orden y el link con el recorrido.
import { salidaArmadaShareUrl, SALIDA_MAX } from './miSalida';
import type { ResolvedStop } from './resolve';
import { formatLongDay } from '../events/agenda';

export function salidaWhatsappText(stops: readonly ResolvedStop[], siteUrl: string, intro = 'Che, armé esta salida:'): string {
  const lista = stops
    .slice(0, SALIDA_MAX)
    .map((s, i) => `${i + 1}. ${s.title} (${s.where})`)
    .join('\n');
  return `${intro}\n${lista}\nMirala con el recorrido a pie: ${salidaArmadaShareUrl(
    stops.map((s) => s.stop),
    siteUrl,
  )}`;
}

/** Cuántos planes entran en el mensaje de "Mi lista" (cada uno lleva su link: más de 12 ya no se lee en el chat). */
export const LISTA_WHATSAPP_MAX = 12;

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * "Mi lista" para WhatsApp (dueño, 15/12/2026): agrupada por día con la fecha a la vista ("Viernes 19 de diciembre"),
 * después lo que dura varios días y al final lo que se puede hacer cuando quieran (lugares y escapadas). Cada plan con el
 * link limpio a su ficha. Sin horarios ni precios: a lo sumo "GRATIS", y la nota de confirmar en la fuente.
 */
export function listaWhatsappText(stops: readonly ResolvedStop[], siteUrl: string, formatDia: (iso: string) => string = formatLongDay): string {
  const lista = stops.slice(0, LISTA_WHATSAPP_MAX);
  const porDia = new Map<string, ResolvedStop[]>();
  const varios: ResolvedStop[] = [];
  const cuandoQuieran: ResolvedStop[] = [];
  for (const s of lista) {
    if (s.day) porDia.set(s.day, [...(porDia.get(s.day) ?? []), s]);
    else if (s.stop.k === 'evento') varios.push(s);
    else cuandoQuieran.push(s);
  }
  const grupos: [string, ResolvedStop[]][] = [
    ...[...porDia.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([d, xs]): [string, ResolvedStop[]] => [capitalizar(formatDia(d)), xs]),
    ['Varios días', varios],
    ['Cuando quieran', cuandoQuieran],
  ];
  let n = 0;
  const bloques = grupos
    .filter(([, xs]) => xs.length > 0)
    .map(([titulo, xs]) => {
      const items = xs.map((s) => {
        n += 1;
        const datos = [s.title, s.where, s.day ? null : s.stop.k === 'evento' ? s.dates : null, s.free ? 'GRATIS' : null].filter(Boolean).join(' · ');
        return `${n}. ${datos}\n${siteUrl}${s.path}`;
      });
      return `*${titulo}*\n${items.join('\n')}`;
    });
  return `Che, armé esta lista en Che, hagamos 👇\n\n${bloques.join('\n\n')}\n\nHorarios y entradas, en cada link: confirmalos en la fuente.`;
}
