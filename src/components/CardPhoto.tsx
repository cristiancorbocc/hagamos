import { PHOTO_CREDITS_HREF } from '../photos/eventPhoto';

/**
 * Foto de borde a borde arriba de una tarjeta (o de un detalle), con su crédito. Tamaño fijo (no mueve la página)
 * y carga diferida salvo que sea la foto principal de la pantalla (`priority`).
 */
/** `alt`: qué muestra la foto (para lectores de pantalla y Google Imágenes). Vacío si solo acompaña un título que ya lo dice. */
export function CardPhoto({ src, illustrative = false, priority = false, alt = '', en = false }: { src: string; illustrative?: boolean; priority?: boolean; alt?: string; en?: boolean }) {
  return (
    <div className="card-photo">
      <img
        src={src}
        alt={alt}
        width={640}
        height={400}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...(priority ? { fetchPriority: 'high' as const } : {})}
      />
      <a className="photo-credit" href={PHOTO_CREDITS_HREF}>
        {en ? (illustrative ? 'Illustrative photo · ' : 'Photo: ') : illustrative ? 'Foto ilustrativa · ' : 'Foto: '}Wikimedia Commons
        <span className="visually-hidden">{en ? ' (see author and license)' : ' (ver autor y licencia)'}</span>
      </a>
    </div>
  );
}
