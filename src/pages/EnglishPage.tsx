import './BlogPage.css';
import { PlacePhoto } from '../components/PlaceCard';
import { PageHeading } from '../components/PageHeading';
import { CONTACT_EMAIL } from '../config/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EN_KIND, EN_PLACES, EN_PLACE_EXTRA, EN_PLACE_IDS, EN_PLACES_PATH, EN_SECTIONS, enPlacePath } from '../places/en';
import { PLACES, placeMapUrl, placePath, type Place } from '../places/places';
import { Link } from '../router';
import { useEnglish } from '../i18n/useEnglish';
import { EN_GUIDES_PATH, postPath, visiblePosts } from '../blog/posts';
import { EnWalks } from './EnWalksPage';
import { ToursGuiados } from '../monetizacion/Afiliado';
import { GYG_BA, GYG_POR_LUGAR } from '../monetizacion/config';
import { WALKS, WALKS_PATH, walkPath } from '../places/walksEn';

/** Every published guide in English, newest first. */
const EN_GUIDES = visiblePosts(false, 'en');

// First English page (for visitors): the best answer to “things to do in Buenos Aires”, linking to the Spanish guide.
// Same rules as the Spanish site: no opening hours or prices (they change), real places, honest about what is in Spanish.
export const EN_PATH = '/en';
export const EN_TITLE = 'Things to do in Buenos Aires: neighborhoods, places and what’s on';
export const EN_DESCRIPTION =
  'A local guide to Buenos Aires for visitors: which neighborhoods to visit, the must-see places, free things to do and what’s on this week.';

export const EN_FAQ = [
  {
    q: 'What are the best neighborhoods to visit in Buenos Aires?',
    a: 'For a first visit: the Centro (Plaza de Mayo and Avenida de Mayo), San Telmo and La Boca for the old city and tango, Recoleta for art and architecture, and Palermo for parks, design and nightlife. Three days are enough to see them without rushing.',
  },
  {
    q: 'What can I do for free in Buenos Aires?',
    a: 'Walk the Bosques de Palermo and the Rosedal, the Reserva Ecológica Costanera Sur, Caminito in La Boca, the San Telmo Sunday fair and Puerto Madero at sunset. Our weekly agenda in English marks the free events of the week.',
  },
  {
    q: 'Is Che, hagamos in English?',
    a: `Part of it is: this visitor’s guide, this week’s agenda, the day trips within 4 hours by car, ${EN_PLACE_IDS.length} places, ${WALKS.length} self-guided walks and ${visiblePosts(false, 'en').length} guides. Event titles and the rest of the site are in Spanish, but dates, venues and maps are easy to follow, and your browser can translate any page.`,
  },
  {
    q: 'What day is best for San Telmo?',
    a: 'Sunday, for the street fair on Defensa street. Arrive early: by mid-afternoon it gets crowded.',
  },
];

const NEIGHBORHOODS: Array<[string, string, string, string]> = [
  ['Centro', 'First day, history', 'Plaza de Mayo, Teatro Colón, Palacio Barolo', 'Walk Avenida de Mayo'],
  ['San Telmo', 'Sundays, antiques', 'San Telmo Fair, Market, Parque Lezama', 'The Defensa street fair'],
  ['La Boca', 'Photos, art, football', 'Caminito, Fundación Proa, La Bombonera', 'Caminito and Vuelta de Rocha'],
  ['Núñez', 'Football and the river', 'River Plate’s Monumental and museum, ESMA Memory Museum', 'Parque de los Niños by the river'],
  ['Recoleta', 'Art and architecture', 'Recoleta Cemetery, Bellas Artes, Floralis Genérica', 'Plaza de las Naciones Unidas'],
  ['Palermo', 'Parks, bars, design', 'Rosedal, Japanese Garden, MALBA', 'Bosques de Palermo'],
  ['Puerto Madero', 'Sunset, walks', 'Puente de la Mujer, Ecological Reserve', 'Costanera Sur Reserve'],
];

const MUST_SEE: Array<[id: string, text: string]> = [
  ['plaza-de-mayo', 'The historic heart of the country, with the Casa Rosada, the Cabildo and the Cathedral around one square.'],
  ['teatro-colon', 'One of the world’s great opera houses. Guided tours are the best way to see it inside.'],
  ['caminito', 'The colorful tin houses of La Boca, with tango on the street. Visit during the day.'],
  ['feria-san-telmo', 'Antiques, crafts and street tango every Sunday in the oldest part of the city.'],
  ['cementerio-recoleta', 'A city of mausoleums and sculptures, where Eva Perón is buried.'],
  ['rosedal', 'Lakes, thousands of roses and the city’s biggest park, perfect for a picnic.'],
  ['jardin-japones', 'One of the largest Japanese gardens outside Japan, in the middle of Palermo’s parks.'],
  ['estadio-monumental-river', 'River Plate’s Monumental, the largest stadium in South America: club museum and a tour that ends on the pitch.'],
  ['malba', 'Latin American modern art: Frida Kahlo, Diego Rivera, Xul Solar and more.'],
  ['puerto-madero', 'Old docks turned into a waterfront promenade; go at sunset.'],
  ['reserva-costanera-sur', 'A nature reserve by the river, a few blocks from the skyscrapers. Free.'],
  ['tigre', 'Day trip to the Paraná Delta: islands and canals by boat, under an hour away.'],
  ['colonia', 'Cross the river by ferry to Uruguay’s UNESCO-listed old town. Bring your passport.'],
];

