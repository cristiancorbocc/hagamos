import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHeading } from '../components/PageHeading';
import { PlanThumb } from '../components/PlanThumb';
import { guideShareUrl } from '../components/ShareGuide';
import { ShareMenu } from '../components/ShareMenu';
import { EN_PLACES, enPlacePath } from '../places/en';
import { PLACES, type Place } from '../places/places';
import { placeImage, placePath } from '../places/paths';
import { recorridoPath } from '../places/recorridos';
import { WALKS, WALKS_PATH, walkBySlug, walkPath, type WalkEn } from '../places/walksEn';
import { Link } from '../router';
import { ToursGuiados } from '../monetizacion/Afiliado';
import { GYG_BA_WALKING } from '../monetizacion/config';
import { RouteMap, walkingUrl } from './RecorridosPage';

// Recorridos a pie en inglés (/en/walks y /en/walks/:slug), para turistas (check de turismo, 08/12/2026).

export const WALKS_TITLE = 'Walking routes in Buenos Aires: a day by neighborhood';
export const WALKS_DESCRIPTION = `${WALKS.length} self-guided walks in Buenos Aires: San Telmo and La Boca, Recoleta, Palermo’s parks, the historic center and more, with stops in order, a map and the route in Google Maps.`;

const placeOf = (id: string) => PLACES.find((p) => p.id === id) as Place;

/** Text for WhatsApp: the whole plan, ready to send. */
export function walkWhatsappText(w: WalkEn): string {
  const stops = w.stops.map((s, i) => `${i + 1}. ${placeOf(s.place).name} (${s.when.toLowerCase()})`).join('\n');
  return `Shall we do this? ${w.title}\n${stops}\n${guideShareUrl(walkPath(w.slug), 'whatsapp')}`;
}

/** The place page in English if it exists; otherwise the Spanish one. */
function StopLink({ p }: { p: Place }) {
  return EN_PLACES[p.id] ? (
    <Link to={enPlacePath(p.id)} className="city-title">
      {p.name}
    </Link>
  ) : (
    <Link to={placePath(p.id)} className="city-title" hrefLang="es">
      {p.name}
    </Link>
  );
}

function WalkDetail({ w }: { w: WalkEn }) {
  return (
    <article className="places en-page" lang="en">
      <Breadcrumbs en trail={[['In English', '/en'], ['Walks', WALKS_PATH], [w.title, walkPath(w.slug)]]} />
      <PageHeading title={w.title} />
      <p className="lead lead--small">{w.lead}</p>
      <p className="city-where">
        <strong>How long:</strong> {w.length}. <strong>Best day:</strong> {w.bestDay}.
      </p>
      <div className="hero-more">
        <a
          className="btn btn--primary"
          href={`https://wa.me/?text=${encodeURIComponent(walkWhatsappText(w))}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="recorrido"
          data-ev-id={w.slug}
          data-ev-label="whatsapp"
        >
          Send it on WhatsApp<span className="visually-hidden"> (opens in a new tab)</span>
        </a>{' '}
        <ShareMenu path={walkPath(w.slug)} text={w.title} type="recorrido" id={w.slug} campaign="guia" en />{' '}
        <a className="btn btn--secondary" href={walkingUrl(w)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="recorrido" data-ev-id={w.slug}>
          Walking route in Maps<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>
      <RouteMap r={w} en />
      <h2 className="section-title">Step by step</h2>
      <ol className="city-list">
        {w.stops.map((s, i) => {
          const p = placeOf(s.place);
          return (
            <li key={s.place} className="city-item">
              <PlanThumb id={p.id} clave={p.kind} own={placeImage(p)} />
              <span className="city-when">
                {i + 1}. {s.when}
              </span>
              <StopLink p={p} />
              <span className="city-where">{s.tip}</span>
            </li>
          );
        })}
      </ol>
      <h2 className="section-title">Before you go</h2>
      <ul>
        {w.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="agenda-source">
        We never list opening hours or prices because they change: check the official website of each place. <Link to={WALKS_PATH}>More walks</Link> ·{' '}
        <Link to={recorridoPath(w.es)} hrefLang="es" lang="es">
          Leer en español
        </Link>
      </p>
    </article>
  );
}

function WalksIndex() {
  return (
    <div className="places en-page" lang="en">
      <Breadcrumbs en trail={[['In English', '/en'], ['Walks', WALKS_PATH]]} />
      <PageHeading title={WALKS_TITLE} />
      <p className="lead lead--small">
        Self-guided days by neighborhood, with the stops in order, local tips and the route on the map. Pick one and send it to your group on
        WhatsApp in one tap.
      </p>
      <ul className="city-list">
        {WALKS.map((w) => {
          const first = placeOf(w.stops[0]!.place);
          return (
            <li key={w.slug}>
              <Link to={walkPath(w.slug)} className="city-item">
                <PlanThumb id={first.id} clave={first.kind} own={placeImage(first)} />
                <span className="city-when">{w.length}</span>
                <span className="city-title">{w.title}</span>
                <span className="city-where">{w.stops.map((s) => placeOf(s.place).name).join(' · ')}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <ToursGuiados
        id="en_walks"
        intro="Prefer someone to walk you around? Guided walking tours are booked on GetYourGuide, a partner site."
        tours={[{ url: GYG_BA_WALKING, texto: 'Guided walking tours in Buenos Aires' }]}
      />
      <p className="agenda-source">
        <Link to="/en/places">Places in English</Link> · <Link to="/en">Visitor’s guide</Link> ·{' '}
        <Link to="/recorridos" hrefLang="es" lang="es">
          Leer en español
        </Link>
      </p>
    </div>
  );
}

/** /en/walks and /en/walks/:slug */
export function EnWalks({ slug }: { slug?: string }) {
  if (!slug) return <WalksIndex />;
  const w = walkBySlug(slug);
  if (!w) {
    return (
      <article className="en-page" lang="en">
        <PageHeading title="This page doesn’t exist" />
        <p>
          <Link to={WALKS_PATH} className="btn btn--primary">
            See all walks in English
          </Link>
        </p>
      </article>
    );
  }
  return <WalkDetail w={w} />;
}
