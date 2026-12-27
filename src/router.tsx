// Router mínimo con History API (sin dependencias). Cloudflare Pages sirve index.html
// para rutas desconocidas cuando no hay 404.html (SPA fallback).

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { FECHA_PATHS } from './events/fechas';
import { LANDINGS, LANDING_ALIASES } from './events/landings';
import { monthFromSlug } from './events/month';

interface RouterValue {
  path: string;
  /** Ruta anterior dentro del sitio, con sus filtros (?…), para “Volver”; null si se entró directo. */
  previous: string | null;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

/**
 * Al volver (Atrás o “← Volver”) la página vuelve a donde estaba la persona, no arriba de todo.
 * Cada entrada del historial guarda su desplazamiento (`y`) antes de irse; `takeRestoreY` lo da una sola vez.
 */
let restoreY: number | null = null;
export function takeRestoreY(): number | null {
  const y = restoreY;
  restoreY = null;
  return y;
}

/**
 * Transición entre páginas (dueño, 07/12/2026): con View Transitions (nativo del navegador, sin librerías) la foto de
 * la tarjeta tocada "viaja" hasta la foto de la ficha. Sin soporte o con "reducir movimiento", navega como siempre.
 */
type ConTransicion = Document & { startViewTransition?: (cb: () => void) => { ready?: Promise<unknown> } | undefined };
export function conTransicion(cambio: () => void) {
  const doc = typeof document === 'undefined' ? null : (document as ConTransicion);
  const quieto = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!doc?.startViewTransition || quieto) {
    cambio();
    return;
  }
  const transicion = doc.startViewTransition(() => flushSync(cambio));
  // Si el navegador cancela la animación (por ejemplo, cambia el tamaño de la pantalla), la página se abre igual: no es
  // un error (Sentry, 19/12/2026). Solo se calla `ready`: si falla el cambio de página, `finished` lo sigue avisando.
  transicion?.ready?.catch(() => {});
}

/** Marca la foto de la tarjeta tocada como la que viaja (una sola por vez; se limpia la anterior). */
export function marcarFotoQueViaja(link: HTMLElement) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLElement>('.vt-foto').forEach((el) => el.classList.remove('vt-foto'));
  const tarjeta = link.closest('.card, .photo-tile, .city-item, .place-card');
  const foto = (tarjeta ?? link).querySelector<HTMLElement>('.card-photo img, .city-thumb, img');
  foto?.classList.add('vt-foto');
}

function currentPath(): string {
  return typeof window === 'undefined' ? '/' : window.location.pathname || '/';
}

