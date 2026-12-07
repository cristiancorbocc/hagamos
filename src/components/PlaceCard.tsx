import type { Place } from '../places/places';
import { placeImage, placeMapUrl, placePath } from '../places/paths';
import { Link } from '../router';
import { BookmarkToggle } from './BookmarkToggle';
import { BrandPlaca } from './BrandPlaca';
import { CardPhoto } from './CardPhoto';
import { useCardImage } from './PhotoScope';
import { SumarASalida } from './SumarASalida';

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

/** Un lugar recomendado: qué es, dónde queda y cómo llegar. Sin horarios ni precios (cambian). */
/** `priority`: es la primera tarjeta que se ve al abrir la página (su foto se carga ya, no en diferido). */
export function PlaceCard({ place: p, headingLevel = 3, why, en = false, priority = false }: { place: Place; headingLevel?: 2 | 3; why?: string; en?: boolean; priority?: boolean }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card place-card" aria-labelledby={`pl-${p.id}`}>
      <PlacePhoto place={p} priority={priority} en={en} />
      <div className="card-top">
        <span className="badge badge--category">{p.kind}</span>
        {p.free && <span className="badge badge--free">{en ? 'Free' : 'Gratis'}</span>}
        {p.kids && <span className="badge badge--ticket">{en ? 'Kid-friendly' : 'Con chicos'}</span>}
      </div>
      <Heading id={`pl-${p.id}`} className="card-title">
        <Link to={placePath(p.id)} className="card-link">
          {p.name}
        </Link>
      </Heading>
      <p className="event-where">{p.barrio}</p>
      <p className="place-why">{why ?? p.why}</p>
      <div className="card-actions">
        <a className="btn btn--secondary btn--small" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
          {en ? 'Directions' : 'Cómo llegar'}<span className="visually-hidden">: {p.name} {en ? '(opens in a new tab)' : '(se abre en otra pestaña)'}</span>
        </a>
        {!en && <BookmarkToggle kind="lugar" id={p.id} title={p.name} small />}
        {!en && <SumarASalida kind="lugar" id={p.id} title={p.name} small />}
      </div>
    </article>
  );
}
