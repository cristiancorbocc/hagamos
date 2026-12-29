import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { trackEvent, type EventParams } from '../analytics/analytics';
import {
  ANUNCIOS,
  anuncioPara,
  urlAnuncio,
  type Anuncio,
  type EspacioAnuncio,
  type ImagenAnuncio,
  type SeccionAnuncio,
} from './anuncios';

/**
 * Un espacio publicitario (fase 1, 17/12/2026). Sin anuncio vendido para ese espacio, esa sección y ese día no dibuja
 * NADA: ni caja, ni hueco, ni "tu anuncio aquí". Con anuncio, lo dibuja marcado y con su lugar reservado (ancho y alto
 * en cada imagen) para que la página no salte al cargar.
 *
 * Medición (IAB/MRC), con las dimensiones de GA4 que ya existen (item_id = anuncio, content_type = formato,
 * label = espacio, where = sección; el dispositivo lo pone GA4):
 * - anuncio_impresion: se dibujó en la página.
 * - anuncio_visible: ≥ 50 % en pantalla 1 s seguido (video 2 s; anuncios de más de 242.500 px: 30 %).
 * - anuncio_clic: lo tocaron.
 * - anuncio_video: el video arrancó y pasó por 25, 50, 75 y 100 % (tipo).
 */
export function EspacioPublicitario({ espacio, seccion, lista }: { espacio: EspacioAnuncio; seccion: SeccionAnuncio; lista?: readonly Anuncio[] }) {
  const a = anuncioPara(espacio, seccion, undefined, lista ?? ANUNCIOS);
  if (!a) return null;
  return <AnuncioVista a={a} espacio={espacio} seccion={seccion} />;
}

/** Igual, pero dentro de una lista (ul/ol): el <li> solo existe si hay anuncio, así nunca queda un <li> vacío. */
export function EspacioEnLista({ espacio, seccion, lista }: { espacio: EspacioAnuncio; seccion: SeccionAnuncio; lista?: readonly Anuncio[] }) {
  if (!anuncioPara(espacio, seccion, undefined, lista ?? ANUNCIOS)) return null;
  return (
    <li className="anuncio-li">
      <EspacioPublicitario espacio={espacio} seccion={seccion} lista={lista} />
    </li>
  );
}

export const ETIQUETA_PUBLICIDAD = 'Publicidad';

/**
 * Manda el evento cuando GA ya está cargado (la barra de medición lo carga después del primer dibujo). Espera 10 s: a
 * quien lee sin tocar nada GA se le carga a los 8 (`SEGUNDOS_A_LA_VISTA`), y con 4 s su vista se perdía (29/12/2026).
 */
function medir(name: Parameters<typeof trackEvent>[0], params: EventParams, intentos = 20): void {
  const w = typeof window === 'undefined' ? undefined : (window as Window & { gtag?: unknown });
  if (!w) return;
  if (typeof w.gtag === 'function' || intentos <= 0) {
    trackEvent(name, params);
    return;
  }
  window.setTimeout(() => medir(name, params, intentos - 1), 500);
}

