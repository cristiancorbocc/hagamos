import { useEffect, useRef } from 'react';
import './MiSalida.css';
import { SALIDA_MAX, VOTO_MAX, VOTO_MIN, moveStop, votarPath, votarShareUrl, writeSalida } from '../salida/miSalida';
import { legLabel, legs, resolveStop, routeUrl, WALK_LIMIT_MIN, type ResolvedStop } from '../salida/resolve';
import { useMiSalida } from '../salida/useMiSalida';
import { Link } from '../router';
import { SITE_URL } from '../config/site';
import { LISTA_WHATSAPP_MAX, listaWhatsappText } from '../salida/compartir';

const Chevron = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path d={up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
  </svg>
);

/** Texto para el grupo: la pregunta y el link de la votación (sin backend: cada uno elige y contesta en el chat). */
export function votoWhatsappText(stops: readonly ResolvedStop[]): string {
  const opciones = stops
    .slice(0, VOTO_MAX)
    .map((s, i) => `${i + 1}. ${s.title}`)
    .join('\n');
  return `Che, ¿cuál hacemos?\n${opciones}\nMirá las opciones y votá acá: ${votarShareUrl(stops.map((s) => s.stop), SITE_URL)}`;
}

/** Panel de "Mi salida": el itinerario en orden, cuánto se camina entre paradas y las acciones para el grupo. */
export function MiSalidaPanel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const stops = useMiSalida();
  const resolved = stops.map((s) => resolveStop(s)).filter((r): r is ResolvedStop => r !== null);
  // La salida armada (recorrido, WhatsApp, votación) son las primeras 5 de las guardadas, en el orden de la lista.
  const plan = resolved.slice(0, SALIDA_MAX);
  const tramos = legs(plan);
  const caminable = tramos.length > 0 && tramos.every((l) => l.minutes !== null && l.minutes <= WALK_LIMIT_MIN);
  const totalMin = tramos.reduce((n, l) => n + (l.minutes ?? 0), 0);
  const ruta = routeUrl(plan);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) {
      // Navegadores viejos sin showModal: se abre igual, sin fondo.
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
    const onCancel = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    d.addEventListener('cancel', onCancel);
    return () => d.removeEventListener('cancel', onCancel);
  }, [onClose]);

  const votar = plan.length >= VOTO_MIN;
  return (
    // El fondo oscuro cierra el panel con un toque (el clic en el propio dialog, fuera de la hoja).
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog ref={ref} className="salida-panel" aria-labelledby="salida-titulo" onClick={(ev) => ev.target === ref.current && onClose()}>
      <div className="salida-panel__hoja">
        <div className="salida-panel__head">
          <h2 id="salida-titulo">Mi lista</h2>
          <button type="button" className="btn btn--quiet btn--small" onClick={onClose}>
            Cerrar
          </button>
        </div>
        {/* Cómo funciona, siempre a la vista (dueño, 15/12/2026): es como un carrito, pero es una lista para compartir. */}
        <ol className="lista-pasos" aria-label="Cómo funciona Mi lista">
          <li>
            Tocá <strong>+ Mi lista</strong> en cualquier plan de la guía.
          </li>
          <li>Ordenalos con las flechas, como quieras que se lean.</li>
          <li>Mandá la lista por WhatsApp: le llega a tu grupo ordenada por fecha, con el link de cada plan.</li>
        </ol>
        <p className="salida-panel__meta">
          {resolved.length} {resolved.length === 1 ? 'plan' : 'planes'} · queda en este navegador, sin registrarte.{' '}
          <Link to="/guardadas" onClick={onClose}>
            Ver todo, con tus ideas guardadas
          </Link>
        </p>
        {resolved.length === 0 ? (
          <p>
            Todavía no sumaste nada. Tocá “+ Mi lista” en un lugar, una actividad o una escapada, o dejá que{' '}
            <Link to="/arma-tu-salida" onClick={onClose}>
              Armá tu salida
            </Link>{' '}
            te proponga una.
          </p>
        ) : (
          <ol className="salida-lista">
            {resolved.map((r, i) => (
              <li key={`${r.stop.k}:${r.stop.id}`}>
                {i > 0 && i < SALIDA_MAX && tramos[i - 1] && <p className="salida-tramo">{legLabel(tramos[i - 1]!)}</p>}
                <div className="salida-parada">
                  <span className="salida-parada__n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="salida-parada__body">
                    <Link to={r.path} className="salida-parada__title" onClick={onClose}>
                      {r.title}
                    </Link>
                    <span className="salida-parada__meta">
                      {r.kind} · {r.where}
                      {r.free && ' · Gratis'}
                    </span>
                    {r.when && <span className="salida-parada__meta">{r.when}</span>}
                  </div>
                  <div className="salida-parada__acciones">
                    <button type="button" className="salida-icon" disabled={i === 0} onClick={() => writeSalida(moveStop(stops, stops.indexOf(r.stop), -1))} aria-label={`Subir “${r.title}”`}>
                      <Chevron up />
                    </button>
                    <button type="button" className="salida-icon" disabled={i === resolved.length - 1} onClick={() => writeSalida(moveStop(stops, stops.indexOf(r.stop), 1))} aria-label={`Bajar “${r.title}”`}>
                      <Chevron />
                    </button>
                    <button type="button" className="link-button" onClick={() => writeSalida(stops.filter((s) => s !== r.stop))}>
                      Sacar<span className="visually-hidden"> “{r.title}”</span>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
        {resolved.length > LISTA_WHATSAPP_MAX && <p className="salida-panel__hint">Por WhatsApp van los primeros {LISTA_WHATSAPP_MAX}: ordenalos con las flechas.</p>}
        {caminable && (
          <p className="salida-total">
            En total, unos {totalMin} minutos a pie entre paradas. Es un cálculo aproximado: confirmá horarios en la fuente de cada una.
          </p>
        )}
        <div className="salida-panel__acciones">
          {resolved.length > 0 && (
            <a
              className="btn btn--primary"
              href={`https://wa.me/?text=${encodeURIComponent(listaWhatsappText(resolved, SITE_URL))}`}
              target="_blank"
              rel="noopener noreferrer"
              data-ev="share"
              data-ev-type="salida"
              data-ev-label="lista_whatsapp"
            >
              Mandar mi lista por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
            </a>
          )}
          {votar ? (
            <a
              className="btn btn--secondary"
              href={`https://wa.me/?text=${encodeURIComponent(votoWhatsappText(plan))}`}
              target="_blank"
              rel="noopener noreferrer"
              data-ev="share"
              data-ev-type="salida"
              data-ev-label="votar_whatsapp"
            >
              Mandar a votar al grupo<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
            </a>
          ) : (
            resolved.length > 0 && <p className="salida-panel__hint">Con dos planes o más, también podés mandarlos a votar al grupo.</p>
          )}
          {plan.length > VOTO_MAX && <p className="salida-panel__hint">A votar van las primeras {VOTO_MAX}: ordenalas con las flechas.</p>}
          {ruta && (
            <a className="btn btn--secondary" href={ruta} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="salida">
              Ver el recorrido en el mapa<span className="visually-hidden"> (Google Maps, se abre en otra pestaña)</span>
            </a>
          )}
          {votar && (
            <Link to={votarPath(plan.map((r) => r.stop))} className="btn btn--quiet" onClick={onClose}>
              Ver cómo le llega al grupo
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}
