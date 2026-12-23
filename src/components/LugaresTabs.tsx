import { Link } from '../router';

/** Lugares tiene dos vistas (UX-13, 23/12/2026): la lista y el mapa. El mapa dejó de ser pestaña del menú. */
export function LugaresTabs({ actual, mapa = '/mapa' }: { actual: 'lista' | 'mapa'; mapa?: string }) {
  return (
    <nav className="chip-row ideas-tabs" aria-label="Cómo ver los lugares">
      <Link to="/lugares" className="btn btn--chip" aria-current={actual === 'lista' ? 'page' : undefined} data-ev="nav" data-ev-id="lugares" data-ev-label="vista">
        Lista
      </Link>
      <Link to={mapa} className="btn btn--chip" aria-current={actual === 'mapa' ? 'page' : undefined} data-ev="nav" data-ev-id="mapa" data-ev-label="vista">
        Mapa
      </Link>
    </nav>
  );
}