/** `initialPath` permite pre-renderizar una ruta en el build (sin `window`). */
export function RouterProvider({ children, initialPath }: { children: ReactNode; initialPath?: string }) {
  const [path, setPath] = useState(() => initialPath ?? currentPath());
  const [previous, setPrevious] = useState<string | null>(null);

  useEffect(() => {
    const onPop = (ev: PopStateEvent) => {
      const y = (ev.state as { y?: unknown } | null)?.y;
      restoreY = typeof y === 'number' ? y : null;
      setPrevious(null);
      setPath(currentPath());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    // “Volver” tiene que traer los filtros puestos (?zona=, ?gratis=, ?fecha=…): se guarda la dirección con su búsqueda.
    const from = `${currentPath()}${window.location.search}`;
    if (to === from) return;
    window.history.replaceState({ ...(window.history.state as object | null), y: window.scrollY }, '');
    conTransicion(() => {
      window.history.pushState({}, '', to);
      setPrevious(from);
      setPath(currentPath());
    });
  }, []);

  const value = useMemo(() => ({ path, previous, navigate }), [path, previous, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter fuera de RouterProvider');
  return ctx;
}

const sinSuscripcion = () => () => {};
const leerDireccion = (enEstaRuta: () => boolean) => (enEstaRuta() ? window.location.search : '');

/**
 * La parte "?…" de la dirección (si `enEstaRuta()`; si no, ''), leída cada vez que la página se dibuja. El HTML
 * pre-armado se hizo sin ella: en el pre-render da '' y al hidratar un link con "?…", null (se dibuja igual que el HTML
 * y, apenas hidratada la página, React vuelve a dibujar con la de verdad). Sin "?…" no hay segundo dibujo: el celular
 * no trabaja de más en la visita común. Para lo que se deriva del link en cada dibujo (el día del mapa); el estado que
 * arranca del link va con useEstadoDeLaDireccion.
 */
export function useDireccionLeida(enEstaRuta: () => boolean): string | null {
  return useSyncExternalStore(
    sinSuscripcion,
    () => leerDireccion(enEstaRuta),
    () => (typeof window !== 'undefined' && leerDireccion(enEstaRuta) !== '' ? null : ''),
  );
}

/**
 * Estado que arranca de la dirección (?con=amigos, ?q=tango) sin romper la hidratación (auditoría PRO-06, 10/12/2026).
 * El HTML pre-armado se hizo sin la parte "?…": al hidratar se arranca igual que él (`desde('')`) y, ya montada la
 * página, se toma la de la dirección. Leída en el useState, el link compartido abría con otro chip marcado o el
 * buscador vacío, o React tiraba el HTML y armaba la página de cero. Navegando dentro del sitio se lee de entrada, sin
 * salto. Hasta que `leida` es true no hay que escribir la dirección (se pisaría con lo de por defecto) ni medir los
 * filtros (useMedirFiltros: lo del link no es un toque).
 */
export function useEstadoDeLaDireccion<T>(desde: (search: string) => T, enEstaRuta: () => boolean) {
  const search = useDireccionLeida(enEstaRuta);
  const [valor, setValor] = useState<T>(() => desde(search ?? ''));
  const [leida, setLeida] = useState(search !== null);
  if (!leida && search !== null) {
    setLeida(true);
    setValor(desde(search));
  }
  return [valor, setValor, leida] as const;
}

/** De dónde vino la visita: campaña (utm_*) e ids de clic de las redes y buscadores. */
const DE_ORIGEN = /^(utm_[a-z]+|fbclid|gclid|msclkid|ttclid|igshid)$/;

/**
 * Deja en la dirección la elección de la página (`query`: '' o '?a=b', tal como la arma la página) sin perder de dónde
 * vino la visita: los utm_* y fbclid del link se conservan. GA los lee recién al cargar (primer toque u 8 s); borrados
 * antes, la visita de /fb/<ruta> llegaba sin campaña ni utm_content (RED-30, 10/12/2026). No suma pasos al historial.
 */
export function escribirDireccion(path: string, query: string, hash = ''): void {
  const propia = new URLSearchParams(query);
  const extra = new URLSearchParams([...new URLSearchParams(window.location.search)].filter(([k]) => DE_ORIGEN.test(k) && !propia.has(k))).toString();
  const base = query === '?' ? '' : query;
  const search = extra ? `${base ? `${base}&` : '?'}${extra}` : base;
  if (window.location.pathname === path && window.location.search === search) return;
  window.history.replaceState(window.history.state, '', `${path}${search}${hash}`);
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string };

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    marcarFotoQueViaja(event.currentTarget);
    navigate(to);
  };
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

/**
 * “← Volver”: si se llegó desde otra página del sitio (y `accept` la acepta), vuelve atrás en el historial, con los
 * filtros y el lugar de la lista; si se entró directo, va a `fallback`.
 */
export function BackLink({ fallback, accept = () => true, children, className }: { fallback: string; accept?: (previous: string) => boolean; children: ReactNode; className?: string }) {
  const { previous } = useRouter();
  const back = previous && accept(previous) ? previous : null;
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!back || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.back();
  };
  return back ? (
    <a href={back} onClick={onClick} className={className}>
      {children}
    </a>
  ) : (
    <Link to={fallback} className={className}>
      {children}
    </Link>
  );
}

const LANDING_PATHS = new Set([...LANDINGS.map((l) => l.path), ...FECHA_PATHS, ...Object.keys(LANDING_ALIASES)]);

export type Route =
  | { name: 'home' }
  | { name: 'ideas' }
  | { name: 'coleccion'; kind: 'casa' | 'equipos'; slug?: string }
  | { name: 'idea'; id: string }
  | { name: 'saved' }
  | { name: 'how' }
  | { name: 'agenda' }
  | { name: 'event'; id: string }
  | { name: 'category'; slug: string }
  | { name: 'social' }
  | { name: 'family'; slug?: string }
  | { name: 'landing'; path: string }
  | { name: 'month'; ym: string }
  | { name: 'map' }
  | { name: 'quiz' }
  | { name: 'juegos'; juego?: 'famoso-por-barrio' | 'desafio' | 'pasaporche' }
  | { name: 'recorridos'; slug?: string }
  | { name: 'escapadas'; slug?: string; avion?: boolean }
  | { name: 'planes'; slug?: string }
  | { name: 'visit' }
  | { name: 'salida' }
  | { name: 'votar' }
  | { name: 'salida-armada' }
  | { name: 'hoy'; slug: string }
  | { name: 'creditos' }
  | { name: 'places'; id?: string; barrio?: string; tipo?: string }
  | { name: 'blog'; slug?: string; tag?: string; en?: true }
  | { name: 'search' }
  | { name: 'en'; place?: string; list?: boolean; walks?: boolean; walk?: string }
  | { name: 'en-whats-on' }
  | { name: 'en-day-trips' }
  | { name: 'legal'; page: string }
  | { name: 'publica-evento' }
  | { name: 'planificar'; page: string }
  | { name: 'not-found' };

export function matchRoute(path: string): Route {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/') return { name: 'home' };
  if (clean === '/ideas') return { name: 'ideas' };
  // Colecciones de Ideas (07/12/2026): planes en casa (por público) y con el equipo de trabajo.
  if (clean === '/ideas/en-casa') return { name: 'coleccion', kind: 'casa' };
  const enCasa = /^\/ideas\/en-casa\/([a-z0-9-]+)$/.exec(clean);
  if (enCasa?.[1]) return { name: 'coleccion', kind: 'casa', slug: enCasa[1] };
  if (clean === '/ideas/equipos') return { name: 'coleccion', kind: 'equipos' };
  if (clean === '/guardadas') return { name: 'saved' };
  if (clean === '/como-funciona') return { name: 'how' };
  if (clean === '/agenda') return { name: 'agenda' };
  // Publicá tu evento: subsección de la Agenda (dueño, 17/12/2026); la dirección del primer día abre la misma página.
  if (clean === '/agenda/publica-tu-evento' || clean === '/publica-tu-evento') return { name: 'publica-evento' };
  if (clean === '/redes') return { name: 'social' };
  if (clean === '/familia') return { name: 'family' };
  // /agenda/findes-largos (GEO, 11/12/2026) comparte el trozo de /de-visita; va antes que la página de una actividad.
  if (clean === '/de-visita' || clean === '/agenda/findes-largos') return { name: 'visit' };
  if (clean === '/arma-tu-salida') return { name: 'salida' };
  if (clean === '/nos-queda-bien' || clean === '/mis-dias' || clean === '/en/my-days') return { name: 'planificar', page: clean };
  if (clean === '/votar') return { name: 'votar' };
  if (clean === '/salida-armada') return { name: 'salida-armada' };
  const hoy = /^\/hoy\/([a-z0-9-]+)$/.exec(clean);
  if (hoy?.[1]) return { name: 'hoy', slug: hoy[1] };
  if (clean === '/creditos-fotos') return { name: 'creditos' };
  if (clean === '/buscar') return { name: 'search' };
  if (clean === '/mapa') return { name: 'map' };
  if (clean === '/que-plan-va-con-vos') return { name: 'quiz' };
  // Juegos (08/12/2026): escondidos hasta el lanzamiento (sin links, noindex, fuera del sitemap).
  if (clean === '/juegos') return { name: 'juegos' };
  if (clean === '/juegos/famoso-por-barrio') return { name: 'juegos', juego: 'famoso-por-barrio' };
  if (clean === '/juegos/desafio') return { name: 'juegos', juego: 'desafio' };
  if (clean === '/juegos/pasaporche') return { name: 'juegos', juego: 'pasaporche' };
  if (clean === '/recorridos') return { name: 'recorridos' };
  const recorrido = /^\/recorridos\/([a-z0-9-]+)$/.exec(clean);
  if (recorrido?.[1]) return { name: 'recorridos', slug: recorrido[1] };
  if (clean === '/planes') return { name: 'planes' };
  const plan = /^\/planes\/([a-z0-9-]+)$/.exec(clean);
  if (plan?.[1]) return { name: 'planes', slug: plan[1] };
  if (clean === '/escapadas') return { name: 'escapadas' };
  // Escapadas en avión (dueño, 11/12/2026): antes que la ficha de una escapada en auto, que usaría "en-avion" como slug.
  if (clean === '/escapadas/en-avion') return { name: 'escapadas', avion: true };
  const avion = /^\/escapadas\/en-avion\/([a-z0-9-]+)$/.exec(clean);
  if (avion?.[1]) return { name: 'escapadas', avion: true, slug: avion[1] };
  const escapada = /^\/escapadas\/([a-z0-9-]+)$/.exec(clean);
  if (escapada?.[1]) return { name: 'escapadas', slug: escapada[1] };
  if (clean === '/en') return { name: 'en' };
  if (clean === '/en/places') return { name: 'en', list: true };
  const enPlace = /^\/en\/places\/([a-z0-9-]+)$/.exec(clean);
  if (enPlace?.[1]) return { name: 'en', place: enPlace[1] };
  if (clean === '/en/walks') return { name: 'en', walks: true };
  const enWalk = /^\/en\/walks\/([a-z0-9-]+)$/.exec(clean);
  if (enWalk?.[1]) return { name: 'en', walk: enWalk[1] };
  // Índice de las guías en inglés (PRO-04): lo dibuja el blog, que ya tiene las tarjetas de cada guía.
  if (clean === '/en/guides') return { name: 'blog', en: true };
  // Qué hay esta semana, en inglés (PRO-04): sale solo de la agenda de la semana.
  if (clean === '/en/whats-on') return { name: 'en-whats-on' };
  // Escapadas en inglés (PRO-04): salen solas de los datos de cada escapada.
  if (clean === '/en/day-trips') return { name: 'en-day-trips' };
  if (clean === '/quienes-somos' || clean === '/como-verificamos' || clean === '/privacidad' || clean === '/terminos' || clean === '/contacto' || clean === '/fotosbuenosaires' || clean === '/para-lugares' || clean === '/como-nos-financiamos' || clean === '/publicidad') return { name: 'legal', page: clean.slice(1) };
  if (clean === '/lugares') return { name: 'places' };
  const tipo = /^\/lugares\/tipo\/([a-z0-9-]+)$/.exec(clean);
  if (tipo?.[1]) return { name: 'places', tipo: tipo[1] };
  const place = /^\/lugares\/([a-z0-9-]+)$/.exec(clean);
  if (place?.[1]) return { name: 'places', id: place[1] };
  const barrio = /^\/barrios\/([a-z0-9-]+)$/.exec(clean);
  if (barrio?.[1]) return { name: 'places', barrio: barrio[1] };
  if (clean === '/blog') return { name: 'blog' };
  const topic = /^\/blog\/tema\/([a-z0-9-]+)$/.exec(clean);
  if (topic?.[1]) return { name: 'blog', tag: topic[1] };
  const post = /^\/blog\/([a-z0-9-]+)$/.exec(clean);
  if (post?.[1]) return { name: 'blog', slug: post[1] };
  const family = /^\/familia\/([a-z0-9-]+)$/.exec(clean);
  if (family?.[1]) return { name: 'family', slug: family[1] };
  // Páginas temáticas de la agenda (hoy, finde, gratis, zonas): antes que la página de una actividad.
  if (LANDING_PATHS.has(clean)) return { name: 'landing', path: clean };
  // Qué hacer en un mes (/agenda/diciembre-2026): antes que la página de una actividad.
  const month = /^\/agenda\/([a-z]+-\d{4})$/.exec(clean);
  const ym = month?.[1] ? monthFromSlug(month[1]) : null;
  if (ym) return { name: 'month', ym };
  const category = /^\/agenda\/categoria\/([a-z-]+)$/.exec(clean);
  if (category?.[1]) return { name: 'category', slug: category[1] };
  const event = /^\/agenda\/([^/]+)$/.exec(clean);
  if (event?.[1]) {
    try {
      return { name: 'event', id: decodeURIComponent(event[1]) };
    } catch {
      return { name: 'not-found' };
    }
  }
  const idea = /^\/idea\/([^/]+)$/.exec(clean);
  if (idea?.[1]) {
    try {
      return { name: 'idea', id: decodeURIComponent(idea[1]) };
    } catch {
      return { name: 'not-found' };
    }
  }
  return { name: 'not-found' };
}
