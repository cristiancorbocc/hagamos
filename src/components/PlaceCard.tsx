import type { Place } from '../places/places';
import { selloDeTarjeta } from '../places/gastronomia';
import { placeImage, placeMapUrl, placePath } from '../places/paths';
import { Link } from '../router';
import { AbiertoAhora } from './AbiertoAhora';
import { BookmarkToggle } from './BookmarkToggle';
import { BrandPlaca } from './BrandPlaca';
import { CardPhoto } from './CardPhoto';
import { useCardImage } from './PhotoScope';
import { ResumenAlPasar } from './ResumenAlPasar';

/**
 * Foto de un lugar: la suya; si no tiene, una de referencia de su tipo que no esté usada en la misma pantalla, con
 * "Foto ilustrativa" (dueño, 06/12/2026). La placa de marca queda solo si se agotara el banco.
 */
export function PlacePhoto({ place: p, priority = false, en = false }: { place: Pick<Place, 'id' | 'name' | 'barrio' | 'kind' | 'photo' | 'photoIllustrative'>; priority?: boolean; en?: boolean }) {
  const img = useCardImage(p.id, p.kind, placeImage(p));
  if (!img) return <BrandPlaca kind={p.kind} where={p.barrio} seed={p.id} />;
  const alt = img.illustrative ? (en ? `Illustrative photo (not ${p.name})` : `Foto ilustrativa (no es ${p.name})`) : `${p.name}, ${p.barrio}`;
  return <CardPhoto src={img.src} illustrative={img.illustrative} alt={alt} priority={priority} en={en} />;
}

/**
 * Un lugar recomendado: qué es, dónde queda y cómo llegar. Sin horarios ni precios (cambian). `priority`: es la primera
 * tarjeta que se ve al abrir la página (su foto se carga ya, no en diferido). En inglés (guías, auditoría PRO-04): `to`
 * es la ficha en inglés si existe y `kindLabel` el tipo en inglés; `inSpanish` dice que la ficha de destino está en
 * castellano: lo avisa antes del clic y el link lleva hrefLang="es".
 */
export function PlaceCard({
  place: p,
  headingLevel = 3,
  why,
  en = false,
  priority = false,
  to,
  kindLabel,
  inSpanish = false,
}: {
  place: Place;
  headingLevel?: 2 | 3;
  why?: string;
  en?: boolean;
  priority?: boolean;
  to?: string;
  kindLabel?: string;
  inSpanish?: boolean;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  // Un solo sello, el más pesado (Michelin, ranking, Icónico, Bar Notable), para que se entienda por qué está (09/12/2026).
  const sello = en ? null : selloDeTarjeta(p);
  return (
    <article className="card place-card" aria-labelledby={`pl-${p.id}`}>
      <PlacePhoto place={p} priority={priority} en={en} />
      <div className="card-top">
        <span className="badge badge--category">{kindLabel ?? p.kind}</span>
        {sello && <span className="badge badge--ticket">{sello}</span>}
        {p.free && <span className="badge badge--free">{en ? 'Free' : 'Gratis'}</span>}
        {p.kids && <span className="badge badge--ticket">{en ? 'Kid-friendly' : 'Con chicos'}</span>}
        {!en && <AbiertoAhora id={p.id} />}
      </div>
      <Heading id={`pl-${p.id}`} className="card-title">
        <Link
          to={to ?? placePath(p.id)}
          className="card-link"
          hrefLang={inSpanish ? 'es' : undefined}
          aria-describedby={inSpanish ? `pl-${p.id}-es` : undefined}
          data-ev="select_content"
          data-ev-type="place"
          data-ev-id={p.id}
          data-ev-label="tarjeta"
        >
          {p.name}
        </Link>
      </Heading>
      <p className="event-where">
        {p.barrio}
        {inSpanish && (
          <>
            {' · '}
            <span id={`pl-${p.id}-es`}>page in Spanish</span>
          </>
        )}
      </p>
      <p className="place-why">{why ?? p.why}</p>
      {en ? (
        <div className="card-actions">
          <a className="btn btn--secondary btn--small" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
            Directions<span className="visually-hidden">: {p.name} (opens in a new tab)</span>
          </a>
        </div>
      ) : (
        // Una sola fila, como la tarjeta de la agenda (07/12/2026): sumar a la salida y dos íconos (cómo llegar, guardar).
        <div className="card-actions card-actions--row">
          <a className="icon-btn icon-btn--palabra" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            <span aria-hidden="true">Cómo llegar</span>
            <span className="visually-hidden">Cómo llegar: {p.name} (se abre en otra pestaña)</span>
          </a>
          <BookmarkToggle kind="lugar" id={p.id} title={p.name} icon />
        </div>
      )}
      {/* La ficha completa (details.ts) es pesada: se baja recién al pasar el mouse, y solo en la compu. */}
      {!en && <ResumenAlPasar obtener={() => import('../places/details').then((m) => m.PLACE_DETAILS[p.id]?.about ?? p.why)} />}
    </article>
  );
}
