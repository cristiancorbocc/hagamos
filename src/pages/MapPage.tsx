import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { CircleMarker, LatLngBounds, Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapPage.css';
import '../components/Cerca.css';
import { trackEvent } from '../analytics/analytics';
import type { LatLng } from '../places/nearby';
import { AbiertoAhora } from '../components/AbiertoAhora';
import { BookmarkToggle } from '../components/BookmarkToggle';
import { LugaresTabs } from '../components/LugaresTabs';
import { PageHeading } from '../components/PageHeading';
import { PhotoScope } from '../components/PhotoScope';
import { PlanThumb } from '../components/PlanThumb';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, isPreset, nextDate, occursBetween, parseWhen } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { momentosDe, type Momento } from '../events/times';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { MAPA_ZONA_SLUG } from '../components/MiniMapa';
import { zoneOf, ZONES, type Zone } from '../events/zones';
import { PLACE_COORDS } from '../places/coords';
import { abiertoAhora, ahoraEnBA, esFeriado } from '../places/horarios';
import { PLACES, type Place, type PlaceKind, PLACE_GROUPS, filterFromQuery, inGroup, type PlaceGroup } from '../places/places';
import { placeImage, placeMapUrl, placePath } from '../places/paths';
import { SITE_URL } from '../config/site';
import { whatsappHref } from '../domain/shareLinks';
import { FiltroGrupo, FiltrosPanel } from '../components/FiltrosPanel';
import { useMedirFiltros } from '../analytics/useMedirFiltros';
import { Link, escribirDireccion, useDireccionLeida, useEstadoDeLaDireccion } from '../router';
import { useAnnounce } from '../state/AppState';
import { ESCAPADAS, escapadaPath, tiempoLabel, type Escapada } from '../escapadas/escapadas';
import { fotoEscapada, gancho } from '../escapadas/foto';

// "Planes a menos de 2 km" (dueño 11/12/2026) vive acá desde el 15/12/2026 ("donde hace más sentido que esté"): la
// lista y su código viajan aparte y se arman recién cuando la persona toca "Cerca mío" o "Ver planes cerca".
const LazyCercaLista = lazy(() => import('../components/CercaLista').then((m) => ({ default: m.CercaLista })));

// Mapa interactivo (dueño, 03/12/2026: "la UX del mapa es malísima"; 07/12/2026: "avanzá con todo"). Una fila de
// capas que es también la leyenda, filtros plegados, puntos agrupados que se abren al acercarse, "Cerca mío" (la
// ubicación queda en el navegador: no se guarda ni se manda), una hoja con la ficha al tocar un punto y, abajo, la
// lista de lo que se ve en el mapa. Base de OpenStreetMap (Leaflet) en tonos neutros.

type Kind = 'place' | 'escapada' | 'venue';
type ZoneChip = Zone | 'Escapadas' | 'all';

export interface PlacePin {
  kind: 'place';
  key: string;
  lat: number;
  lng: number;
  zone: string;
  place: Place;
}
/** Una sala con todo lo que pasa ahí esta semana (varias actividades en el mismo punto van juntas). */
export interface VenuePin {
  kind: 'venue';
  key: string;
  lat: number;
  lng: number;
  zone: string;
  venue: string;
  events: AgendaEvent[];
}
/** Una escapada de /escapadas (pueblos y lugares a menos de 4 horas en auto): color propio en el mapa. */
export interface EscapadaPin {
  kind: 'escapada';
  key: string;
  lat: number;
  lng: number;
  zone: string;
  escapada: Escapada;
}
export type Pin = PlacePin | VenuePin | EscapadaPin;

export const escapadaPins = (): EscapadaPin[] =>
  ESCAPADAS.map((e) => ({ kind: 'escapada' as const, key: `e:${e.slug}`, lat: e.coords[0], lng: e.coords[1], zone: 'Escapadas', escapada: e }));

/** Zona en el link del mapa (?zona=palermo): una lista cerrada, nunca el texto tal cual. */
const ZONE_SLUG = MAPA_ZONA_SLUG;

export interface MapaFiltros {
  soloAgenda: boolean;
  zone: ZoneChip;
  group: PlaceGroup | 'all';
  onlyFree: boolean;
  kids: boolean;
  momento: Momento | 'all';
  dia: string | null;
  /** Rubro dentro del tipo de lugar (Pizzería, Museo…), barrio y texto buscado (12/2026). */
  rubro?: PlaceKind | 'all';
  barrio?: string;
  q?: string;
}

/** Los filtros del mapa en el link (07/12/2026): se comparte "gratis de noche en Palermo" tal cual se ve. */
export function mapaQuery(f: MapaFiltros): string {
  const q = new URLSearchParams();
  if (f.soloAgenda) q.set('capa', 'agenda');
  if (f.dia) q.set('fecha', f.dia);
  if (f.group !== 'all') q.set('tipo', f.group);
  if (f.group !== 'all' && f.rubro && f.rubro !== 'all') q.set('rubro', f.rubro);
  if (f.zone !== 'all') q.set('zona', ZONE_SLUG[f.zone]);
  if (f.barrio) q.set('barrio', f.barrio);
  if (f.q?.trim()) q.set('q', f.q.trim());
  if (f.onlyFree) q.set('gratis', '1');
  if (f.kids) q.set('chicos', '1');
  if (f.momento !== 'all') q.set('momento', f.momento);
  const s = q.toString();
  return s ? `?${s}` : '';
}

