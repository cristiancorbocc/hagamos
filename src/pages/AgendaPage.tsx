import { useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import {
  AGENDA_EVENTS,
  displayTitle,
  eventWhatsappUrl,
  filterEvents,
  formatDates,
  formatDay,
  lastUpdated,
  mapsUrl,
  type AgendaFilter,
} from '../events/agenda';
import { canAddToCalendar, downloadIcs, icsDataUrl, icsFileName } from '../events/calendar';
import { SOURCE_LICENSE, SOURCE_NAME, SOURCE_URL, todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { Link } from '../router';
import { useAnnounce } from '../state/AppState';

const FILTERS: Array<{ value: AgendaFilter; label: string }> = [
  { value: 'today', label: 'Hoy' },
  { value: 'weekend', label: 'Este finde' },
  { value: 'week', label: 'Próximos 7 días' },
  { value: 'all', label: 'Todo' },
];

export function AgendaPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const announce = useAnnounce();
  const [filter, setFilter] = useState<AgendaFilter>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const [category, setCategory] = useState<string>('all');
  const today = todayInBuenosAires(now ?? new Date());
  const categories = [...new Set(events.map((e) => e.category))].sort((a, b) => a.localeCompare(b, 'es'));
  const visible = filterEvents(events, filter, today, onlyFree).filter((e) => category === 'all' || e.category === category);
  const sourceNames = [...new Set(events.map((e) => `${e.sourceName} (${e.sourceLicense})`))];
  const updated = lastUpdated(events);

  return (
    <div className="agenda">
      <PageHeading title="Agenda en Buenos Aires" />
      <p className="lead lead--small">
        Teatro, música, cine, ferias y más en la Ciudad, para los próximos 90 días. Se actualiza sola cada lunes.
      </p>

      {events.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">Todavía no hay actividades vigentes para mostrar.</p>
          <p>
            Las fuentes todavía no publicaron actividades vigentes. Las revisamos
            automáticamente cada lunes; mientras tanto, buscá un plan.
          </p>
          <Link to="/ideas" className="btn btn--primary">
            Buscar un plan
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

          {categories.length > 1 && (
            <div className="quick-audience" role="group" aria-label="Tipo de actividad">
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
            <p className="notice notice--info">
              No hay actividades para ese momento{onlyFree ? ' que sean gratis' : ''}. Probá con “Todo”.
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
                      {displayTitle(e.title)}
                    </h2>
                    <p className="event-when">
                      <strong>{formatDates(e, today)}</strong>
                    </p>
                    <p className="event-schedule">Días y horarios según la fuente: {e.schedule}</p>
                    {(e.venue || e.barrio) && (
                      <p className="event-where">{[e.venue, e.address, e.barrio].filter(Boolean).join(' · ')}</p>
                    )}
                    {e.description && <p className="card-hook">{e.description}</p>}
                    <p className="event-source">Fuente: {e.sourceName}</p>
                    <div className="card-actions">
                      <a
                        className="btn btn--primary"
                        href={e.ticketUrl ?? e.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {e.ticketUrl ? 'Entradas' : 'Ver en la fuente'}
                        <span className="visually-hidden">: {e.title} (se abre en otra pestaña)</span>
                      </a>
                      <a className="btn btn--secondary" href={eventWhatsappUrl(e)} target="_blank" rel="noopener noreferrer">
                        WhatsApp<span className="visually-hidden">: mandar “{e.title}” (se abre en otra pestaña)</span>
                      </a>
                      {canAddToCalendar(e) && (
                        <a
                          className="btn btn--secondary"
                          href={icsDataUrl(e)}
                          download={icsFileName(e)}
                          onClick={(ev) => {
                            if (downloadIcs(e)) {
                              ev.preventDefault();
                              announce('Listo: abrí el archivo para sumarlo a tu calendario.');
                            }
                          }}
                        >
                          Agendar<span className="visually-hidden">: sumar “{e.title}” a tu calendario</span>
                        </a>
                      )}
                      <a className="btn btn--quiet" href={mapsUrl(e)} target="_blank" rel="noopener noreferrer">
                        Cómo llegar<span className="visually-hidden">: {e.title} (se abre en otra pestaña)</span>
                      </a>
                      {e.ticketUrl && (
                        <a className="btn btn--quiet" href={e.sourceUrl} target="_blank" rel="noopener noreferrer">
                          Más info<span className="visually-hidden">: {e.title} (se abre en otra pestaña)</span>
                        </a>
                      )}
                    </div>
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
        .{updated ? ` Actualizado el ${formatDay(updated)}.` : ''} Antes de ir, confirmá días, horarios y precios en la fuente.
      </p>
    </div>
  );
}
