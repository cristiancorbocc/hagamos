import './SearchPage.css';
import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { trackEvent } from '../analytics/analytics';
import { postPath, visiblePosts } from '../blog/posts';
import { PageHeading } from '../components/PageHeading';
import { ideaPath } from '../domain/share';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, occursBetween, sortByNext } from '../events/agenda';
import { momentosDe } from '../events/times';
import { addDays, todayInBuenosAires } from '../events/importer';
import { LUGARES_DE_NOCHE, aciertos, interpretar, normalizar, quitarTrozo, terminoParaMedir, type Interpretacion } from '../search/interpretar';
import { corregir, crearVocabulario, type Vocabulario } from '../search/corregir';
import { PLACES, placePath } from '../places/places';
import { placeImage } from '../places/paths';
import { eventPhoto } from '../photos/eventPhoto';
import type { CardImage } from '../photos/referencia';
import { PlanesDeRescate } from '../components/PlanesDeRescate';
import { PhotoScope, ReservarFotos } from '../components/PhotoScope';
import { PlanThumb } from '../components/PlanThumb';
import { Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';
import { useAppState } from '../state/AppState';

/** Sin acentos y en minúscula: “jardin” encuentra “Jardín”. */
const norm = normalizar;
const AIRE_LIBRE: readonly string[] = ['Parque', 'Paseo', 'Mirador', 'Terraza', 'Feria y mercado'];
const AIRE_LIBRE_AGENDA: readonly string[] = ['Paseo', 'Feria'];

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
 * Barrios que el intérprete reconoce: los que tienen algo en el sitio (lugares o agenda). Lista cerrada, sacada de
 * los datos: nunca se “entiende” un barrio que después no trae resultados por no existir.
 */
const BARRIOS: readonly string[] = [...new Set([...PLACES.map((p) => p.barrio), ...AGENDA_EVENTS.map((e) => e.barrio.trim())].filter(Boolean))];

/** Lee la búsqueda como pregunta (dueño, 21/12/2026). Ver src/search/interpretar.ts. */
export const interpretarBusqueda = (q: string, today: string) => interpretar(q, BARRIOS, today);

/** Las palabras que existen en el sitio: se arman una vez, con la primera búsqueda. */
let vocabulario: Vocabulario | null = null;
/** La búsqueda con los errores de tipeo corregidos, o null si está bien escrita (UX-03, 22/12/2026). */
export function corregirBusqueda(q: string): string | null {
  vocabulario ??= crearVocabulario(
    BARRIOS,
    [...PLACES.map((p) => p.name), ...AGENDA_EVENTS.flatMap((e) => [e.title, e.venue ?? ''])],
    [...PLACES.map((p) => `${p.why} ${p.kind} ${p.zone}`), ...AGENDA_EVENTS.map((e) => `${e.description} ${e.category}`), ...visiblePosts(false).map((p) => `${p.title} ${p.description} ${p.query}`)],
  );
  return corregir(q, vocabulario);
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

/** Atajos a la agenda según lo que se entendió (se muestran debajo de “Entendimos”). */
export function atajos(i: Interpretacion): Array<{ clave: string; to: string; label: string }> {
  const out: Array<{ clave: string; to: string; label: string }> = [];
  if (i.gratis) out.push({ clave: 'gratis', to: '/agenda/gratis', label: 'Todo lo gratis de la agenda' });
  if (i.tipo?.clave === 'stand-up') out.push({ clave: 'stand-up', to: '/agenda/stand-up', label: 'Todos los shows de stand-up' });
  if (i.chicos) out.push({ clave: 'chicos', to: '/familia', label: 'Planes con chicos' });
  if (i.cuando?.clave === 'hoy' && i.momento === 'noche') out.push({ clave: 'noche', to: '/agenda?cuando=hoy&momento=noche', label: 'Hoy a la noche' });
  else if (i.cuando?.clave === 'hoy') out.push({ clave: 'hoy', to: '/agenda/hoy', label: 'Todo lo de hoy' });
  if (i.cuando?.clave === 'finde') out.push({ clave: 'finde', to: '/agenda/este-finde', label: 'Todo lo de este finde' });
  return out;
}

/**
 * Busca en lugares, guías, planes y la agenda de los próximos 90 días, aplicando lo que el intérprete entendió de la
 * frase (barrio, día, momento, tipo, gratis, con chicos, bajo techo). El texto que queda tiene que estar entero; si
 * así no aparece nada, se aflojan las palabras de a una (nunca por debajo de la mitad) antes de decir “no hay”.
 */
export function searchSite(
  raw: string,
  missions: ReadonlyArray<{ id: string; title: string; hook: string; published: boolean }>,
  today: string,
  i: Interpretacion = interpretarBusqueda(raw, today),
): Group[] {
  // Sin filtros ni palabras útiles (“qué hacer”): se busca la frase tal cual, como antes.
  const palabras = i.texto.length || i.chips.length ? i.texto : norm(raw).split(/\s+/).filter((w) => w.length > 1);
  const conFiltroDeTiempo = !!(i.cuando || i.momento || i.gratis || i.chicos);
  const [from, to] = i.cuando ? [i.cuando.desde, i.cuando.hasta] : i.momento ? [today, today] : [today, addDays(today, 90)];
  const diaMomento = i.cuando?.desde ?? today;
  const tipoPista = (texto: string) => !!i.tipo?.pistas?.some((p) => norm(texto).includes(p));
  const placeOk = (p: (typeof PLACES)[number]) =>
    (!i.barrio || p.barrio === i.barrio) &&
    (!i.gratis || p.free === true) &&
    (!i.chicos || p.kids === true) &&
    (!i.bajoTecho || !AIRE_LIBRE.includes(p.kind)) &&
    (i.momento !== 'noche' || LUGARES_DE_NOCHE.includes(p.kind)) &&
    (!i.tipo || i.tipo.lugares.includes(p.kind) || tipoPista(`${p.name} ${p.why}`));
  const eventOk = (e: (typeof AGENDA_EVENTS)[number]) =>
    (!i.barrio || e.barrio.trim() === i.barrio) &&
    (!i.gratis || e.free === true) &&
    (!i.chicos || e.category === 'Infantil') &&
    (!i.bajoTecho || !AIRE_LIBRE_AGENDA.includes(e.category)) &&
    (!i.tipo || i.tipo.agenda.includes(e.category) || tipoPista(`${e.title} ${e.description}`)) &&
    occursBetween(e, from, to) &&
    (!i.momento || momentosDe(e, diaMomento).includes(i.momento));
  const lugaresBase = PLACES.filter(placeOk);
  const eventosBase = sortByNext(filterEvents(AGENDA_EVENTS, 'all', today).filter(eventOk), today);
  // Guías: el texto más el barrio (“qué hacer en San Telmo” trae la guía de San Telmo). Con filtros de tiempo, no.
  const palabrasGuia = conFiltroDeTiempo ? [] : [...palabras, ...(i.barrio ? norm(i.barrio).split(' ') : [])];
  const guiasBase = palabrasGuia.length ? visiblePosts(false) : [];
  const planesBase = palabras.length && !conFiltroDeTiempo && !i.barrio ? missions.filter((m) => m.published) : [];

  const armar = (umbral: number) => {
    const ok = (ws: readonly string[], ...f: Array<string | undefined>) => ws.length === 0 || aciertos(ws, f.filter(Boolean).join(' ')) >= Math.min(umbral, ws.length);
    return {
      lugares: lugaresBase.filter((p) => ok(palabras, p.name, p.barrio, p.kind, p.why, p.zone)),
      guias: guiasBase.filter((p) => ok(palabrasGuia, p.title, p.description, p.query)),
      planes: planesBase.filter((m) => ok(palabras, m.title, m.hook)),
      agenda: eventosBase.filter((e) => ok(palabras, e.title, e.venue, e.barrio, e.category, e.description)),
    };
  };
  let r = armar(Math.max(palabras.length, palabrasGuia.length));
  const vacio = (x: typeof r) => x.lugares.length + x.guias.length + x.planes.length + x.agenda.length === 0;
  for (let umbral = palabras.length - 1; vacio(r) && umbral >= Math.max(1, Math.ceil(palabras.length / 2)); umbral--) r = armar(umbral);

  const places = r.lugares.map((p) => ({
    to: placePath(p.id),
    label: p.name,
    meta: `${p.kind} · ${p.barrio}`,
    barrio: p.barrio,
    tipo: p.kind,
    thumb: { id: p.id, clave: p.kind, own: placeImage(p) },
  }));
  const guides = r.guias.map((p) => ({
    to: postPath(p.slug),
    label: p.title,
    meta: 'Guía',
    barrio: '',
    tipo: 'Guía',
  }));
  const plans = r.planes.map((m) => ({ to: ideaPath(m.id), label: m.title, meta: 'Plan', barrio: '', tipo: 'Plan' }));
  const events = r.agenda.map((e) => ({
    to: agendaPath(e.id),
    label: displayTitle(e.title),
    meta: `${formatDates(e, today)}${e.venue ? ` · ${e.venue}` : ''}`,
    barrio: e.barrio.trim(),
    tipo: e.category,
    thumb: { id: e.id, clave: e.category, own: eventPhoto(e, AGENDA_EVENTS) },
  }));
  const lugares = { key: 'lugares' as const, title: 'Lugares', items: places };
  const agenda = { key: 'agenda' as const, title: 'Agenda', items: events };
  // Si la pregunta tiene un cuándo (“el domingo”, “hoy a la noche”), lo que pasa ese día va primero.
  const [primero, segundo] = i.cuando || i.momento ? [agenda, lugares] : [lugares, agenda];
  return [
    primero,
    { key: 'guias' as const, title: 'Guías', items: guides },
    { key: 'planes' as const, title: 'Planes', items: plans },
    segundo,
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
  // Errores de tipeo: se busca la frase corregida y se avisa. `literal` es la frase que la persona pidió tal cual.
  const [literal, setLiteral] = useState('');
  const corregida = q.trim().length > 3 && literal !== q ? corregirBusqueda(q) : null;
  const conCorreccion = corregida ? searchSite(corregida, catalog, today) : [];
  const mostrada = conCorreccion.length > 0 ? corregida! : q;
  const interp = interpretarBusqueda(mostrada, today);
  const encontrados = mostrada !== q ? conCorreccion : q.trim().length > 1 ? searchSite(q, catalog, today, interp) : [];
  const filtro = filtrarResultados(encontrados, busqueda.barrio, busqueda.tipo);
  const { groups } = filtro;
  const barrioOk = filtro.barrio !== null;
  const tipoOk = filtro.tipo !== null;
  const todos = encontrados.reduce((n, g) => n + g.items.length, 0);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  // Sin resultados con todo junto: cuánto aparece sacando cada cosa que se entendió (lo que más trae, primero).
  const ampliar =
    q.trim().length > 1 && todos === 0
      ? interp.chips
          .map((c) => {
            const sin = quitarTrozo(mostrada, c.trozo);
            const n = sin.length > 1 ? searchSite(sin, catalog, today).reduce((m, g) => m + g.items.length, 0) : 0;
            return { clave: c.clave, etiqueta: c.etiqueta, q: sin, n };
          })
          .filter((x) => x.n > 0)
          .sort((x, y) => y.n - x.n)
      : [];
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
    // Medición (dueño, 21/12/2026: el buscador como fuente de insights): el texto limpio (sin datos personales, ver
    // terminoParaMedir) y lo que se entendió. Una vez por búsqueda, al dejar de escribir. Reusa las dimensiones que ya
    // existen en GA4: label (texto), where (barrio), when, momento, tipo y free.
    if (q.trim().length < 2) return;
    const t = setTimeout(() => {
      const i = interpretarBusqueda(mostrada, today);
      trackEvent(todos > 0 ? 'site_search' : 'no_results', {
        content_type: 'search',
        results: todos,
        label: terminoParaMedir(q),
        where: i.barrio ? slugFiltro(i.barrio) : undefined,
        when: i.cuando?.clave,
        momento: i.momento,
        tipo: i.tipo?.clave,
        free: i.gratis || undefined,
        chicos: i.chicos || undefined,
        techo: i.bajoTecho || undefined,
        idioma: i.idioma,
        pregunta: i.esPregunta,
      });
      if (todos > 0) saveRecent(pushRecent(parseRecent(rawRecent()), q));
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- today cambia solo a medianoche
  }, [q, mostrada, todos, leida]);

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
          placeholder="Buscá o preguntá: ¿qué hago hoy en Palermo?"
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
      {mostrada !== q && (
        <p className="search-correccion" role="status">
          Mostramos resultados de <strong>“{mostrada.trim()}”</strong>.{' '}
          <button type="button" className="link-button" onClick={() => setLiteral(q)} data-ev="site_search" data-ev-label="tal_cual">
            Buscar “{q.trim()}” tal cual
          </button>
        </p>
      )}
      {q.trim().length > 1 && interp.chips.length > 0 && (
        <div className="search-entendimos" role="group" aria-label="Lo que entendimos">
          <span className="search-entendimos-titulo">Entendimos:</span>
          {interp.chips.map((c) => (
            <button
              key={c.clave}
              type="button"
              className="btn btn--chip search-entendimos-chip"
              onClick={() => setQ(quitarTrozo(mostrada, c.trozo))}
              aria-label={`${c.etiqueta}. Sacar de la búsqueda`}
              data-ev="site_search"
              data-ev-label={`sacar_${c.clave}`}
            >
              {c.etiqueta} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
      {q.trim().length > 1 && (
        <p className="filter-result" role="status">
          {todos === 0
            ? interp.chips.length
              ? 'No encontramos nada con todo eso junto. Probá sacando una parte:'
              : 'No encontramos nada con esas palabras. Probá con otra, o mirá lo que hay hoy:'
            : total === todos
              ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
              : `${total} de ${todos} resultados${filtro.barrio ? ` · ${filtro.barrio.nombre}` : ''}${filtro.tipo ? ` · ${filtro.tipo.nombre}` : ''}`}
        </p>
      )}
      {q.trim().length > 1 && todos === 0 && ampliar.length > 0 && (
        <p className="when-links" aria-label="Para ampliar la búsqueda">
          {ampliar.map((x) => (
            <button key={x.clave} type="button" className="btn btn--chip" onClick={() => setQ(x.q)} data-ev="site_search" data-ev-label={`ampliar_${x.clave}`}>
              {`Sin “${x.etiqueta}”: ${x.n} ${x.n === 1 ? 'resultado' : 'resultados'}`}
            </button>
          ))}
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
      {q.trim().length > 1 && atajos(interp).length > 0 && (
        <p className="when-links">
          {atajos(interp).map((a) => (
            <Link key={a.clave} to={a.to} className="btn btn--chip" data-ev="site_search" data-ev-label={`atajo_${a.clave}`}>
              {a.label} →
            </Link>
          ))}
        </p>
      )}
      {leida && q.trim().length > 1 && todos === 0 && <PlanesDeRescate today={today} donde="buscar" />}
      {/* Lugares y agenda con miniatura (dueño, 07/12/2026): se reconocen de un vistazo. Fotos sin repetir por búsqueda. */}
      <PhotoScope key={q.trim()}>
        <ReservarFotos fotos={groups.flatMap((g) => g.items.map((i) => i.thumb?.own))} />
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
