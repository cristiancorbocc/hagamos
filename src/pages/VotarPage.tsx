import { useSyncExternalStore } from "react";
import type { Stop } from "../salida/miSalida";
import "../components/MiSalida.css";
import { BrandPlaca } from "../components/BrandPlaca";
import { CardPhoto } from "../components/CardPhoto";
import { PageHeading } from "../components/PageHeading";
import { useCardImage } from "../components/PhotoScope";
import { SumarASalida } from "../components/SumarASalida";
import { decodeVoto, votarShareUrl } from "../salida/miSalida";
import { resolveStop, type ResolvedStop } from "../salida/resolve";
import { Link } from "../router";
import { SITE_URL } from "../config/site";

const noSubscribe = () => () => undefined;

/** Una opción de la votación: foto, tipo, barrio, cuándo y "Voto por esta". */
function Opcion({ r, n, url }: { r: ResolvedStop; n: number; url: string }) {
  const img = useCardImage(`${r.stop.k}-${r.stop.id}`, r.clave, r.photo);
  const voto = `Voto por la ${n}: ${r.title}.\n${url}`;
  return (
    <li>
      <article className="card voto-opcion" aria-labelledby={`voto-${n}`}>
        {img ? (
          <CardPhoto
            src={img.src}
            illustrative={img.illustrative}
            alt={img.illustrative ? "" : r.title}
          />
        ) : (
          <BrandPlaca kind={r.kind} where={r.where} seed={r.stop.id} />
        )}
        <div className="card-top">
          <span className="badge badge--category">
            {n}. {r.kind}
          </span>
          {r.free && <span className="badge badge--free">Gratis</span>}
        </div>
        <h2 className="card-title" id={`voto-${n}`}>
          <Link to={r.path} className="card-link">
            {r.title}
          </Link>
        </h2>
        <p className="event-where">{r.where}</p>
        {r.when && <p className="event-when">{r.when}</p>}
        <div className="card-actions">
          <a
            className="btn btn--primary btn--small"
            href={`https://wa.me/?text=${encodeURIComponent(voto)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-ev="vote"
            data-ev-type={r.stop.k}
            data-ev-id={r.stop.id}
          >
            Voto por esta
            <span className="visually-hidden">
              : {r.title}, responder por WhatsApp (se abre en otra pestaña)
            </span>
          </a>
          <SumarASalida kind={r.stop.k} id={r.stop.id} title={r.title} small />
        </div>
      </article>
    </li>
  );
}

/**
 * /votar?p=l-…,e-…,x-… (dueño, 06/12/2026): "¿Cuál hacemos?". Sin backend ni base de datos: el link trae las 2 a 4
 * opciones y cada amigo vota contestando en el chat del grupo. Los ids que no existen se ignoran.
 */
export function VotarPage() {
  // En el HTML pre-armado no hay opciones (no tiene ?p=): se leen después de hidratar, así no hay desfase.
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => null,
  );
  const ready = search !== null;
  const stops: Stop[] = ready
    ? decodeVoto(new URLSearchParams(search).get("p"))
    : [];
  const url = stops.length ? votarShareUrl(stops, SITE_URL) : "";
  const opciones = stops
    .map((s) => resolveStop(s))
    .filter((r): r is ResolvedStop => r !== null);
  if (!ready)
    return (
      <div className="votar">
        <PageHeading title="¿Cuál hacemos?" />
        <p role="status">Cargando las opciones…</p>
      </div>
    );
  return (
    <div className="votar">
      <PageHeading title="¿Cuál hacemos?" />
      {opciones.length >= 2 ? (
        <>
          <p className="lead lead--small">
            Te mandaron {opciones.length} opciones para salir. Mirá cuál te
            tienta y votá: el voto vuelve al chat del grupo. Horarios y
            entradas, siempre en la fuente de cada una.
          </p>
          <ul className="card-list voto-lista">
            {opciones.map((r, i) => (
              <Opcion
                key={`${r.stop.k}:${r.stop.id}`}
                r={r}
                n={i + 1}
                url={url}
              />
            ))}
          </ul>
          <p className="agenda-source">
            ¿Querés armar la tuya? Tocá “+ Sumar a mi salida” en los{" "}
            <Link to="/lugares">lugares</Link>, la{" "}
            <Link to="/agenda">agenda</Link> o las{" "}
            <Link to="/escapadas">escapadas</Link> y mandala a votar.
          </p>
        </>
      ) : (
        <>
          <p className="lead lead--small">
            {stops.length
              ? "Algunas de las opciones de este link ya no están en la guía (puede que hayan terminado)."
              : "Este link no trae opciones para votar."}{" "}
            Armá tu propia salida con hasta 5 paradas y mandala a votar al grupo
            por WhatsApp.
          </p>
          <p className="hero-more">
            <Link to="/agenda?cuando=hoy" className="btn btn--primary">
              Ver qué hay hoy
            </Link>{" "}
            <Link to="/lugares" className="btn btn--secondary">
              Ver lugares
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
