import { PageHeading } from '../components/PageHeading';
import { guideShareUrl } from '../components/ShareGuide';
import { ShareMenu } from '../components/ShareMenu';
import { PLACE_COORDS } from '../places/coords';
import { MAP_H, MAP_W, frame, toMap } from '../places/mapGeo';
import { PLACES, type Place } from '../places/places';
import { placeImage, placePath } from '../places/paths';
import { RECORRIDOS, RECORRIDOS_PATH, recorridoBySlug, recorridoPath, type Recorrido } from '../places/recorridos';
import { Link } from '../router';
import { NotFoundPage } from './NotFoundPage';
import { PlanThumb } from '../components/PlanThumb';
import { WALK_SLUGS } from '../i18n/langSwitch';

const placeOf = (id: string) => PLACES.find((p) => p.id === id) as Place;

/** Camino a pie en Google Maps, parada por parada (se abre en la app o en la web de Maps). */
export function walkingUrl(r: Pick<Recorrido, 'stops'>): string {
  const q = (id: string) => {
    const c = PLACE_COORDS[id];
    return c ? `${c[0]},${c[1]}` : `${placeOf(id).name}, Buenos Aires`;
  };
  const ids = r.stops.map((s) => s.place);
  const u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1');
  u.searchParams.set('origin', q(ids[0]!));
  u.searchParams.set('destination', q(ids[ids.length - 1]!));
  if (ids.length > 2) u.searchParams.set('waypoints', ids.slice(1, -1).map(q).join('|'));
  u.searchParams.set('travelmode', 'walking');
  return u.toString();
}

/** El texto para WhatsApp: el plan entero, listo para mandar al grupo. */
export function whatsappText(r: Recorrido): string {
  const stops = r.stops.map((s, i) => `${i + 1}. ${placeOf(s.place).name} (${s.when.toLowerCase()})`).join('\n');
  return `Che, ¿hacemos esto? ${r.title}\n${stops}\n${guideShareUrl(recorridoPath(r.slug), 'whatsapp')}`;
}

/** Mapa del recorrido con las paradas numeradas (también lo usan los recorridos en inglés, con `en`). */
export function RouteMap({ r, en = false }: { r: Pick<Recorrido, 'stops'>; en?: boolean }) {
  const pts = r.stops.flatMap((s) => {
    const c = PLACE_COORDS[s.place];
    const p = c ? toMap(c[0], c[1]) : null;
    return p ? [p] : [];
  });
  if (pts.length < 2) return null;
  const box = frame(pts, 300);
  const rad = Math.max(9, Math.round(box.w / 32));
  return (
    <figure className="map-figure">
      <svg className="map-svg" viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="img" aria-label={`${en ? 'Walking route map' : 'Mapa del recorrido'}: ${r.stops.map((s) => placeOf(s.place).name).join(', ')}`}>
        <image href="/mapa/base.webp" x={0} y={0} width={MAP_W} height={MAP_H} />
        <polyline className="map-route" points={pts.map((p) => `${p.x},${p.y}`).join(' ')} />
        {pts.map((p, i) => (
          <g key={i}>
            <circle className="map-pin" cx={p.x} cy={p.y} r={rad} />
            <text className="map-num" x={p.x} y={p.y} fontSize={rad * 1.2} textAnchor="middle" dominantBaseline="central">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="map-credit">
        {en ? 'Map' : 'Mapa'}: © <a href="https://www.openstreetmap.org/copyright">{en ? 'OpenStreetMap contributors' : 'colaboradores de OpenStreetMap'}</a>
      </figcaption>
    </figure>
  );
}

function Detail({ r }: { r: Recorrido }) {
  return (
    <article className="places">
      <PageHeading title={r.title} />
      <p className="lead lead--small">{r.lead}</p>
      <p className="city-where">
        <strong>Cuánto lleva:</strong> {r.length}. <strong>Mejor día:</strong> {r.bestDay}.
      </p>
      <div className="hero-more">
        <a
          className="btn btn--primary"
          href={`https://wa.me/?text=${encodeURIComponent(whatsappText(r))}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="recorrido"
          data-ev-id={r.slug}
          data-ev-label="whatsapp"
        >
          Mandarlo por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>{' '}
        <ShareMenu path={recorridoPath(r.slug)} text={r.title} type="recorrido" id={r.slug} campaign="guia" />{' '}
        <a className="btn btn--secondary" href={walkingUrl(r)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="recorrido" data-ev-id={r.slug}>
          Ver el camino en Maps<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
      </div>
      <RouteMap r={r} />
      <h2 className="section-title">Paso a paso</h2>
      <ol className="city-list">
        {r.stops.map((s, i) => {
          const p = placeOf(s.place);
          return (
            <li key={s.place} className="city-item">
              <PlanThumb id={p.id} clave={p.kind} own={placeImage(p)} />
              <span className="city-when">
                {i + 1}. {s.when}
              </span>
              <Link to={placePath(p.id)} className="city-title">
                {p.name}
              </Link>
              <span className="city-where">{s.tip}</span>
            </li>
          );
        })}
      </ol>
      <h2 className="section-title">Antes de salir</h2>
      <ul>
        {r.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="agenda-source">
        No publicamos horarios ni precios porque cambian: confirmá en el sitio oficial de cada lugar. <Link to="/agenda/hoy">Qué hay hoy en la agenda</Link> ·{' '}
        <Link to={RECORRIDOS_PATH}>Otros recorridos</Link>
        {WALK_SLUGS[r.slug] && (
          <>
            {' '}·{' '}
            <Link to={`/en/walks/${WALK_SLUGS[r.slug]}`} hrefLang="en" lang="en">
              Read in English
            </Link>
          </>
        )}
      </p>
    </article>
  );
}

/** /recorridos y /recorridos/:slug */
export function RecorridosPage({ slug }: { slug?: string }) {
  if (slug) {
    const r = recorridoBySlug(slug);
    return r ? <Detail r={r} /> : <NotFoundPage />;
  }
  return (
    <div className="places">
      <PageHeading title="Recorridos a pie por Buenos Aires" />
      <p className="lead lead--small">
        Días armados por barrio, con lugares en orden, consejos y el camino en el mapa. Elegí uno y mandalo al grupo por WhatsApp con un toque.
      </p>
      <ul className="city-list">
        {RECORRIDOS.map((r) => {
          const first = placeOf(r.stops[0]!.place);
          return (
            <li key={r.slug}>
              <Link to={recorridoPath(r.slug)} className="city-item">
                <PlanThumb id={first.id} clave={first.kind} own={placeImage(first)} />
                <span className="city-when">{r.length}</span>
                <span className="city-title">{r.title}</span>
                <span className="city-where">{r.stops.map((s) => placeOf(s.place).name).join(' · ')}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="agenda-source">
        <Link to="/mapa">Ver todos los lugares en el mapa</Link> · <Link to="/lugares">Lugares barrio por barrio</Link>
      </p>
    </div>
  );
}
