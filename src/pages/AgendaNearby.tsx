import { PlaceCard } from '../components/PlaceCard';
import type { Zone } from '../events/zones';
import { PLACES_PATH, placesIn } from '../places/places';
import { Link } from '../router';

// `evitar`: fichas de las salas que ya están en la lista de arriba (misma foto, y el lugar ya se ve).
/** Lugares para ir cuando quieras en la zona o el barrio elegidos (si el barrio no tiene, los de su zona). Se carga aparte. */
export function AgendaNearby({ zone, barrio, label, evitar = [] }: { zone: Zone; barrio: string | null; label: string; evitar?: ReadonlyArray<string | undefined> }) {
  const inBarrio = barrio ? placesIn({ barrio }) : [];
  const inZone = placesIn({ zone }).filter((p) => !inBarrio.includes(p));
  const list = [...inBarrio, ...inZone].filter((p) => !evitar.includes(p.id)).slice(0, 3);
  if (list.length === 0) return null;
  return (
    <section className="agenda-section places-nearby" aria-labelledby="places-nearby">
      <div className="section-head">
        <h2 id="places-nearby" className="section-title">
          Lugares para ir en {label}
        </h2>
        <Link to={PLACES_PATH} className="section-link">
          Ver todos los lugares
        </Link>
      </div>
      <ul className="card-list">
        {list.map((p) => (
          <li key={p.id}>
            <PlaceCard place={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
