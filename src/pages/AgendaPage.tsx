import { useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import {
  AGENDA_EVENTS,
  filterEvents,
  formatDates,
  formatDay,
  lastUpdated,
  mapsUrl,
  type AgendaFilter,
} from '../events/agenda';
import { SOURCE_LICENSE, SOURCE_NAME, SOURCE_URL, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { Link } from '../router';

const FILTERS: Array<{ value: AgendaFilter; label: string }> = [
  { value: 'today', label: 'Hoy' },
  { value: 'weekend', label: 'Este finde' },
  { value: 'week', label: 'Próximos 7 días' },
  { value: 'all', label: 'Todo' },
];

export function AgendaPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const [filter, setFilter] = useState<AgendaFilter>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const today = todayInBuenosAires(now ?? new Date());
  const visible = filterEvents(events, filter, today, onlyFree);
  const updated = lastUpdated(events);

  return (
    <div className="agenda">
      <PageHeading title="Agenda en Buenos Aires" />
      <p className="lead lead--small">
        Actividades oficiales de la Ciudad para los próximos 90 días. Se actualiza sola cada lunes.
      </p>

      {events.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">Todavía no hay actividades vigentes para mostrar.</p>
          <p>
            La fuente oficial todavía no publicó la agenda de esta semana. La revisamos
            automáticamente cada lunes; mientras tanto, pueden buscar una idea.
          </p>
          <Link to="/ideas" className="btn btn--primary">
            Buscar una idea
          </Link>
        </div>
      ) : (
        <>
          <div className="quick-audience" role="group" aria-label="¿Cuándo?">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                className="btn btn--chip"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              className="btn btn--chip"
              aria-pressed={onlyFree}
              onClick={() => setOnlyFree(!onlyFree)}
            >
              Solo gratis
            </button>
          </div>

          <p className="results-summary" role="status">
            {visible.length === 1 ? '1 actividad' : `${visible.length} actividades`}
          </p>

          {visible.length === 0 ? (
            <p className="notice notice--info">
              No hay actividades para ese momento{onlyFree ? ' que sean gratis' : ''}. Prueben con “Todo”.
            </p>
          ) : (
            <ul className="card-list">
              {visible.map((e) => (
                <li key={e.id}>
                  <article className="card event-card" aria-labelledby={`ev-${e.id}`}>
                    <div className="card-top">
                      <span className="badge badge--category">{e.category}</span>
                      {e.free === true && <span className="badge badge--free">Gratis</span>}
                    </div>
                    <h2 id={`ev-${e.id}`} className="card-title">
                      {e.title}
                    </h2>
                    <p className="event-when">
                      <strong>{formatDates(e)}</strong>
                    </p>
                    <p className="event-schedule">Días y horarios según la fuente: {e.schedule}</p>
                    {(e.venue || e.barrio) && (
                      <p className="event-where">{[e.venue, e.address, e.barrio].filter(Boolean).join(' · ')}</p>
                    )}
                    {e.description && <p className="card-hook">{e.description}</p>}
                    <div className="card-actions">
                      <a className="btn btn--secondary" href={mapsUrl(e)} target="_blank" rel="noopener noreferrer">
                        Cómo llegar<span className="visually-hidden">: {e.title} (se abre en otra pestaña)</span>
                      </a>
                      <a className="btn btn--quiet" href={e.sourceUrl} target="_blank" rel="noopener noreferrer">
                        Ver en la fuente<span className="visually-hidden">: {e.title} (se abre en otra pestaña)</span>
                      </a>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <p className="agenda-source">
        Fuente: <a href={SOURCE_URL}>{SOURCE_NAME}</a>, licencia {SOURCE_LICENSE}.
        {updated ? ` Actualizado el ${formatDay(updated)}.` : ''} Confirmen días, horarios y precios en
        la fuente antes de ir.
      </p>
    </div>
  );
}
