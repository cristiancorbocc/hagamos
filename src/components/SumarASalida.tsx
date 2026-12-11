import { sameStop, toggleStop, type StopKind } from '../salida/miSalida';
import { useMiSalida } from '../salida/useMiSalida';
import { useAnnounce } from '../state/AppState';

/**
 * "Guardar" (dueño, 06/12/2026; una sola lista con Guardadas desde el 11/12/2026): lugares, actividades y escapadas
 * guardados en este navegador, sin registrarse. Tocado otra vez, lo saca. De ahí sale la salida armada (las primeras 5).
 * El nombre del evento de medición sigue siendo salida_toggle para no cortar el historial.
 */
export function SumarASalida({ kind, id, title, small = false }: { kind: StopKind; id: string; title: string; small?: boolean }) {
  const stops = useMiSalida();
  const announce = useAnnounce();
  const inside = stops.some((s) => sameStop(s, { k: kind, id }));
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
        if (r === 'sumada') announce(`Guardaste “${title}” (${stops.length + 1} en tus guardadas).`);
        else if (r === 'quitada') announce(`Sacaste “${title}” de tus guardadas.`);
        else announce('Tu navegador no nos deja guardar (¿modo incógnito?).');
      }}
    >
      {inside ? 'Guardado' : 'Guardar'}
      <span className="visually-hidden">: {title}</span>
    </button>
  );
}
