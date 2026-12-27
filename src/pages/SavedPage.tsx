import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import './SavedPage.css';
import { Albus } from '../components/Albus';
import { ClearData } from '../components/ClearData';
import { InstallApp } from '../components/InstallApp';
import { DraftBadge, MissionMeta } from '../components/MissionMeta';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { Link } from '../router';
import { useAppState } from '../state/AppState';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates } from '../events/agenda';
import { SITE_URL } from '../config/site';
import { whatsappHref } from '../domain/shareLinks';
import { todayInBuenosAires } from '../events/importer';
import { PLACES } from '../places/places';
import { ESCAPADAS, escapadaPath } from '../escapadas/escapadas';
import { abrirSalida } from '../salida/miSalida';
import { anotarVista, leerVista, novedadDe } from '../salida/novedades';
import { downloadIcs } from '../events/calendar';
import { ENDED_EVENTS } from '../events/terminadas';
import { Opinar } from '../opinion/Opinar';
import { yaOpino } from '../opinion/opinion';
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

const sinCambios = () => () => {};

/**
 * Lo guardado vive en este navegador: el HTML pre-armado no lo conoce. Hasta leerlo se dice que está cargando; antes
 * decía “Todavía no guardaste ningún plan” aunque hubiera planes (auditoría UX-02, 22/12/2026).
 */
export function SavedPage() {
  const leida = useSyncExternalStore(sinCambios, () => true, () => false);
  return leida ? (
    <MiLista />
  ) : (
    <div className="saved">
      <PageHeading title="Mi lista" />
      <p role="status">Cargando tu lista…</p>
    </div>
  );
}

function MiLista() {
  const { guest, catalog, markDone, backToLater, remove, setPhase, toggleBookmark } = useAppState();
  const today = todayInBuenosAires(new Date());
  const finde = miFinde(guest, AGENDA_EVENTS, PLACES, today);
  const escapadas = Object.values(guest.bookmarks ?? {})
    .filter((b) => b.kind === 'escapada')
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .map((b) => ESCAPADAS.find((x) => x.slug === b.id))
    .filter((x): x is (typeof ESCAPADAS)[number] => x !== undefined);
  const hayFinde = finde.proximas.length + finde.lugares.length + finde.pasadas.length + escapadas.length > 0;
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
    ...escapadas.slice(0, 4).map((x) => `• ${x.nombre}: ${SITE_URL}${escapadaPath(x.slug)}`),
  ];
  const listaUrl = lineas.length ? whatsappHref(`Che, ¿hacemos algo de esto?\n${lineas.join('\n')}`, 'lista') : null;
  // Lo que cambió desde la última vez: se compara con lo anotado al entrar y después se anota lo de ahora.
  const [vista] = useState(leerVista);
  const ids = Object.values(guest.bookmarks ?? {}).filter((b) => b.kind === 'evento').map((b) => b.id).join(' ');
  useEffect(() => anotarVista(ids ? ids.split(' ') : [], AGENDA_EVENTS, today), [ids, today]);
  const novedades = finde.proximas.flatMap((e) => {
    const n = novedadDe(e, vista[e.id], today);
    return n ? [{ e, n }] : [];
  });
  const tituloPasada = (id: string) => vista[id]?.t ?? (ENDED_EVENTS.find((e) => e.id === id) ? displayTitle(ENDED_EVENTS.find((e) => e.id === id)!.title) : null);
  const [porOpinar] = useState(() => finde.pasadas.find((b) => !yaOpino('event', b.id) && tituloPasada(b.id)));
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
  const hayIdeas = TABS.some((t) => sortedItems(guest, t.status).length > 0);

  return (
    <div className="saved">
      <PageHeading title="Mi lista" />
      <p className="lead lead--small">Se guardan solo en este dispositivo; no se sincronizan.</p>

      {/* Una sola lista: sin nada guardado, un solo aviso; con planes, no se muestra un bloque de ideas en cero (UX-02). */}
      {!hayFinde && !hayIdeas && (
        <div className="empty-state">
          <Albus pose="duerme" size={80} />
          <p className="empty-title">Todavía no guardaste ningún plan.</p>
          <p>
            Tocá “+ Mi lista” en cualquier actividad de la <Link to="/agenda">agenda</Link>, en un <Link to="/lugares">lugar</Link> o en una{' '}
            <Link to="/escapadas">escapada</Link> y aparece acá, ordenado por fecha.
          </p>
          <Link to="/arma-tu-salida" className="btn btn--primary">
            Armá tu salida
          </Link>
          <Link to="/ideas" className="btn btn--quiet" onClick={() => setPhase('selector')}>
            Ver ideas para hoy
          </Link>
        </div>
      )}

      {hayFinde && (
        <section aria-label="Planes guardados">
            {novedades.length > 0 && (
              <div className="lista-novedades">
                <h2>Para tener en cuenta</h2>
                <ul>
                  {novedades.map(({ e, n }) => (
                    <li key={e.id} data-novedad={n.tipo}>
                      <Link to={agendaPath(e.id)} data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="lista_novedad">
                        {displayTitle(e.title)}
                      </Link>
                      <strong>{n.texto}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {porOpinar && <Opinar corto tipo="event" id={porOpinar.id} nombre={tituloPasada(porOpinar.id)!} />}
            <p className="saved-share">
              <button type="button" className="btn btn--secondary" onClick={abrirSalida} data-ev="salida_open" data-ev-label="desde_guardadas">
                Armar una salida con esto<span className="visually-hidden"> (recorrido, WhatsApp y votación con las primeras 5)</span>
              </button>
            </p>
            {listaUrl && (
              <p className="saved-share">
                <a className="btn btn--primary" href={listaUrl} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="list" data-ev-label="whatsapp_lista">
                  Mandar mi lista al grupo<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
                </a>
              </p>
            )}
            {finde.proximas.length > 0 && (
              <p className="saved-share">
                <button type="button" className="btn btn--quiet" onClick={() => downloadIcs(finde.proximas)} data-ev="add_to_calendar" data-ev-type="list" data-ev-label="lista">
                  Agendar mi lista con aviso
                </button>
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
            {escapadas.length > 0 && (
              <>
                <h3>Escapadas</h3>
                <ul className="mi-finde-list">
                  {escapadas.map((x) => (
                    <li key={x.slug}>
                      <Link to={escapadaPath(x.slug)}>{x.nombre}</Link>
                      <button type="button" className="btn btn--quiet btn--small" onClick={() => toggleBookmark('escapada', x.slug)}>
                        Quitar<span className="visually-hidden"> “{x.nombre}”</span>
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
                      <span className="mi-finde-meta">{tituloPasada(b.id) ?? 'Una actividad que ya terminó'}</span>
                      <button type="button" className="btn btn--quiet btn--small" onClick={() => toggleBookmark('evento', b.id)}>
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
        </section>
      )}

      {hayIdeas && (
        <section aria-labelledby="mis-ideas-title">
          <h2 id="mis-ideas-title" className="section-title">
            Ideas
          </h2>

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
            <Albus pose="duerme" size={80} />
            <p className="empty-title">
              {active === 'saved' ? 'No te quedan ideas para después.' : 'Todavía no marcaste ninguna idea como hecha.'}
            </p>
            <Link
              to="/ideas"
              className="btn btn--quiet"
              onClick={() => {
                setPhase('selector');
              }}
            >
              Ver ideas para hoy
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
                      <h2 className="card-title">Idea no disponible</h2>
                      <p>Esta idea ya no está en el catálogo.</p>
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
        </section>
      )}

      <InstallApp />

      <ClearData />
    </div>
  );
}
