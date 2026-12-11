import { useEffect, useMemo } from 'react';
import { trackEvent } from '../analytics/analytics';
import { CERCA_KM, distanciaLabel, planesCerca, variados, type Cercano } from '../cerca/cerca';
import { agendaPath, formatDates } from '../events/agenda';
import { todayInBuenosAires } from '../events/importer';
import type { LatLng } from '../places/nearby';
import { placePath } from '../places/paths';
import { Link } from '../router';

const MAX = 6;

function Item({ c, today }: { c: Cercano; today: string }) {
  const to = c.kind === 'evento' ? agendaPath(c.id) : placePath(c.id);
  const detalle = c.kind === 'evento' && c.event ? `${formatDates(c.event, today)} · ${c.sub}` : `${c.place?.kind ?? 'Lugar'} · ${c.sub}`;
  return (
    <li className="cerca-item">
      <Link to={to} className="cerca-link" data-ev="select_content" data-ev-type={c.kind === 'evento' ? 'event' : 'place'} data-ev-id={c.id} data-ev-label="cerca">
        {c.title}
      </Link>
      <span className="cerca-meta">
        {detalle} · <strong>{distanciaLabel(c.km)}</strong> ({c.minutos} min a pie)
      </span>
    </li>
  );
}

/** La lista de planes a menos de 2 km: actividades de esta semana primero, después lugares para ir cuando quieras. */
export function CercaLista({ pos }: { pos: LatLng }) {
  const today = todayInBuenosAires();
  const { eventos, lugares } = useMemo(() => planesCerca(pos, today), [pos, today]);
  const total = eventos.length + lugares.length;
  useEffect(() => {
    trackEvent('cerca', { label: 'resultados', results: total });
  }, [total]);

  if (total === 0)
    return (
      <p className="cerca-lead" role="status">
        No encontramos planes a menos de {CERCA_KM} km de donde estás. Mirá el <Link to="/mapa">mapa</Link> o las <Link to="/escapadas">escapadas</Link>.
      </p>
    );
  return (
    <div>
      <p className="cerca-lead" role="status">
        {total} {total === 1 ? 'plan' : 'planes'} a menos de {CERCA_KM} km, del más cerca al más lejos. Las distancias son aproximadas.
      </p>
      {eventos.length > 0 && (
        <>
          <h3 className="cerca-sub">Esta semana</h3>
          <ul className="cerca-list">
            {variados(eventos, MAX).map((c) => (
              <Item key={c.id} c={c} today={today} />
            ))}
          </ul>
        </>
      )}
      {lugares.length > 0 && (
        <>
          <h3 className="cerca-sub">Lugares para ir cuando quieras</h3>
          <ul className="cerca-list">
            {lugares.slice(0, MAX).map((c) => (
              <Item key={c.id} c={c} today={today} />
            ))}
          </ul>
        </>
      )}
      <p>
        <Link to="/mapa" className="section-link">
          Ver todo en el mapa
        </Link>
      </p>
    </div>
  );
}
