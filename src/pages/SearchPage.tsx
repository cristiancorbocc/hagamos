import './SearchPage.css';
import { useEffect, useId, useState, useSyncExternalStore } from 'react';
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
import { Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';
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

/** Secciones de resultados (lista cerrada: también es el valor válido de ?ver= en la dirección). */
export const SECCIONES = ['lugares', 'guias', 'planes', 'agenda'] as const;
export type Seccion = (typeof SECCIONES)[number];

export interface Item {
  to: string;
  label: string;
  meta: string;
  /** Para los filtros: barrio (vacío si no tiene) y tipo (Restaurante, Teatro, Guía…). */
  barrio: string;
  tipo: string;
  thumb?: { id: string; clave: string; own: CardImage | null };
}
interface Group {
  key: Seccion;
  title: string;
  items: Item[];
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
    barrio: p.barrio,
    tipo: p.kind,
    thumb: { id: p.id, clave: p.kind, own: placeImage(p) },
  }));
  const guides = (on.size ? [] : visiblePosts(false).filter((p) => matches(q, p.title, p.description, p.query))).map((p) => ({
    to: postPath(p.slug),
    label: p.title,
    meta: 'Guía',
    barrio: '',
    tipo: 'Guía',
  }));
  const plans = missions
    .filter((m) => m.published && !on.size && matches(q, m.title, m.hook))
    .map((m) => ({ to: ideaPath(m.id), label: m.title, meta: 'Plan', barrio: '', tipo: 'Plan' }));
  const events = sortByNext(
    filterEvents(AGENDA_EVENTS, 'all', today).filter((e) => eventOk(e) && hit(e.title, e.venue, e.barrio, e.category, e.description)),
    today,
  ).map((e) => ({
    to: agendaPath(e.id),
    label: displayTitle(e.title),
    meta: `${formatDates(e, today)}${e.venue ? ` · ${e.venue}` : ''}`,
    barrio: e.barrio.trim(),
    tipo: e.category,
    thumb: { id: e.id, clave: e.category, own: eventPhoto(e, AGENDA_EVENTS) },
  }));
  return [
    { key: 'lugares' as const, title: 'Lugares', items: places },
    { key: 'guias' as const, title: 'Guías', items: guides },
    { key: 'planes' as const, title: 'Planes', items: plans },
    { key: 'agenda' as const, title: 'Agenda', items: events },
  ].filter((g) => g.items.length > 0);
}

/** “Villa Crespo” → “villa-crespo”: así viajan barrio y tipo en la dirección. */
export const slugFiltro = (s: string) =>
  norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Una opción de filtro: el nombre tal como está en los datos, su slug y cuántos resultados tiene. */
export interface Faceta {
  nombre: string;
  slug: string;
  n: number;
}
const contar = (items: Item[], campo: 'barrio' | 'tipo'): Faceta[] => {
  const m = new Map<string, Faceta>();
  for (const i of items) {
    const nombre = i[campo];
    if (!nombre) continue;
    const slug = slugFiltro(nombre);
    const f = m.get(slug);
    if (f) f.n++;
    else m.set(slug, { nombre, slug, n: 1 });
  }
  return [...m.values()].sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre, 'es'));
};

/**
 * Filtros de los resultados (dueño, 10/12/2026): barrio y tipo. Cada fila cuenta con el otro filtro ya aplicado, y un
 * valor de la dirección que no está entre los resultados se ignora (lista cerrada: nunca se pinta el parámetro tal cual).
 */
export function filtrarResultados(groups: Group[], barrio: string, tipo: string) {
  const todos = groups.flatMap((g) => g.items);
  const barrioValido = barrio ? (contar(todos, 'barrio').find((f) => f.slug === barrio) ?? null) : null;
  const tipoValido = tipo ? (contar(todos, 'tipo').find((f) => f.slug === tipo) ?? null) : null;
  const conTipo = (i: Item) => !tipoValido || slugFiltro(i.tipo) === tipoValido.slug;
  const conBarrio = (i: Item) => !barrioValido || slugFiltro(i.barrio) === barrioValido.slug;
  return {
    barrios: contar(todos.filter(conTipo), 'barrio'),
    tipos: contar(todos.filter(conBarrio), 'tipo'),
    /** “Todos” de cada fila: lo que queda con el otro filtro aplicado. */
    totalBarrios: todos.filter(conTipo).length,
    totalTipos: todos.filter(conBarrio).length,
    barrio: barrioValido,
    tipo: tipoValido,
    groups: groups.map((g) => ({ ...g, items: g.items.filter((i) => conTipo(i) && conBarrio(i)) })).filter((g) => g.items.length > 0),
  };
}

