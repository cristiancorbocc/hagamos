import { InstallApp } from '../components/InstallApp';
import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { AUDIENCE_HINT, AUDIENCE_LABEL } from '../domain/labels';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates, highlights } from '../events/agenda';
import { addDays, todayInBuenosAires } from '../events/importer';
import type { Audience } from '../domain/types';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';

const AUDIENCES: Audience[] = ['couple', 'friends', 'group', 'family'];

export function HomePage() {
  const { catalog, guest, runRecommendation, setPhase } = useAppState();
  const { navigate } = useRouter();
  const example = catalog[0];
  const savedCount = Object.keys(guest.items).length;
  const today = todayInBuenosAires(new Date());
  const cityPicks = highlights(AGENDA_EVENTS, today);

  // Un toque: con quién salen → ideas al instante (defaults neutros, sin gasto obligatorio).
  const go = (audience: Audience) => {
    runRecommendation({ ...SURPRISE_PREFERENCES, audience });
    navigate('/ideas');
  };

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Planes en Buenos Aires</p>
        <PageHeading title="Che, ¿qué hacemos hoy?" className="display" />
        <p className="lead">Decime con quién salís y te tiro tres planes al toque. Sin registrarte, sin vueltas.</p>

        <div className="who" role="group" aria-labelledby="who-label">
          <p id="who-label" className="who-label">
            ¿Con quién salís?
          </p>
          <div className="who-options">
            {AUDIENCES.map((a) => (
              <button key={a} type="button" className="who-option" onClick={() => go(a)}>
                <span className="who-title">{AUDIENCE_LABEL[a]}</span>
                <span className="who-hint">{AUDIENCE_HINT[a]}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="hero-more">
          <Link to="/ideas" onClick={() => setPhase('selector')}>
            Quiero elegir tiempo y presupuesto
          </Link>
        </p>
        {savedCount > 0 && (
          <p className="hero-saved">
            <Link to="/guardadas">
              Tu lista: {savedCount} {savedCount === 1 ? 'plan' : 'planes'}
            </Link>
          </p>
        )}
      </section>

      {cityPicks.length > 0 && (
        <section className="home-city" aria-labelledby="city-title">
          <div className="section-head">
            <h2 id="city-title" className="section-title">
              Esta semana en la ciudad
            </h2>
            <Link to="/agenda" className="section-link">
              Ver todo<span className="visually-hidden"> en la agenda</span>
            </Link>
          </div>
          <nav className="when-links" aria-label="¿Cuándo querés salir?">
            <Link to="/agenda/hoy" className="btn btn--chip">
              Hoy
            </Link>
            <Link to={`/agenda?fecha=${addDays(today, 1)}`} className="btn btn--chip">
              Mañana
            </Link>
            <Link to="/agenda/este-finde" className="btn btn--chip">
              Este finde
            </Link>
            <Link to="/agenda/gratis" className="btn btn--chip">
              Gratis
            </Link>
            <Link to="/agenda?cuando=todo" className="btn btn--chip">
              Elegir fecha
            </Link>
          </nav>
          <ul className="city-list">
            {cityPicks.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)} className="city-item">
                  <span className="city-when">{formatDates(e, today)}</span>
                  <span className="city-title">{displayTitle(e.title)}</span>
                  <span className="city-where">
                    {e.category}
                    {e.venue ? ` · ${e.venue}` : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link to="/familia" className="family-banner">
        <strong>¿Salís con chicos?</strong>
        <span>Planes en familia separados por edad, desde bebés hasta 6 años o más.</span>
      </Link>

      <Link to="/de-visita" className="family-banner visit-banner">
        <strong>¿Estás de visita en Baires?</strong>
        <span>Qué hay hoy, por zona y cómo llegar, para quien no conoce la ciudad.</span>
      </Link>

      {example && (
        <section className="home-example" aria-labelledby="example-title">
          <h2 id="example-title" className="section-title">
            Así se ve un plan
          </h2>
          <MissionCard mission={example} headingLevel={3} actions={false} />
        </section>
      )}

      <section className="home-how" aria-labelledby="how-title">
        <h2 id="how-title" className="section-title">
          Cómo funciona
        </h2>
        <ol className="how-list">
          <li>
            <strong>Elegí con quién salís.</strong> Si querés, afinás tiempo y presupuesto.
          </li>
          <li>
            <strong>Te tiramos hasta tres planes</strong> con duración y costo a la vista.
          </li>
          <li>
            <strong>Lo mandás al grupo</strong>, lo guardás para después o pedís otros.
          </li>
        </ol>
        <p>
          <Link to="/como-funciona">Más sobre cómo elegimos y qué se guarda</Link>
        </p>
      </section>

      <InstallApp />
    </div>
  );
}
