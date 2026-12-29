import "./JuegosPage.css";
import "../monetizacion/Patrocinio.css";
import { Albus } from "../components/Albus";
import { PageHeading } from "../components/PageHeading";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { Link } from "../router";
import { DESAFIO_PATH, FAMOSO_PATH, PREGUNTAS_POR_DEFECTO, duracionEstimada } from "../juegos/famosoPorBarrio";
import { FAMOSOS } from "../juegos/famosos";
import { JUEGOS_FAQ } from "../juegos/faq";
import { PASAPORCHE_PATH } from "../juegos/pasaporche/ruta";
import { PatrocinioJuegosCard } from "../monetizacion/Afiliado";
import { PATROCINIO_JUEGOS } from "../monetizacion/config";

/**
 * /juegos: sección de juegos porteños (lanzada el 08/12/2026; Desafío del día desde el 09/12/2026). Desde el
 * 11/12/2026 (dueño: "la pantalla al inicio queda muy larga"), los dos juegos son cajas compactas que entran en la
 * primera pantalla del celular, con el botón para jugar a la vista.
 */
export function JuegosPage() {
  return (
    <>
      <Breadcrumbs trail={[["Juegos", "/juegos"]]} />
      <div className="juego">
        {/* Flota a la derecha del título: el texto lo rodea, nunca queda tapado. */}
        <Albus pose="guino" size={64} className="juego-albus juego-albus--hub" />
        <p className="eyebrow">Gratis y sin registrarse</p>
        <PageHeading title="Juegos porteños" />
        <p className="juegos-bajada">Cultura porteña para jugar en la mesa o de a uno.</p>
        <ul className="juegos-lista">
          <li>
            <Link to={FAMOSO_PATH} className="juegos-caja juegos-caja--famoso">
              {/* Sin Beta desde el 29/12/2026 (dueño: «sacá a Famoso por barrio de Beta»). */}
              <span className="juegos-caja-arriba">
                <span className="juegos-caja-tipo">En grupo · {FAMOSOS.length} famosos</span>
                <span className="juegos-pronto">Gratis</span>
              </span>
              <span className="juegos-caja-titulo">Famoso por barrio</span>
              <span className="juegos-caja-texto">Gratis, para jugar en familia y con amigos: ¿de qué barrio es? ¿Cuándo nació? ¿Quién es por las pistas?</span>
              <span className="juegos-caja-datos">
                <span>2 a 4 equipos</span>
                <span>6 rondas</span>
                <span>unos {duracionEstimada(2, PREGUNTAS_POR_DEFECTO, 60)} min</span>
              </span>
              <span className="juegos-caja-cta">Jugar en la mesa →</span>
            </Link>
          </li>
          <li>
            {/* Segundo formato (dueño, 09/12/2026: «Sí»). */}
            <Link to={DESAFIO_PATH} className="juegos-caja juegos-caja--desafio">
              <span className="juegos-caja-arriba">
                <span className="juegos-caja-tipo">De a uno · cada día</span>
                <span className="juegos-pronto">Nuevo</span>
              </span>
              <span className="juegos-caja-titulo">Desafío del día</span>
              <span className="juegos-caja-texto">5 preguntas de famosos porteños, las mismas para todos. ¿Cuántas acertás?</span>
              <span className="juegos-caja-datos">
                <span>2 minutos</span>
                <span>racha diaria</span>
              </span>
              <span className="juegos-caja-cta">Jugar el de hoy →</span>
            </Link>
          </li>
          <li>
            {/* En Beta y sin comunicación (dueño, 27/12/2026: "Lanzalo en Beta para que pueda probarlo"). */}
            <Link to={PASAPORCHE_PATH} className="juegos-caja juegos-caja--pasaporche">
              <span className="juegos-caja-arriba">
                <span className="juegos-caja-tipo">En la calle</span>
                <span className="juegos-pronto juegos-beta">Beta</span>
              </span>
              <span className="juegos-caja-titulo">Pasaporche</span>
              <span className="juegos-caja-texto">Andá a un lugar, hacé check-in y llevate el sello. Con 10 ganás la licencia del barrio.</span>
              <span className="juegos-caja-datos">
                <span>10 sellos</span>
                <span>empieza por Palermo</span>
              </span>
              <span className="juegos-caja-cta">Juntar sellos →</span>
            </Link>
          </li>
          {/* Patrocinio (dueño, 15/12/2026); ocupa un casillero, igual que los juegos (dueño, 27/12/2026). */}
          {PATROCINIO_JUEGOS ? (
            <li>
              <PatrocinioJuegosCard p={PATROCINIO_JUEGOS} />
            </li>
          ) : null}
        </ul>
        <p className="hero-more">
          ¿Querés jugar con juegos de mesa de verdad? <Link to="/blog/alquiler-de-juegos-de-mesa-en-buenos-aires">Guía para alquilar juegos de mesa en Buenos Aires</Link>.
        </p>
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
