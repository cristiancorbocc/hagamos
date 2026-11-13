import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { EventActions } from '../components/EventActions';
import { PageHeading } from '../components/PageHeading';
import {
  AGENDA_EVENTS,
  agendaPath,
  calendarDays,
  defaultFilter,
  displayTitle,
  filterEvents,
  formatDates,
  formatDay,
  formatLongDay,
  isPreset,
  lastSelectableDay,
  lastUpdated,
  parseWhen,
  sortByNext,
  whenQuery,
  type When,
} from '../events/agenda';
import { CATEGORY_INFO, categoryPath, groupByCategory, presentCategories } from '../events/categories';
import { SOURCE_LICENSE, SOURCE_NAME, SOURCE_URL, todayInBuenosAires, type AgendaEvent, type Category } from '../events/importer';
import { ZONES, zoneOf, type Zone } from '../events/zones';
import { Link, useRouter } from '../router';

/** Cuántas actividades se muestran por sección antes de “Ver las N”. */
export const SECTION_PREVIEW = 4;

function emptyLabel(when: When): string {
  if (!isPreset(when)) return `para el ${formatLongDay(when)}`;
  return { today: 'para hoy', weekend: 'para este finde', week: 'para los próximos 7 días', all: 'por ahora' }[when];
}

/** La URL solo se lee y se escribe estando en la agenda (no en tests ni en el pre-render de otra ruta). */
const onAgendaUrl = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/agenda');

