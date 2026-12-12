import './EnDayTripsPage.css';
import { LinkCivitatis } from '../components/LinkCivitatis';
import { Fragment } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHeading } from '../components/PageHeading';
import { EN_DAY_TRIPS_PATH, EN_DAY_TRIPS_TITLE, dayTrips, dayTripsFaq, driveTimeEn, enPlaceOf, orList, provinceEn, tagsEn, transportEn } from '../escapadas/dayTripsEn';
import { ESCAPADAS, ESCAPADAS_PATH, escapadaPath, lugarDe, type Escapada } from '../escapadas/escapadas';
import { useEnglish } from '../i18n/useEnglish';
import { Link } from '../router';

const DATE_EN = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const dateEn = (iso: string) => DATE_EN.format(new Date(`${iso}T12:00:00Z`));
/** “1 works” / “20 work”. */
const verb = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Trip({ e }: { e: Escapada }) {
  const by = transportEn(e);
  const enPlace = enPlaceOf(e);
  return (
    <li className="en-trip">
      <h3 className="en-trip__title">
        <Link to={escapadaPath(e.slug)} hrefLang="es" lang="es" data-ev="select_content" data-ev-type="escapada" data-ev-id={e.slug} data-ev-label="day-trips">
          {e.nombre}
        </Link>
      </h3>
      <p className="en-trip__meta">
        <strong>{driveTimeEn(e.minutos)} by car</strong> · {e.km} km · <span lang="es">{lugarDe(e)}</span>, {provinceEn(e)}
      </p>
      <p className="en-trip__tags">
        {tagsEn(e).map((t) => (
          <Fragment key={t}>
            <span className="badge badge--category">{t}</span>{' '}
          </Fragment>
        ))}
        {by.length > 0 && <span className="badge badge--ticket">Also by {orList(by)}</span>}
      </p>
      {enPlace && (
        <p className="en-trip__more">
          <Link to={`/en/places/${enPlace}`}>Read our page in English</Link>
        </p>
      )}
    </li>
  );
}

/**
 * /en/day-trips (audit PRO-04, 10/12/2026): every day trip within 4 hours by car, closest first, built only from the
 * structured data of each one (drive time, what it is good for, lake or river, how to get there without a car, where it
 * is) with a link to its page in Spanish. The curator adds day trips every day and this page picks them up on its own.
 */
export function EnDayTripsPage({ trips = ESCAPADAS }: { trips?: readonly Escapada[] }) {
  useEnglish();
  const d = dayTrips(trips);
  const closest = d.trips[0];
  const faq = dayTripsFaq(d);
  return (
    <article className="en-page en-day-trips" lang="en">
      <Breadcrumbs en trail={[['Day trips', EN_DAY_TRIPS_PATH]]} />
      <PageHeading title={EN_DAY_TRIPS_TITLE} />
      {closest ? (
        <>
          <p className="lead">
            {d.total} day trips and weekend getaways within 4 hours by car from Buenos Aires, from the closest to the farthest:{' '}
            {verb(d.dayTrips, 'works', 'work')} as a day trip, {verb(d.water, 'has', 'have')} a lake or a river and {d.noCar} can also be
            reached by train, bus or boat. The closest is <span lang="es">{closest.nombre}</span>, about {driveTimeEn(closest.minutos)} by car.
          </p>
          <p className="en-day-trips__note">
            Names are in Spanish, as on each page. Each one opens its page on our Spanish site, with what to do, where to eat,
            how to get there and its sources. Drive time and distance are by road from the Obelisco, according to
            OpenStreetMap, without traffic. We never list prices or opening hours because they change: check the official
            website before you go.
          </p>
          {d.sections.length > 1 && (
            <nav className="en-day-trips__jump" aria-label="Jump to a drive time">
              {d.sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="btn btn--chip">
                  {s.label} <span className="chip-count">{s.trips.length}</span>
                </a>
              ))}
            </nav>
          )}
          {d.sections.map((s) => (
            <section key={s.id} className="en-day-trips__section" aria-labelledby={s.id}>
              <h2 id={s.id} className="section-title">
                {s.label} <span className="section-count">{s.trips.length}</span>
              </h2>
              <ul className="en-trips">
                {s.trips.map((e) => (
                  <Trip key={e.slug} e={e} />
                ))}
              </ul>
            </section>
          ))}
          <LinkCivitatis
            producto="day-trips-en"
            pagina="en-day-trips"
            lang="en"
            intro="Prefer a guided day trip with transport included? Civitatis lists day trips from Buenos Aires that you can book online."
          >
            See day trips on Civitatis
          </LinkCivitatis>
          {faq.length > 0 && (
            <section className="en-day-trips__section" aria-labelledby="faq">
              <h2 id="faq" className="section-title">
                Frequently asked questions
              </h2>
              <dl className="faq">
                {faq.map((i) => (
                  <div key={i.q} className="faq-item">
                    <dt>{i.q}</dt>
                    <dd>
                      {i.parts.map((p, k) => (
                        <Fragment key={k}>{typeof p === 'string' ? p : <span lang="es">{p.es}</span>}</Fragment>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </>
      ) : (
        <p className="lead">
          No day trips are listed yet. Start with the <Link to="/en/places">places we recommend</Link> in the city.
        </p>
      )}
      <p className="agenda-source">
        {d.checked && <>Each day trip is checked against its sources; the latest check was on {dateEn(d.checked)}. </>}
        <Link to="/en">Back to the visitor’s guide</Link> ·{' '}
        <Link to={ESCAPADAS_PATH} hrefLang="es" lang="es">
          Escapadas en español
        </Link>
      </p>
    </article>
  );
}
