import { useEffect, useId, useSyncExternalStore } from 'react';
import { trackEvent } from '../analytics/analytics';
import { postPath, visiblePosts } from '../blog/posts';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, occursBetween, sortByNext, whenRange } from '../events/agenda';
import { momentosDe } from '../events/times';
import { todayInBuenosAires } from '../events/importer';
import { PLACES, placePath } from '../places/places';
import { placeImage } from '../places/paths';
import { eventPhoto } from '../photos/eventPhoto';
import type { CardImage } from '../photos/referencia';
import { PhotoScope } from '../components/PhotoScope';
import { PlanThumb } from '../components/PlanThumb';
import { Link, useEstadoDeLaDireccion } from '../router';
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

/**
 * Palabras que son filtros, no texto (dueño, 07/12/2026): “teatro gratis”, “museos con chicos”, “jazz hoy”,
 * “bares a la noche”. Se sacan de la búsqueda y se aplican como filtro; además se ofrece el atajo a la agenda.
 */
const INTENT: Array<{ re: RegExp; key: 'gratis' | 'chicos' | 'hoy' | 'finde' | 'noche' }> = [
  { re: /\bgratis\b|\bgratuit[oa]s?\b|\bsin pagar\b/, key: 'gratis' },
  { re: /\bcon (los |las )?(chicos|niñ[oa]s|nenes|hijos)\b|\bpara (chicos|niñ[oa]s)\b|\ben familia\b/, key: 'chicos' },
  { re: /\b(fin de semana|finde)\b/, key: 'finde' },
  { re: /\b(a la |de |esta )?noche\b/, key: 'noche' },
  { re: /\bhoy\b/, key: 'hoy' },
];
export function parseIntent(q: string) {
  let rest = q.toLowerCase();
  const on = new Set<(typeof INTENT)[number]['key']>();
  for (const i of INTENT) {
    if (i.re.test(rest)) {
      on.add(i.key);
      rest = rest.replace(i.re, ' ');
    }
  }
  return { rest: rest.replace(/\s+/g, ' ').trim(), on };
}
/**
 * Sugerencias mientras escribís (07/12/2026): barrios, tipos de lugar e intenciones. Se completan con un toque y
 * ahorran tipear en el celular. Solo palabras que existen en el sitio.
 */
const SUGERENCIAS: readonly string[] = [
  ...new Set([
    'gratis hoy',
    'hoy a la noche',
    'con chicos',
    'este finde gratis',
    ...PLACES.map((p) => p.barrio),
    ...PLACES.map((p) => p.kind),
  ]),
];

export function sugerencias(q: string, max = 5): string[] {
  const t = norm(q.trim());
  if (t.length < 2) return [];
  const empieza = SUGERENCIAS.filter((x) => norm(x).startsWith(t) && norm(x) !== t);
  const contiene = SUGERENCIAS.filter((x) => !norm(x).startsWith(t) && norm(x).includes(t));
  return [...empieza, ...contiene].slice(0, max);
}

export const ATAJOS: Record<string, { to: string; label: string }> = {
  gratis: { to: '/agenda/gratis', label: 'Todo lo gratis de la agenda' },
  chicos: { to: '/familia', label: 'Planes con chicos' },
  hoy: { to: '/agenda/hoy', label: 'Todo lo de hoy' },
  finde: { to: '/agenda/este-finde', label: 'Todo lo de este finde' },
  noche: { to: '/agenda?cuando=hoy&momento=noche', label: 'Hoy a la noche' },
};

