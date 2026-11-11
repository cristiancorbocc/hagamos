import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';

export function HomePage() {
  const { catalog, guest, runRecommendation, setPhase, setStep } = useAppState();
  const { navigate } = useRouter();
  const example = catalog[0];
  const savedCount = Object.keys(guest.items).length;

  const startSelector = () => {
    setPhase('selector');
    setStep(0);
  };

  const surprise = () => {
    runRecommendation(SURPRISE_PREFERENCES);
    navigate('/ideas');
  };

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Planes para parejas</p>
        <PageHeading title="Un plan distinto, de a dos" className="display">
          Un plan distinto, de a dos.
        </PageHeading>
        <p className="lead">
          Respondan cuatro preguntas rápidas y reciban hasta tres ideas para hacer de a dos. Sin
          registrarse y sin compartir datos.
        </p>
        <div className="button-row">
          <Link to="/ideas" className="btn btn--primary btn--large" onClick={startSelector}>
            ¿Qué hacemos hoy?
          </Link>
          <button type="button" className="btn btn--secondary btn--large" onClick={surprise}>
            Sorpréndannos
          </button>
        </div>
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
            <strong>Cuéntennos el contexto:</strong> tiempo, presupuesto, energía y si se quedan o
            salen.
          </li>
          <li>
            <strong>Elijan entre hasta tres ideas</strong> con duración y costo a la vista.
          </li>
          <li>
            <strong>Háganla a su manera:</strong> la pueden adaptar, guardar para después o pasar a
            otra.
          </li>
        </ol>
        <p>
          <Link to="/como-funciona">Más sobre cómo elegimos y qué se guarda</Link>
        </p>
      </section>
    </div>
  );
}
