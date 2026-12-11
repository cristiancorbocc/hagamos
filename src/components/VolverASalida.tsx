import { abrirSalida } from '../salida/miSalida';
import { Link } from '../router';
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
      Tenés {stops.length} {stops.length === 1 ? 'guardada' : 'guardadas'}.{' '}
      <button type="button" className="link-button" onClick={abrirSalida} data-ev="salida_open" data-ev-label="volver">
        Armar la salida
      </button>{' '}
      ·{' '}
      <Link to="/guardadas" data-ev="salida_open" data-ev-label="ver_guardadas">
        Ver guardadas
      </Link>
    </p>
  );
}
