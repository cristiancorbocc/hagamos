import { fromIso } from '../events/importer';

const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

/**
 * Fecha tipo calendario arriba a la izquierda de la tarjeta (dueño, 07/12/2026): el día de la semana y el número
 * grandes, para escanear la lista de un vistazo. Decorativa: la fecha completa ya está escrita en la tarjeta.
 */
export function FechaCal({ iso, today }: { iso: string; today: string }) {
  return (
    <span className="cal-block" aria-hidden="true">
      <small>{iso === today ? 'HOY' : DIAS[fromIso(iso).getUTCDay()]}</small>
      <b>{Number(iso.slice(8, 10))}</b>
    </span>
  );
}
