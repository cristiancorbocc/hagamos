import { useEffect, useRef, useState } from 'react';
import './PlaceGallery.css';
import { CardPhoto } from '../components/CardPhoto';
import { useReferencias } from '../components/PhotoScope';
import { galeriaCedida } from '../places/fotosCedidas';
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
  // Las fotos cedidas por el lugar ganan sobre las de Commons (y pueden ser hasta 4 extra).
  const cedidas = galeriaCedida(p.id).map((src) => ({ src }));
  const exactas = cedidas.length > 0 ? cedidas : (PLACE_GALLERY[p.id] ?? []).slice(0, GALLERY_SIZE);
  const refs = useReferencias(`${p.id}~galeria`, p.kind, Math.max(0, GALLERY_SIZE - exactas.length));
  const fotos = [
    ...exactas.map((f, i) => ({ src: f.src, illustrative: false, alt: `${p.name} (${p.barrio}): otra vista, foto ${i + 2}` })),
    ...refs.map((r) => ({ src: r.src, illustrative: true, alt: `Foto ilustrativa de ${p.kind.toLowerCase()} (no es ${p.name})` })),
  ];
  const dialog = useRef<HTMLDialogElement>(null);
  const tira = useRef<HTMLUListElement>(null);
  const [actual, setActual] = useState(0);
  // Las fotos grandes se montan solo con el diálogo abierto: no se bajan de más ni se repiten en la página.
  const [abierta, setAbierta] = useState<number | null>(null);
  useEffect(() => {
    if (abierta === null) return;
    const li = tira.current?.children[abierta] as HTMLElement | undefined;
    tira.current?.scrollTo?.({ left: li ? li.offsetLeft : 0 });
  }, [abierta]);
  if (fotos.length === 0) return null;

  // A pantalla completa (07/12/2026): un <dialog> nativo (Esc y Atrás de teclado lo cierran, el foco queda adentro)
  // con las fotos en una fila que se desliza con el dedo; en compu, flechas.
  const ir = (i: number) => {
    const n = (i + fotos.length) % fotos.length;
    setActual(n);
    const li = tira.current?.children[n] as HTMLElement | undefined;
    tira.current?.scrollTo?.({ left: li ? li.offsetLeft : 0, behavior: 'smooth' });
  };
  const abrir = (i: number) => {
    const d = dialog.current;
    if (!d) return;
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
    setActual(i);
    setAbierta(i);
  };
  const cerrar = () => dialog.current?.close?.();
  const alDeslizar = () => {
    const t = tira.current;
    if (t && t.clientWidth > 0) setActual(Math.round(t.scrollLeft / t.clientWidth));
  };

  return (
    <section className="detail-section place-gallery" aria-labelledby="galeria-titulo">
      <h2 id="galeria-titulo">Más fotos{exactas.length > 0 ? ` de ${p.name}` : ''}</h2>
      {exactas.length === 0 && <p className="place-gallery-nota">Todavía no tenemos más fotos propias de este lugar: estas son ilustrativas de su tipo.</p>}
      <ul className="place-gallery-list">
        {fotos.map((f, i) => (
          <li key={f.src}>
            <CardPhoto src={f.src} illustrative={f.illustrative} alt={f.alt} />
            <button type="button" className="place-gallery-zoom" onClick={() => abrir(i)} data-ev="gallery_open" data-ev-id={p.id}>
              <span className="visually-hidden">Ver la foto {i + 1} en grande</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="gallery-full" aria-label={`Fotos de ${p.name}`} onClose={() => setAbierta(null)}>
        <button type="button" className="gallery-full__cerrar" onClick={cerrar}>
          <span aria-hidden="true">×</span>
          <span className="visually-hidden">Cerrar las fotos</span>
        </button>
        <ul ref={tira} className="gallery-full__tira" onScroll={alDeslizar}>
          {abierta !== null && fotos.map((f) => (
            <li key={f.src}>
              <img src={f.src} alt={f.alt} loading="lazy" decoding="async" width={640} height={400} />
              {f.illustrative && <b className="ilustrativa">Foto ilustrativa</b>}
            </li>
          ))}
        </ul>
        <p className="gallery-full__cuenta" aria-live="polite">
          {actual + 1} de {fotos.length}
        </p>
        {fotos.length > 1 && (
          <>
            <button type="button" className="gallery-full__nav gallery-full__nav--prev" onClick={() => ir(actual - 1)}>
              <span aria-hidden="true">‹</span>
              <span className="visually-hidden">Foto anterior</span>
            </button>
            <button type="button" className="gallery-full__nav gallery-full__nav--next" onClick={() => ir(actual + 1)}>
              <span aria-hidden="true">›</span>
              <span className="visually-hidden">Foto siguiente</span>
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
