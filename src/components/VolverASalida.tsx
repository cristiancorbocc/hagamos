import { abrirSalida } from '../salida/miSalida';
import { useMiSalida } from '../salida/useMiSalida';

/**
 * "Volver a tu salida" (dueño, 06/12/2026, recomendación 5): en la portada, quien vuelve con una salida armada la
 * retoma en un toque o empieza otra. Solo en el navegador (el HTML pre-armado no sabe qué guardó cada uno).
 */
export function VolverASalida() {
  const stops = useMiSalida();
  if (!stops.length) return null;
  return (
    <p className="hero-saved volver-salida">
      Tenés {stops.length} {stops.length === 1 ? 'plan' : 'planes'} en tu lista.{' '}
      <button type="button" className="link-button" onClick={abrirSalida} data-ev="salida_open" data-ev-label="volver">
        Mandarla por WhatsApp
      </button>
    </p>
  );
}
