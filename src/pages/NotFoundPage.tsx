import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';

export function NotFoundPage() {
  return (
    <div>
      <PageHeading title="Esta página no existe" />
      <p>Fijate que el link esté completo.</p>
      <div className="button-row">
        <Link to="/" className="btn btn--primary">
          Ir al inicio
        </Link>
        <Link to="/ideas" className="btn btn--secondary">
          Buscar un plan
        </Link>
      </div>
    </div>
  );
}
