import { CIVITATIS_AFILIADO, GETYOURGUIDE_AFILIADO, civitatisUrl, getYourGuideUrl, urlConUtm, type Destacado, type PatrocinioJuegos } from './config';

export const ETIQUETA_AFILIADO = 'Enlace de afiliado';
export const ETIQUETA_DESTACADO = 'Destacado · patrocinado';

/** Link de Civitatis con su etiqueta visible. Con el afiliado apagado no dibuja nada. */
export function AfiliadoLink({ url, children, codigo = CIVITATIS_AFILIADO, id }: { url: string; children: string; codigo?: string; id?: string }) {
  const href = civitatisUrl(url, codigo);
  if (!href) return null;
  return (
    <span className="afiliado">
      <a href={href} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="civitatis" data-ev-id={id}>
        {children}
      </a>{' '}
      <span className="badge badge--category">{ETIQUETA_AFILIADO}</span>
    </span>
  );
}

export const ETIQUETA_AFILIADO_EN = 'Affiliate link';

export interface TourGyg {
  url: string;
  texto: string;
}

/**
 * Bloque de GetYourGuide para las páginas en inglés (dueño, 19/12/2026). Va después del contenido propio, nunca en
 * lugar de la fuente oficial; cada link marcado y medido como affiliate_click (programa getyourguide).
 */
export function ToursGuiados({ tours, intro, id, codigo = GETYOURGUIDE_AFILIADO }: { tours: readonly TourGyg[]; intro: string; id: string; codigo?: string }) {
  const links = tours.map((t) => ({ ...t, href: getYourGuideUrl(t.url, codigo) })).filter((t): t is TourGyg & { href: string } => Boolean(t.href));
  if (!links.length) return null;
  return (
    <aside className="agenda-source afiliado" aria-label="Guided tours">
      <p>{intro}</p>
      <ul>
        {links.map((t) => (
          <li key={t.url}>
            <a href={t.href} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="getyourguide" data-ev-id={id}>
              {t.texto}
            </a>{' '}
            <span className="badge badge--category">{ETIQUETA_AFILIADO_EN}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Ficha patrocinada, siempre marcada. Sin datos no se ve nada. */
export function DestacadoCard({ destacado }: { destacado?: Destacado | null }) {
  if (!destacado) return null;
  return (
    <aside className="card" aria-label={ETIQUETA_DESTACADO}>
      <span className="badge badge--category">{ETIQUETA_DESTACADO}</span>
      <h3>{destacado.nombre}</h3>
      <p>{destacado.texto}</p>
      <a className="btn btn--quiet" href={destacado.url} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="destacado" data-ev-id={destacado.nombre}>
        Ver más
      </a>
    </aside>
  );
}

export const ETIQUETA_PATROCINADO = 'Patrocinado';

/**
 * Tercera tarjeta de /juegos (dueño, 15/12/2026): ocupa el ancho de las dos de arriba, con la forma de las tarjetas
 * del sitio y los colores del anunciante (versión A elegida por el dueño: violeta y lima). El cupón va en el texto,
 * sin ticket para copiar. Sin patrocinio no dibuja nada.
 */
export function PatrocinioJuegosCard({ p }: { p: PatrocinioJuegos | null }) {
  if (!p) return null;
  const href = urlConUtm(p.url);
  if (!href) return null;
  return (
    <aside className="juegos-caja juegos-caja--patrocinio" aria-label={`${ETIQUETA_PATROCINADO}: ${p.marca}`}>
      <span className="juegos-caja-arriba">
        <span className="juegos-caja-tipo">
          <span className="juegos-patro-marca">{p.marca}</span> · {p.rubro}
        </span>
        <span className="juegos-pronto">{ETIQUETA_PATROCINADO}</span>
      </span>
      <span className="juegos-caja-titulo juegos-patro-titulo">
        {p.titulo} <span className="juegos-patro-acento">{p.tituloAcento}</span>
      </span>
      <span className="juegos-patro-pie">
        <span className="juegos-caja-texto">
          Con el cupón <strong>{p.cupon}</strong> tenés <strong>{p.descuento}</strong> {p.texto}
        </span>
        <a
          className="juegos-caja-cta"
          href={href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-ev="affiliate_click"
          data-ev-type="patrocinio"
          data-ev-id={p.marca}
        >
          {p.cta} →
        </a>
      </span>
    </aside>
  );
}
