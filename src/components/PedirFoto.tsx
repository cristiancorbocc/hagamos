import { Link } from '../router';

/** Página para fotógrafos: qué fotos buscamos y cómo mandarlas. */
export const FOTOS_PATH = '/fotosbuenosaires';

/**
 * Pedido de foto donde falta una propia (dueño, 05/12/2026): en las fichas con placa de marca o con foto ilustrativa,
 * una línea que invita a mandar la foto de ese lugar. Así la convocatoria aparece donde sirve, sin sumar secciones.
 */
export function PedirFoto({ nombre }: { nombre: string }) {
  return (
    <p className="photo-note pedir-foto">
      ¿Tenés una foto de {nombre}? <strong>
        <Link to={FOTOS_PATH}>Mandala y sale con tu nombre</Link>
      </strong>.
    </p>
  );
}
