import { useMiSalida } from '../salida/useMiSalida';
import { useAnnounce } from '../state/AppState';
import { abrirSalida, LISTA_PRIMERA_VEZ, primeraVezEnLista, sameStop, toggleStop, type StopKind } from '../salida/miSalida';
import { LISTA_AYUDA, ListaBotonContenido, listaClase } from './ListaBotonContenido';

/**
 * "Agregar a mi lista" (antes "Guardar"; dueño, 06/12, 11/12 y 15/12/2026): lugares, actividades y escapadas en una sola
 * lista para compartir, guardada en este navegador, sin registrarse. Tocado otra vez, lo saca. De ahí sale la salida armada (las primeras 5).
 * El nombre del evento de medición sigue siendo salida_toggle para no cortar el historial.
 */
export function SumarASalida({ kind, id, title, small = false, icon = false }: { kind: StopKind; id: string; title: string; small?: boolean; icon?: boolean }) {
  const stops = useMiSalida();
  const announce = useAnnounce();
  const inside = stops.some((s) => sameStop(s, { k: kind, id }));
  return (
    <button
      type="button"
      className={listaClase(icon, small, inside)}
      title={LISTA_AYUDA}
      aria-pressed={inside}
      data-ev="salida_toggle"
      data-ev-type={kind}
      data-ev-id={id}
      data-ev-label={inside ? 'quitar' : 'sumar'}
      onClick={() => {
        const r = toggleStop({ k: kind, id });
        if (r === 'sumada' && primeraVezEnLista()) announce(LISTA_PRIMERA_VEZ, { label: 'Ver mi lista', run: abrirSalida });
        else if (r === 'sumada') announce(`Sumaste “${title}” a tu lista (${stops.length + 1}).`);
        else if (r === 'quitada') announce(`Sacaste “${title}” de tu lista.`);
        else announce('Tu navegador no nos deja guardar (¿modo incógnito?).');
      }}
    >
      <ListaBotonContenido inside={inside} icon={icon} title={title} />
    </button>
  );
}
