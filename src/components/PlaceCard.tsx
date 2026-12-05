import type { Place } from '../places/places';
import { placeMapUrl, placePath, placePhotoSrc } from '../places/paths';
import { Link } from '../router';
import { BookmarkToggle } from './BookmarkToggle';
import { BrandPlaca } from './BrandPlaca';
import { CardPhoto } from './CardPhoto';

/** Un lugar recomendado: qué es, dónde queda y cómo llegar. Sin horarios ni precios (cambian). */
/** `priority`: es la primera tarjeta que se ve al abrir la página (su foto se carga ya, no en diferido). */
export function PlaceCard({ place: p, headingLevel = 3, why, en = false, priority = false }: { place: Place; headingLevel?: 2 | 3; why?: string; en?: boolean; priority?: boolean }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card place-card" aria-labelledby={`pl-${p.id}`}>
      {p.photo !== false ? <CardPhoto src={placePhotoSrc(p.id)} illustrative={p.photoIllustrative} alt={p.photoIllustrative ? (en ? `Illustrative photo (not ${p.name})` : `Foto ilustrativa (no es ${p.name})`) : `${p.name}, ${p.barrio}`} priority={priority} en={en} /> : <BrandPlaca kind={p.kind} where={p.barrio} seed={p.id} />}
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
      </div>
    </article>
  );
}
