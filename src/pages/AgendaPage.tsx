import { useState } from 'react';
import { EventActions } from '../components/EventActions';
import { PageHeading } from '../components/PageHeading';
import {
  AGENDA_EVENTS,
  agendaPath,
  defaultFilter,
  displayTitle,
  filterEvents,
  formatDates,
  formatDay,
  lastUpdated,
  sortByNext,
  type AgendaFilter,
} from '../events/agenda';
import { SOURCE_LICENSE, SOURCE_NAME, SOURCE_URL, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { ZONES, zoneOf, type Zone } from '../events/zones';
import { Link } from '../router';

const FILTERS: Array<{ value: AgendaFilter; label: string }> = [
  { value: 'today', label: 'Hoy' },
  { value: 'weekend', label: 'Este finde' },
  { value: 'week', label: 'Próximos 7 días' },
  { value: 'all', label: 'Todo' },
];

const EMPTY_LABEL: Record<AgendaFilter, string> = {
  today: 'para hoy',
  weekend: 'para este finde',
  week: 'para los próximos 7 días',
  all: 'por ahora',
};

export function AgendaPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  // Arranca en “Hoy” si hay algo hoy (responde “¿qué hacemos hoy?” sin tocar nada).
  const [filter, setFilter] = useState<AgendaFilter>(() => defaultFilter(events, today));
  const [onlyFree, setOnlyFree] = useState(false);
  const [category, setCategory] = useState<string>('all');
  const [zone, setZone] = useState<Zone | 'all'>('all');

  const categories = [...new Set(events.map((e) => e.category))].sort((a, b) => a.localeCompare(b, 'es'));
  const zones = ZONES.filter((z) => events.some((e) => zoneOf(e) === z));
  const visible = sortByNext(
    filterEvents(events, filter, today, onlyFree).filter(
      (e) => (category === 'all' || e.category === category) && (zone === 'all' || zoneOf(e) === zone),
    ),
    today,
  );
  const sourceNames = [...new Set(events.map((e) => `${e.sourceName} (${e.sourceLicense})`))];
  const updated = lastUpdated(events);
  const narrowed = onlyFree || category !== 'all' || zone !== 'all';

  return (
    <div className="agenda">
      <PageHeading title="Agenda en Buenos Aires" />
      <p className="lead lead--small">
        Teatro, música, cine, ferias y más en la ciudad, para los próximos 90 días. Se actualiza sola cada lunes.
      </p>

      {events.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">Todavía no hay actividades vigentes para mostrar.</p>
          <p>
            Las fuentes todavía no publicaron actividades vigentes. Las revisamos automáticamente cada lunes;
            mientras tanto, buscá un plan.
          </p>
          <Link to="/ideas" className="btn btn--primary">
            Buscar un plan
          </Link>
        </div>
      ) : (
        <>
          <div className="quick-audience chip-row" role="group" aria-label="¿Cuándo?">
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
            <button type="button" className="btn btn--chip" aria-pressed={onlyFree} onClick={() => setOnlyFree(!onlyFree)}>
              Solo gratis
            </button>
          </div>

          {zones.length > 1 && (
            <div className="quick-audience chip-row" role="group" aria-label="Zona">
              {(['all', ...zones] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  className="btn btn--chip"
                  aria-pressed={zone === z}
                  onClick={() => setZone(z)}
                >
                  {z === 'all' ? 'Toda la ciudad' : z}
                </button>
              ))}
            </div>
          )}

          {categories.length > 1 && (
            <div className="quick-audience chip-row" role="group" aria-label="Tipo de actividad">
              {['all', ...categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  className="btn btn--chip"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c === 'all' ? 'Todo tipo' : c}
                </button>
              ))}
            </div>
          )}

          <p className="results-summary" role="status">
            {visible.length === 1 ? '1 actividad' : `${visible.length} actividades`}
          </p>

          {visible.length === 0 ? (
            <div className="notice notice--info">
              <p>
                No hay actividades {EMPTY_LABEL[filter]}
                {narrowed ? ' con esos filtros' : ''}.
              </p>
              <button
                type="button"
                className="btn btn--secondary btn--small"
                onClick={() => {
                  setFilter('all');
                  setOnlyFree(false);
                  setCategory('all');
                  setZone('all');
                }}
              >
                Ver toda la agenda
              </button>
            </div>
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
                      <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
                    </h2>
                    <p className="event-when">
                      <strong>{formatDates(e, today)}</strong>
                    </p>
                    {(e.venue || e.barrio) && (
                      <p className="event-where">{[e.venue, e.barrio].filter(Boolean).join(' · ')}</p>
                    )}
                    <EventActions event={e} compact />
                  </article>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <p className="agenda-source">
        Fuentes:{' '}
        {sourceNames.length > 0 ? (
          sourceNames.join('; ')
        ) : (
          <>
            <a href={SOURCE_URL}>{SOURCE_NAME}</a> ({SOURCE_LICENSE})
          </>
        )}
        .{updated ? ` Actualizado el ${formatDay(updated)}.` : ''} Antes de ir, confirmá días, horarios y precios en la
        fuente.
      </p>
    </div>
  );
}
