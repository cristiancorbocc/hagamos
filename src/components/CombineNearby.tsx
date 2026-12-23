import { nearbyCombos, type LatLng } from '../places/nearby';
import { PlaceCard } from './PlaceCard';

/** "Combinar con algo cerca": 1 o 2 lugares a menos de 15 minutos a pie, para armar la salida completa. */
export function CombineNearby({ from, excludeId, name }: { from: LatLng | null; excludeId?: string | readonly (string | undefined)[]; name: string }) {
  const combos = from ? nearbyCombos(from, { excludeId }) : [];
  if (combos.length === 0) return null;
  return (
    <section className="detail-section" aria-labelledby="combinar">
      <h2 id="combinar">Combinar con algo cerca</h2>
      <p>
        Para hacer más que una cosa: {combos.length === 1 ? 'este lugar queda' : 'estos lugares quedan'} a menos de 15 minutos a pie de {name}.
      </p>
      <ul className="card-list">
        {combos.map((c) => (
          <li key={c.place.id}>
            <PlaceCard place={c.place} why={`A unos ${c.minutes} min a pie. ${c.place.why}`} />
          </li>
        ))}
      </ul>
      <p className="agenda-source">Tiempo a pie aproximado, calculado con la distancia: confirmalo en “Cómo llegar”.</p>
    </section>
  );
}
