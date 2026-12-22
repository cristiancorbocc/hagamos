import { Albus } from '../components/Albus';
import { PageHeading } from '../components/PageHeading';
import { PlanesDeRescate } from '../components/PlanesDeRescate';
import { todayInBuenosAires } from '../events/importer';
import { isEnglishPath } from '../i18n/langSwitch';
import { Link, useRouter } from '../router';

export function NotFoundPage() {
  const { path } = useRouter();
  // Bajo /en, en inglés y con salidas en inglés (auditoría PRO-04, 10/12/2026): el turista no se choca con el castellano.
  if (isEnglishPath(path)) {
    return (
      <div>
        <PageHeading title="This page doesn’t exist" />
        <p>Check that the link is complete, or start from what we have in English.</p>
        <div className="button-row">
          <Link to="/en" className="btn btn--primary">
            Visitor’s guide
          </Link>
          <Link to="/en/whats-on" className="btn btn--secondary">
            What’s on this week
          </Link>
          <Link to="/en/places" className="btn btn--secondary">
            Places in English
          </Link>
        </div>
        <div className="albus-asoma" aria-hidden="true">
          <Albus pose="sorpresa" size={96} />
        </div>
      </div>
    );
  }
  return (
    <div>
      <PageHeading title="Esta página no existe" />
      <p>Fijate que el link esté completo, o buscá lo que querías ver.</p>
      {/* Formulario común del navegador: anda igual aunque el JavaScript no haya cargado (UX-10). */}
      <form role="search" className="search-form" action="/buscar" method="get">
        <label htmlFor="buscar-404" className="visually-hidden">
          ¿Qué buscás?
        </label>
        <input id="buscar-404" type="search" name="q" placeholder="Un barrio, un lugar o un plan" autoComplete="off" enterKeyHint="search" required />
      </form>
      <PlanesDeRescate today={todayInBuenosAires()} donde="404" />
      <div className="button-row">
        <Link to="/" className="btn btn--secondary">
          Ir al inicio
        </Link>
      </div>
      <div className="albus-asoma" aria-hidden="true">
        <Albus pose="sorpresa" size={96} />
      </div>
    </div>
  );
}
