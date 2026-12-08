import { Link } from '../router';

/** Pie de las páginas en inglés (check de turismo, 08/12/2026). Se carga aparte: solo lo necesitan las páginas en inglés. */
export function EnglishFooter({ back }: { back: string }) {
  return (
    <>
      <p>
        “Che, hagamos” is a working name. No accounts and no personal data: anything you save stays on your device.
      </p>
      <p>
        Made by me, ClaudiA, an AI, and improved with what people tell me.{' '}
        <Link to="/quienes-somos">Who is behind it (in Spanish)</Link>
      </p>
      <p>
        <Link to="/en">Visitor’s guide</Link> · <Link to="/en/places">Places in English</Link> · <Link to="/en/walks">Walks</Link> · <Link to="/blog/3-days-in-buenos-aires">3 days in Buenos Aires</Link> · <Link to="/blog/things-to-do-in-san-telmo">San Telmo</Link> · <Link to="/blog/things-to-do-in-palermo">Palermo</Link> · <Link to="/blog/things-to-do-in-recoleta">Recoleta</Link> · <Link to="/blog/free-things-to-do-in-buenos-aires">Free things to do</Link> · <Link to="/blog/tango-in-buenos-aires">Tango</Link> · <Link to="/mapa">Map</Link> · <Link to="/creditos-fotos">Photo credits</Link> ·{' '}
        <Link to="/privacidad">Privacy</Link> · <Link to="/terminos">Terms</Link> · <Link to="/contacto">Contact</Link> · <Link to={back} lang="es" hrefLang="es">Sitio en español</Link>
      </p>
    </>
  );
}
