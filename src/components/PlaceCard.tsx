import type { Place } from '../places/places';
import { PHOTO_CREDITS_ID, placeMapUrl, placePhotoSrc } from '../places/places';

/** Un lugar recomendado: qué es, dónde queda y cómo llegar. Sin horarios ni precios (cambian). */
export function PlaceCard({ place: p, headingLevel = 3 }: { place: Place; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card place-card" aria-labelledby={`pl-${p.id}`}>
      <div className="place-photo">
        <img src={placePhotoSrc(p.id)} alt="" width={640} height={400} loading="lazy" decoding="async" />
        <a className="photo-credit" href={`/lugares#${PHOTO_CREDITS_ID}`}>
          Foto: Wikimedia Commons<span className="visually-hidden"> (ver autor y licencia)</span>
        </a>
      </div>
      <div className="card-top">
        <span className="badge badge--category">{p.kind}</span>
        {p.free && <span className="badge badge--free">Gratis</span>}
        {p.kids && <span className="badge badge--ticket">Con chicos</span>}
      </div>
      <Heading id={`pl-${p.id}`} className="card-title">
        {p.name}
      </Heading>
      <p className="event-where">{p.barrio}</p>
      <p className="place-why">{p.why}</p>
      <div className="card-actions">
        <a className="btn btn--secondary btn--small" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
          Cómo llegar<span className="visually-hidden">: {p.name} (se abre en otra pestaña)</span>
        </a>
      </div>
    </article>
  );
}
