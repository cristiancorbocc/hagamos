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
import { CATEGORY_INFO, categoryPath, groupByCategory, presentCategories } from '../events/categories';
import { SOURCE_LICENSE, SOURCE_NAME, SOURCE_URL, todayInBuenosAires, type AgendaEvent, type Category } from '../events/importer';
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

/** Cuántas actividades se muestran por sección antes de “Ver las N”. */
export const SECTION_PREVIEW = 4;

function EventCard({ event: e, today, headingLevel }: { event: AgendaEvent; today: string; headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card event-card" aria-labelledby={`ev-${e.id}`}>
      <div className="card-top">
        <span className="badge badge--category">{e.category}</span>
        {e.free === true && <span className="badge badge--free">Gratis</span>}
      </div>
      <Heading id={`ev-${e.id}`} className="card-title">
        <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
      </Heading>
      <p className="event-when">
        <strong>{formatDates(e, today)}</strong>
      </p>
      {(e.venue || e.barrio) && <p className="event-where">{[e.venue, e.barrio].filter(Boolean).join(' · ')}</p>}
      <EventActions event={e} compact />
    </article>
  );
}

interface AgendaPageProps {
  events?: readonly AgendaEvent[];
  now?: Date;
  /** Página de una sola categoría (/agenda/categoria/:slug). */
  fixedCategory?: Category;
}

export function AgendaPage({ events = AGENDA_EVENTS, now, fixedCategory }: AgendaPageProps) {
  const today = todayInBuenosAires(now ?? new Date());
  const scoped = fixedCategory ? events.filter((e) => e.category === fixedCategory) : events;
  // Arranca en “Hoy” si hay algo hoy (responde “¿qué hacemos hoy?” sin tocar nada).
  const [filter, setFilter] = useState<AgendaFilter>(() => defaultFilter(scoped, today));
  const [onlyFree, setOnlyFree] = useState(false);
  const [zone, setZone] = useState<Zone | 'all'>('all');

  const categories = presentCategories(events);
  const zones = ZONES.filter((z) => scoped.some((e) => zoneOf(e) === z));
  const visible = sortByNext(
    filterEvents(scoped, filter, today, onlyFree).filter((e) => zone === 'all' || zoneOf(e) === zone),
    today,
  );
  const sourceNames = [...new Set(events.map((e) => `${e.sourceName} (${e.sourceLicense})`))];
  const updated = lastUpdated(events);
  const narrowed = onlyFree || zone !== 'all';
  const title = fixedCategory ? `${CATEGORY_INFO[fixedCategory].label} en Buenos Aires` : 'Agenda en Buenos Aires';

  return (
    <div className="agenda">
      {fixedCategory && (
        <p className="detail-back">
          <Link to="/agenda">← Toda la agenda</Link>
        </p>
      )}
      <PageHeading title={title} />
      <p className="lead lead--small">
        {fixedCategory
          ? `Todo lo que hay de ${CATEGORY_INFO[fixedCategory].label.toLowerCase()} en la ciudad para los próximos 90 días.`
          : 'Teatro, música, cine, ferias y más en la ciudad, para los próximos 90 días.'}{' '}
        Se actualiza sola los lunes, miércoles y viernes.
      </p>

      {categories.length > 1 && (
        <nav aria-label="Categorías" className="quick-audience chip-row">
          <Link to="/agenda" className="btn btn--chip" aria-current={fixedCategory ? undefined : 'page'}>
            Todas
          </Link>
          {categories.map((c) => (
            <Link key={c} to={categoryPath(c)} className="btn btn--chip" aria-current={fixedCategory === c ? 'page' : undefined}>
              {CATEGORY_INFO[c].label}
            </Link>
          ))}
        </nav>
      )}

      {scoped.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">Todavía no hay actividades vigentes para mostrar.</p>
          <p>
            Las fuentes todavía no publicaron actividades vigentes. Las revisamos automáticamente tres veces por semana;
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
                <button key={z} type="button" className="btn btn--chip" aria-pressed={zone === z} onClick={() => setZone(z)}>
                  {z === 'all' ? 'Toda la ciudad' : z}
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
                  setZone('all');
                }}
              >
                Ver todo
              </button>
            </div>
          ) : fixedCategory ? (
            <ul className="card-list">
              {visible.map((e) => (
                <li key={e.id}>
                  <EventCard event={e} today={today} headingLevel={2} />
                </li>
              ))}
            </ul>
          ) : (
            // Agenda general: separada en secciones por categoría.
            groupByCategory(visible).map(({ category, events: list }) => {
              const headingId = `cat-${CATEGORY_INFO[category].slug}`;
              return (
                <section key={category} className="agenda-section" aria-labelledby={headingId}>
                  <div className="section-head">
                    <h2 id={headingId} className="section-title">
                      {CATEGORY_INFO[category].label} <span className="section-count">{list.length}</span>
                    </h2>
                    {list.length > SECTION_PREVIEW && (
                      <Link to={categoryPath(category)} className="section-link">
                        Ver las {list.length}
                        <span className="visually-hidden"> de {CATEGORY_INFO[category].label}</span>
                      </Link>
                    )}
                  </div>
                  <ul className="card-list">
                    {list.slice(0, SECTION_PREVIEW).map((e) => (
                      <li key={e.id}>
                        <EventCard event={e} today={today} headingLevel={3} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })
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
