import { BackLink, Link } from '../router';
import { BrandPlaca } from '../components/BrandPlaca';
import { CardPhoto } from '../components/CardPhoto';
import { DatosRapidos, type Dato } from '../components/DatosRapidos';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates, nextDate } from '../events/agenda';
import { CATEGORY_INFO, categoryPath } from '../events/categories';
import type { AgendaEvent, Category } from '../events/importer';
import { cuandoFue, loQueSigue, RESPUESTAS_TERMINADAS } from '../events/siguen';
import { eventTimeLine } from '../events/times';
import { useCardImage } from '../components/PhotoScope';
import { eventPhoto } from '../photos/eventPhoto';
import { barrioOf, barrioSlug } from '../events/zones';
import { barrioPaginaDeSlug } from '../places/barrios';
import { barrioPath } from '../places/paths';
import type { CardImage } from '../photos/referencia';
import { Opinar } from '../opinion/Opinar';

const TOP = 3;

/** Plan vigente relacionado, con su foto (la de la sala o una de referencia de su tipo, sin repetir en la pantalla). */
function PlanRelacionado({ x, agenda, today }: { x: AgendaEvent; agenda: readonly AgendaEvent[]; today: string }) {
  const img = useCardImage(x.id, x.category, eventPhoto(x, agenda));
  const time = eventTimeLine(x, nextDate(x, today), today);
  return (
    <article className="card event-card" data-cat={x.category} aria-labelledby={`rel-${x.id}`}>
      {img && <CardPhoto src={img.src} illustrative={img.illustrative} alt="" credito={img.credito} />}
      <div className="card-top">
        <span className="badge badge--category">{x.category}</span>
        {x.free === true && <span className="badge badge--free">Gratis</span>}
      </div>
      <h3 id={`rel-${x.id}`} className="card-title">
        <Link to={agendaPath(x.id)} className="card-link" data-ev="select_content" data-ev-type="event" data-ev-id={x.id} data-ev-label="terminada_arriba">
          {displayTitle(x.title)}
        </Link>
      </h3>
      <p className="event-when">
        <strong>{formatDates(x, today)}</strong>
        {time && <span className="event-time"> · {time}</span>}
      </p>
      {(x.venue || x.barrio) && <p className="event-where">{[x.venue, x.barrio].filter(Boolean).join(' · ')}</p>}
    </article>
  );
}

/**
 * Una actividad que ya terminó (propuesta #14, 11/12/2026): dice "Ya terminó" arriba y, abajo, "Lo que sigue de este tipo"
 * con hasta 4 actividades vigentes de la agenda verificada (mismo barrio, después misma zona, después cualquiera).
 */
