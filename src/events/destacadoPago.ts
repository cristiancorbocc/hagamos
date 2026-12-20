// "Destacar mi evento" (dueño, 20/12/2026): versión paga y marcada de "Publicá tu evento". Publicar sigue siendo gratis.
// Un plan con `destacado: { hasta }` vigente (hoy <= hasta) lleva la marca «Destacado» y sube al principio de la lista
// del día, del finde o de cualquier landing de la agenda. Como mucho 3 por lista, sin repetir y sin tocar el orden del
// resto. No es el "Destacado de hoy" editorial de destacados.ts: ese lo elige el sitio por interés; este se paga y se marca.
import type { AgendaEvent } from './importer';

/** Cuántos destacados pagos suben como máximo en una misma lista. */
export const MAX_DESTACADOS_PAGOS = 3;
/** Texto visible de la marca (mismo criterio que "Patrocinado" en src/monetizacion: siempre rotulado). */
export const ETIQUETA_DESTACADO = 'Destacado';
export const ARIA_DESTACADO = 'Destacado: plan destacado por la organización, contenido pago';

/** true mientras hoy (AAAA-MM-DD, hora de Buenos Aires) no pasó `destacado.hasta`. Vencido, el plan es uno más. */
export function estaDestacado(e: Pick<AgendaEvent, 'destacado'>, today: string): boolean {
  const hasta = e.destacado?.hasta;
  return typeof hasta === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(hasta) && today <= hasta;
}

/**
 * Sube los destacados vigentes al principio (en el orden en que ya venían, máx. 3, sin repetir). El resto conserva su
 * orden. Lo que pasa del tope queda en su lugar, sin marca de subida (la tarjeta sí conserva su etiqueta).
 */
export function subirDestacados<T extends Pick<AgendaEvent, 'id' | 'destacado'>>(lista: readonly T[], today: string, max = MAX_DESTACADOS_PAGOS): T[] {
  const arriba: T[] = [];
  const vistos = new Set<string>();
  for (const e of lista) {
    if (arriba.length >= max) break;
    if (vistos.has(e.id) || !estaDestacado(e, today)) continue;
    vistos.add(e.id);
    arriba.push(e);
  }
  if (arriba.length === 0) return [...lista];
  return [...arriba, ...lista.filter((e) => !arriba.includes(e))];
}
