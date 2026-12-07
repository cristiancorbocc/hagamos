import { useSyncExternalStore } from 'react';
import { abiertoAhora, ahoraEnBA, esFeriado } from '../places/horarios';

// La hora cambia de minuto en minuto: el valor se mantiene estable dentro del minuto (lo pide useSyncExternalStore).
const minuto = () => Math.floor(Date.now() / 60000);
const sinCambios = () => () => {};

/**
 * “Abierto ahora” en una tarjeta de lugar (07/12/2026): solo si la fuente publicó el horario y ahora está abierto.
 * En el HTML pre-armado no sale (la hora es la del navegador): no hay desfase al hidratar.
 */
export function AbiertoAhora({ id }: { id: string }) {
  const m = useSyncExternalStore(sinCambios, minuto, () => 0);
  if (!m) return null;
  const now = new Date(m * 60000);
  if (abiertoAhora(id, now, esFeriado(ahoraEnBA(now).fecha)) !== true) return null;
  return <span className="badge badge--open">Abierto ahora</span>;
}
