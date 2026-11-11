import { useRef, useState, type KeyboardEvent } from 'react';
import { ClearData } from '../components/ClearData';
import { InstallApp } from '../components/InstallApp';
import { DraftBadge, MissionMeta } from '../components/MissionMeta';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { Link } from '../router';
import { useAppState } from '../state/AppState';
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
  const { guest, catalog, markDone, backToLater, remove, setPhase } = useAppState();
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
                ? 'Todavía no guardaste nada.'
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