/** Cuántas tarjetas se ven por sección antes de “Ver los N”. */
export const PRIMEROS = 12;

interface Busqueda {
  q: string;
  barrio: string;
  tipo: string;
  ver: Seccion[];
}
/** Solo slugs (a-z, 0-9 y guiones) y secciones de la lista cerrada; lo demás se descarta. */
const slugSeguro = (v: string | null) => (v && /^[a-z0-9-]{1,60}$/.test(v) ? v : '');
export function leerBusqueda(search: string): Busqueda {
  const p = new URLSearchParams(search);
  const ver = (p.get('ver') ?? '').split(',').filter((x): x is Seccion => (SECCIONES as readonly string[]).includes(x));
  return { q: p.get('q') ?? '', barrio: slugSeguro(p.get('barrio')), tipo: slugSeguro(p.get('tipo')), ver: [...new Set(ver)] };
}
export function escribirBusqueda(b: Busqueda, barrioOk: boolean, tipoOk: boolean): string {
  const q = b.q.trim();
  if (!q) return '';
  const p = new URLSearchParams({ q });
  if (barrioOk && b.barrio) p.set('barrio', b.barrio);
  if (tipoOk && b.tipo) p.set('tipo', b.tipo);
  if (b.ver.length) p.set('ver', b.ver.join(','));
  return `?${p.toString().replace(/%2C/g, ',')}`;
}

const enBuscar = () => typeof window !== 'undefined' && window.location.pathname === '/buscar';
const BARRIOS_A_LA_VISTA = 10;
const VER_TODOS: Record<Seccion, string> = { lugares: 'lugares', guias: 'guías', planes: 'planes', agenda: 'actividades' };

/** Una fila de chips de filtro (“Todos” + cada valor con su cantidad). */
function FilaFiltro({
  titulo,
  opciones,
  actual,
  total,
  elegir,
  ev,
  corte,
}: {
  titulo: string;
  opciones: Faceta[];
  actual: string;
  total: number;
  elegir: (slug: string) => void;
  ev: string;
  corte?: number;
}) {
  const [abierta, setAbierta] = useState(false);
  const recorte = corte && !abierta && opciones.length > corte + 2;
  // La elegida siempre a la vista, aunque esté más abajo en la lista.
  const visibles = recorte ? opciones.filter((o, n) => n < corte || o.slug === actual) : opciones;
  return (
    <div className="search-filtro" role="group" aria-label={titulo}>
      <span className="search-filtro-titulo">{titulo}</span>
      <div className="when-links chip-row">
        <button type="button" className="btn btn--chip" aria-pressed={!actual} onClick={() => elegir('')} data-ev="site_search" data-ev-label={`${ev}_todos`}>
          Todos <span className="chip-count">{total}</span>
        </button>
        {visibles.map((o) => (
          <button
            key={o.slug}
            type="button"
            className="btn btn--chip"
            aria-pressed={o.slug === actual}
            onClick={() => elegir(o.slug === actual ? '' : o.slug)}
            data-ev="site_search"
            data-ev-label={ev}
          >
            {o.nombre} <span className="chip-count">{o.n}</span>
          </button>
        ))}
        {recorte && (
          <button type="button" className="link-button" onClick={() => setAbierta(true)}>
            {`Ver los ${opciones.length} ${titulo.toLowerCase()}s`}
          </button>
        )}
      </div>
    </div>
  );
}

