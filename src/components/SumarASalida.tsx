import { SALIDA_MAX, sameStop, toggleStop, type StopKind } from '../salida/miSalida';
import { useMiSalida } from '../salida/useMiSalida';
import { useAnnounce } from '../state/AppState';

/**
 * "+ Sumar a mi salida" (dueño, 06/12/2026): arma un plan de hasta 5 paradas en este navegador, sin registrarse.
 * Tocado otra vez, la saca. Con 5 paradas avisa y no suma más.
 */
export function SumarASalida({ kind, id, title, small = false }: { kind: StopKind; id: string; title: string; small?: boolean }) {
  const stops = useMiSalida();
  const announce = useAnnounce();
  const inside = stops.some((s) => sameStop(s, { k: kind, id }));
  const full = !inside && stops.length >= SALIDA_MAX;
  return (
    <button
      type="button"
      className={`btn btn--quiet sumar-salida${small ? ' btn--small' : ''}`}
      aria-pressed={inside}
      data-ev="salida_toggle"
      data-ev-type={kind}
      data-ev-id={id}
      data-ev-label={inside ? 'quitar' : 'sumar'}
      onClick={() => {
        const r = toggleStop({ k: kind, id });
        if (r === 'sumada') announce(`Sumaste “${title}” a tu salida (${stops.length + 1} de ${SALIDA_MAX}).`);
        else if (r === 'quitada') announce(`Sacaste “${title}” de tu salida.`);
        else if (r === 'llena') announce(`Tu salida ya tiene ${SALIDA_MAX} paradas: sacá una para sumar otra.`);
        else announce('Tu navegador no nos deja guardar la salida (¿modo incógnito?).');
      }}
    >
      {inside ? 'En tu salida' : full ? 'Salida completa' : '+ Sumar a mi salida'}
      <span className="visually-hidden">: {title}</span>
    </button>
  );
}
