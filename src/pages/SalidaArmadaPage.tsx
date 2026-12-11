import { useSyncExternalStore } from 'react';
import '../components/MiSalida.css';
import { Itinerario } from '../components/Itinerario';
import { PageHeading } from '../components/PageHeading';
import { SITE_URL } from '../config/site';
import { addStops, decodeVoto, SALIDA_MAX, salidaArmadaPath, VOTO_MAX, votarPath, type Stop } from '../salida/miSalida';
import { resolveStop, routeUrl, type ResolvedStop } from '../salida/resolve';
import { Link } from '../router';
import { useAnnounce } from '../state/AppState';
import { salidaWhatsappText } from '../salida/compartir';
import { ShareMenu } from '../components/ShareMenu';

const noSubscribe = () => () => undefined;

/**
 * /salida-armada?p=l-…,e-…,x-… (dueño, 06/12/2026): la salida que alguien armó, en orden, con los minutos a pie y el
 * recorrido en el mapa. Sin backend: el link trae las paradas (hasta 5). Quien la recibe la suma a la suya, la manda a
 * votar o arma otra. noindex: cada link es de una persona; la versión para buscadores son las páginas /hoy/<barrio>.
 */
export function SalidaArmadaPage() {
  const announce = useAnnounce();
  // En el HTML pre-armado no hay paradas (no tiene ?p=): se leen en el navegador, igual que /votar.
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => null,
  );
  const ready = search !== null;
  const stops: Stop[] = ready ? decodeVoto(new URLSearchParams(search).get('p'), SALIDA_MAX) : [];
  const paradas = stops.map((s) => resolveStop(s)).filter((r): r is ResolvedStop => r !== null);
  const ruta = routeUrl(paradas);

  const sumarTodo = () => {
    const r = addStops(paradas.map((p) => p.stop));
    if (!r) announce('Tu navegador no nos deja guardar la salida (¿modo incógnito?).');
    else if (r.faltaron) announce(`Tu salida llegó a ${SALIDA_MAX} paradas: sumamos las que entraron.`);
    else announce(r.sumadas ? 'Listo: la salida quedó en “Mi salida”.' : 'Estas paradas ya estaban en tu salida.');
  };

  if (!ready)
    return (
      <div className="salida-armada">
        <PageHeading title="Te armaron una salida" />
        <p role="status">Cargando la salida…</p>
      </div>
    );
  if (paradas.length === 0)
    return (
      <div className="salida-armada">
        <PageHeading title="Te armaron una salida" />
        <p className="lead lead--small">
          {stops.length ? 'Las paradas de este link ya no están en la guía (puede que hayan terminado).' : 'Este link no trae paradas.'} Armá la tuya con “+ Sumar a mi salida” o
          dejá que elijamos por vos.
        </p>
        <p className="hero-more">
          <Link to="/" className="btn btn--primary">
            Elegí por mí
          </Link>{' '}
          <Link to="/agenda/hoy" className="btn btn--secondary">
            Qué hay hoy
          </Link>
        </p>
      </div>
    );
  return (
    <div className="salida-armada">
      <PageHeading title="Te armaron una salida" />
      <p className="lead lead--small">
        {paradas.length === 1 ? 'Una parada' : `${paradas.length} paradas en orden`}, con los minutos a pie entre una y otra. Horarios y entradas, siempre en la fuente de cada una.
      </p>
      <Itinerario stops={paradas} label="Paradas de la salida" />
      <div className="card-actions salida-panel__acciones">
        <button type="button" className="btn btn--primary" onClick={sumarTodo} data-ev="salida_toggle" data-ev-label="salida_armada">
          Sumarla a mi salida
        </button>
        {ruta && (
          <a className="btn btn--secondary" href={ruta} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="salida">
            Ver el recorrido en el mapa<span className="visually-hidden"> (Google Maps, se abre en otra pestaña)</span>
          </a>
        )}
        <a
          className="btn btn--secondary"
          href={`https://wa.me/?text=${encodeURIComponent(salidaWhatsappText(paradas, SITE_URL))}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="salida"
          data-ev-label="salida_whatsapp"
        >
          Pasársela a alguien más<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
        </a>
        <ShareMenu path={salidaArmadaPath(paradas.map((p) => p.stop))} text="Che, armé esta salida en Buenos Aires" type="salida" id="salida_armada" campaign="salida_armada" />
        {paradas.length >= 2 && (
          <Link to={votarPath(paradas.slice(0, VOTO_MAX).map((p) => p.stop))} className="btn btn--quiet">
            Mejor votar una sola
          </Link>
        )}
      </div>
      <p className="agenda-source">
        ¿Querés armar la tuya? Mirá <Link to="/agenda/hoy">qué hay hoy</Link>, los <Link to="/lugares">lugares</Link> o las <Link to="/escapadas">escapadas</Link>.
      </p>
    </div>
  );
}
