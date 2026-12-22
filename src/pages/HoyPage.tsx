import '../components/MiSalida.css';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ElegiPorMi } from '../components/ElegiPorMi';
import { Itinerario } from '../components/Itinerario';
import { ReservarFotos } from '../components/PhotoScope';
import { PageHeading } from '../components/PageHeading';
import { SITE_URL } from '../config/site';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates } from '../events/agenda';
import { todayInBuenosAires } from '../events/importer';
import { barrioSlug } from '../events/zones';
import { fechaHoy, hoyEn, hoyFaq, type HoyFranja } from '../hoy/hoy';
import { HOY_BARRIOS, hoyBarrioFromSlug, hoyPath } from '../hoy/paths';
import { BARRIO_INTROS } from '../places/details';
import { barrioPath } from '../places/paths';
import { INTENCIONES, planPath, planSets } from '../planes/planes';
import { salidaWhatsappText } from '../salida/compartir';
import { ShareMenu } from '../components/ShareMenu';
import { addStops, SALIDA_MAX, salidaArmadaPath } from '../salida/miSalida';
import { routeUrl } from '../salida/resolve';
import { Link } from '../router';
import { useAnnounce } from '../state/AppState';
import { NotFoundPage } from './NotFoundPage';

function Franja({ f, barrio }: { f: HoyFranja; barrio: string }) {
  const announce = useAnnounce();
  const ruta = routeUrl(f.d.stops);
  const id = `hoy-${f.franja.id}`;
  const sumar = () => {
    const r = addStops(f.d.stops.map((s) => s.stop));
    if (!r) announce('Tu navegador no nos deja guardar la salida (¿modo incógnito?).');
    else if (r.faltaron) announce(`Tu salida llegó a ${SALIDA_MAX} paradas: sumamos las que entraron.`);
    else announce(r.sumadas ? 'Sumamos las dos paradas a tu salida.' : 'Estas paradas ya estaban en tu salida.');
  };
  return (
    <li>
      <article className="hoy-franja" aria-labelledby={id}>
        <h2 id={id}>{f.franja.titulo}</h2>
        <Itinerario stops={f.d.stops} label={`${f.franja.titulo}: paradas`} />
        <p className="decisor__porque">
          <b>Por qué:</b> {f.d.why}
        </p>
        <div className="card-actions">
          <button type="button" className="btn btn--primary btn--small" onClick={sumar} data-ev="decisor_sumar" data-ev-label={`hoy_${f.franja.id}`}>
            Sumar a mi salida
          </button>
          <a
            className="btn btn--secondary btn--small"
            href={`https://wa.me/?text=${encodeURIComponent(salidaWhatsappText(f.d.stops, SITE_URL, `Che, ¿hacemos esto hoy en ${barrio}?`))}`}
            target="_blank"
            rel="noopener noreferrer"
            data-ev="share"
            data-ev-type="hoy"
            data-ev-id={barrioSlug(barrio)}
            data-ev-label="salida_whatsapp"
          >
            Mandar por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
          </a>
          <ShareMenu path={salidaArmadaPath(f.d.stops.map((s) => s.stop))} text={`Che, ¿hacemos esto hoy en ${barrio}?`} type="hoy" id={barrioSlug(barrio)} campaign="salida_armada" className="btn btn--secondary btn--small" />
          {ruta && (
            <a className="btn btn--quiet btn--small" href={ruta} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="hoy">
              Recorrido<span className="visually-hidden"> en Google Maps (se abre en otra pestaña)</span>
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

/**
 * /hoy/<barrio> (dueño, 06/12/2026): qué hacer hoy en un barrio, resuelto. Tres salidas de dos paradas (mañana,
 * tarde y noche) y una sin gastar, la agenda de hoy y preguntas con respuesta directa. Se rearma con la fecha real.
 */
export function HoyPage({ slug }: { slug: string }) {
  const barrio = hoyBarrioFromSlug(slug);
  if (!barrio) return <NotFoundPage />;
  const today = todayInBuenosAires();
  const h = hoyEn(barrio, AGENDA_EVENTS, today);
  const faq = hoyFaq(h);
  const planes = planSets(AGENDA_EVENTS, today).filter((s) => s.barrio === barrio);
  const otros = HOY_BARRIOS.filter((b) => b !== barrio);
  return (
    <article className="place-detail hoy">
      <Breadcrumbs
        trail={[
          ['Qué hacer hoy', '/agenda/hoy'],
          [`Hoy en ${barrio}`, hoyPath(barrio)],
        ]}
      />
      <PageHeading title={`Qué hacer hoy en ${barrio}`} />
      <p className="hoy-fecha">
        Hoy es {fechaHoy(today)}. Esta página se arma de nuevo todos los días con la guía y la agenda.
      </p>
      {h.franjas.length > 0 ? (
        <>
          <p className="lead">
            {h.franjas.length === 1 ? 'Una salida' : `${h.franjas.length} salidas`} de dos paradas para hoy en {barrio}, cada una a menos de 20 minutos a pie. Tocá “Sumar a mi salida” o
            mandala al grupo.
          </p>
          <ReservarFotos fotos={h.franjas.flatMap((f) => f.d.stops.map((r) => r.photo))} />
          <ul className="hoy-franjas">
            {h.franjas.map((f) => (
              <Franja key={f.franja.id} f={f} barrio={barrio} />
            ))}
          </ul>
        </>
      ) : (
        <ElegiPorMi barrio={barrio} />
      )}
      <section className="detail-section" aria-labelledby="hoy-agenda">
        <h2 id="hoy-agenda">En la agenda de hoy en {barrio}</h2>
        {h.eventos.length ? (
          <ul className="link-list">
            {h.eventos.slice(0, 12).map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
                <span className="link-list-meta">
                  {' '}
                  · {formatDates(e, today)}
                  {e.venue ? ` · ${e.venue.split(' · ')[0]}` : ''}
                  {e.free ? ' · Gratis' : ''}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Hoy no hay actividades con fecha en {barrio} en nuestra agenda.</p>
        )}
        <p>
          <Link to="/agenda/hoy">Toda la agenda de hoy en Buenos Aires</Link>
        </p>
      </section>
      <p className="agenda-source">
        Armado con reglas fijas, sin publicidad, con los lugares verificados de la guía y la agenda del día. No publicamos precios ni horarios garantizados: confirmalos en la fuente de
        cada plan antes de ir.
        {BARRIO_INTROS[barrio] && (
          <>
            {' '}
            <Link to={barrioPath(barrioSlug(barrio))}>Todo sobre {barrio}</Link>.
          </>
        )}
      </p>
      {planes.length > 0 && (
        <nav className="barrio-links" aria-labelledby="hoy-planes">
          <h2 id="hoy-planes" className="section-title">
            Más planes en {barrio}
          </h2>
          <ul className="chip-row">
            {planes.map((s) => (
              <li key={s.intencion}>
                <Link to={planPath(barrio, s.intencion)} className="btn btn--chip">
                  {INTENCIONES[s.intencion].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <nav className="barrio-links" aria-labelledby="hoy-otros">
        <h2 id="hoy-otros" className="section-title">
          Qué hacer hoy en otros barrios
        </h2>
        <ul className="chip-row">
          {otros.map((b) => (
            <li key={b}>
              <Link to={hoyPath(b)} className="btn btn--chip">
                {b}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="detail-section" aria-labelledby="faq-hoy">
        <h2 id="faq-hoy">Preguntas frecuentes</h2>
        <dl className="faq">
          {faq.map((i) => (
            <div key={i.q} className="faq-item">
              <dt>{i.q}</dt>
              <dd>{i.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
