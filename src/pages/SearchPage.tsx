import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { trackEvent } from '../analytics/analytics';
import { postPath, visiblePosts } from '../blog/posts';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, sortByNext } from '../events/agenda';
import { todayInBuenosAires } from '../events/importer';
import { PLACES, placePath } from '../places/places';
import { placeImage } from '../places/paths';
import { eventPhoto } from '../photos/eventPhoto';
import type { CardImage } from '../photos/referencia';
import { PhotoScope } from '../components/PhotoScope';
import { PlanThumb } from '../components/PlanThumb';
import { Link } from '../router';
import { useAppState } from '../state/AppState';

/** Sin acentos y en minúscula: “jardin” encuentra “Jardín”. */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Todas las palabras de la búsqueda tienen que aparecer (en cualquier orden). */
const matches = (q: string, ...fields: Array<string | undefined>) => {
  const words = norm(q).split(/\s+/).filter((w) => w.length > 1);
  const hay = norm(fields.filter(Boolean).join(' '));
  return words.length > 0 && words.every((w) => hay.includes(w));
};

/** Búsquedas recientes: solo en este dispositivo (localStorage), nunca se mandan a ningún lado. */
const RECENT_KEY = 'hagamos:busquedas';
const rawRecent = () => {
  try {
    return window.localStorage.getItem(RECENT_KEY) ?? '[]';
  } catch {
    return '[]';
  }
};
const recentListeners = new Set<() => void>();
const subscribeRecent = (fn: () => void) => {
  recentListeners.add(fn);
  return () => recentListeners.delete(fn);
};
export function parseRecent(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length <= 60).slice(0, 5) : [];
  } catch {
    return [];
  }
}
export function pushRecent(list: string[], q: string): string[] {
  const t = q.trim().slice(0, 60);
  return [t, ...list.filter((x) => norm(x) !== norm(t))].slice(0, 5);
}
const SUGERIDAS = ['Gratis', 'Palermo', 'Museo', 'Tango', 'Stand-up', 'Picnic', 'Feria', 'San Telmo'];

interface Group {
  title: string;
  items: Array<{ to: string; label: string; meta: string; thumb?: { id: string; clave: string; own: CardImage | null } }>;
}

/** Busca en lugares, guías, planes y la agenda de los próximos 90 días. */
export function searchSite(q: string, missions: ReadonlyArray<{ id: string; title: string; hook: string; published: boolean }>, today: string): Group[] {
  const places = PLACES.filter((p) => matches(q, p.name, p.barrio, p.kind, p.why, p.zone)).map((p) => ({
    to: placePath(p.id),
    label: p.name,
    meta: `${p.kind} · ${p.barrio}`,
    thumb: { id: p.id, clave: p.kind, own: placeImage(p) },
  }));
  const guides = visiblePosts(false).filter((p) => matches(q, p.title, p.description, p.query)).map((p) => ({
    to: postPath(p.slug),
    label: p.title,
    meta: 'Guía',
  }));
  const plans = missions
    .filter((m) => m.published && matches(q, m.title, m.hook))
    .map((m) => ({ to: ideaPath(m.id), label: m.title, meta: 'Plan' }));
  const events = sortByNext(
    filterEvents(AGENDA_EVENTS, 'all', today).filter((e) => matches(q, e.title, e.venue, e.barrio, e.category, e.description)),
    today,
  ).map((e) => ({
    to: agendaPath(e.id),
    label: displayTitle(e.title),
    meta: `${formatDates(e, today)}${e.venue ? ` · ${e.venue}` : ''}`,
    thumb: { id: e.id, clave: e.category, own: eventPhoto(e, AGENDA_EVENTS) },
  }));
  return [
    { title: 'Lugares', items: places },
    { title: 'Guías', items: guides },
    { title: 'Planes', items: plans },
    { title: 'Agenda', items: events },
  ].filter((g) => g.items.length > 0);
}