/** Busca en lugares, guías, planes y la agenda de los próximos 90 días. */
export function searchSite(raw: string, missions: ReadonlyArray<{ id: string; title: string; hook: string; published: boolean }>, today: string): Group[] {
  const { rest, on } = parseIntent(raw);
  // Solo filtros (“gratis hoy”): se busca todo lo que cumple. Con texto: el texto y los filtros.
  const q = rest.length > 1 ? rest : on.size ? '__todo__' : raw;
  const all = q === '__todo__';
  const hit = (...f: Array<string | undefined>) => all || matches(q, ...f);
  const placeOk = (p: (typeof PLACES)[number]) => (!on.has('gratis') || p.free) && (!on.has('chicos') || p.kids) && !on.has('hoy') && !on.has('finde') && !on.has('noche');
  const [from, to] = on.has('hoy') || on.has('noche') ? [today, today] : on.has('finde') ? whenRange('weekend', today) : [today, '9999'];
  const eventOk = (e: (typeof AGENDA_EVENTS)[number]) =>
    (!on.has('gratis') || e.free === true) && (!on.has('chicos') || e.category === 'Infantil') && occursBetween(e, from, to) && (!on.has('noche') || momentosDe(e, today).includes('noche'));
  const places = PLACES.filter((p) => placeOk(p) && hit(p.name, p.barrio, p.kind, p.why, p.zone)).map((p) => ({
    to: placePath(p.id),
    label: p.name,
    meta: `${p.kind} · ${p.barrio}`,
    thumb: { id: p.id, clave: p.kind, own: placeImage(p) },
  }));
  const guides = (on.size ? [] : visiblePosts(false).filter((p) => matches(q, p.title, p.description, p.query))).map((p) => ({
    to: postPath(p.slug),
    label: p.title,
    meta: 'Guía',
  }));
  const plans = missions
    .filter((m) => m.published && !on.size && matches(q, m.title, m.hook))
    .map((m) => ({ to: ideaPath(m.id), label: m.title, meta: 'Plan' }));
  const events = sortByNext(
    filterEvents(AGENDA_EVENTS, 'all', today).filter((e) => eventOk(e) && hit(e.title, e.venue, e.barrio, e.category, e.description)),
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

const enBuscar = () => typeof window !== 'undefined' && window.location.pathname === '/buscar';
const queryDe = (search: string) => new URLSearchParams(search).get('q') ?? '';

/** /buscar: un solo buscador para todo el sitio. La búsqueda queda en la dirección (?q=) para compartirla. */
export function SearchPage() {
  const { catalog } = useAppState();
  const id = useId();
  // El link compartido (/buscar?q=tango) abre con la búsqueda hecha (PRO-06, 10/12/2026: antes abría vacío).
  const [q, setQ, leida] = useEstadoDeLaDireccion(queryDe, enBuscar);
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
    if (!leida || !enBuscar()) return;
    const next = q.trim() ? `/buscar?q=${encodeURIComponent(q.trim())}` : '/buscar';
    window.history.replaceState(window.history.state, '', next);
    // Medición: solo si hubo resultados o no (nunca el texto buscado). Una vez por búsqueda, al dejar de escribir.
    if (q.trim().length < 2) return;
    const t = setTimeout(() => {
      trackEvent(total > 0 ? 'site_search' : 'no_results', { content_type: 'search', results: total });
      if (total > 0) saveRecent(pushRecent(parseRecent(rawRecent()), q));
    }, 1200);
    return () => clearTimeout(t);
  }, [q, total, leida]);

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
      {sugerencias(q).length > 0 && (
        <p className="when-links search-sug" aria-label="Sugerencias">
          {sugerencias(q).map((x) => (
            <button key={x} type="button" className="btn btn--chip" onClick={() => setQ(x)} data-ev="site_search" data-ev-label="sugerencia">
              {x}
            </button>
          ))}
        </p>
      )}
      {q.trim().length > 1 && (
        <p className="filter-result" role="status">
          {total === 0 ? 'No encontramos nada con esas palabras. Probá con menos palabras o con un barrio.' : `${total} resultados`}
        </p>
      )}
      {q.trim().length > 1 && parseIntent(q).on.size > 0 && (
        <p className="when-links">
          {[...parseIntent(q).on].map((k) => (
            <Link key={k} to={ATAJOS[k]!.to} className="btn btn--chip" data-ev="site_search" data-ev-label={`atajo_${k}`}>
              {ATAJOS[k]!.label} →
            </Link>
          ))}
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
