import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { AUDIENCE_HINT, AUDIENCE_LABEL } from '../domain/labels';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import type { Audience } from '../domain/types';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';

const AUDIENCES: Audience[] = ['couple', 'friends', 'group'];

export function HomePage() {
  const { catalog, guest, runRecommendation, setPhase } = useAppState();
  const { navigate } = useRouter();
  const example = catalog[0];
  const savedCount = Object.keys(guest.items).length;

  // Un toque: con quién salen → ideas al instante (defaults neutros, sin gasto obligatorio).
  const go = (audience: Audience) => {
    runRecommendation({ ...SURPRISE_PREFERENCES, audience });
    navigate('/ideas');
  };

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Planes para parejas y amigos</p>
        <PageHeading title="¿Qué hacemos hoy?" className="display" />
        <p className="lead">Elijan con quién salen y les mostramos tres ideas al toque. Sin registrarse.</p>

        <div className="who" role="group" aria-labelledby="who-label">
          <p id="who-label" className="who-label">
            ¿Con quién salen?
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
            Prefiero elegir tiempo y presupuesto
          </Link>
        </p>
        <p className="hero-more">
          <Link to="/agenda">Ver la agenda de actividades en Buenos Aires</Link>
        </p>
        {savedCount > 0 && (
          <p className="hero-saved">
            <Link to="/guardadas">
              Tienen {savedCount} {savedCount === 1 ? 'idea guardada' : 'ideas guardadas'} en este
              dispositivo
            </Link>
          </p>
        )}
      </section>

      {example && (
        <section className="home-example" aria-labelledby="example-title">
          <h2 id="example-title" className="section-title">
            Así se ve una idea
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
            <strong>Elijan con quién salen.</strong> Si quieren, ajustan tiempo y presupuesto.
          </li>
          <li>
            <strong>Reciben hasta tres ideas</strong> con duración y costo a la vista.
          </li>
          <li>
            <strong>La mandan por WhatsApp</strong>, la guardan para después o piden otra tanda.
          </li>
        </ol>
        <p>
          <Link to="/como-funciona">Más sobre cómo elegimos y qué se guarda</Link>
        </p>
      </section>
    </div>
  );
}
