import { useRef, useState, type KeyboardEvent } from 'react';
import './SavedPage.css';
import { ClearData } from '../components/ClearData';
import { InstallApp } from '../components/InstallApp';
import { DraftBadge, MissionMeta } from '../components/MissionMeta';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { Link } from '../router';
import { useAppState } from '../state/AppState';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates } from '../events/agenda';
import { SITE_URL } from '../config/site';
import { todayInBuenosAires } from '../events/importer';
import { PLACES } from '../places/places';
import { placePath } from '../places/paths';
import { miFinde } from '../storage/miFinde';
import { sortedItems, type Feedback, type ItemStatus } from '../storage/guestStorage';

const TABS: Array<{ status: ItemStatus; label: string }> = [
  { status: 'saved', label: 'Para después' },
  { status: 'done', label: 'Hechas' },
];

const FEEDBACK_LABEL: Record<Feedback, string> = {
  liked: 'Un golazo',
  meh: 'Zafó',
  'not-for-us': 'Ni ahí',
};

export function SavedPage() {
  const { guest, catalog, markDone, backToLater, remove, setPhase, toggleBookmark } = useAppState();
  const today = todayInBuenosAires(new Date());
  const finde = miFinde(guest, AGENDA_EVENTS, PLACES, today);
  const hayFinde = finde.proximas.length + finde.lugares.length + finde.pasadas.length > 0;
  // Por cuándo (07/12/2026): lo de hoy arriba, después el finde y lo que viene. Cada actividad, en un solo grupo.
  const hoy = new Set(filterEvents(finde.proximas, 'today', today).map((e) => e.id));
  const fin = new Set(filterEvents(finde.proximas, 'weekend', today).map((e) => e.id));
  const grupos = [
    { titulo: 'Hoy', lista: finde.proximas.filter((e) => hoy.has(e.id)) },
    { titulo: 'Este finde', lista: finde.proximas.filter((e) => !hoy.has(e.id) && fin.has(e.id)) },
    { titulo: 'Más adelante', lista: finde.proximas.filter((e) => !hoy.has(e.id) && !fin.has(e.id)) },
  ].filter((g) => g.lista.length > 0);
  // Mandar la lista al grupo (07/12/2026): lo que viene y los lugares, con su link, en un solo mensaje.
  const lineas = [
    ...finde.proximas.slice(0, 8).map((e) => `• ${displayTitle(e.title)} (${formatDates(e, today)}): ${SITE_URL}${agendaPath(e.id)}`),
    ...finde.lugares.slice(0, 6).map((p) => `• ${p.name}, ${p.barrio}: ${SITE_URL}${placePath(p.id)}`),
  ];
  const listaUrl = lineas.length ? `https://wa.me/?text=${encodeURIComponent(`Che, ¿hacemos algo de esto?\n${lineas.join('\n')}`)}` : null;
  const [active, setActive] = useState<ItemStatus>('saved');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TABS.length - 1;
    else return;
    event.preventDefault();
    const tab = TABS[next];
    if (tab) setActive(tab.status);
    tabRefs.current[next]?.focus();
  };

  const items = sortedItems(guest, active);

  return (
    <div className="saved">
      <PageHeading title="Guardadas" />
      <p className="lead lead--small">Se guardan solo en este dispositivo; no se sincronizan.</p>

      <section aria-labelledby="mi-finde-title">
        <h2 id="mi-finde-title" className="section-title">
          Mi finde
        </h2>
        {!hayFinde ? (
          <p>
            Tocá “Guardar” en cualquier actividad de la <Link to="/agenda">agenda</Link> o en un{' '}
            <Link to="/lugares">lugar</Link> y armá acá tu finde, ordenado por fecha.
          </p>
        ) : (
          <>
            {listaUrl && (
              <p className="saved-share">
                <a className="btn btn--primary" href={listaUrl} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="list" data-ev-label="whatsapp_lista">
                  Mandar mi lista al grupo<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
                </a>
              </p>
            )}
            {grupos.map((g) => (
              <div key={g.titulo}>
                <h3>{g.titulo}</h3>
                <ul className="mi-finde-list">
                  {g.lista.map((e) => (
                    <li key={e.id}>
                      <Link to={agendaPath(e.id)}>
                        {displayTitle(e.title)}
                      </Link>
                      <span className="mi-finde-meta">
                        {formatDates(e, today)} · {e.venue}
                        {finde.terminanPronto.has(e.id) && <span className="badge badge--soon">Termina pronto</span>}
                      </span>
                      <button type="button" className="btn btn--quiet btn--small" onClick={() => toggleBookmark('evento', e.id)}>
                        Quitar<span className="visually-hidden"> “{displayTitle(e.title)}”</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {finde.lugares.length > 0 && (
              <>
                <h3>Lugares</h3>
                <ul className="mi-finde-list">
                  {finde.lugares.map((p) => (
                    <li key={p.id}>
                      <Link to={placePath(p.id)}>
                        {p.name}
                      </Link>
                      <span className="mi-finde-meta">
                        {p.kind} · {p.barrio}
                      </span>
                      <button type="button" className="btn btn--quiet btn--small" onClick={() => toggleBookmark('lugar', p.id)}>
                        Quitar<span className="visually-hidden"> “{p.name}”</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {finde.pasadas.length > 0 && (
              <details>
                <summary>Ya pasaron ({finde.pasadas.length})</summary>
                <ul className="mi-finde-list">
                  {finde.pasadas.map((b) => (
                    <li key={b.id}>
                      <span className="mi-finde-meta">Una actividad que ya terminó</span>
                      <button type="button" className="btn btn--quiet btn--small" onClick={() => toggleBookmark('evento', b.id)}>
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
      </section>

      <h2 className="section-title">Planes</h2>

      <div role="tablist" aria-label="Listas" className="tabs">
        {TABS.map((tab, index) => {
          const selected = tab.status === active;
          const count = sortedItems(guest, tab.status).length;
          return (
            <button
              key={tab.status}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.status}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.status}`}
              tabIndex={selected ? 0 : -1}
              className="tab"
              onClick={() => setActive(tab.status)}
              onKeyDown={(e) => onTabKey(e, index)}
            >
              {tab.label} <span className="tab-count">({count})</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="tab-panel"
        tabIndex={0}
      >
        {items.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">
              {active === 'saved'
                ? 'Todavía no guardaste ningún plan.'
                : 'Todavía no marcaste ningún plan como hecho.'}
            </p>
            <p>Cuando un plan te cope, tocá “Guardar” y aparece acá.</p>
            <Link
              to="/ideas"
              className="btn btn--primary"
              onClick={() => {
                setPhase('selector');
              }}
            >
              ¿Qué hacemos hoy?
            </Link>
          </div>
        ) : (
          <ul className="card-list">
            {items.map((item) => {
              const mission = catalog.find((m) => m.id === item.id);
              if (!mission) {
                return (
                  <li key={item.id}>
                    <div className="card saved-card">
                      <h2 className="card-title">Plan no disponible</h2>
                      <p>Este plan ya no está en el catálogo.</p>
                      <div className="card-actions">
                        <button type="button" className="btn btn--quiet" onClick={() => remove(item.id)}>
                          Quitar de la lista
                        </button>
                      </div>
                    </div>
                  </li>
                );
              }
              return (
                <li key={item.id}>
                  <article className="card saved-card" aria-labelledby={`s-${item.id}`}>
                    <div className="card-top">
                      <DraftBadge mission={mission} />
                    </div>
                    <h2 id={`s-${item.id}`} className="card-title">
                      <Link to={ideaPath(mission.id)}>{mission.title}</Link>
                    </h2>
                    <MissionMeta mission={mission} />
                    {item.status === 'done' && item.feedback && (
                      <p className="feedback-line">{FEEDBACK_LABEL[item.feedback]}</p>
                    )}
                    <div className="card-actions">
                      {item.status === 'saved' ? (
                        <button type="button" className="btn btn--secondary" onClick={() => markDone(item.id)}>
                          Marcar como hecha<span className="visually-hidden">: {mission.title}</span>
                        </button>
                      ) : (
                        <button type="button" className="btn btn--secondary" onClick={() => backToLater(item.id)}>
                          Volver a “Para después”<span className="visually-hidden">: {mission.title}</span>
                        </button>
                      )}
                      <button type="button" className="btn btn--quiet" onClick={() => remove(item.id)}>
                        Quitar{' '}<span className="visually-hidden">“{mission.title}” de la lista</span>
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <InstallApp />

      <ClearData />
    </div>
  );
}