function EventCard({ event: e, today, headingLevel }: { event: AgendaEvent; today: string; headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card event-card" aria-labelledby={`ev-${e.id}`}>
      <div className="card-top">
        <span className="badge badge--category">{e.category}</span>
        {e.free === true && <span className="badge badge--free">Gratis</span>}
      </div>
      <Heading id={`ev-${e.id}`} className="card-title">
        <Link to={agendaPath(e.id)} className="card-link">
          {displayTitle(e.title)}
        </Link>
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
  // Arranca en lo que diga el link (?fecha= / ?cuando=); si no, en “Hoy” si hay algo hoy.
  const [when, setWhen] = useState<When>(
    () => (onAgendaUrl() ? parseWhen(window.location.search, today) : null) ?? defaultFilter(scoped, today),
  );
  const [onlyFree, setOnlyFree] = useState(false);
  const [zone, setZone] = useState<Zone | 'all'>('all');

  // El “cuándo” queda en la URL: se puede compartir y sobrevive al botón Atrás.
  const firstRun = useRef(true);
  useEffect(() => {
    const first = firstRun.current;
    firstRun.current = false;
    // Sin tocar nada, la dirección queda limpia (/agenda).
    if (!onAgendaUrl() || (first && !window.location.search)) return;
    window.history.replaceState(window.history.state, '', `${window.location.pathname}?${whenQuery(when)}`);
  }, [when]);

  // El día elegido siempre queda a la vista en la tira (que se desplaza de costado en el celular).
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pressed = stripRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    const strip = stripRef.current;
    if (!strip || !pressed || typeof pressed.scrollIntoView !== 'function') return;
    // Solo se desplaza si el día elegido quedó fuera de la vista (no al abrir en “Hoy”).
    const box = strip.getBoundingClientRect();
    const day = pressed.getBoundingClientRect();
    if (day.left < box.left || day.right > box.right) pressed.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [when]);

  // Al cambiar de categoría se conserva el día elegido; el href queda limpio para buscadores.
  const { navigate } = useRouter();
  const carry = (path: string) => (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navigate(`${path}?${whenQuery(when)}`);
  };

  const categories = presentCategories(events);
  const zones = ZONES.filter((z) => scoped.some((e) => zoneOf(e) === z));
  const days = calendarDays(scoped, today);
  const visible = sortByNext(
    filterEvents(scoped, when, today, onlyFree).filter((e) => zone === 'all' || zoneOf(e) === zone),
    today,
  );
  const sourceNames = [...new Set(events.map((e) => `${e.sourceName} (${e.sourceLicense})`))];
  const updated = lastUpdated(events);
  const narrowed = onlyFree || zone !== 'all';
  const title = fixedCategory ? `${CATEGORY_INFO[fixedCategory].label} en Buenos Aires` : 'Agenda en Buenos Aires';
  // “Hoy” y el primer día de la tira son lo mismo: se marcan juntos.
  const selectedDay = when === 'today' ? today : isPreset(when) ? null : when;
  const inStrip = selectedDay !== null && days.some((d) => d.iso === selectedDay);

  return (
    <div className="agenda">
      {fixedCategory && (
        <p className="detail-back">
          <Link to="/agenda" onClick={carry('/agenda')}>
            ← Toda la agenda
          </Link>
        </p>
      )}
      <PageHeading title={title} />
      {/* Sin párrafo de relleno arriba: lo primero que se ve son los días y las actividades. */}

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
          <div ref={stripRef} className="day-strip chip-row" role="group" aria-label="¿Cuándo?">
            <button type="button" className="btn btn--chip" aria-pressed={when === 'all'} onClick={() => setWhen('all')}>
              Todo
            </button>
            <button
              type="button"
              className="btn btn--chip"
              aria-pressed={when === 'weekend'}
              onClick={() => setWhen('weekend')}
            >
              Este finde
            </button>
            {days.map((d, i) => (
              <button
                key={d.iso}
                type="button"
                className={d.count === 0 ? 'day day--empty' : 'day'}
                aria-pressed={selectedDay === d.iso}
                aria-label={`${i === 0 ? 'Hoy, ' : ''}${formatLongDay(d.iso)}: ${d.count === 1 ? '1 actividad' : `${d.count} actividades`}`}
                onClick={() => setWhen(i === 0 ? 'today' : d.iso)}
              >
                <span className="day-name">{i === 0 ? 'hoy' : d.weekday}</span>
                <span className="day-number">{d.day}</span>
              </button>
            ))}
            <label className={selectedDay && !inStrip ? 'day-other day-other--on' : 'day-other'}>
              <span>Otra fecha</span>
              <input
                type="date"
                min={today}
                max={lastSelectableDay(today)}
                value={selectedDay && !inStrip ? selectedDay : ''}
                onChange={(ev) => {
                  const picked = ev.target.value;
                  if (picked && picked >= today && picked <= lastSelectableDay(today)) setWhen(picked === today ? 'today' : picked);
                }}
              />
            </label>
          </div>

          {categories.length > 1 && (
            <nav aria-label="Categorías" className="quick-audience chip-row">
              <Link to="/agenda" onClick={carry('/agenda')} className="btn btn--chip" aria-current={fixedCategory ? undefined : 'page'}>
                Todas
              </Link>
              {categories.map((c) => (
                <Link
                  key={c}
                  to={categoryPath(c)}
                  onClick={carry(categoryPath(c))}
                  className="btn btn--chip"
                  aria-current={fixedCategory === c ? 'page' : undefined}
                >
                  {CATEGORY_INFO[c].label}
                </Link>
              ))}
            </nav>
          )}

          <details className="more-filters agenda-filters" open={narrowed || undefined}>
            <summary>Filtros: gratis y zona{narrowed ? ' (activos)' : ''}</summary>
            <div className="quick-audience chip-row" role="group" aria-label="Precio y zona">
              <button type="button" className="btn btn--chip" aria-pressed={onlyFree} onClick={() => setOnlyFree(!onlyFree)}>
                Solo gratis
              </button>
              {zones.length > 1 &&
                (['all', ...zones] as const).map((z) => (
                  <button key={z} type="button" className="btn btn--chip" aria-pressed={zone === z} onClick={() => setZone(z)}>
                    {z === 'all' ? 'Toda la ciudad' : z}
                  </button>
                ))}
            </div>
          </details>

          <p className="results-summary" role="status">
            {visible.length === 1 ? '1 actividad' : `${visible.length} actividades`}
            {selectedDay ? ` · ${formatLongDay(selectedDay)}` : when === 'weekend' ? ' · este finde' : ''}
          </p>

          {visible.length === 0 ? (
            <div className="notice notice--info">
              <p>
                No hay actividades {emptyLabel(when)}
                {narrowed ? ' con esos filtros' : ''}.
              </p>
              <button
                type="button"
                className="btn btn--secondary btn--small"
                onClick={() => {
                  setWhen('all');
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
                      <Link to={categoryPath(category)} onClick={carry(categoryPath(category))} className="section-link">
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
        {fixedCategory
          ? `Todo lo que hay de ${CATEGORY_INFO[fixedCategory].label.toLowerCase()} en la ciudad para los próximos 90 días. `
          : 'Teatro, música, cine, ferias y más en la ciudad, para los próximos 90 días. '}
        Fuentes:{' '}
        {sourceNames.length > 0 ? (
          sourceNames.join('; ')
        ) : (
          <>
            <a href={SOURCE_URL}>{SOURCE_NAME}</a> ({SOURCE_LICENSE})
          </>
        )}
        .{updated ? ` Actualizado el ${formatDay(updated)}.` : ''} Se actualiza sola los lunes, miércoles y viernes. Antes
        de ir, confirmá días, horarios y precios en la fuente.
      </p>
    </div>
  );
}
