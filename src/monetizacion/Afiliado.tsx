import { useRef } from 'react';
import { useMedicion } from './Anuncio';
import { CIVITATIS_AFILIADO, GETYOURGUIDE_AFILIADO, civitatisUrl, getYourGuideUrl, urlConUtm, UTM_PATROCINIO, type Destacado, type PatrocinioJuegos } from './config';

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

/** Aviso de comisión en letra chica (dueño 19/12/2026: sin la etiqueta gris, pero la comisión siempre avisada). */
export const AVISO_COMISION_EN = 'Booked on GetYourGuide, our partner. Free cancellation on most tours. We may earn a commission, at no extra cost to you.';

export interface TourGyg {
  url: string;
  /** Título corto con el beneficio. */
  titulo: string;
  /** Una línea con lo que se vive, verdadera y sin precios ni horarios. */
  gancho: string;
  /** Texto del botón. */
  cta: string;
}

/**
 * Tarjeta de GetYourGuide para las páginas en inglés (dueño, 19/12/2026: "más marketing para mejorar la tasa de
 * clics"). Va después del contenido propio, nunca en lugar de la fuente oficial; rel sponsored, aviso de comisión
 * en letra chica y medida como affiliate_click (programa getyourguide).
 */
export function ToursGuiados({ tour, id, codigo = GETYOURGUIDE_AFILIADO }: { tour: TourGyg; id: string; codigo?: string }) {
  const href = getYourGuideUrl(tour.url, codigo);
  if (!href) return null;
  return (
    <aside className="card tour-gyg" aria-labelledby={`gyg-${id}`}>
      <h2 id={`gyg-${id}`} className="tour-gyg__titulo">{tour.titulo}</h2>
      <p className="tour-gyg__gancho">{tour.gancho}</p>
      <a className="btn btn--primary" href={href} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="getyourguide" data-ev-id={id}>
        {tour.cta}<span aria-hidden="true"> →</span><span className="visually-hidden"> (opens GetYourGuide in a new tab)</span>
      </a>
      <p className="tour-gyg__aviso">{AVISO_COMISION_EN}</p>
    </aside>
  );
}

export const AVISO_COMISION_ES = 'Se reserva en Civitatis, nuestro socio. Podemos recibir una comisión; a vos no te cuesta más.';

/**
 * Tarjeta de Civitatis para las páginas en español (28/12/2026), igual a la de GetYourGuide. `ubicacion` identifica
 * dónde está (lugar_tigre, escapada_tigre, de_visita): va a Analytics como item_id y a Civitatis como campaña.
 */
export function ToursCivitatis({ tour, ubicacion, codigo = CIVITATIS_AFILIADO }: { tour?: TourGyg; ubicacion: string; codigo?: string }) {
  const href = tour && civitatisUrl(tour.url, codigo, ubicacion);
  if (!href) return null;
  return (
    <aside className="card tour-gyg" aria-labelledby={`civ-${ubicacion}`}>
      <h2 id={`civ-${ubicacion}`} className="tour-gyg__titulo">{tour.titulo}</h2>
      <p className="tour-gyg__gancho">{tour.gancho}</p>
      <a className="btn btn--primary" href={href} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="civitatis" data-ev-id={ubicacion}>
        {tour.cta}<span aria-hidden="true"> →</span><span className="visually-hidden"> (abre Civitatis en otra pestaña)</span>
      </a>
      <p className="tour-gyg__aviso">{AVISO_COMISION_ES}</p>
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
/** Dónde está la tarjeta: va en utm_content (lo ve el anunciante en su GA4) y en el evento (nuestro reporte por
 * ubicación). Dueño 20/12/2026: además de /juegos, en Planes caseros y en la guía de alquiler de juegos. Desde el
 * 29/12/2026, también en Este finde (/agenda/este-finde). */
export type UbicacionPatrocinio = 'juegos' | 'en_casa' | 'guia_alquiler' | 'este_finde';

export function PatrocinioJuegosCard({ p, ubicacion = 'juegos' }: { p: PatrocinioJuegos | null; ubicacion?: UbicacionPatrocinio }) {
  // Vistas reales de la tarjeta (≥50 % en pantalla 1 s), por ubicación: el reporte semanal al anunciante las usa.
  const ref = useRef<HTMLElement>(null);
  useMedicion(ref, { item_id: p?.marca, content_type: 'patrocinio', label: ubicacion }, false);
  if (!p) return null;
  const href = urlConUtm(p.url, { ...UTM_PATROCINIO, utm_content: `${ubicacion}_tarjeta` });
  if (!href) return null;
  return (
    <aside ref={ref} className={`juegos-caja juegos-caja--patrocinio${ubicacion === 'juegos' ? '' : ' patro-fuera'}`} aria-label={`${ETIQUETA_PATROCINADO}: ${p.marca}`}>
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
          data-ev-label={ubicacion}
        >
          {p.cta} →
        </a>
      </span>
    </aside>
  );
}
