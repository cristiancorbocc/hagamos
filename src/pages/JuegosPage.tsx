import './JuegosPage.css';
import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';
import { FAMOSO_PATH } from '../juegos/famosoPorBarrio';

/** /juegos: sección de juegos para jugar en grupo (escondida hasta el lanzamiento: sin links, noindex). */
export function JuegosPage() {
  return (
    <div className="juego">
      <p className="eyebrow">Para jugar en grupo, gratis</p>
      <PageHeading title="Juegos" />
      <p className="lead lead--small">Juegos de cultura porteña para jugar con amigos o en familia, en una sola pantalla que ve toda la mesa. Sin registrarse.</p>
      <ul className="juegos-lista">
        <li>
          <Link to={FAMOSO_PATH} className="juegos-tarjeta">
            <span className="juegos-tarjeta-titulo">Famoso por barrio</span>
            <span>147 famosos nacidos en la Ciudad: ¿de qué barrio son, cuándo nacieron, quién es por las pistas?</span>
            <span className="juego-nota">De 2 a 4 equipos · unos 40 a 60 minutos · celulares guardados</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