/** Impresión y vista visible (estándar IAB/MRC). La usan los anuncios y la tarjeta de patrocinio (dueño, 20/12/2026). */
export function useMedicion(ref: RefObject<HTMLElement | null>, base: EventParams, video: boolean): void {
  const clave = `${base.item_id}|${base.label}|${base.where}`;
  useEffect(() => {
    const el = ref.current;
    if (!el || base.item_id === undefined) return undefined;
    medir('anuncio_impresion', base);
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const umbral = el.offsetWidth * el.offsetHeight > 242_500 ? 0.3 : 0.5;
    const espera = video ? 2000 : 1000;
    let reloj: number | undefined;
    let listo = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (listo || !e) return;
        if (e.intersectionRatio >= umbral && document.visibilityState === 'visible') {
          reloj ??= window.setTimeout(() => {
            listo = true;
            medir('anuncio_visible', base);
            io.disconnect();
          }, espera);
        } else {
          window.clearTimeout(reloj);
          reloj = undefined;
        }
      },
      { threshold: [0, umbral] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(reloj);
    };
    // La clave resume el anuncio, el espacio y la sección: se vuelve a medir solo si cambian.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, video]);
}

function Img({ i, className, prioridad = false }: { i: ImagenAnuncio; className?: string; prioridad?: boolean }) {
  return (
    <img
      className={className}
      src={i.src}
      width={i.ancho}
      height={i.alto}
      alt={i.alt}
      loading={prioridad ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

/** Video liviano: no baja nada hasta estar en pantalla; sin sonido; respeta "reducir movimiento" y "ahorro de datos". */
function VideoAnuncio({ a, base }: { a: Anuncio; base: EventParams }) {
  const ref = useRef<HTMLVideoElement>(null);
  const v = a.video;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const quieto =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const marcas = new Set<number>();
    const avance = () => {
      if (!el.duration) return;
      const pct = (el.currentTime / el.duration) * 100;
      for (const m of [25, 50, 75]) if (pct >= m && !marcas.has(m)) {
        marcas.add(m);
        medir('anuncio_video', { ...base, tipo: String(m) });
      }
    };
    const fin = () => {
      if (!marcas.has(100)) {
        marcas.add(100);
        medir('anuncio_video', { ...base, tipo: '100' });
      }
    };
    const arranco = () => {
      if (!marcas.has(0)) {
        marcas.add(0);
        medir('anuncio_video', { ...base, tipo: 'inicio' });
      }
    };
    el.addEventListener('timeupdate', avance);
    el.addEventListener('ended', fin);
    el.addEventListener('playing', arranco);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (e.intersectionRatio >= 0.5 && !quieto) {
          if (el.preload !== 'auto') el.preload = 'auto';
          void el.play().catch(() => undefined);
        } else el.pause();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.removeEventListener('timeupdate', avance);
      el.removeEventListener('ended', fin);
      el.removeEventListener('playing', arranco);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.id]);
  if (!v) return null;
  return (
    <video
      ref={ref}
      className={v.alto > v.ancho ? 'anuncio-media anuncio-media--vertical' : 'anuncio-media'}
      src={v.src}
      poster={v.poster.src}
      width={v.ancho}
      height={v.alto}
      muted
      playsInline
      preload="none"
      aria-label={v.poster.alt}
    />
  );
}

function AnuncioVista({ a, espacio, seccion }: { a: Anuncio; espacio: EspacioAnuncio; seccion: SeccionAnuncio }) {
  const ref = useRef<HTMLElement>(null);
  const base: EventParams = { item_id: a.id, content_type: a.formato, label: espacio, where: seccion };
  useMedicion(ref, base, a.formato === 'video');
  const href = urlAnuncio(a, espacio);
  const etiqueta = a.etiqueta ?? ETIQUETA_PUBLICIDAD;
  const clic = () => medir('anuncio_clic', base);
  const link = (children: ReactNode, className = 'anuncio-link') => (
    <a className={className} href={href} target="_blank" rel="sponsored noopener noreferrer" onClick={clic}>
      {children}
    </a>
  );

  if (a.formato === 'presentado') {
    return (
      <aside ref={ref} className="anuncio anuncio--presentado" aria-label={`${etiqueta}: ${a.anunciante}`} data-anuncio={a.id}>
        {link(
          <>
            <span className="anuncio-etiqueta">Presentada por</span>
            {a.logo ? <Img i={a.logo} className="anuncio-logo" /> : null}
            <span className="anuncio-presentado-texto">{a.titulo}</span>
          </>,
        )}
      </aside>
    );
  }

  if (a.formato === 'banner' && a.imagen) {
    return (
      <aside ref={ref} className="anuncio anuncio--banner" aria-label={`${etiqueta}: ${a.anunciante}`} data-anuncio={a.id}>
        <span className="anuncio-etiqueta">{etiqueta}</span>
        {link(
          <picture>
            {a.imagenAncha ? <source media="(min-width: 48rem)" srcSet={a.imagenAncha.src} width={a.imagenAncha.ancho} height={a.imagenAncha.alto} /> : null}
            <Img i={a.imagen} className="anuncio-media" />
          </picture>,
        )}
      </aside>
    );
  }

  return (
    <aside ref={ref} className={`anuncio anuncio--${a.formato}`} aria-label={`${etiqueta}: ${a.anunciante}`} data-anuncio={a.id}>
      {a.formato === 'video' ? <VideoAnuncio a={a} base={base} /> : null}
      {a.formato === 'carrusel' && a.carrusel ? (
        <div className="anuncio-carrusel" role="group" aria-label={`Fotos de ${a.anunciante}`}>
          {a.carrusel.map((i) => (
            <a key={i.src} className="anuncio-link" href={href} target="_blank" rel="sponsored noopener noreferrer" onClick={clic}>
              <Img i={i} className="anuncio-media" />
            </a>
          ))}
        </div>
      ) : null}
      {a.formato === 'tarjeta' && a.imagen ? link(<Img i={a.imagen} className="anuncio-media" />, 'anuncio-link anuncio-link--foto') : null}
      <div className="anuncio-cuerpo">
        <span className="anuncio-etiqueta">
          {etiqueta} · {a.anunciante}
        </span>
        <p className="anuncio-titulo">{a.titulo}</p>
        {a.texto ? <p className="anuncio-texto">{a.texto}</p> : null}
        {link(a.cta ?? 'Ver más', 'btn btn--secondary btn--small anuncio-cta')}
      </div>
    </aside>
  );
}
