import { placaTone, placaVariant } from '../photos/placa';

/**
 * En lugar de foto, una placa con los colores de la marca: el tipo de salida grande y el barrio. Ocupa lo mismo que
 * una foto (no mueve la página) y es decorativa: el título y el barrio ya están escritos en la tarjeta. `seed` (el id)
 * elige una de tres composiciones, así dos placas del mismo tipo seguidas no se ven iguales.
 */
export function BrandPlaca({ kind, where, seed = '' }: { kind: string; where?: string; seed?: string }) {
  return (
    <div className={`card-photo brand-placa brand-placa--${placaTone(kind)} brand-placa--v${placaVariant(seed)}`} aria-hidden="true">
      <span className="brand-placa__kind">{kind}</span>
      {where && <span className="brand-placa__where">{where}</span>}
    </div>
  );
}