function EnWalksRoute({ slug }: { slug?: string }) {
  useEnglish();
  return <EnWalks slug={slug} />;
}

/** /en, /en/places, /en/places/:id, /en/walks and /en/walks/:slug. */
export function EnglishRoute({ place, list, walks, walk }: { place?: string; list?: boolean; walks?: boolean; walk?: string }) {
  if (walks || walk) return <EnWalksRoute slug={walk} />;
  if (place) return <EnPlaceDetail id={place} />;
  return list ? <EnPlacesIndex /> : <EnglishPage />;
}

/** FAQ of an English place page (also used for structured data). */
export function enPlaceFaq(p: Place): Array<{ q: string; a: string }> {
  const en = EN_PLACES[p.id]!;
  const where = p.zone === 'Escapadas' ? p.barrio : `${p.barrio}, Buenos Aires`;
  return [
    ...(EN_PLACE_EXTRA[p.id]?.faq ?? []),
    { q: `What is ${p.name}?`, a: `${en.why} ${en.about}` },
    { q: `Where is ${p.name}?`, a: `In ${where}. Use “Directions” on this page to open it on the map.` },
    { q: `What are the opening hours and prices?`, a: 'We don’t list opening hours or prices because they change often. Check the official website before you go.' },
  ];
}

export const EN_PLACES_TITLE = 'Best places to visit in Buenos Aires: a local’s list';
export const EN_PLACES_DESCRIPTION = `${EN_PLACE_IDS.length} places in Buenos Aires picked by locals: sights, parks, museums, historic cafés, steakhouses and pizza, jazz, tango and day trips, with tips and directions.`;

function EnPlaceCard({ p, priority = false }: { p: Place; priority?: boolean }) {
  const en = EN_PLACES[p.id]!;
  return (
    <article className="card place-card" aria-labelledby={`en-${p.id}`}>
      <PlacePhoto en place={p} priority={priority} />
      <div className="card-top">
        <span className="badge badge--category">{EN_KIND[p.kind]}</span>
        {p.free && <span className="badge badge--free">Free</span>}
      </div>
      <h3 id={`en-${p.id}`} className="card-title">
        <Link to={enPlacePath(p.id)} className="card-link">
          {p.name}
        </Link>
      </h3>
      <p className="event-where">{p.barrio}</p>
      <p className="place-why">{en.why}</p>
    </article>
  );
}

function EnPlacesIndex() {
  useEnglish();
  const places = EN_PLACE_IDS.map((id) => PLACES.find((p) => p.id === id)).filter((p): p is Place => Boolean(p));
  return (
    <article className="places en-page" lang="en">
      <Breadcrumbs en trail={[['In English', '/en'], ['Places', EN_PLACES_PATH]]} />
      <PageHeading title={EN_PLACES_TITLE} />
      <p className="lead">
        {places.length} places we would send a friend to, from the classic sights to where locals eat pizza, dance tango and
        hear jazz. Each one has a page in English with a local tip and directions. We never list opening hours or prices
        because they change: check the official website before you go.
      </p>
      {EN_SECTIONS.map((s, si) => {
        const list = places.filter((p) => EN_PLACES[p.id]!.section === s);
        if (!list.length) return null;
        const id = `en-${s.toLowerCase().replace(/[^a-z]+/g, '-')}`;
        return (
          <section key={s} className="agenda-section" aria-labelledby={id}>
            <h2 id={id} className="section-title">
              {s} <span className="section-count">{list.length}</span>
            </h2>
            {s === 'Theaters' && (
              <p>
                Avenida Corrientes is the theater street of Buenos Aires, running past the Obelisk, with many of these halls
                within a few blocks of each other. Check each theater’s official website for what is on.
              </p>
            )}
            <ul className="card-list">
              {list.map((p, i) => (
                <li key={p.id}>
                  <EnPlaceCard p={p} priority={si === 0 && i === 0} />
                </li>
              ))}
            </ul>
            {s === 'Day trips' && (
              <p>
                <Link to="/en/day-trips">All day trips within 4 hours by car</Link>, from the closest to the farthest.
              </p>
            )}
          </section>
        );
      })}
      <ToursGuiados
        id="en_places"
        intro="Rather go with a guide? Tours are booked on GetYourGuide, a partner site."
        tours={[{ url: GYG_BA, texto: 'Guided tours and activities in Buenos Aires' }]}
      />
      <p className="agenda-source">
        <Link to="/en">Back to the visitor’s guide</Link> · <Link to="/lugares" hrefLang="es">All {PLACES.length} places (in Spanish)</Link> ·{' '}
        <Link to="/mapa" hrefLang="es">Map (in Spanish)</Link>
      </p>
    </article>
  );
}

