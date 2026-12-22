import { barrioSlug } from '../events/zones';
import { HomeDestacados, destacadosDeHoy } from '../pages/HomeDestacados';
import { Link } from '../router';

/** Los barrios con más lugares en la guía (22/12/2026). No son "los más buscados": todavía no hay datos para decirlo. */
export const BARRIOS_CON_MAS_LUGARES = ['Palermo', 'San Nicolás', 'Recoleta', 'Villa Crespo', 'San Telmo', 'Retiro', 'Belgrano', 'Monserrat'] as const;

/**
 * Nadie se queda sin salida (auditoría UX-10, 22/12/2026): una búsqueda sin resultados y la página de error muestran
 * los tres de hoy y los barrios con más para hacer.
 */
export function PlanesDeRescate({ today, donde }: { today: string; donde: 'buscar' | '404' }) {
  return (
    <>
      <HomeDestacados today={today} lista={destacadosDeHoy(today)} />
      <section className="detail-section" aria-labelledby="rescate-barrios">
        <h2 id="rescate-barrios" className="section-title">
          Qué hacer por barrio
        </h2>
        <div className="when-links">
          {BARRIOS_CON_MAS_LUGARES.map((b) => (
            <Link key={b} to={`/barrios/${barrioSlug(b)}`} className="btn btn--chip" data-ev="explore" data-ev-id="barrio-rescate" data-ev-label={donde}>
              {b}
            </Link>
          ))}
          <Link to="/agenda" className="btn btn--chip" data-ev="explore" data-ev-id="agenda-rescate" data-ev-label={donde}>
            Toda la agenda
          </Link>
        </div>
      </section>
    </>
  );
}