/** /buscar: un solo buscador para todo el sitio. La búsqueda queda en la dirección (?q=) para compartirla. */
export function SearchPage() {
  const { catalog } = useAppState();
  const id = useId();
  // El link compartido (/buscar?q=tango) abre con la búsqueda hecha (PRO-06, 10/12/2026: antes abría vacío).
  const [busqueda, setBusqueda, leida] = useEstadoDeLaDireccion(leerBusqueda, enBuscar);
  const { q } = busqueda;
  // Texto nuevo, filtros nuevos: el barrio de la búsqueda anterior puede no existir en esta.
  const setQ = (texto: string) => setBusqueda({ q: texto, barrio: '', tipo: '', ver: [] });
  const today = todayInBuenosAires();
  const encontrados = q.trim().length > 1 ? searchSite(q, catalog, today) : [];
  const filtro = filtrarResultados(encontrados, busqueda.barrio, busqueda.tipo);
  const { groups } = filtro;
  const barrioOk = filtro.barrio !== null;
  const tipoOk = filtro.tipo !== null;
  const todos = encontrados.reduce((n, g) => n + g.items.length, 0);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const elegir = (campo: 'barrio' | 'tipo') => (slug: string) => setBusqueda({ ...busqueda, [campo]: slug, ver: [] });
  const verTodo = (k: Seccion) => setBusqueda({ ...busqueda, ver: [...busqueda.ver, k] });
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
    // Barrio, tipo y “ver todos” quedan en la dirección: “volver” desde una ficha los conserva.
    escribirDireccion('/buscar', escribirBusqueda(busqueda, barrioOk, tipoOk));
  }, [busqueda, barrioOk, tipoOk, leida]);

  useEffect(() => {
    if (!leida || !enBuscar()) return;
    // Medición: solo si hubo resultados o no (nunca el texto buscado). Una vez por búsqueda, al dejar de escribir.
    if (q.trim().length < 2) return;
    const t = setTimeout(() => {
      trackEvent(todos > 0 ? 'site_search' : 'no_results', { content_type: 'search', results: todos });
      if (todos > 0) saveRecent(pushRecent(parseRecent(rawRecent()), q));
    }, 1200);
    return () => clearTimeout(t);
  }, [q, todos, leida]);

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
          {todos === 0
            ? 'No encontramos nada con esas palabras. Probá con menos palabras o con un barrio.'
            : total === todos
              ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
              : `${total} de ${todos} resultados${filtro.barrio ? ` · ${filtro.barrio.nombre}` : ''}${filtro.tipo ? ` · ${filtro.tipo.nombre}` : ''}`}
        </p>
      )}
      {todos > 0 && (filtro.barrios.length > 1 || filtro.barrio || filtro.tipos.length > 1 || filtro.tipo) && (
        <div className="search-filtros">
          {(filtro.barrios.length > 1 || filtro.barrio) && (
            <FilaFiltro
              titulo="Barrio"
              opciones={filtro.barrios}
              actual={filtro.barrio?.slug ?? ''}
              total={filtro.totalBarrios}
              elegir={elegir('barrio')}
              ev="filtro_barrio"
              corte={BARRIOS_A_LA_VISTA}
            />
          )}
          {(filtro.tipos.length > 1 || filtro.tipo) && (
            <FilaFiltro
              titulo="Tipo"
              opciones={filtro.tipos}
              actual={filtro.tipo?.slug ?? ''}
              total={filtro.totalTipos}
              elegir={elegir('tipo')}
              ev="filtro_tipo"
              corte={BARRIOS_A_LA_VISTA}
            />
          )}
        </div>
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
        {groups.map((g) => {
          const abierta = busqueda.ver.includes(g.key) || g.items.length <= PRIMEROS + 3;
          const items = abierta ? g.items : g.items.slice(0, PRIMEROS);
          return (
          <section key={g.title} className="detail-section" aria-labelledby={`res-${g.title}`}>
            <h2 id={`res-${g.title}`} className="section-title">
              {g.title} <span className="section-count">{g.items.length}</span>
            </h2>
            {g.items[0]?.thumb ? (
              <ul className="city-list">
                {items.map((i) => (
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
                {items.map((i) => (
                  <li key={i.to}>
                    <Link to={i.to}>{i.label}</Link>
                    <span className="link-list-meta"> · {i.meta}</span>
                  </li>
                ))}
              </ul>
            )}
            {!abierta && (
              <p className="search-ver-mas">
                <button type="button" className="btn btn--secondary" onClick={() => verTodo(g.key)} data-ev="site_search" data-ev-label={`ver_todos_${g.key}`}>
                  {`Ver ${g.key === 'agenda' ? 'las' : 'los'} ${g.items.length}`} {VER_TODOS[g.key]}
                </button>
              </p>
            )}
          </section>
          );
        })}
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