const enMapa = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/mapa');
const capaDe = (search: string) => new URLSearchParams(search).get('capa') === 'agenda';
/** ?tipo= de Lugares: "chicos" y "gratis" son atajos que van a sus propios filtros; el resto es un grupo. */
function grupoDe(search: string): PlaceGroup | 'all' {
  const t = filterFromQuery(search);
  return t === 'chicos' || t === 'gratis' ? 'all' : t;
}

/** Lee la zona y el momento del link contra listas cerradas (un valor desconocido = sin filtro). */
export function leerMapaQuery(search: string): { zone: ZoneChip; momento: Momento | 'all'; gratis: boolean; chicos: boolean } {
  const q = new URLSearchParams(search);
  const z = (Object.keys(ZONE_SLUG) as Array<Zone | 'Escapadas'>).find((k) => ZONE_SLUG[k] === q.get('zona'));
  const m = q.get('momento');
  return { zone: z ?? 'all', momento: m === 'tarde' || m === 'noche' ? m : 'all', gratis: q.get('gratis') === '1', chicos: q.get('chicos') === '1' };
}

/** Sin tildes ni mayúsculas, para buscar "cafe" y encontrar "Café". */
export const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const conCoords = PLACES.filter((p) => PLACE_COORDS[p.id]);
/** Rubros y barrios que de verdad tienen lugares en el mapa (listas cerradas: el link nunca trae texto tal cual). */
export const MAPA_RUBROS: readonly PlaceKind[] = [...new Set(conCoords.map((p) => p.kind))];
export const MAPA_BARRIOS: readonly string[] = [...new Set(conCoords.map((p) => p.barrio))].sort((a, b) => a.localeCompare(b, 'es'));

const RUBRO_LABEL: Partial<Record<PlaceKind, string>> = {
  Museo: 'Museos',
  Parque: 'Parques',
  Paseo: 'Paseos',
  Mirador: 'Miradores',
  Restaurante: 'Restaurantes',
  Parrilla: 'Parrillas',
  Bodegón: 'Bodegones',
  Pizzería: 'Pizzerías',
  Heladería: 'Heladerías',
  Coctelería: 'Cocteleras',
  Cervecería: 'Cervecerías',
  Terraza: 'Terrazas',
  Milonga: 'Milongas',
  Peña: 'Peñas',
  Boliche: 'Boliches',
  Experiencia: 'Experiencias',
  Clases: 'Clases',
  Juegos: 'Juegos y bowling',
  'Café y bar': 'Cafés y bares',
  'Bar notable': 'Bares notables',
  'Feria y mercado': 'Ferias y mercados',
  'Música en vivo': 'Música en vivo',
  'Parque temático': 'Parques temáticos',
};
export const rubroLabel = (k: PlaceKind) => RUBRO_LABEL[k] ?? k;

/** Rubro, barrio y búsqueda del link, contra listas cerradas (el texto buscado se recorta y solo se compara). */
export function leerMapaExtra(search: string): { rubro: PlaceKind | 'all'; barrio: string; q: string } {
  const p = new URLSearchParams(search);
  const rubro = MAPA_RUBROS.find((k) => k === p.get('rubro'));
  const barrio = MAPA_BARRIOS.find((b) => b === p.get('barrio'));
  return { rubro: rubro ?? 'all', barrio: barrio ?? '', q: (p.get('q') ?? '').slice(0, 60) };
}

const ZONE_LABEL: Record<Zone, string> = { Centro: 'Centro', 'Palermo y Chacarita': 'Palermo', Norte: 'Norte', Sur: 'Sur', Oeste: 'Oeste' };

/** Coordenadas de una actividad: las propias o las de su sala. */
export function eventCoords(e: AgendaEvent): readonly [number, number] | null {
  if (e.lat !== null && e.lng !== null) return [e.lat, e.lng];
  return e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null;
}

export function placePins(): PlacePin[] {
  return PLACES.flatMap((p) => {
    const c = PLACE_COORDS[p.id];
    return c ? [{ kind: 'place' as const, key: `p:${p.id}`, lat: c[0], lng: c[1], zone: p.zone, place: p }] : [];
  });
}

/** Actividades de la semana agrupadas por punto: una marca por sala. */
export function venuePins(events: AgendaEvent[]): VenuePin[] {
  const by = new Map<string, VenuePin>();
  for (const e of events) {
    const c = eventCoords(e);
    if (!c) continue;
    const key = `v:${c[0].toFixed(4)},${c[1].toFixed(4)}`;
    const pin = by.get(key) ?? { kind: 'venue' as const, key, lat: c[0], lng: c[1], zone: zoneOf(e) ?? '', venue: e.venue ? venueKey(e.venue) : displayTitle(e.title), events: [] };
    pin.events.push(e);
    by.set(key, pin);
  }
  return [...by.values()];
}