export function FichaTerminada({ event: e, agenda = AGENDA_EVENTS, today, photo = null }: { event?: AgendaEvent; agenda?: readonly AgendaEvent[]; today: string; photo?: CardImage | null }) {
  // Sin ficha guardada: el aviso de siempre (vive acá y no en EventDetailPage para no sumar peso a la primera visita).
  if (!e) {
    return (
      <div className="detail">
        <PageHeading title="Esta actividad ya no está en la agenda" />
        <p>Puede que ya haya terminado o que la fuente la haya sacado. Fijate qué más hay esta semana.</p>
        <Link to="/agenda" className="btn btn--primary">
          Ver la agenda
        </Link>
      </div>
    );
  }
  const siguen = loQueSigue(e, agenda, today);
  const arriba = siguen.slice(0, TOP);
  const resto = siguen.slice(TOP);
  const barrio = barrioOf(e);
  const tipo = (CATEGORY_INFO[e.category as Category] ?? CATEGORY_INFO.Otros).label;
  const datos: Dato[] = [{ icono: 'tipo', texto: e.category }, ...(barrio ? [{ icono: 'lugar' as const, texto: barrio }] : [])];
  return (
    <article className="detail ficha ficha--terminada">
      <p className="detail-back">
        <BackLink fallback="/agenda" accept={(p) => !p.startsWith(`/agenda/${e.id}`)}>
          ← Volver
        </BackLink>
      </p>
      <p className="notice notice--warn" role="note">
        <strong>Ya terminó.</strong> {cuandoFue(e)}. {RESPUESTAS_TERMINADAS[e.id]?.visible} Abajo tenés lo que sigue de este tipo.
      </p>
      {arriba.length > 0 && (
        <section className="detail-section ficha-vigentes" aria-labelledby="vigentes-titulo">
          <h2 id="vigentes-titulo">Planes vigentes parecidos</h2>
          <ul className="card-list">
            {arriba.map((x) => (
              <li key={x.id}>
                <PlanRelacionado x={x} agenda={agenda} today={today} />
              </li>
            ))}
          </ul>
          <p>
            <Link to={categoryPath((e.category as Category) in CATEGORY_INFO ? (e.category as Category) : 'Otros')} className="btn btn--chip" data-ev="explore" data-ev-id="categoria" data-ev-label="terminada_arriba">
              Más de {tipo.toLowerCase()} en la agenda
            </Link>
          </p>
        </section>
      )}
      <div className="card-top" data-cat={e.category}>
        <span className="badge badge--category">{e.category}</span>
      </div>
      <PageHeading title={displayTitle(e.title)} className="detail-title" />
      <div className="detail-photo">
        {photo ? <CardPhoto src={photo.src} illustrative={photo.illustrative} alt={photo.illustrative ? '' : (e.venue ?? '')} credito={photo.credito} priority /> : <BrandPlaca kind={e.category} where={e.barrio ?? e.venue} seed={e.id} />}
      </div>
      <DatosRapidos datos={datos} />
      <p className="lead">
        {cuandoFue(e)}
        {e.venue ? ` · ${e.venue}` : ''}
      </p>
      <Opinar tipo="event" id={e.id} nombre={displayTitle(e.title)} />
      {barrio && barrioPaginaDeSlug(barrioSlug(barrio)) && (
        <p>
          Si querés salir por {barrio}, mirá <Link to={barrioPath(barrioSlug(barrio))}>qué hacer en {barrio}</Link>: lugares verificados, planes de la agenda y
          cómo llegar, todo con su fuente.
        </p>
      )}
      <section className="detail-section" aria-labelledby="sigue-titulo">
        <h2 id="sigue-titulo">{arriba.length > 0 ? 'Más de este tipo' : 'Lo que sigue de este tipo'}</h2>
        {resto.length > 0 ? (
          <>
            <p>Actividades de {tipo.toLowerCase()} que siguen en la agenda{siguen.some((x) => barrio && barrioOf(x) === barrio) ? `, primero las de ${barrio}` : ''}.</p>
            <ul className="card-list">
              {resto.map((x) => {
                const time = eventTimeLine(x, nextDate(x, today), today);
                return (
                  <li key={x.id}>
                    <article className="card event-card" data-cat={x.category} aria-labelledby={`sigue-${x.id}`}>
                      <div className="card-top">
                        <span className="badge badge--category">{x.category}</span>
                        {x.free === true && <span className="badge badge--free">Gratis</span>}
                      </div>
                      <h3 id={`sigue-${x.id}`} className="card-title">
                        <Link to={agendaPath(x.id)} className="card-link" data-ev="select_content" data-ev-type="event" data-ev-id={x.id} data-ev-label="lo_que_sigue">
                          {displayTitle(x.title)}
                        </Link>
                      </h3>
                      <p className="event-when">
                        <strong>{formatDates(x, today)}</strong>
                        {time && <span className="event-time"> · {time}</span>}
                      </p>
                      {(x.venue || x.barrio) && <p className="event-where">{[x.venue, x.barrio].filter(Boolean).join(' · ')}</p>}
                    </article>
                  </li>
                );
              })}
            </ul>
          </>
        ) : arriba.length === 0 ? (
          <p>
            Por ahora no hay otra actividad de {tipo.toLowerCase()} en la agenda.{' '}
            <Link to={categoryPath((e.category as Category) in CATEGORY_INFO ? (e.category as Category) : 'Otros')}>Mirá {tipo.toLowerCase()} en la agenda</Link> o la{' '}
            <Link to="/agenda">agenda completa</Link>.
          </p>
        ) : null}
        <p className="map-cta">
          <Link to="/agenda" className="btn btn--primary" data-ev="explore" data-ev-id="agenda" data-ev-label="ficha_terminada">
            Ver la agenda
          </Link>{' '}
          <Link to="/agenda/este-finde" className="btn btn--chip" data-ev="explore" data-ev-id="este-finde" data-ev-label="ficha_terminada">
            Qué hacer este finde
          </Link>
        </p>
      </section>
      <p className="agenda-source">
        Fuente: <a href={e.sourceUrl}>{e.sourceName}</a> ({e.sourceLicense}). Esta actividad terminó: no hay fechas para confirmar.
      </p>
    </article>
  );
}

