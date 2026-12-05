import { useEffect, useMemo, useRef, useState } from 'react';
import type { CircleMarker, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapPage.css';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { zoneOf, ZONES, type Zone } from '../events/zones';
import { PLACE_COORDS } from '../places/coords';
import { PLACES, type Place, PLACE_GROUPS, filterFromQuery, groupOf, type PlaceGroup } from '../places/places';
import { placeMapUrl, placePath, placePhotoSrc } from '../places/paths';
import { Link, useRouter } from '../router';
import { ESCAPADAS, escapadaPath, tiempoLabel, type Escapada } from '../escapadas/escapadas';
import { fotoEscapada, gancho } from '../escapadas/foto';

// Mapa interactivo (dueño, 03/12/2026: "la UX del mapa es malísima"): se acerca con dos dedos o la rueda, se arrastra,
// va a pantalla completa y cada punto abre un pop up con la info. Base de OpenStreetMap (Leaflet); sin pedir ubicación.

type Layer = 'todo' | 'lugares' | 'agenda';
type ZoneChip = Zone | 'Escapadas' | 'all';

export interface PlacePin {
  kind: 'place';
  key: string;
  lat: number;
  lng: number;
  zone: string;
  place: Place;
}
/** Una sala con todo lo que pasa ahí esta semana (varias actividades en el mismo punto van en un solo pop up). */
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

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Contenido del pop up (HTML escapado; los links internos los maneja el router). */
export function popupHtml(pin: Pin, today: string): string {
  if (pin.kind === 'escapada') {
    const e = pin.escapada;
    const src = fotoEscapada(e);
    const photo = src ? `<img src="${src}" alt="" width="640" height="400">` : '';
    const href = escapadaPath(e.slug);
    return `<div class="map-pop">${photo}<p class="map-pop__kind">Escapada · ${esc(tiempoLabel(e.minutos))} en auto · ${e.km} km</p><a class="map-pop__title" href="${href}" data-ev="map_pick" data-ev-type="escapada" data-ev-id="${esc(e.slug)}">${esc(e.nombre)}</a><p>${esc(gancho(e))}</p><p class="map-pop__actions"><a href="${href}">Ver la escapada</a></p></div>`;
  }
  if (pin.kind === 'place') {
    const p = pin.place;
    const photo = p.photo !== false ? `<img src="${placePhotoSrc(p.id)}" alt="" width="640" height="400">` : '';
    return `<div class="map-pop">${photo}<p class="map-pop__kind">${esc(p.kind)} · ${esc(p.barrio)}${p.free ? ' · Gratis' : ''}</p><a class="map-pop__title" href="${placePath(p.id)}" data-ev="map_pick" data-ev-type="place" data-ev-id="${esc(p.id)}">${esc(p.name)}</a><p>${esc(p.why)}</p><p class="map-pop__actions"><a href="${placePath(p.id)}">Ver el lugar</a> · <a href="${esc(placeMapUrl(p))}" target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id="${esc(p.id)}">Cómo llegar</a></p></div>`;
  }
  const shown = pin.events.slice(0, 4);
  const rest = pin.events.length - shown.length;
  const items = shown
    .map((e) => `<li><span class="map-pop__kind">${esc(formatDates(e, today))}${e.free === true ? ' · Gratis' : ''}</span><a href="${agendaPath(e.id)}" data-ev="map_pick" data-ev-type="event" data-ev-id="${esc(e.id)}">${esc(displayTitle(e.title))}</a></li>`)
    .join('');
  const more = rest > 0 ? `<p class="map-pop__actions"><a href="/agenda">Y ${rest} más en la agenda</a></p>` : '';
  const count = pin.events.length === 1 ? 'Esta semana' : `${pin.events.length} actividades esta semana`;
  return `<div class="map-pop"><p class="map-pop__kind">${count}</p><p class="map-pop__title">${esc(pin.venue)}</p><ul>${items}</ul>${more}</div>`;
}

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

/** /mapa: lugares para ir cualquier día y lo que pasa esta semana, en un mapa que se mueve. */
export function MapPage({ now }: { now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const { navigate } = useRouter();
  // ?capa=agenda (desde la Agenda) abre directo lo que pasa esta semana.
  const [layer, setLayer] = useState<Layer>(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('capa') === 'agenda' ? 'agenda' : 'todo'));
  const [zone, setZone] = useState<ZoneChip>('all');
  // ?tipo= (desde Lugares o las páginas por tipo) abre el mapa ya filtrado.
  const initial = typeof window === 'undefined' ? 'all' : filterFromQuery(window.location.search);
  const [group, setGroup] = useState<PlaceGroup | 'all'>(initial === 'chicos' || initial === 'gratis' ? 'all' : initial);
  const [onlyFree, setOnlyFree] = useState(initial === 'gratis');
  const [kids, setKids] = useState(initial === 'chicos');
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<CircleMarker[]>([]);
  const [ready, setReady] = useState(false);

  const places = useMemo(() => placePins(), []);
  const venues = useMemo(() => venuePins(filterEvents(AGENDA_EVENTS, 'week', today)), [today]);
  const escapadas = useMemo(() => escapadaPins(), []);

  const pins: Pin[] = [
    ...(layer === 'agenda' ? [] : places.filter((p) => (!onlyFree || p.place.free) && (!kids || p.place.kids) && (group === 'all' || groupOf(p.place.kind) === group))),
    ...(layer === 'agenda' || onlyFree || group !== 'all' ? [] : escapadas.filter((p) => !kids || p.escapada.chicos)),
    ...(layer === 'lugares' || kids || group !== 'all' ? [] : venues.flatMap((v) => (onlyFree ? (v.events.some((e) => e.free === true) ? [{ ...v, events: v.events.filter((e) => e.free === true) }] : []) : [v]))),
  ];
  const nPlaces = pins.filter((p) => p.kind === 'place').length;
  const nEscapadas = pins.filter((p) => p.kind === 'escapada').length;
  const nEvents = pins.reduce((n, p) => n + (p.kind === 'venue' ? p.events.length : 0), 0);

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
      map.current = m;
      setReady(true);
    });
    return () => {
      alive = false;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Marcas: se rehacen cuando cambian los filtros.
  const pinKey = pins.map((p) => `${p.key}:${p.kind === 'venue' ? p.events.length : 0}`).join('|');
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    void import('leaflet').then((L) => {
      for (const mk of markers.current) mk.remove();
      markers.current = pins.map((p) =>
        L.circleMarker([p.lat, p.lng], { ...STYLE[p.kind], className: `map-dot map-dot--${p.kind}` })
          .bindPopup(popupHtml(p, today), { maxWidth: 280, minWidth: 220, autoPanPadding: [16, 16] })
          // Leaflet mete el texto del tooltip como HTML: se escapa (el nombre de la sala viene de fuentes externas).
          .bindTooltip(esc(p.kind === 'place' ? p.place.name : p.kind === 'escapada' ? `Escapada: ${p.escapada.nombre}` : p.venue), { direction: 'top', offset: [0, -8] })
          .addTo(m),
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pinKey resume pins
  }, [ready, pinKey, today]);

  // Zona: el mapa vuela hasta ella.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    void import('leaflet').then((L) => {
      if (zone === 'all') return void m.flyToBounds(CIUDAD, { duration: 0.6 });
      const inZone = [...places, ...(zone === 'Escapadas' ? escapadas : [])].filter((p) => p.zone === zone);
      if (inZone.length) m.flyToBounds(L.latLngBounds(inZone.map((p) => [p.lat, p.lng])), { padding: [24, 24], duration: 0.6 });
    });
  }, [zone, ready, places, escapadas]);

  // Pantalla completa: el mapa ocupa todo, sin scroll atrás; Esc sale.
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

  // Los links internos del pop up van por el router (sin recargar la página). Enter sobre un link también dispara click.
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest('a') : null;
      const href = a?.getAttribute('href');
      if (a && href?.startsWith('/') && !a.target) {
        e.preventDefault();
        setFull(false);
        navigate(href);
      }
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [navigate]);

  const chip = (on: boolean, label: string, onPress: () => void) => (
    <button type="button" className="btn btn--chip" aria-pressed={on} onClick={onPress}>
      {label}
    </button>
  );

  return (
    <div className="places map-page">
      <PageHeading title="Mapa de planes en Buenos Aires" />
      <p className="lead lead--small">Tocá un punto para ver qué es y cómo llegar. Acercate con dos dedos o con la rueda del mouse.</p>

      <div className="quick-audience chip-row" role="group" aria-label="Qué mostrar">
        {chip(layer === 'todo', 'Todo', () => setLayer('todo'))}
        {chip(layer === 'lugares', 'Lugares', () => setLayer('lugares'))}
        {chip(layer === 'agenda', 'Esta semana', () => (setLayer('agenda'), setKids(false), setGroup('all')))}
        {chip(onlyFree, 'Gratis', () => setOnlyFree((v) => !v))}
        {layer !== 'agenda' && chip(kids, 'Con chicos', () => setKids((v) => !v))}
      </div>
      {layer !== 'agenda' && (
        <div className="quick-audience chip-row" role="group" aria-label="Tipo de lugar">
          {chip(group === 'all', 'Todos los tipos', () => setGroup('all'))}
          {PLACE_GROUPS.map((g) => (
            <span key={g.id}>{chip(group === g.id, g.label, () => setGroup(g.id))}</span>
          ))}
        </div>
      )}
      <div className="quick-audience chip-row" role="group" aria-label="Zona">
        {chip(zone === 'all', 'Toda la ciudad', () => setZone('all'))}
        {ZONES.map((z) => (
          <span key={z}>{chip(zone === z, ZONE_LABEL[z], () => setZone(z))}</span>
        ))}
        {chip(zone === 'Escapadas', 'Escapadas', () => setZone('Escapadas'))}
      </div>

      <div ref={wrap} className={`map-wrap${full ? ' is-full' : ''}`}>
        <div ref={box} className="map-canvas" role="region" aria-label={`Mapa: ${nPlaces} lugares, ${nEscapadas} escapadas y ${nEvents} actividades de esta semana`} />
        <button type="button" className="btn btn--secondary map-full-btn" onClick={() => setFull((v) => !v)} aria-pressed={full}>
          {full ? 'Cerrar' : 'Pantalla completa'}
        </button>
        <p className="map-legend" aria-hidden="true">
          {layer !== 'agenda' && (
            <span>
              <i className="map-key map-key--place" /> {nPlaces} lugares
            </span>
          )}
          {nEscapadas > 0 && (
            <span>
              <i className="map-key map-key--escapada" /> {nEscapadas} escapadas
            </span>
          )}
          {layer !== 'lugares' && !kids && group === 'all' && (
            <span>
              <i className="map-key map-key--venue" /> {nEvents} actividades esta semana
            </span>
          )}
        </p>
      </div>

      {/* Para lectores de pantalla y teclado: lo mismo que el mapa, como links. */}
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
