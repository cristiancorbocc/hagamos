import './SocialPage.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { buildSlides, drawSlide, SLIDE_H, SLIDE_W, type Slide } from '../social/slides';
import { pickWeekend, weekendCaption, weekendLabel } from '../social/weekendPicks';
import { useAnnounce } from '../state/AppState';

/** Una placa: se dibuja en el navegador y se baja como PNG. */
function SlideCanvas({ slide, name, label }: { slide: Slide; name: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return; // sin canvas (tests, navegadores muy viejos): solo queda el texto
    let cancelled = false;
    const paint = () => {
      if (cancelled) return;
      drawSlide(ctx, slide);
      setUrl(canvas.toDataURL('image/png'));
    };
    // Se dibuja cuando la tipografía de marca ya cargó; si no se puede saber, se dibuja igual.
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    if (fonts?.load) void fonts.load('800 100px Archivo').then(paint, paint);
    else paint();
    return () => {
      cancelled = true;
    };
  }, [slide]);
  return (
    <figure className="social-slide">
      <canvas ref={ref} width={SLIDE_W} height={SLIDE_H} aria-hidden="true" />
      <figcaption>
        {url ? (
          <a className="btn btn--secondary btn--small" href={url} download={name}>
            Descargar {label}
          </a>
        ) : (
          <span>{label}</span>
        )}
      </figcaption>
    </figure>
  );
}

export function SocialPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const announce = useAnnounce();
  const today = todayInBuenosAires(now ?? new Date());
  const picks = useMemo(() => pickWeekend(events, today), [events, today]);
  const caption = weekendCaption(picks, today);
  const slides = useMemo(() => buildSlides(picks, weekendLabel(today), today), [picks, today]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      announce('Texto copiado.');
    } catch {
      announce('No se pudo copiar: seleccioná el texto y copialo a mano.');
    }
  };

  return (
    <div className="social">
      <PageHeading title="Contenido para redes" />
      <p className="lead lead--small">
        El carrusel “¿Qué hacemos este finde?” se arma solo con la agenda del día. Bajá las placas, pegá el texto y
        publicalo en Instagram o TikTok. Cambia cada vez que se actualiza la agenda.
      </p>

      {picks.length === 0 ? (
        <p className="notice notice--info">Todavía no hay actividades cargadas para este finde.</p>
      ) : (
        <>
          <h2>Texto para la publicación</h2>
          <textarea className="social-caption" readOnly value={caption} rows={12} aria-label="Texto para la publicación" />
          <p>
            <button type="button" className="btn btn--primary" onClick={() => void copy()}>
              Copiar texto
            </button>
          </p>
          <h2>Placas ({slides.length})</h2>
          <div className="social-grid">
            {slides.map((s, i) => (
              <SlideCanvas key={i} slide={s} name={`finde-${today}-${i + 1}.png`} label={`placa ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
