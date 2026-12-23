import './PlanesPorHora.css';
import { Link } from '../router';
import { agendaPath, displayTitle } from '../events/agenda';
import { planesPorHora, type PlanConHora } from '../events/finDeAno';
import type { AgendaEvent } from '../events/importer';

/** Cuántos planes de cada tramo se ven sin tocar nada: la lista entera en el celular tapaba la agenda. */
const A_LA_VISTA = 5;

function Fila({ plan }: { plan: PlanConHora }) {
  const { event: e, hora, deNoche } = plan;
  const titulo = displayTitle(e.title);
  const lugar = [e.venue && !titulo.toLowerCase().includes(e.venue.toLowerCase()) ? e.venue : '', e.barrio ?? ''].filter(Boolean).join(' · ');
  return (
    <li>
      <Link to={agendaPath(e.id)} data-ev="explore" data-ev-id={e.id} data-ev-label="por-hora">
        {hora ? <time className="por-hora-hora" dateTime={hora}>{hora}</time> : deNoche && <span className="por-hora-hora">Noche</span>}
        <span>
          <strong>{titulo}</strong>
          {lugar && <span className="por-hora-lugar">{lugar}</span>}
        </span>
      </Link>
    </li>
  );
}

/** La noche del 31 por hora: hora, plan y barrio, antes de los filtros (SA-01, 23/12/2026). */
export function PlanesPorHora({ events, day, today }: { events: readonly AgendaEvent[]; day: string; today: string }) {
  const tramos = planesPorHora(events, day, today);
  if (tramos.length === 0) return null;
  return (
    <section className="por-hora" aria-labelledby="por-hora-title">
      <h2 id="por-hora-title">El 31 de diciembre, hora por hora</h2>
      {tramos.map((t) => {
        const visibles = t.id === 'sin-hora' ? 0 : t.planes.length <= A_LA_VISTA + 1 ? t.planes.length : A_LA_VISTA;
        const resto = t.planes.slice(visibles);
        return (
          <div key={t.id}>
            <h3>{t.titulo}</h3>
            {visibles > 0 && <ul>{t.planes.slice(0, visibles).map((p) => <Fila key={p.event.id} plan={p} />)}</ul>}
            {resto.length > 0 && (
              <details>
                <summary>{visibles > 0 ? `Ver ${resto.length} más` : `Ver ${resto.length === 1 ? 'el plan' : `los ${resto.length} planes`}`}</summary>
                <ul>{resto.map((p) => <Fila key={p.event.id} plan={p} />)}</ul>
              </details>
            )}
          </div>
        );
      })}
    </section>
  );
}
