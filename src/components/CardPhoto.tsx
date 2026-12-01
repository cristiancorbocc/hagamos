import { PHOTO_CREDITS_HREF } from '../photos/eventPhoto';

/**
 * Foto de borde a borde arriba de una tarjeta (o de un detalle), con su crédito. Tamaño fijo (no mueve la página)
 * y carga diferida salvo que sea la foto principal de la pantalla (`priority`).
 */
export function CardPhoto({ src, illustrative = false, priority = false }: { src: string; illustrative?: boolean; priority?: boolean }) {
  return (
    <div className="card-photo">
      <img
        src={src}
        alt=""
        width={640}
        height={400}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...(priority ? { fetchPriority: 'high' as const } : {})}
      />
      <a className="photo-credit" href={PHOTO_CREDITS_HREF}>
        {illustrative ? 'Foto ilustrativa · ' : 'Foto: '}Wikimedia Commons
        <span className="visually-hidden"> (ver autor y licencia)</span>
      </a>
    </div>
  );
}