/** /buscar: un solo buscador para todo el sitio. La búsqueda queda en la dirección (?q=) para compartirla. */
export function SearchPage() {
  const { catalog } = useAppState();
  const id = useId();
  const [q, setQ] = useState(() => (typeof window === 'undefined' ? '' : (new URLSearchParams(window.location.search).get('q') ?? '')));
  const today = todayInBuenosAires();
  const groups = q.trim().length > 1 ? searchSite(q, catalog, today) : [];
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  // En el HTML pre-armado no hay recientes; el navegador los lee de este dispositivo al hidratar (sin desfase).
  const recent = parseRecent(useSyncExternalStore(subscribeRecent, rawRecent, () => '[]'));
  const saveRecent = (next: string[]) => {
    try {
      if (next.length) window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      else window.localStorage.removeItem(RECENT_KEY);
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
    recentListeners.forEach((fn) => fn());
  };

  useEffect(() => {
    if (typeof window === 'undefined' || window.location.pathname !== '/buscar') return;
    const next = q.trim() ? `/buscar?q=${encodeURIComponent(q.trim())}` : '/buscar';
    window.history.replaceState(window.history.state, '', next);
    // Medición: solo si hubo resultados o no (nunca el texto buscado). Una vez por búsqueda, al dejar de escribir.
    if (q.trim().length < 2) return;
    const t = setTimeout(() => {
      trackEvent(total > 0 ? 'site_search' : 'no_results', { content_type: 'search', results: total });
      if (total > 0) saveRecent(pushRecent(parseRecent(rawRecent()), q));
    }, 1200);
    return () => clearTimeout(t);
  }, [q, total]);

  return (
    <div className="search-page">
      <PageHeading title="Buscar en Che, hagamos" />
      <form role="search" className="search-form" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={id} className="visually-hidden">
          ¿Qué buscás?
        </label>
        <input
          id={id}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Un lugar, un barrio, una obra, un plan…"
          autoComplete="off"
          enterKeyHint="search"
        />
      </form>
      {q.trim().length > 1 && (
        <p className="filter-result" role="status">
          {total === 0 ? 'No encontramos nada con esas palabras. Probá con menos palabras o con un barrio.' : `${total} resultados`}
        </p>
      )}
      {/* Lugares y agenda con miniatura (dueño, 07/12/2026): se reconocen de un vistazo. Fotos sin repetir por búsqueda. */}
      <PhotoScope key={q.trim()}>
        {groups.map((g) => (
          <section key={g.title} className="detail-section" aria-labelledby={`res-${g.title}`}>
            <h2 id={`res-${g.title}`} className="section-title">
              {g.title} <span className="section-count">{g.items.length}</span>
            </h2>
            {g.items[0]?.thumb ? (
              <ul className="city-list">
                {g.items.slice(0, 12).map((i) => (
                  <li key={i.to}>
                    <Link to={i.to} className="city-item">
                      <PlanThumb id={i.thumb!.id} clave={i.thumb!.clave} own={i.thumb!.own} />
                      <span className="city-title">{i.label}</span>
                      <span className="city-where">{i.meta}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="link-list">
                {g.items.slice(0, 12).map((i) => (
                  <li key={i.to}>
                    <Link to={i.to}>{i.label}</Link>
                    <span className="link-list-meta"> · {i.meta}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </PhotoScope>
      {q.trim().length < 2 && (
        <>
          {recent.length > 0 && (
            <section className="detail-section" aria-labelledby="busquedas-recientes">
              <h2 id="busquedas-recientes" className="section-title">
                Buscaste hace poco
              </h2>
              <div className="when-links">
                {recent.map((r) => (
                  <button key={r} type="button" className="btn btn--chip" onClick={() => setQ(r)}>
                    {r}
                  </button>
                ))}
                <button type="button" className="link-button" onClick={() => saveRecent([])}>
                  Borrar
                </button>
              </div>
            </section>
          )}
          <section className="detail-section" aria-labelledby="busquedas-sugeridas">
            <h2 id="busquedas-sugeridas" className="section-title">
              Probá con
            </h2>
            <div className="when-links">
              {SUGERIDAS.map((s) => (
                <button key={s} type="button" className="btn btn--chip" onClick={() => setQ(s)}>
                  {s}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
