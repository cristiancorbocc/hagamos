// Textos del plan de "Armá tu salida" (18/12/2026): cuándo, en palabras, y el mensaje para el grupo de WhatsApp.
// Formato de whatsapp-share-optimizer: corto, voseo, un solo emoji, sin precios ni horarios (se ven en el link, con su
// fuente) y el link al final, solo, para que WhatsApp arme la vista previa.
import { addDays } from '../events/importer';
import { FRANJA_LABEL, type Momento, type Plan } from './plan';
import type { ResolvedStop } from './resolve';

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** "hoy a la noche", "mañana a la tarde", "el sábado a la noche". */
export function cuandoFrase(day: string, today: string, momento: Momento): string {
  const franja = momento === 'tarde' ? 'a la tarde' : 'a la noche';
  if (day === today) return `hoy ${franja}`;
  if (day === addDays(today, 1)) return `mañana ${franja}`;
  return `el ${DIAS[new Date(`${day}T12:00:00Z`).getUTCDay()]} ${franja}`;
}

/** Minutos a pie entre pasos, en total; null si algún tramo no se puede calcular o no es caminable. */
export function totalAPie(minutos: readonly (number | null)[], limite: number): number | null {
  if (!minutos.length || minutos.some((m) => m === null || m > limite)) return null;
  return minutos.reduce<number>((n, m) => n + (m ?? 0), 0);
}

/** El plan para el grupo: un paso por línea, la caminata total si la hay, la nota de la fuente y el link. */
export function planWhatsappText(plan: Plan, pasos: readonly ResolvedStop[], cuando: string, url: string, aPie: number | null): string {
  const lineas = plan.pasos.map((p, i) => {
    const r = pasos[i];
    return r ? `${FRANJA_LABEL[p.franja]}: ${r.title} (${r.where})` : null;
  });
  const caminata = aPie !== null ? `Todo cerca: unos ${aPie} min a pie entre una cosa y otra.` : null;
  return [`Che, ¿hagamos esto ${cuando}? 👇`, ...lineas, caminata, 'Horarios y entradas: confirmalos en la fuente.', url].filter(Boolean).join('\n');
}

/** Las opciones para que el grupo elija: el plan principal de cada una, con su link (cada link abre el plan entero). */
export function opcionesWhatsappText(opciones: ReadonlyArray<{ title: string; where: string; url: string }>, cuando: string): string {
  const items = opciones.map((o, i) => `${i + 1}. ${o.title} (${o.where})\n${o.url}`);
  return [`Che, ¿cuál hacemos ${cuando}? Cada link es un plan entero, todo cerca 👇`, ...items].join('\n');
}
