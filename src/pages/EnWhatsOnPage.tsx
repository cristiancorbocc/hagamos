import './EnWhatsOnPage.css';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, agendaPath, displayTitle } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { EN_WHATS_ON_PATH, EN_WHATS_ON_TITLE, barrioEn, datesEn, dayEn, whatsOnKinds, whatsOnWeek } from '../events/whatsOnEn';
import { useEnglish } from '../i18n/useEnglish';
import { Link } from '../router';

/**
 * /en/whats-on (audit PRO-04, 10/12/2026): this week’s agenda for visitors who read English. Only what is on from
 * today to the next 6 days, built from the same verified agenda as the Spanish site: the title as the source publishes
 * it, category and neighborhood in English, dates in English and the link to its page. No prices and no times.
 */
export function EnWhatsOnPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  useEnglish();
  const today = todayInBuenosAires(now ?? new Date());
  const week = whatsOnWeek(events, today);
  const sources = [...new Set(week.sections.flatMap((s) => s.events.map((e) => `${e.sourceName} (${e.sourceLicense})`)))];
  return (
    <article className="en-page en-whats-on" lang="en">
      <Breadcrumbs en trail={[['What’s on', EN_WHATS_ON_PATH]]} />
      <PageHeading title={EN_WHATS_ON_TITLE} albus="feliz" />
      {week.total > 0 ? (
        <>
          <p className="lead">
            {week.total} {week.total === 1 ? 'thing' : 'things'} to do from {dayEn(week.from)} to {dayEn(week.to)}:{' '}
            {whatsOnKinds(week)}, from the city’s official agenda, venues and ticket sites, updated every day.
            {week.free > 0 && ` ${week.free} of them ${week.free === 1 ? 'is' : 'are'} free, according to their sources.`}
          </p>
          <p className="en-whats-on__note">
            Titles are in Spanish, as each source publishes them. Each one opens its page on our Spanish site, with the
            venue and a link to its source. We never list times or prices because they change: check the source before
            you go.
          </p>
          {week.sections.length > 1 && (
            <nav className="en-whats-on__jump" aria-label="Jump to a category">
              {week.sections.map((s) => (
                <a key={s.category} href={`#${s.anchor}`} className="btn btn--chip">
                  {s.label} <span className="chip-count">{s.events.length}</span>
                </a>
              ))}
            </nav>
          )}
          {week.sections.map((s) => (
            <section key={s.category} className="en-whats-on__section" aria-labelledby={s.anchor}>
              <h2 id={s.anchor} className="section-title">
                {s.label} <span className="section-count">{s.events.length}</span>
              </h2>
              <ul className="en-events">
                {s.events.map((e) => (
                  <li key={e.id} className="en-event">
                    <h3 className="en-event__title">
                      <Link to={agendaPath(e.id)} hrefLang="es" lang="es" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="whats-on">
                        {displayTitle(e.title)}
                      </Link>
                    </h3>
                    <p className="en-event__meta">
                      <span>{datesEn(e, today)}</span>
                      {' · '}
                      {/* Sala y barrio: nombres propios, tal como los escribe la fuente. */}
                      <span lang="es">{[e.venue.split(' · ')[0], barrioEn(e.barrio)].filter(Boolean).join(', ')}</span>
                      {e.free === true && (
                        <>
                          {' · '}
                          <span className="badge badge--free">Free</span>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <p className="lead">
          Nothing is listed for this week yet. The agenda updates every day: come back tomorrow, or start with the{' '}
          <Link to="/en/places">places we recommend</Link>.
        </p>
      )}
      <p className="agenda-source">
        <Link to="/en">Back to the visitor’s guide</Link> ·{' '}
        <Link to="/agenda" hrefLang="es" lang="es">
          Agenda completa en español
        </Link>
      </p>
      {sources.length > 0 && (
        <details className="agenda-sources">
          <summary>Sources ({sources.length})</summary>
          <p className="agenda-source" lang="es">
            {sources.join('; ')}.
          </p>
        </details>
      )}
    </article>
  );
}
