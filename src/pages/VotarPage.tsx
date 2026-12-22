import { useSyncExternalStore } from "react";
import type { Stop } from "../salida/miSalida";
import "../components/MiSalida.css";
import { BrandPlaca } from "../components/BrandPlaca";
import { CardPhoto } from "../components/CardPhoto";
import { PageHeading } from "../components/PageHeading";
import { ReservarFotos, useCardImage } from "../components/PhotoScope";
import { SumarASalida } from "../components/SumarASalida";
import { decodeVoto } from "../salida/miSalida";
import { resolveStop, type ResolvedStop } from "../salida/resolve";
import { Link } from "../router";

const noSubscribe = () => () => undefined;

/** Un plan de la lista recibida: foto, tipo, barrio, cuándo y "+ Mi lista". */
function Opcion({ r, n }: { r: ResolvedStop; n: number }) {
  const img = useCardImage(`${r.stop.k}-${r.stop.id}`, r.clave, r.photo);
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
          <SumarASalida kind={r.stop.k} id={r.stop.id} title={r.title} small />
        </div>
      </article>
    </li>
  );
}

/**
 * /votar?p=l-…,e-…,x-… (06/12/2026): nació como votación. Desde el 16/12/2026 ya no se vota (dueño: "no los hagas votar,
 * solo que quede mandar la lista por WhatsApp"): los links que ya circulan muestran los planes recibidos, cada uno con su
 * ficha y "+ Mi lista". Los ids que no existen se ignoran.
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
  const opciones = stops
    .map((s) => resolveStop(s))
    .filter((r): r is ResolvedStop => r !== null);
  if (!ready)
    return (
      <div className="votar">
        <PageHeading title="Te pasaron estos planes" />
        <p role="status">Cargando las opciones…</p>
      </div>
    );
  return (
    <div className="votar">
      <PageHeading title="Te pasaron estos planes" />
      {opciones.length >= 1 ? (
        <>
          <p className="lead lead--small">
            Tocá cada uno para ver la ficha. Si te copa, sumalo a tu lista y
            mandá la tuya al grupo. Horarios y entradas, siempre en la fuente de
            cada uno.
          </p>
          <ReservarFotos fotos={opciones.map((r) => r.photo)} />
          <ul className="card-list voto-lista">
            {opciones.map((r, i) => (
              <Opcion
                key={`${r.stop.k}:${r.stop.id}`}
                r={r}
                n={i + 1}
              />
            ))}
          </ul>
          <p className="agenda-source">
            ¿Querés armar la tuya? Tocá “+ Mi lista” en los{" "}
            <Link to="/lugares">lugares</Link>, la{" "}
            <Link to="/agenda">agenda</Link> o las{" "}
            <Link to="/escapadas">escapadas</Link> y mandala por WhatsApp.
          </p>
        </>
      ) : (
        <>
          <p className="lead lead--small">
            {stops.length
              ? "Los planes de este link ya no están en la guía (puede que hayan terminado)."
              : "Este link no trae planes."}{" "}
            Armá tu propia lista y mandala al grupo por WhatsApp.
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