/**
 * Agrupa los puntos que caen a menos de `cell` píxeles entre sí (grilla en coordenadas de pantalla del zoom actual).
 * Sin librerías: 400 puntos se agrupan en menos de un milisegundo.
 */
export function clusterPins<T extends { lat: number; lng: number }>(pins: readonly T[], project: (lat: number, lng: number) => { x: number; y: number }, cell = 52): T[][] {
  const by = new Map<string, T[]>();
  for (const p of pins) {
    const { x, y } = project(p.lat, p.lng);
    const k = `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
    by.set(k, [...(by.get(k) ?? []), p]);
  }
  return [...by.values()];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const pinName = (p: Pin) => (p.kind === 'place' ? p.place.name : p.kind === 'escapada' ? `Escapada: ${p.escapada.nombre}` : p.venue);

// Encuadre inicial: la ciudad, de Núñez a La Boca y de Liniers al río (los lugares de las afueras quedan a un zoom).
const CIUDAD: [[number, number], [number, number]] = [
  [-34.66, -58.47],
  [-34.545, -58.36],
];

const STYLE = {
  place: { radius: 8, color: '#fff', weight: 2, fillColor: '#ff4f1f', fillOpacity: 1 },
  venue: { radius: 8, color: '#fff', weight: 2, fillColor: '#1d1d1b', fillOpacity: 1 },
  // Escapadas: amarillo de la marca con borde negro, un poco más grande (se ven de lejos, con el mapa alejado).
  escapada: { radius: 10, color: '#1d1d1b', weight: 2.5, fillColor: '#ffc21a', fillOpacity: 1 },
};

/** La ficha que sube desde abajo al tocar un punto (antes, un globito chico de Leaflet con HTML armado a mano). */
export function MapSheet({ pin, today, onClose, periodo = 'esta semana' }: { pin: Pin; today: string; onClose: () => void; periodo?: string }) {
  const external = ' (se abre en otra pestaña)';
  let body;
  if (pin.kind === 'place') {
    const p = pin.place;
    const img = placeImage(p);
    body = (
      <>
        {img && <img className="map-sheet__img" src={img.src} alt="" width={640} height={400} />}
        <p className="map-sheet__kind">
          {p.kind} · {p.barrio}
          {p.free ? ' · Gratis' : ''} <AbiertoAhora id={p.id} />
        </p>
        <h2 className="map-sheet__title">
          <Link to={placePath(p.id)} data-ev="map_pick" data-ev-type="place" data-ev-id={p.id}>
            {p.name}
          </Link>
        </h2>
        <p className="map-sheet__text">{p.why}</p>
        <div className="map-sheet__actions">
          <Link to={placePath(p.id)} className="btn btn--primary btn--small">
            Ver el lugar
          </Link>
          <a className="btn btn--secondary btn--small" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
            Cómo llegar<span className="visually-hidden">{external}</span>
          </a>
          <BookmarkToggle kind="lugar" id={p.id} title={p.name} icon />
        </div>
      </>
    );
  } else if (pin.kind === 'escapada') {
    const e = pin.escapada;
    const src = fotoEscapada(e);
    body = (
      <>
        {src && <img className="map-sheet__img" src={src} alt="" width={640} height={400} />}
        <p className="map-sheet__kind">
          Escapada · {tiempoLabel(e.minutos)} en auto · {e.km} km
        </p>
        <h2 className="map-sheet__title">
          <Link to={escapadaPath(e.slug)} data-ev="map_pick" data-ev-type="escapada" data-ev-id={e.slug}>
            {e.nombre}
          </Link>
        </h2>
        <p className="map-sheet__text">{gancho(e)}</p>
        <div className="map-sheet__actions">
          <Link to={escapadaPath(e.slug)} className="btn btn--primary btn--small">
            Ver la escapada
          </Link>
        </div>
      </>
    );
  } else {
    const shown = pin.events.slice(0, 4);
    const rest = pin.events.length - shown.length;
    body = (
      <>
        <p className="map-sheet__kind">{pin.events.length === 1 ? periodo.charAt(0).toUpperCase() + periodo.slice(1) : `${pin.events.length} actividades ${periodo}`}</p>
        <h2 className="map-sheet__title">{pin.venue}</h2>
        <ul className="map-sheet__list">
          {shown.map((e) => (
            <li key={e.id}>
              <Link to={agendaPath(e.id)} data-ev="map_pick" data-ev-type="event" data-ev-id={e.id}>
                {displayTitle(e.title)}
              </Link>
              <span>
                {formatDates(e, today)}
                {e.free === true ? ' · Gratis' : ''}
              </span>
            </li>
          ))}
        </ul>
        {/* De la sala a la agenda (07/12/2026): la agenda abre buscando esta sala, con todas sus funciones. */}
        {pin.events.length > 1 && (
          <p className="map-sheet__actions">
            <Link to={`/agenda?q=${encodeURIComponent(pin.venue)}`} className="btn btn--secondary btn--small" data-ev="explore" data-ev-id="mapa_sala">
              {rest > 0 ? `Ver las ${pin.events.length} en la agenda` : 'Ver en la agenda'}
            </Link>
          </p>
        )}
      </>
    );
  }
  return (
    <section className="map-sheet" aria-label={pinName(pin)}>
      <button type="button" className="map-sheet__close" onClick={onClose}>
        <span aria-hidden="true">×</span>
        <span className="visually-hidden">Cerrar la ficha</span>
      </button>
      {body}
    </section>
  );
}

/** /mapa: lugares para ir cualquier día, escapadas y lo que pasa esta semana, en un mapa que se mueve. */
export function MapPage({ now }: { now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const announce = useAnnounce();
  // Los filtros vienen del link. Al hidratar, todo arranca como el HTML pre-armado (sin "?…") y, ya montada la página,
  // se toma del link: así React reusa el HTML en vez de armar la página de cero (PRO-06, ver useEstadoDeLaDireccion).
  // ?capa=agenda (desde la Agenda) abre directo lo que pasa esta semana; ?tipo= (desde Lugares) abre ya filtrado.
  const search = useDireccionLeida(enMapa) ?? '';
  // Mapa del día (07/12/2026): ?capa=agenda&fecha=AAAA-MM-DD (desde la tira de la Agenda) muestra solo ese día.
  const pedido = capaDe(search) ? parseWhen(search, today) : null;
  const dia = pedido && !isPreset(pedido) ? pedido : null;
  const periodo = !dia ? 'esta semana' : dia === today ? 'hoy' : 'ese día';
  const [show, setShow, leida] = useEstadoDeLaDireccion<Record<Kind, boolean>>((s) => ({ place: !capaDe(s), escapada: !capaDe(s), venue: true }), enMapa);
  const [zone, setZone] = useEstadoDeLaDireccion((s) => leerMapaQuery(s).zone, enMapa);
  const [group, setGroup] = useEstadoDeLaDireccion(grupoDe, enMapa);
  const [onlyFree, setOnlyFree] = useEstadoDeLaDireccion((s) => filterFromQuery(s) === 'gratis' || leerMapaQuery(s).gratis, enMapa);
  const [kids, setKids] = useEstadoDeLaDireccion((s) => filterFromQuery(s) === 'chicos' || leerMapaQuery(s).chicos, enMapa);
  const [rubro, setRubro] = useEstadoDeLaDireccion((s) => (grupoDe(s) !== 'all' ? leerMapaExtra(s).rubro : 'all'), enMapa);
  const [barrio, setBarrio] = useEstadoDeLaDireccion((s) => leerMapaExtra(s).barrio, enMapa);
  const [q, setQ] = useEstadoDeLaDireccion((s) => leerMapaExtra(s).q, enMapa);
  const [abierto, setAbierto] = useState<Date | null>(null);
  const [momento, setMomento] = useEstadoDeLaDireccion((s) => leerMapaQuery(s).momento, enMapa);
  const [full, setFull] = useState(false);
  const [selected, setSelected] = useState<Pin | null>(null);
  const [inView, setInView] = useState<string[] | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<Array<CircleMarker | Marker>>([]);
  const ring = useRef<CircleMarker | null>(null);
  const me = useRef<CircleMarker | null>(null);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(0);

  const places = useMemo(() => placePins(), []);
  const venues = useMemo(
    () => venuePins(dia ? AGENDA_EVENTS.filter((e) => occursBetween(e, dia, dia)) : filterEvents(AGENDA_EVENTS, 'week', today)),
    [dia, today],
  );
  const escapadas = useMemo(() => escapadaPins(), []);
  const feriado = abierto ? esFeriado(ahoraEnBA(abierto).fecha) : false;

  const nq = normalizar(q);
  const placeOk = (p: Place) =>
    (!onlyFree || p.free) &&
    (!kids || p.kids) &&
    (group === 'all' || inGroup(p, group)) &&
    (rubro === 'all' || p.kind === rubro) &&
    (!barrio || p.barrio === barrio) &&
    (!nq || normalizar(`${p.name} ${p.barrio}`).includes(nq)) &&
    (!abierto || abiertoAhora(p.id, abierto, feriado) === true);
  const eventOk = (e: AgendaEvent) =>
    (!onlyFree || e.free === true) &&
    (momento === 'all' || momentosDe(e, dia ?? nextDate(e, today)).includes(momento)) &&
    (!barrio || e.barrio === barrio) &&
    (!nq || normalizar(`${e.venue ?? ''} ${displayTitle(e.title)} ${e.barrio ?? ''}`).includes(nq));
  // La zona también filtra (07/12/2026): con "Palermo" puesto, los números y los puntos son solo de Palermo.
  const enZona = (p: Pin) => zone === 'all' || p.zone === zone;
  const placeList = places.filter((p) => enZona(p) && placeOk(p.place));
  const escapadaList = onlyFree || group !== 'all' || barrio || abierto || momento !== 'all' ? [] : escapadas.filter((p) => enZona(p) && (!kids || p.escapada.chicos) && (!nq || normalizar(`${p.escapada.nombre} ${p.escapada.partido}`).includes(nq)));
  const venueList = kids || group !== 'all' || abierto ? [] : venues.filter(enZona).flatMap((v) => (v.events.some(eventOk) ? [{ ...v, events: v.events.filter(eventOk) }] : []));
  const nEvents = venueList.reduce((n, p) => n + p.events.length, 0);
  const pins: Pin[] = [...(show.place ? placeList : []), ...(show.escapada ? escapadaList : []), ...(show.venue ? venueList : [])];
  // "Gratis" va a la vista; el resto, en el panel de filtros (patrón único, 07/12/2026).
  useMedirFiltros('mapa', { capas: (Object.keys(show) as Kind[]).filter((k) => show[k]).join('+') || 'ninguna', tipo: group, where: zone, free: onlyFree, kids, abierto: Boolean(abierto), momento, when: dia ?? 'semana' }, pins.length, leida);
  const nFilters = [group !== 'all', rubro !== 'all', Boolean(barrio), Boolean(nq), kids, Boolean(abierto), momento !== 'all', zone !== 'all'].filter(Boolean).length;
  // Rubros del tipo elegido que tienen al menos un lugar (con "Todos los tipos" no se muestran).
  const rubros = group === 'all' ? [] : MAPA_RUBROS.filter((k) => conCoords.some((p) => p.kind === k && inGroup(p, group)));
  const limpiar = () => {
    setGroup('all');
    setRubro('all');
    setBarrio('');
    setQ('');
    setKids(false);
    setAbierto(null);
    setMomento('all');
    setZone('all');
  };
  const activosNombres = [
    group !== 'all' && PLACE_GROUPS.find((g) => g.id === group)?.label,
    rubro !== 'all' && rubroLabel(rubro),
    barrio && `Barrio ${barrio}`,
    zone !== 'all' && (zone === 'Escapadas' ? 'Escapadas' : `Zona ${ZONE_LABEL[zone]}`),
    nq && `Búsqueda “${q.trim()}”`,
    kids && 'Con chicos',
    onlyFree && 'Gratis',
    abierto && 'Abierto ahora',
    momento !== 'all' && (momento === 'tarde' ? 'De tarde' : 'De noche'),
  ].filter((x): x is string => Boolean(x));

  // Crear el mapa (solo en el navegador).
  useEffect(() => {
    let alive = true;
    void import('leaflet').then((L) => {
      if (!alive || !box.current || map.current) return;
      const m = L.map(box.current, { zoomControl: true, scrollWheelZoom: true, tap: true } as L.MapOptions);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>',
      }).addTo(m);
      m.attributionControl.setPrefix(false);
      m.fitBounds(CIUDAD);
      m.on('zoomend', () => setZoom(m.getZoom()));
      map.current = m;
      setZoom(m.getZoom());
      setReady(true);
    });
    return () => {
      alive = false;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // En todo lo que sigue, `map.current !== m` = la persona salió del mapa mientras cargaba: ya no hay dónde dibujar.
  // Marcas: se rehacen cuando cambian los filtros o el zoom. Los puntos cercanos van juntos en un círculo con el número.
  const pinKey = pins.map((p) => `${p.key}:${p.kind === 'venue' ? p.events.length : 0}`).join('|');
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    void import('leaflet').then((L) => {
      if (map.current !== m) return;
      for (const mk of markers.current) mk.remove();
      const z = m.getZoom();
      const groups = z >= 16 ? pins.map((p) => [p]) : clusterPins(pins, (lat, lng) => m.project([lat, lng], z));
      markers.current = groups.map((g) => {
        if (g.length === 1) {
          const p = g[0]!;
          return (
            L.circleMarker([p.lat, p.lng], { ...STYLE[p.kind], className: `map-dot map-dot--${p.kind}` })
              .on('click', () => setSelected(p))
              // Leaflet mete el texto del tooltip como HTML: se escapa (el nombre de la sala viene de fuentes externas).
              .bindTooltip(esc(pinName(p)), { direction: 'top', offset: [0, -8] })
              .addTo(m)
          );
        }
        const lead = (['place', 'venue', 'escapada'] as const).reduce((a, k) => (g.filter((p) => p.kind === k).length > g.filter((p) => p.kind === a).length ? k : a), 'place' as Kind);
        const bounds = L.latLngBounds(g.map((p) => [p.lat, p.lng] as [number, number]));
        // Solo un número dentro del ícono: nada de texto de afuera.
        const size = g.length < 10 ? 34 : g.length < 50 ? 40 : 46;
        return L.marker(bounds.getCenter(), {
          icon: L.divIcon({ className: `map-cluster map-cluster--${lead}`, html: `<span>${g.length}</span>`, iconSize: [size, size] }),
          keyboard: true,
          title: `${g.length} lugares juntos: tocá para acercarte`,
        })
          .on('click', () => m.flyToBounds(bounds.pad(0.3), { maxZoom: 17, duration: 0.5 }))
          .addTo(m);
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pinKey resume pins
  }, [ready, pinKey, zoom]);

  // Lo que se ve en el mapa: para la lista de abajo. Se actualiza al soltar el mapa.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const update = () => {
      const b: LatLngBounds = m.getBounds();
      setInView(pins.filter((p) => b.contains([p.lat, p.lng])).map((p) => p.key));
    };
    update();
    m.on('moveend', update);
    return () => {
      m.off('moveend', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pinKey resume pins
  }, [ready, pinKey]);

  // El punto elegido queda marcado con un anillo y el mapa lo centra.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    void import('leaflet').then((L) => {
      if (map.current !== m) return;
      ring.current?.remove();
      ring.current = null;
      if (!selected) return;
      ring.current = L.circleMarker([selected.lat, selected.lng], { radius: 15, color: '#ff4f1f', weight: 3, fill: false, interactive: false, className: 'map-ring' }).addTo(m);
      m.panTo([selected.lat, selected.lng], { animate: true });
    });
  }, [selected, ready]);

  // Zona: el mapa vuela hasta ella.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    void import('leaflet').then((L) => {
      if (map.current !== m) return;
      if (barrio) {
        const enBarrio = places.filter((p) => p.place.barrio === barrio);
        if (enBarrio.length) return void m.flyToBounds(L.latLngBounds(enBarrio.map((p) => [p.lat, p.lng])), { padding: [24, 24], maxZoom: 16, duration: 0.6 });
      }
      if (zone === 'all') return void m.flyToBounds(CIUDAD, { duration: 0.6 });
      const inZone = [...places, ...(zone === 'Escapadas' ? escapadas : [])].filter((p) => p.zone === zone);
      if (inZone.length) m.flyToBounds(L.latLngBounds(inZone.map((p) => [p.lat, p.lng])), { padding: [24, 24], duration: 0.6 });
    });
  }, [zone, barrio, ready, places, escapadas]);

  // Búsqueda o rubro nuevos: el mapa se encuadra en los resultados (así la lista de abajo los muestra).
  const pinsRef = useRef(pins);
  useEffect(() => {
    pinsRef.current = pins;
  });
  useEffect(() => {
    const m = map.current;
    if (!ready || !m || (!nq && rubro === 'all')) return;
    const t = setTimeout(() => {
      const ps = pinsRef.current;
      if (ps.length < 1 || ps.length > 60) return;
      void import('leaflet').then((L) => map.current === m && m.flyToBounds(L.latLngBounds(ps.map((p) => [p.lat, p.lng] as [number, number])), { padding: [32, 32], maxZoom: 16, duration: 0.5 }));
    }, 400);
    return () => clearTimeout(t);
  }, [nq, rubro, ready]);

  // Pantalla completa: el mapa ocupa todo, sin scroll atrás; Esc sale (o cierra la ficha primero).
  useEffect(() => {
    document.documentElement.classList.toggle('map-lock', full);
    setTimeout(() => map.current?.invalidateSize(), 50);
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('map-lock');
    };
  }, [full]);

  // "Cerca mío": pide la ubicación una vez, solo al tocar el botón. No se guarda ni se manda a ningún lado.
  // Además arma, debajo del mapa, la lista de planes a menos de 2 km.
  const [cercaPos, setCercaPos] = useState<LatLng | null>(null);
  const [cercaEstado, setCercaEstado] = useState<'idle' | 'buscando' | 'error'>('idle');
  const cercaMio = () => {
    if (!('geolocation' in navigator)) {
      setCercaEstado('error');
      return announce('Este navegador no comparte la ubicación. Elegí una zona.');
    }
    setCercaEstado('buscando');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCercaPos([coords.latitude, coords.longitude]);
        setCercaEstado('idle');
        const m = map.current;
        if (!m) return;
        void import('leaflet').then((L) => {
          if (map.current !== m) return;
          me.current?.remove();
          me.current = L.circleMarker([coords.latitude, coords.longitude], { radius: 9, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1, interactive: false, className: 'map-me' }).addTo(m);
          m.flyTo([coords.latitude, coords.longitude], 15, { duration: 0.6 });
        });
      },
      (err) => {
        setCercaEstado('error');
        trackEvent('cerca', { label: err.code === err.PERMISSION_DENIED ? 'denegado' : 'error' });
        announce('No pudimos ver dónde estás. Revisá el permiso de ubicación o elegí una zona.');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  // /mapa#cerca (el botón del Pasaporche): la persona ya pidió ver qué hay cerca, así que la lista se arma sin otro toque.
  const cerca = useRef<HTMLElement>(null);
  const alLlegar = useRef(cercaMio);
  useEffect(() => {
    if (window.location.hash !== '#cerca') return;
    const reloj = window.setTimeout(() => {
      cerca.current?.scrollIntoView({ block: 'start' });
      trackEvent('cerca', { label: 'pasaporche' });
      alLlegar.current();
    });
    return () => window.clearTimeout(reloj);
  }, []);

  const wrap = useRef<HTMLDivElement>(null);
  const pick = (p: Pin) => {
    setSelected(p);
    wrap.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const chip = (on: boolean, label: string, onPress: () => void) => (
    <button type="button" className="btn btn--chip" aria-pressed={on} onClick={onPress}>
      {label}
    </button>
  );
  const layerChip = (k: Kind, label: string, n: number) => (
    <button type="button" className="btn btn--chip map-layer" aria-pressed={show[k]} onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}>
      <i className={`map-key map-key--${k}`} aria-hidden="true" />
      {label}
      <span className="chip-count">{n}</span>
    </button>
  );

  const query = mapaQuery({ soloAgenda: !show.place && !show.escapada && show.venue, zone, group, onlyFree, kids, momento, dia, rubro, barrio, q });
  // El link sigue a los filtros (sin sumar pasos al historial): copiar la dirección o volver atrás conserva el mapa.
  // Hasta tomar los filtros del link (al hidratar) no se escribe: se pisaría el link con lo de por defecto.
  useEffect(() => {
    if (!leida) return;
    escribirDireccion(window.location.pathname, query, window.location.hash);
  }, [query, leida]);
  const shareHref = whatsappHref(`Mirá este mapa de planes: ${SITE_URL}/mapa${query}`, 'mapa');
  const visible = inView ? pins.filter((p) => inView.includes(p.key)) : pins;
  const listed = visible.slice(0, 12);

  return (
    <div className="places map-page">
      <PageHeading title="Mapa de planes en Buenos Aires" />
      <LugaresTabs actual="mapa" />

      {/* Capas = leyenda: cada color se prende y se apaga. Los filtros finos van plegados. */}
      <div className="quick-audience chip-row map-layers" role="group" aria-label="Qué mostrar">
        <FiltrosPanel
          activos={nFilters}
          resultados={pins.length}
          unidad={pins.length === 1 ? 'punto en el mapa' : 'puntos en el mapa'}
          onLimpiar={limpiar}
        >
          <FiltroGrupo titulo="Buscar">
            <div className="map-search">
              <label htmlFor="map-q">Buscar en el mapa</label>
              <input id="map-q" type="search" inputMode="search" enterKeyHint="search" autoComplete="off" maxLength={60} placeholder="Nombre de un lugar o barrio" value={q} onChange={(ev) => setQ(ev.target.value)} />
            </div>
          </FiltroGrupo>
          <FiltroGrupo titulo="Cuándo">
            {chip(Boolean(abierto), 'Abierto ahora', () => setAbierto((v) => (v ? null : (now ?? new Date()))))}
            {chip(momento === 'tarde', 'De tarde', () => setMomento((v) => (v === 'tarde' ? 'all' : 'tarde')))}
            {chip(momento === 'noche', 'De noche', () => setMomento((v) => (v === 'noche' ? 'all' : 'noche')))}
          </FiltroGrupo>
          <FiltroGrupo titulo="Con quién">{chip(kids, 'Con chicos', () => setKids((v) => !v))}</FiltroGrupo>
          <FiltroGrupo titulo="Tipo de lugar">
            {chip(group === 'all', 'Todos los tipos', () => {
              setGroup('all');
              setRubro('all');
            })}
            {PLACE_GROUPS.map((g) => (
              <span key={g.id}>
                {chip(group === g.id, g.label, () => {
                  setGroup(g.id);
                  setRubro('all');
                })}
              </span>
            ))}
          </FiltroGrupo>
          {rubros.length > 1 && (
            <FiltroGrupo titulo="Rubro">
              {chip(rubro === 'all', 'Todos los rubros', () => setRubro('all'))}
              {rubros.map((k) => (
                <span key={k}>{chip(rubro === k, rubroLabel(k), () => setRubro((v) => (v === k ? 'all' : k)))}</span>
              ))}
            </FiltroGrupo>
          )}
          <FiltroGrupo titulo="Barrio">
            <label className={barrio ? 'select-pill select-pill--on' : 'select-pill'}>
              <span className="visually-hidden">Barrio</span>
              <select
                value={barrio}
                onChange={(ev) => {
                  setBarrio(ev.target.value);
                  setZone('all');
                }}
              >
                <option value="">Todos los barrios</option>
                {MAPA_BARRIOS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
          </FiltroGrupo>
          <FiltroGrupo titulo="Zona">
            {chip(zone === 'all', 'Toda la ciudad', () => setZone('all'))}
            {ZONES.map((z) => (
              <span key={z}>{chip(zone === z, ZONE_LABEL[z], () => {
                    setZone(z);
                    setBarrio('');
                  })}</span>
            ))}
            {chip(zone === 'Escapadas', 'Escapadas', () => {
              setZone('Escapadas');
              setBarrio('');
            })}
          </FiltroGrupo>
          {abierto && <p className="section-hint">“Abierto ahora” muestra solo lugares con horario confirmado en su fuente y calles para recorrer de 8 a 21.</p>}
        </FiltrosPanel>
        {chip(onlyFree, 'Gratis', () => setOnlyFree((v) => !v))}
        {layerChip('place', 'Lugares', placeList.length)}
        {layerChip('venue', dia ? (dia === today ? 'Hoy' : 'Ese día') : 'Esta semana', nEvents)}
        {layerChip('escapada', 'Escapadas', escapadaList.length)}
      </div>
      <div ref={wrap} className={`map-wrap${full ? ' is-full' : ''}`}>
        <div
          ref={box}
          className="map-canvas"
          role="region"
          aria-label={`Mapa: ${show.place ? placeList.length : 0} lugares, ${show.escapada ? escapadaList.length : 0} escapadas y ${show.venue ? nEvents : 0} actividades de ${periodo}`}
        />
        <button type="button" className="btn btn--secondary map-full-btn" onClick={() => setFull((v) => !v)} aria-pressed={full}>
          {full ? 'Cerrar' : 'Pantalla completa'}
        </button>
        <button type="button" className="map-me-btn" onClick={cercaMio} data-ev="filtro" data-ev-type="mapa" data-ev-id="cerca_mio">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          Cerca mío
        </button>
        {selected && <MapSheet pin={selected} today={today} periodo={periodo} onClose={() => setSelected(null)} />}
      </div>

      <p className="map-share">
        <a className="btn btn--quiet btn--small" href={shareHref} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="map" data-ev-label="whatsapp_mapa">
          Compartir este mapa<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
        </a>
      </p>

      {/* Planes a menos de 2 km (dueño 11/12; en el Mapa desde el 15/12/2026). El navegador pide permiso recién al tocar. */}
      <section ref={cerca} id="cerca" className="cerca" aria-labelledby="cerca-title">
        <h2 id="cerca-title" className="section-title">
          Planes a menos de 2 km
        </h2>
        {cercaPos ? (
          <Suspense fallback={<p className="cerca-lead">Buscando planes cerca…</p>}>
            <LazyCercaLista pos={cercaPos} />
          </Suspense>
        ) : (
          <>
            <p className="cerca-lead">
              ¿Querés ver qué hay para hacer cerca de donde estás? Usamos tu ubicación solo para ordenar la lista: no la guardamos ni la mandamos a ningún lado.
            </p>
            <div className="card-actions">
              <button
                type="button"
                className="btn btn--primary"
                disabled={cercaEstado === 'buscando'}
                onClick={() => {
                  trackEvent('cerca', { label: 'permitido' });
                  cercaMio();
                }}
              >
                Ver planes cerca
              </button>
            </div>
            {cercaEstado === 'buscando' && (
              <p className="cerca-lead" role="status">
                Buscando planes cerca…
              </p>
            )}
            {cercaEstado === 'error' && (
              <p className="cerca-lead" role="status">
                No pudimos ver dónde estás. Revisá el permiso de ubicación del navegador o elegí una zona en los filtros.
              </p>
            )}
          </>
        )}
      </section>

      {/* Lo que se ve en el mapa, como lista: se toca y el mapa lo marca. También sirve sin mapa (teclado y lectores). */}
      <section className="map-list" aria-labelledby="map-list-title">
        <h2 id="map-list-title" className="section-title">
          En esta parte del mapa <span className="section-count">{visible.length}</span>
        </h2>
        {pins.length === 0 ? (
          <div className="map-empty">
            <p>
              No hay nada con {activosNombres.length ? `estos filtros: ${activosNombres.join(', ')}` : 'las capas que dejaste prendidas'}.{' '}
              {activosNombres.length ? 'Sacá alguno (empezá por el último) o limpiá todos.' : 'Prendé alguna capa de arriba.'}
            </p>
            {activosNombres.length > 0 && (
              <button
                type="button"
                className="btn btn--secondary btn--small"
                onClick={() => {
                  limpiar();
                  setOnlyFree(false);
                }}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : visible.length === 0 ? (
          <p>No hay nada con esos filtros en esta parte del mapa. Alejate o sacá algún filtro.</p>
        ) : (
          <PhotoScope key={listed.map((p) => p.key).join('|')}>
            <ul className="city-list">
              {listed.map((p) => (
                <li key={p.key}>
                  <button type="button" className="city-item map-list__item" aria-pressed={selected?.key === p.key} onClick={() => pick(p)}>
                    {p.kind === 'place' ? (
                      <PlanThumb id={p.place.id} clave={p.place.kind} own={placeImage(p.place)} />
                    ) : (
                      <i className={`map-key map-key--${p.kind} map-list__dot`} aria-hidden="true" />
                    )}
                    <span className="city-when">{p.kind === 'place' ? p.place.kind : p.kind === 'escapada' ? `Escapada · ${tiempoLabel(p.escapada.minutos)}` : p.events.length === 1 ? periodo.charAt(0).toUpperCase() + periodo.slice(1) : `${p.events.length} actividades`}</span>
                    <span className="city-title">{p.kind === 'place' ? p.place.name : p.kind === 'escapada' ? p.escapada.nombre : p.venue}</span>
                    <span className="city-where">{p.kind === 'place' ? p.place.barrio : p.kind === 'escapada' ? p.escapada.partido : displayTitle(p.events[0]!.title)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {visible.length > listed.length && <p className="section-hint">Acercá el mapa para ver los otros {visible.length - listed.length}.</p>}
          </PhotoScope>
        )}
      </section>

      {/* Para lectores de pantalla y buscadores: todo lo del mapa, como links. */}
      <ul className="visually-hidden">
        {pins.map((p) =>
          p.kind === 'place' ? (
            <li key={p.key}>
              <Link to={placePath(p.place.id)}>{p.place.name}</Link>, {p.place.barrio}
            </li>
          ) : p.kind === 'escapada' ? (
            <li key={p.key}>
              Escapada: <Link to={escapadaPath(p.escapada.slug)}>{p.escapada.nombre}</Link>, {tiempoLabel(p.escapada.minutos)} en auto
            </li>
          ) : (
            p.events.map((e) => (
              <li key={`${p.key}:${e.id}`}>
                <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>, {p.venue}, {formatDates(e, today)}
              </li>
            ))
          ),
        )}
      </ul>
    </div>
  );
}
