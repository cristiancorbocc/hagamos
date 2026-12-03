import { useMemo, useState, type KeyboardEvent } from 'react';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { zoneOf, ZONES, type Zone } from '../events/zones';
import { PLACE_COORDS } from '../places/coords';
import { FULL, MAP_H, MAP_W, frame, toMap, type Box } from '../places/mapGeo';
import { PLACES, type Place } from '../places/places';
import { placeMapUrl, placePath, placePhotoSrc } from '../places/paths';
import { Link } from '../router';

type Layer = 'lugares' | 'agenda';
type Pin =
  | { kind: 'place'; id: string; x: number; y: number; zone: string; place: Place }
  | { kind: 'event'; id: string; x: number; y: number; zone: string; event: AgendaEvent };

const ZONE_LABEL: Record<Zone, string> = { Centro: 'Centro', 'Palermo y Chacarita': 'Palermo', Norte: 'Norte', Sur: 'Sur', Oeste: 'Oeste' };

/** Mapa de lugares y de la agenda de la semana, por zona. Sin pedir la ubicación: cada uno elige la zona. */
export function MapPage({ now }: { now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  // ?capa=agenda (desde la Agenda) abre directo lo que pasa esta semana.
  const [layer, setLayer] = useState<Layer>(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('capa') === 'agenda' ? 'agenda' : 'lugares'));
  const [zone, setZone] = useState<Zone | 'all'>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const [kids, setKids] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const placePins = useMemo<Pin[]>(
    () =>
      PLACES.flatMap((p) => {
        const c = PLACE_COORDS[p.id];
        const pt = c ? toMap(c[0], c[1]) : null;
        return pt ? [{ kind: 'place' as const, id: p.id, ...pt, zone: p.zone, place: p }] : [];
      }),
    [],
  );
  const eventPins = useMemo<Pin[]>(
    () =>
      filterEvents(AGENDA_EVENTS, 'week', today).flatMap((e) => {
        const pt = e.lat !== null && e.lng !== null ? toMap(e.lat, e.lng) : null;
        return pt ? [{ kind: 'event' as const, id: e.id, ...pt, zone: zoneOf(e) ?? '', event: e }] : [];
      }),
    [today],
  );

  const all = layer === 'lugares' ? placePins : eventPins;
  const pins = all.filter(
    (p) =>
      (zone === 'all' || p.zone === zone) &&
      (!onlyFree || (p.kind === 'place' ? p.place.free : p.event.free === true)) &&
      (!kids || (p.kind === 'place' && p.place.kids)),
  );
  const box: Box = zone === 'all' ? FULL : frame(all.filter((p) => p.zone === zone));
  // Los puntos se ven del mismo tamaño en la ciudad entera y en una zona.
  const r = Math.max(7, Math.round(box.w / 60));
  const pick = pins.find((p) => p.id === selected) ?? null;
  const choose = (id: string) => setSelected((s) => (s === id ? null : id));
  const onKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(id);
    }
  };
  const escapadas = PLACES.filter((p) => p.zone === 'Escapadas');

  return (
    <div className="places">
      <PageHeading title="Mapa de planes en Buenos Aires" />
      <p className="lead lead--small">
        Lugares para ir cualquier día y lo que hay esta semana en la agenda, en el mapa. Elegí una zona para acercarte: no
        te pedimos tu ubicación.
      </p>

      <div className="quick-audience chip-row" role="group" aria-label="Qué mostrar">
        <button type="button" className="btn btn--chip" aria-pressed={layer === 'lugares'} onClick={() => (setLayer('lugares'), setSelected(null))}>
          Lugares
        </button>
        <button
          type="button"
          className="btn btn--chip"
          aria-pressed={layer === 'agenda'}
          onClick={() => (setLayer('agenda'), setKids(false), setSelected(null))}
        >
          Agenda de esta semana
        </button>
        <button type="button" className="btn btn--chip" aria-pressed={onlyFree} onClick={() => setOnlyFree((v) => !v)}>
          Gratis
        </button>
        {layer === 'lugares' && (
          <button type="button" className="btn btn--chip" aria-pressed={kids} onClick={() => setKids((v) => !v)}>
            Con chicos
          </button>
        )}
      </div>
      <div className="quick-audience chip-row" role="group" aria-label="Zona">
        <button type="button" className="btn btn--chip" aria-pressed={zone === 'all'} onClick={() => (setZone('all'), setSelected(null))}>
          Toda la ciudad
        </button>
        {ZONES.map((z) => (
          <button key={z} type="button" className="btn btn--chip" aria-pressed={zone === z} onClick={() => (setZone(z), setSelected(null))}>
            {ZONE_LABEL[z]}
          </button>
        ))}
      </div>

      <figure className="map-figure">
        <svg
          className="map-svg"
          viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
          role="group"
          aria-label={`Mapa: ${pins.length} ${layer === 'lugares' ? 'lugares' : 'actividades'}${zone === 'all' ? '' : ` en ${ZONE_LABEL[zone]}`}`}
        >
          <image href="/mapa/base.webp" x={0} y={0} width={MAP_W} height={MAP_H} />
          {/* El elegido se dibuja último, para que quede arriba de los demás. */}
          {[...pins].sort((a, b) => Number(a.id === selected) - Number(b.id === selected)).map((p) => {
            const name = p.kind === 'place' ? p.place.name : displayTitle(p.event.title);
            const on = p.id === selected;
            return (
              <circle
                key={p.id}
                className={`map-pin${p.kind === 'event' ? ' map-pin--event' : ''}${on ? ' is-on' : ''}`}
                cx={p.x}
                cy={p.y}
                r={on ? r * 1.5 : r}
                role="button"
                tabIndex={0}
                aria-label={name}
                aria-pressed={on}
                onClick={() => choose(p.id)}
                onKeyDown={onKey(p.id)}
              >
                <title>{name}</title>
              </circle>
            );
          })}
        </svg>
        <figcaption className="map-credit">
          Mapa: ©{' '}
          <a href="https://www.openstreetmap.org/copyright" rel="license">
            colaboradores de OpenStreetMap
          </a>
        </figcaption>
      </figure>

      {pick && (
        <div className="city-list map-pick" aria-live="polite">
          {pick.kind === 'place' ? (
            <div className="city-item">
              {pick.place.photo !== false && <img className="city-thumb" src={placePhotoSrc(pick.place.id)} alt="" width={160} height={100} decoding="async" />}
              <span className="city-when">{pick.place.kind}</span>
              <Link to={placePath(pick.place.id)} className="city-title">
                {pick.place.name}
              </Link>
              <span className="city-where">
                {pick.place.barrio} · {pick.place.why}
              </span>
              <a href={placeMapUrl(pick.place)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={pick.place.id}>
                Cómo llegar<span className="visually-hidden"> (se abre en otra pestaña)</span>
              </a>
            </div>
          ) : (
            <div className="city-item">
              <span className="city-when">{formatDates(pick.event, today)}</span>
              <Link to={agendaPath(pick.event.id)} className="city-title">
                {displayTitle(pick.event.title)}
              </Link>
              <span className="city-where">
                {pick.event.category}
                {pick.event.venue ? ` · ${pick.event.venue}` : ''}
                {pick.event.free === true ? ' · Gratis' : ''}
              </span>
            </div>
          )}
        </div>
      )}

      <section className="home-city" aria-labelledby="map-list">
        <h2 id="map-list" className="section-title">
          {layer === 'lugares' ? 'Lugares' : 'Actividades'} en el mapa <span className="section-count">{pins.length}</span>
        </h2>
        <ul className="map-list">
          {pins.map((p) => (
            <li key={p.id}>
              {p.kind === 'place' ? (
                <Link to={placePath(p.place.id)}>{p.place.name}</Link>
              ) : (
                <Link to={agendaPath(p.event.id)}>{displayTitle(p.event.title)}</Link>
              )}
              <span className="city-where"> · {p.kind === 'place' ? p.place.barrio : formatDates(p.event, today)}</span>
            </li>
          ))}
        </ul>
        {layer === 'agenda' && (
          <p className="agenda-source">
            Solo aparecen las actividades con dirección exacta. <Link to="/agenda">Ver toda la agenda</Link>.
          </p>
        )}
      </section>

      {layer === 'lugares' && (
        <section className="home-city" aria-labelledby="map-escapadas">
          <h2 id="map-escapadas" className="section-title">
            Fuera del mapa: escapadas cerca
          </h2>
          <ul className="map-list">
            {escapadas.map((p) => (
              <li key={p.id}>
                <Link to={placePath(p.id)}>{p.name}</Link>
                <span className="city-where"> · {p.barrio}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
