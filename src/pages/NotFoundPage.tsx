import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';

export function NotFoundPage() {
  return (
    <div>
      <PageHeading title="No encontramos esta página" />
      <p>Puede que el enlace esté incompleto.</p>
      <div className="button-row">
        <Link to="/" className="btn btn--primary">
          Ir al inicio
        </Link>
        <Link to="/ideas" className="btn btn--secondary">
          Buscar ideas
        </Link>
      </div>
    </div>
  );
}
