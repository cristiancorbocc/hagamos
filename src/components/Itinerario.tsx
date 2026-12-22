import './MiSalida.css';
import { ReservarFotos, useCardImage } from './PhotoScope';
import { legLabel, legs, WALK_LIMIT_MIN, type ResolvedStop } from '../salida/resolve';
import { Link } from '../router';

/** Una parada con foto chica (exacta o de referencia de su categoría, con su aviso), tipo, barrio y cuándo. */
function Parada({ r, n }: { r: ResolvedStop; n: number }) {
  const img = useCardImage(`${r.stop.k}-${r.stop.id}`, r.clave, r.photo);
  return (
    <div className="salida-parada itinerario__parada">
      <span className="salida-parada__n" aria-hidden="true">
        {n}
      </span>
      <div className="salida-parada__body">
        <Link to={r.path} className="salida-parada__title">
          {r.title}
        </Link>
        <span className="salida-parada__meta">
          {r.kind} · {r.where}
          {r.free && ' · Gratis'}
        </span>
        {r.when && <span className="salida-parada__meta">{r.when}</span>}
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
 * Itinerario en orden con los minutos a pie entre paradas (línea recta × 1,3: aproximado y así se dice). Lo usan
 * /hoy/<barrio> y /salida-armada; el panel de "Mi salida" tiene el suyo con flechas para reordenar.
 */
export function Itinerario({ stops, label }: { stops: readonly ResolvedStop[]; label: string }) {
  const tramos = legs(stops);
  const caminable = tramos.length > 0 && tramos.every((l) => l.minutes !== null && l.minutes <= WALK_LIMIT_MIN);
  const total = tramos.reduce((n, l) => n + (l.minutes ?? 0), 0);
  return (
    <>
      <ol className="salida-lista itinerario" aria-label={label}>
        <ReservarFotos fotos={stops.map((r) => r.photo)} />
        {stops.map((r, i) => (
          <li key={`${r.stop.k}:${r.stop.id}`}>
            {i > 0 && <p className="salida-tramo">{legLabel(tramos[i - 1]!)}</p>}
            <Parada r={r} n={i + 1} />
          </li>
        ))}
      </ol>
      {caminable && stops.length > 2 && <p className="salida-total">En total, unos {total} minutos a pie entre paradas.</p>}
    </>
  );
}