function EnPlaceDetail({ id }: { id: string }) {
  useEnglish();
  const p = PLACES.find((x) => x.id === id);
  const en = EN_PLACES[id];
  const extra = EN_PLACE_EXTRA[id];
  if (!p || !en) {
    return (
      <article className="en-page" lang="en">
        <PageHeading title="This page doesn’t exist" />
        <p>
          <Link to={EN_PLACES_PATH} className="btn btn--primary">
            See all places in English
          </Link>
        </p>
      </article>
    );
  }
  const more = EN_PLACE_IDS.filter((x) => x !== id && EN_PLACES[x]!.section === en.section)
    .map((x) => PLACES.find((q) => q.id === x))
    .filter((q): q is Place => Boolean(q))
    .slice(0, 3);
  return (
    <article className="place-detail en-page" lang="en">
      <Breadcrumbs en trail={[['In English', '/en'], ['Places', EN_PLACES_PATH], [p.name, enPlacePath(p.id)]]} />
      <div className="card-top">
        <span className="badge badge--category">{EN_KIND[p.kind]}</span>
        {p.free && <span className="badge badge--free">Free</span>}
        {p.kids && <span className="badge badge--ticket">Good with kids</span>}
      </div>
      <PageHeading title={p.name} />
      <p className="event-where">
        {p.barrio}
        {p.zone === 'Escapadas' ? '' : ', Buenos Aires'}
      </p>
      <div className="detail-photo"><PlacePhoto en place={p} priority /></div>
      <p className="lead">{extra?.answer ?? en.why}</p>
      {extra && <p>{en.why} {en.about}</p>}
      {!extra && <p>{en.about}</p>}
      <p className="tip">
        <strong>Local tip:</strong> {en.tip}
      </p>
      <p className="card-actions">
        <a className="btn btn--primary" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
          Directions<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        <Link to={placePath(p.id)} className="btn btn--quiet" hrefLang="es" lang="es">
          Leer en español
        </Link>
      </p>
      <p className="agenda-source">Opening hours and prices change often: check the official website before you go.</p>
      {extra && (
        <p className="agenda-source">
          Source: <a href={extra.source.url} target="_blank" rel="noopener noreferrer">{extra.source.name}</a>, checked on {extra.source.checked}.
        </p>
      )}
      {extra && (
        <section className="detail-section" aria-labelledby="en-plan">
          <h2 id="en-plan">Plan around it</h2>
          <ul>
            {extra.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {GYG_POR_LUGAR[p.id] && (
        <ToursGuiados id={p.id} intro="Want a guide? Tours are booked on GetYourGuide, a partner site." tours={[GYG_POR_LUGAR[p.id]!]} />
      )}
      {more.length > 0 && (
        <section className="detail-section" aria-labelledby="en-more">
          <h2 id="en-more">More: {en.section.toLowerCase()}</h2>
          <ul className="card-list">
            {more.map((q) => (
              <li key={q.id}>
                <EnPlaceCard p={q} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="detail-section" aria-labelledby="en-faq">
        <h2 id="en-faq">Frequently asked questions</h2>
        <dl className="faq">
          {enPlaceFaq(p).map((i) => (
            <div key={i.q} className="faq-item">
              <dt>{i.q}</dt>
              <dd>{i.a}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p>
        <Link to={EN_PLACES_PATH}>All places in English</Link>
      </p>
    </article>
  );
}

export function EnglishPage() {
  useEnglish();
  return (
    <article className="blog-post en-page" lang="en">
      <PageHeading title={EN_TITLE} />
      <p className="lead">
        For a first visit to Buenos Aires, focus on five areas: the Centro, San Telmo and La Boca for history and tango,
        Recoleta for art and architecture, and Palermo for parks, design and nightlife. Three days are enough to see them
        without rushing, and many of the best things are free.
      </p>
      <p className="blog-meta">
        By Che, hagamos, a Buenos Aires guide written by ClaudiA (an AI) · <Link to="/de-visita" hrefLang="es" lang="es">Leer en español</Link>
      </p>
      <nav aria-labelledby="en-guides">
        <h2 id="en-guides">Guides in English</h2>
        <ul className="link-list">
          {EN_GUIDES.map((p) => (
            <li key={p.slug}>
              <Link to={postPath(p.slug)}>{p.title}</Link>
              <span className="link-list-meta"> · {p.description}</span>
            </li>
          ))}
        </ul>
        <p>
          <Link to={EN_GUIDES_PATH}>All guides, with photos</Link>
        </p>
      </nav>

      <h2 id="which-neighborhood">Which neighborhood should you choose?</h2>
      <div className="blog-table-wrap" role="region" aria-label="Buenos Aires neighborhoods at a glance" tabIndex={0}>
        <table className="blog-table">
          <caption>Buenos Aires neighborhoods at a glance</caption>
          <thead>
            <tr>
              <th scope="col">Area</th>
              <th scope="col">Best for</th>
              <th scope="col">Must-see</th>
              <th scope="col">Free plan</th>
            </tr>
          </thead>
          <tbody>
            {NEIGHBORHOODS.map((r) => (
              <tr key={r[0]}>
                <th scope="row">{r[0]}</th>
                <td>{r[1]}</td>
                <td>{r[2]}</td>
                <td>{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>
        Neighborhood guides in English: <Link to={postPath('things-to-do-in-san-telmo')}>San Telmo</Link> ·{' '}
        <Link to={postPath('things-to-do-in-palermo')}>Palermo</Link> · <Link to={postPath('things-to-do-in-recoleta')}>Recoleta</Link>.
      </p>

      <h2 id="walks">Self-guided walks</h2>
      <p>
        {WALKS.length} days by neighborhood with the stops in order, local tips and the route on the map:{' '}
        {WALKS.map((w, i) => (
          <span key={w.slug}>
            {i > 0 && ' · '}
            <Link to={walkPath(w.slug)}>{w.title}</Link>
          </span>
        ))}
        . <Link to={WALKS_PATH}>All walks</Link>
      </p>

      <h2 id="must-see">12 must-see places</h2>
      <p>
        Each place has its own page with a local tip and directions, and there are{' '}
        <Link to={EN_PLACES_PATH}>{EN_PLACE_IDS.length} places in English</Link> in all, from steakhouses to jazz clubs and
        tango. We never list opening hours or prices because they change: check the official website before you go.
      </p>
      <ul className="card-list">
        {MUST_SEE.map(([id, text]) => {
          const p = PLACES.find((x) => x.id === id);
          if (!p) return null;
          return (
            <li key={id}>
              <article className="card place-card" aria-labelledby={`en-${id}`}>
                <PlacePhoto en place={p} />
                <h3 id={`en-${id}`} className="card-title">
                  <Link to={EN_PLACES[id] ? enPlacePath(id) : placePath(id)} className="card-link">
                    {p.name}
                  </Link>
                </h3>
                <p className="event-where">{p.barrio}</p>
                <p className="place-why">{text}</p>
                <div className="card-actions">
                  <a className="btn btn--secondary btn--small" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={id}>
                    Directions<span className="visually-hidden">: {p.name} (opens in a new tab)</span>
                  </a>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <h2 id="whats-on">What’s on this week?</h2>
      <p>
        Our weekly agenda in English lists concerts, theater, exhibitions and free events from the city’s official agenda,
        venues and ticket sites, updated every day. Event titles stay in Spanish, as each source publishes them.
      </p>
      <p className="blog-cta">
        <Link to="/en/whats-on" className="btn btn--primary">
          See what’s on this week
        </Link>
      </p>

      <h2 id="day-trips">Day trips from Buenos Aires</h2>
      <p>
        Country towns, lakes, rivers, the Delta and places to do something different, all within 4 hours by car: our list
        goes from the closest to the farthest, with the drive time and which ones you can also reach by train, bus or boat.
      </p>
      <p className="blog-cta">
        <Link to="/en/day-trips" className="btn btn--secondary">
          See day trips
        </Link>
      </p>

      <h2 id="tips">Local tips for visitors</h2>
      <ul>
        <li>Walk: the best way to understand Buenos Aires is neighborhood by neighborhood, on foot.</li>
        <li>Sundays: San Telmo fair in the morning, La Boca or the Costanera Sur reserve in the afternoon.</li>
        <li>Porteños eat late: dinner usually starts well after 9 pm, and nightlife even later.</li>
        <li>In La Boca, stay within Caminito, Vuelta de Rocha and Fundación Proa, and go during the day.</li>
      </ul>

      <h2 id="faq">Frequently asked questions</h2>
      <dl className="faq">
        {EN_FAQ.map((i) => (
          <div key={i.q} className="faq-item">
            <dt>{i.q}</dt>
            <dd>{i.a}</dd>
          </div>
        ))}
      </dl>
      <p className="agenda-source">
        Photos from Wikimedia Commons (credits on the <Link to="/creditos-fotos">photo credits</Link> page). Questions or corrections:{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </article>
  );
}
