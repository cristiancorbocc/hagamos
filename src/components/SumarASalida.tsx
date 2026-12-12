import { sameStop, toggleStop, type StopKind } from '../salida/miSalida';
import { useMiSalida } from '../salida/useMiSalida';
import { useAnnounce } from '../state/AppState';

/**
 * "Guardar" (dueño, 06/12/2026; una sola lista con Guardadas desde el 11/12/2026): lugares, actividades y escapadas
 * guardados en este navegador, sin registrarse. Tocado otra vez, lo saca. De ahí sale la salida armada (las primeras 5).
 * El nombre del evento de medición sigue siendo salida_toggle para no cortar el historial.
 */
export function SumarASalida({ kind, id, title, small = false, icon = false }: { kind: StopKind; id: string; title: string; small?: boolean; icon?: boolean }) {
  const stops = useMiSalida();
  const announce = useAnnounce();
  const inside = stops.some((s) => sameStop(s, { k: kind, id }));
  return (
    <button
      type="button"
      className={icon ? 'icon-btn' : `btn btn--quiet sumar-salida${small ? ' btn--small' : ''}`}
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
      {/* Ícono de guardar (tarjetas, 11/12/2026): el mismo de la agenda, relleno cuando ya está guardado. */}
      {icon && (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={inside ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M6 3h12v18l-6-4-6 4z" />
        </svg>
      )}
      <span className={icon ? 'visually-hidden' : undefined}>{inside ? 'Guardado' : 'Guardar'}</span>
      <span className="visually-hidden">: {title}</span>
    </button>
  );
}
