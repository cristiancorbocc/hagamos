import { PHOTO_CREDITS_HREF } from '../photos/eventPhoto';

/**
 * Foto de borde a borde arriba de una tarjeta (o de un detalle), con su crédito. Tamaño fijo (no mueve la página)
 * y carga diferida salvo que sea la foto principal de la pantalla (`priority`).
 */
/** `alt`: qué muestra la foto (para lectores de pantalla y Google Imágenes). Vacío si solo acompaña un título que ya lo dice. */
export function CardPhoto({ src, illustrative = false, priority = false, alt = '', en = false, credito }: { src: string; illustrative?: boolean; priority?: boolean; alt?: string; en?: boolean; credito?: string }) {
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
      {/* Foto de referencia (no es el lugar exacto): se avisa siempre a la vista (dueño, 05/12/2026). */}
      {illustrative && (
        <b className="ilustrativa" aria-hidden="true">
          {en ? 'Illustrative photo' : 'Foto ilustrativa'}
        </b>
      )}
      {/* Imagen del organizador (dueño, 08/12/2026): se le acredita a él, no a Commons. */}
      {credito ? (
        <span className="photo-credit" title={credito}>
          <span aria-hidden="true">©</span>
          <span className="visually-hidden">{credito}</span>
        </span>
      ) : (
      /* Crédito casi imperceptible (dueño, 04/12/2026): un © chico que lleva a autor y licencia de cada foto. En inglés
         avisa que la página de créditos está en castellano (PRO-04). */
      <a
        className="photo-credit"
        href={PHOTO_CREDITS_HREF}
        hrefLang={en ? 'es' : undefined}
        title={en ? (illustrative ? 'Illustrative photo · Wikimedia Commons' : 'Photo: Wikimedia Commons') : illustrative ? 'Foto ilustrativa · Wikimedia Commons' : 'Foto: Wikimedia Commons'}
      >
        <span aria-hidden="true">©</span>
        <span className="visually-hidden">
          {en ? (illustrative ? 'Illustrative photo' : 'Photo') : illustrative ? 'Foto ilustrativa' : 'Foto'}: Wikimedia Commons{en ? ' (author and license, page in Spanish)' : ' (ver autor y licencia)'}
        </span>
      </a>
      )}
    </div>
  );
}
