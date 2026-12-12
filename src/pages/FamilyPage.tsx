import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { IdeasTabs } from '../components/IdeasTabs';
import { AGE_BANDS } from '../domain/labels';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import type { AgeBand } from '../domain/types';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates, sortByNext, vigente } from '../events/agenda';
import { categoryPath } from '../events/categories';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { AGE_INFO, FAMILY_FAQ, FAMILY_PATH, agePath, familyPlans } from '../family/family';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';

/** Cuántos planes se muestran por edad en la página general antes de “Ver los N”. */
const AGE_PREVIEW = 3;
const EVENTS_PREVIEW = 6;

interface FamilyPageProps {
  /** Página de una sola edad (/familia/:slug). */
  age?: AgeBand;
  events?: readonly AgendaEvent[];
  now?: Date;
}

export function FamilyPage({ age, events = AGENDA_EVENTS, now }: FamilyPageProps) {
  const { catalog, runRecommendation } = useAppState();
  const { navigate } = useRouter();
  const today = todayInBuenosAires(now ?? new Date());
  const kidsEvents = sortByNext(
    events.filter((e) => e.category === 'Infantil' && vigente(e, today)),
    today,
  );

  const shown = new Set<string>();

  const surprise = () => {
    runRecommendation({ ...SURPRISE_PREFERENCES, audience: 'family', ages: age ?? 'any' });
    navigate('/ideas');
  };

  return (
    <div className="family">
      {!age && <IdeasTabs />}
      {age && (
        <p className="detail-back">
          <Link to={FAMILY_PATH}>← Planes familiares</Link>
        </p>
      )}
      <PageHeading title={age ? AGE_INFO[age].title : 'Qué hacer con chicos en Buenos Aires'} albus="feliz" />
      <p className="lead lead--small">
        {age
          ? AGE_INFO[age].lead
          : 'Planes para hacer en familia, separados por la edad de los chicos, y lo que hay para ellos en la ciudad. Ninguno obliga a gastar.'}
      </p>

      <nav aria-label="Edad de los chicos" className="quick-audience chip-row">
        <Link to={FAMILY_PATH} className="btn btn--chip" aria-current={age ? undefined : 'page'}>
          Todas las edades
        </Link>
        {AGE_BANDS.map((a) => (
          <Link key={a} to={agePath(a)} className="btn btn--chip" aria-current={age === a ? 'page' : undefined}>
            {AGE_INFO[a].label}
          </Link>
        ))}
      </nav>

      <p>
        <button type="button" className="btn btn--secondary" onClick={surprise}>
          Tirame tres planes
        </button>
      </p>

      {age ? (
        <section className="agenda-section" aria-labelledby="family-plans">
          <h2 id="family-plans" className="section-title">
            Planes para {AGE_INFO[age].label}
          </h2>
          <ul className="card-list">
            {familyPlans(catalog, age).map((m) => (
              <li key={m.id}>
                <MissionCard mission={m} headingLevel={3} />
              </li>
            ))}
          </ul>
        </section>
      ) : (
        AGE_BANDS.map((a) => {
          const plans = familyPlans(catalog, a);
          if (plans.length === 0) return null;
          // Cada sección muestra primero planes que no aparecieron más arriba (un plan para 0 a 6 años
          // no se repite en tres secciones). La cantidad y “Ver los N” siguen contando todos.
          const fresh = plans.filter((m) => !shown.has(m.id));
          const preview = [...fresh, ...plans.filter((m) => shown.has(m.id))].slice(0, AGE_PREVIEW);
          for (const m of preview) shown.add(m.id);
          return (
            <section key={a} className="agenda-section" aria-labelledby={`age-${AGE_INFO[a].slug}`}>
              <div className="section-head">
                <h2 id={`age-${AGE_INFO[a].slug}`} className="section-title">
                  {AGE_INFO[a].label} <span className="section-count">{plans.length}</span>
                </h2>
                {plans.length > AGE_PREVIEW && (
                  <Link to={agePath(a)} className="section-link">
                    Ver los {plans.length}
                    <span className="visually-hidden"> planes para {AGE_INFO[a].label}</span>
                  </Link>
                )}
              </div>
              <ul className="card-list">
                {preview.map((m) => (
                  <li key={m.id}>
                    <MissionCard mission={m} headingLevel={3} idPrefix={`${a}-`} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}

      {kidsEvents.length > 0 && (
        <section className="home-city" aria-labelledby="family-agenda">
          <div className="section-head">
            <h2 id="family-agenda" className="section-title">
              Para chicos en la ciudad
            </h2>
            <Link to={categoryPath('Infantil')} className="section-link">
              Ver todo<span className="visually-hidden"> lo que hay para chicos en la agenda</span>
            </Link>
          </div>
          <ul className="city-list">
            {kidsEvents.slice(0, EVENTS_PREVIEW).map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)} className="city-item">
                  <span className="city-when">{formatDates(e, today)}</span>
                  <span className="city-title">{displayTitle(e.title)}</span>
                  <span className="city-where">
                    {e.free === true ? 'Gratis' : 'Para chicos'}
                    {e.venue ? ` · ${e.venue}` : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="agenda-source">
            La agenda no indica edades: antes de ir, confirmá en la fuente si la actividad es para la edad de tus chicos.
          </p>
        </section>
      )}

      {!age && (
        <section aria-labelledby="family-faq">
          <h2 id="family-faq" className="section-title">
            Preguntas frecuentes
          </h2>
          <dl className="faq">
            {FAMILY_FAQ.map((f) => (
              <div key={f.question} className="faq-item">
                <dt>{f.question}</dt>
                <dd>{f.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
