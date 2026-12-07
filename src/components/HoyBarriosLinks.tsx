import { HOY_BARRIOS, hoyPath } from '../hoy/paths';
import { Link } from '../router';

/** Links a "Qué hacer hoy" en cada barrio (en /agenda/hoy; se baja aparte para no sumar peso a la agenda). */
export function HoyBarriosLinks() {
  return (
    <nav className="barrio-links" aria-labelledby="hoy-por-barrio">
      <h2 id="hoy-por-barrio" className="section-title">
        Qué hacer hoy, barrio por barrio
      </h2>
      <ul className="chip-row">
        {HOY_BARRIOS.map((b) => (
          <li key={b}>
            <Link to={hoyPath(b)} className="btn btn--chip">
              {b}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
