import { useEffect, useId, useState } from 'react';
import { trackEvent } from '../analytics/analytics';
import { POSTS, postPath } from '../blog/posts';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, sortByNext } from '../events/agenda';
import { todayInBuenosAires } from '../events/importer';
import { PLACES, placePath } from '../places/places';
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

interface Group {
  title: string;
  items: Array<{ to: string; label: string; meta: string }>;
}

/** Busca en lugares, guías, planes y la agenda de los próximos 90 días. */
export function searchSite(q: string, missions: ReadonlyArray<{ id: string; title: string; hook: string; published: boolean }>, today: string): Group[] {
  const places = PLACES.filter((p) => matches(q, p.name, p.barrio, p.kind, p.why, p.zone)).map((p) => ({
    to: placePath(p.id),
    label: p.name,
    meta: `${p.kind} · ${p.barrio}`,
  }));
  const guides = POSTS.filter((p) => p.status === 'published' && matches(q, p.title, p.description, p.query)).map((p) => ({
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
  ).map((e) => ({ to: agendaPath(e.id), label: displayTitle(e.title), meta: `${formatDates(e, today)}${e.venue ? ` · ${e.venue}` : ''}` }));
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

  useEffect(() => {
    if (typeof window === 'undefined' || window.location.pathname !== '/buscar') return;
    const next = q.trim() ? `/buscar?q=${encodeURIComponent(q.trim())}` : '/buscar';
    window.history.replaceState(window.history.state, '', next);
    // Medición: solo si hubo resultados o no (nunca el texto buscado). Una vez por búsqueda, al dejar de escribir.
    if (q.trim().length < 2) return;
    const t = setTimeout(() => trackEvent(total > 0 ? 'site_search' : 'no_results', { content_type: 'search', results: total }), 1200);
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
      {groups.map((g) => (
        <section key={g.title} className="detail-section" aria-labelledby={`res-${g.title}`}>
          <h2 id={`res-${g.title}`} className="section-title">
            {g.title} <span className="section-count">{g.items.length}</span>
          </h2>
          <ul className="link-list">
            {g.items.slice(0, 12).map((i) => (
              <li key={i.to}>
                <Link to={i.to}>{i.label}</Link>
                <span className="link-list-meta"> · {i.meta}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {q.trim().length < 2 && (
        <p className="lead lead--small">
          Por ejemplo: <Link to="/buscar?q=palermo">Palermo</Link>, <Link to="/buscar?q=museo">museo</Link>,{' '}
          <Link to="/buscar?q=tango">tango</Link> o <Link to="/buscar?q=picnic">picnic</Link>.
        </p>
      )}
    </div>
  );
}
