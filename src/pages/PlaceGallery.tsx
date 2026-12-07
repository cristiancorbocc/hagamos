import './PlaceGallery.css';
import { CardPhoto } from '../components/CardPhoto';
import { useReferencias } from '../components/PhotoScope';
import { PLACE_GALLERY } from '../places/gallery';
import type { Place } from '../places/places';

/** Fotos de la galería de cada ficha (dueño, 07/12/2026: "2 o 3 fotos"). */
export const GALLERY_SIZE = 3;

/**
 * Galería chica de la ficha de un lugar: primero las fotos exactas extra de Commons (hasta 2, distintas de la
 * principal); si faltan, se completa con fotos de referencia de su categoría, siempre con "Foto ilustrativa" y sin
 * repetir ninguna foto de la pantalla (el asignador de PhotoScope ya entregó la principal antes que estas).
 * Celular: fila deslizable con imán. Compu: grilla de tres.
 */
export function PlaceGallery({ place: p }: { place: Pick<Place, 'id' | 'name' | 'barrio' | 'kind'> }) {
  const exactas = (PLACE_GALLERY[p.id] ?? []).slice(0, GALLERY_SIZE);
  const refs = useReferencias(`${p.id}~galeria`, p.kind, GALLERY_SIZE - exactas.length);
  const fotos = [
    ...exactas.map((f, i) => ({ src: f.src, illustrative: false, alt: `${p.name} (${p.barrio}): otra vista, foto ${i + 2}` })),
    ...refs.map((r) => ({ src: r.src, illustrative: true, alt: `Foto ilustrativa de ${p.kind.toLowerCase()} (no es ${p.name})` })),
  ];
  if (fotos.length === 0) return null;
  return (
    <section className="detail-section place-gallery" aria-labelledby="galeria-titulo">
      <h2 id="galeria-titulo">Más fotos{exactas.length > 0 ? ` de ${p.name}` : ''}</h2>
      {exactas.length === 0 && <p className="place-gallery-nota">Todavía no tenemos más fotos propias de este lugar: estas son ilustrativas de su tipo.</p>}
      <ul className="place-gallery-list">
        {fotos.map((f) => (
          <li key={f.src}>
            <CardPhoto src={f.src} illustrative={f.illustrative} alt={f.alt} />
          </li>
        ))}
      </ul>
    </section>
  );
}
