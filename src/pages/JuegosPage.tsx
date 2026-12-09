import "./JuegosPage.css";
import { PageHeading } from "../components/PageHeading";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { Link } from "../router";
import { FAMOSO_PATH, FAMOSO_VIDEO } from "../juegos/famosoPorBarrio";
import { FAMOSOS } from "../juegos/famosos";
import { JUEGOS_FAQ } from "../juegos/faq";

/** /juegos: sección de juegos para jugar en grupo (lanzada el 08/12/2026). */
export function JuegosPage() {
  return (
    <>
      <Breadcrumbs trail={[["Juegos", "/juegos"]]} />
      <div className="juego">
        <p className="eyebrow">Para jugar en grupo, gratis</p>
        <PageHeading title="Juegos porteños" />
        <p className="lead lead--small">
          Juegos de cultura porteña para jugar con amigos o en familia, en una
          sola pantalla que ve toda la mesa. Gratis, sin registrarse y con los
          celulares guardados.
        </p>
        <ul className="juegos-lista">
          <li>
            <Link to={FAMOSO_PATH} className="juegos-tarjeta">
              <img
                className="juegos-tarjeta-img"
                src={FAMOSO_VIDEO.tarjeta}
                alt=""
                width="640"
                height="360"
                loading="lazy"
                decoding="async"
              />
              <span className="juegos-tarjeta-cuerpo">
                {/* Beta (dueño, 08/12/2026: "poné en la tarjeta que el juego está en Beta"). */}
                <span className="juegos-pronto juegos-beta">Beta</span>
                <span className="juegos-tarjeta-titulo">Famoso por barrio</span>
                <span>
                  {FAMOSOS.length} famosos nacidos en la Ciudad: ¿de qué barrio
                  son, cuándo nacieron, quién es por las pistas?
                </span>
                <span className="juego-nota">
                  De 2 a 4 equipos · partidas desde unos 25 minutos · video de
                  menos de 4 minutos para aprender
                </span>
                <span className="juegos-tarjeta-cta">
                  Ver cómo se juega y jugar
                </span>
              </span>
            </Link>
          </li>
          <li>
            <div
              className="juegos-tarjeta juegos-tarjeta--pronto"
              aria-label="Próximamente: un juego nuevo"
            >
              <span className="juegos-tarjeta-cuerpo">
                <span className="juegos-pronto">Próximamente</span>
                <span className="juegos-tarjeta-titulo">Un juego nuevo</span>
                <span>
                  Estamos armando el segundo juego porteño. También gratis y sin
                  registrarse.
                </span>
              </span>
            </div>
          </li>
        </ul>
        <h2 className="section-title">Preguntas frecuentes</h2>
        <dl className="juegos-faq">
          {JUEGOS_FAQ.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
