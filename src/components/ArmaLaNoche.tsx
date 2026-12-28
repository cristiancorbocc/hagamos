import { useState } from 'react';
import './MiSalida.css';
import './ArmaLaNoche.css';
import { SITE_URL } from '../config/site';
import { whatsappHref } from '../domain/shareLinks';
import { displayTitle } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import type { Place } from '../places/places';
import { Link } from '../router';
import { salidaWhatsappText } from '../salida/compartir';
import { addStops } from '../salida/miSalida';
import type { Alrededor } from '../salida/plan';
import { legLabel, legs, resolveStop, routeUrl, type ResolvedStop } from '../salida/resolve';
import { useAnnounce } from '../state/AppState';
import { ReservarFotos, useCardImage } from './PhotoScope';

function Lugar({ r, rotulo, onCambiar }: { r: ResolvedStop; rotulo: string; onCambiar: (() => void) | null }) {
  const img = useCardImage(`${r.stop.k}-${r.stop.id}`, r.clave, r.photo);
  return (
    <div className="salida-parada itinerario__parada">
      <div className="salida-parada__body">
        <span className="noche__rotulo">{rotulo}</span>
        <Link to={r.path} className="salida-parada__title" data-ev="select_content" data-ev-type="place" data-ev-id={r.stop.id} data-ev-label="arma_la_noche">
          {r.title}
        </Link>
        <span className="salida-parada__meta">
          {r.kind} · {r.where}
        </span>
        {onCambiar && (
          <button type="button" className="link-button noche__cambiar" onClick={onCambiar} data-ev="filtro" data-ev-type="noche" data-ev-label="cambiar">
            Cambiar por otro<span className="visually-hidden"> (ahora: {r.title})</span>
          </button>
        )}
      </div>
      {img && (
        <span className="itinerario__foto">
          <img src={img.src} alt="" width={72} height={72} loading="lazy" decoding="async" />
          {img.illustrative && <b className="ilustrativa">Ilustrativa</b>}
        </span>
      )}
    </div>
  );
}

/**
 * "Armá la noche con este plan" (dueño, 27/12/2026): alrededor de la actividad, algo para antes y dónde comer después,
 * a pie, para mandar al grupo o guardar. La gente entra por la ficha de un plan, no por Armá tu salida.
 */
export function ArmaLaNoche({ event: e, plan, today }: { event: AgendaEvent; plan: Alrededor; today: string }) {
  const announce = useAnnounce();
  const [n, setN] = useState({ antes: 0, despues: 0 });
  const [guardada, setGuardada] = useState(false);
  const ahora = new Date(`${today}T12:00:00-03:00`);
  const lugar = (p: Place | undefined) => (p ? resolveStop({ k: 'lugar', id: p.id }, ahora) : null);
  const antes = lugar(plan.antes[n.antes]);
  const despues = lugar(plan.despues[n.despues]);
  const medio = resolveStop({ k: 'evento', id: e.id }, ahora, [e]);
  if (!medio) return null;
  const pasos = [antes, medio, despues].filter((r): r is ResolvedStop => r !== null);
  const tramos = legs(pasos);
  const cuando = plan.momento === 'noche' ? 'la noche' : 'la tarde';
  const ruta = routeUrl(pasos);
  const otro = (lado: 'antes' | 'despues') =>
    plan[lado].length > 1
      ? () => {
          setGuardada(false);
          setN((v) => ({ ...v, [lado]: (v[lado] + 1) % plan[lado].length }));
        }
      : null;
  const guardar = () => {
    const r = addStops(pasos.map((p) => p.stop));
    setGuardada(r !== null);
    announce(r ? 'Listo: la salida quedó en Mi lista.' : 'Tu navegador no nos deja guardar la salida (¿modo incógnito?).');
  };
  return (
    <section className="detail-section noche" aria-labelledby="arma-la-noche">
      <h2 id="arma-la-noche">Armá {cuando} con este plan</h2>
      <p>Lo que queda a pie, antes o después. Cambiá lo que no te cierre y mandáselo al grupo.</p>
      <ReservarFotos fotos={pasos.map((r) => r.photo)} />
      <ol className="salida-lista itinerario" aria-label={`Pasos para armar ${cuando}`}>
        {pasos.map((r, i) => (
          <li key={r === medio ? 'plan' : r === antes ? 'antes' : 'despues'}>
            {i > 0 && <p className="salida-tramo">{legLabel(tramos[i - 1]!)}</p>}
            {r === medio ? (
              <p className="noche__plan">
                <span className="noche__rotulo">El plan</span>
                <strong>{displayTitle(e.title)}</strong>
                {medio.when && <span className="salida-parada__meta">{medio.when}</span>}
              </p>
            ) : (
              <Lugar r={r} rotulo={r === antes ? 'Antes' : 'Después'} onCambiar={otro(r === antes ? 'antes' : 'despues')} />
            )}
          </li>
        ))}
      </ol>
      <div className="card-actions noche__acciones">
        <a
          className="btn btn--primary"
          href={whatsappHref(salidaWhatsappText(pasos, SITE_URL, `Che, ¿armamos ${cuando} así?`), 'noche')}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="noche"
          data-ev-id={e.id}
          data-ev-label="noche_whatsapp"
        >
          Mandar al grupo<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
        </a>
        <button type="button" className="btn btn--secondary" onClick={guardar} data-ev="save_plan" data-ev-type="noche" data-ev-id={e.id}>
          {guardada ? 'Guardada en Mi lista' : 'Guardar en Mi lista'}
        </button>
        {ruta && (
          <a className="btn btn--quiet" href={ruta} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="noche">
            Ver el recorrido<span className="visually-hidden"> (Google Maps, se abre en otra pestaña)</span>
          </a>
        )}
      </div>
      <p className="agenda-source">Minutos a pie aproximados. No sabemos si cada lugar tiene mesa o está abierto a esa hora: confirmalo antes de ir.</p>
    </section>
  );
}
