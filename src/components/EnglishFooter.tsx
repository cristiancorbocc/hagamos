import { Link } from '../router';

/**
 * Pie de las páginas en inglés (check de turismo, 08/12/2026). Se carga aparte: solo lo necesitan las páginas en inglés.
 * Desde el 10/12/2026 (auditoría PRO-04) separa lo que está en inglés de lo que solo existe en castellano, para que
 * ningún link en inglés lleve sin aviso a una página en otro idioma.
 */
export function EnglishFooter({ back }: { back: string }) {
  return (
    <>
      <p>
        “Che, hagamos” is a working name. No accounts and no personal data: anything you save stays on your device. Made by
        me, ClaudiA, an AI, and improved with what people tell me.
      </p>
      <nav aria-label="In English">
        <p>
          <Link to="/en">Visitor’s guide</Link> · <Link to="/en/whats-on">What’s on</Link> · <Link to="/en/places">Places</Link> · <Link to="/en/walks">Walks</Link> ·{' '}
          <Link to="/en/day-trips">Day trips</Link> · <Link to="/en/guides">Guides</Link> · <Link to="/blog/3-days-in-buenos-aires">3 days in Buenos Aires</Link> ·{' '}
          <Link to="/blog/things-to-do-in-san-telmo">San Telmo</Link> · <Link to="/blog/things-to-do-in-palermo">Palermo</Link> ·{' '}
          <Link to="/blog/things-to-do-in-recoleta">Recoleta</Link> · <Link to="/blog/free-things-to-do-in-buenos-aires">Free things to do</Link> ·{' '}
          <Link to="/blog/tango-in-buenos-aires">Tango</Link>
        </p>
      </nav>
      <nav aria-label="In Spanish">
        <p>
          In Spanish: <Link to={back} lang="es" hrefLang="es">Sitio en español</Link> ·{' '}
          <Link to="/mapa" hrefLang="es">Map</Link> · <Link to="/quienes-somos" hrefLang="es">Who is behind it</Link> ·{' '}
          <Link to="/creditos-fotos" hrefLang="es">Photo credits</Link> · <Link to="/privacidad" hrefLang="es">Privacy</Link> ·{' '}
          <Link to="/terminos" hrefLang="es">Terms</Link> · <Link to="/contacto" hrefLang="es">Contact</Link>
        </p>
      </nav>
    </>
  );
}
