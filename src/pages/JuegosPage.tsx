import "./JuegosPage.css";
import { PageHeading } from "../components/PageHeading";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { Link } from "../router";
import { DESAFIO_PATH, FAMOSO_PATH, FAMOSO_VIDEO } from "../juegos/famosoPorBarrio";
import { FAMOSOS } from "../juegos/famosos";
import { JUEGOS_FAQ } from "../juegos/faq";

/** /juegos: sección de juegos porteños (lanzada el 08/12/2026; Desafío del día desde el 09/12/2026). */
export function JuegosPage() {
  return (
    <>
      <Breadcrumbs trail={[["Juegos", "/juegos"]]} />
      <div className="juego">
        <p className="eyebrow">Gratis y sin registrarse</p>
        <PageHeading title="Juegos porteños" />
        <p className="lead lead--small">
          Juegos de cultura porteña: Famoso por barrio, para jugar con amigos o
          en familia en una sola pantalla que ve toda la mesa, y el Desafío del
          día, para jugar de a uno en 2 minutos.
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
            {/* Segundo formato (dueño, 09/12/2026: «Sí»). */}
            <Link to={DESAFIO_PATH} className="juegos-tarjeta">
              <span className="juegos-tarjeta-cuerpo">
                <span className="juegos-pronto juegos-beta">Nuevo</span>
                <span className="juegos-tarjeta-titulo">Desafío del día</span>
                <span>
                  5 preguntas de famosos porteños, las mismas para todos y nuevas
                  cada día. ¿Cuántas acertás?
                </span>
                <span className="juego-nota">
                  De a uno · 2 minutos · con racha diaria
                </span>
                <span className="juegos-tarjeta-cta">Jugar el desafío</span>
              </span>
            </Link>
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
