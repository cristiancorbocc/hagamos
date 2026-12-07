import { Fragment, Suspense, lazy, useRef } from 'react';
import { ssrComponents } from '../ssrComponents';
import { EventActions } from '../components/EventActions';
import { QuickActions } from '../components/QuickActions';
import { BrandPlaca } from '../components/BrandPlaca';
import { CardPhoto } from '../components/CardPhoto';
import { eventPhoto } from '../photos/eventPhoto';
import { useCardImage } from '../components/PhotoScope';
import { PageHeading } from '../components/PageHeading';
import { eventSummary } from '../events/eventSummary';
import { AGENDA_EVENTS, displayTitle, eventWhatsappUrl, formatDates, formatDay, mapsUrl, needsReconfirm, nextDate, proximasFunciones } from '../events/agenda';
import { eventTimeLine, timeLabel, timeOn } from '../events/times';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { zoneOf } from '../events/zones';
import { BackLink, Link } from '../router';

/** "2026-11-20" → "20/11". */
const formatShort = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const LazyEventNearby = lazy(() => import('./EventNearby').then((m) => ({ default: m.EventNearby })));

/** Página propia de una actividad: lo que se comparte por WhatsApp trae gente al sitio, no a la fuente. */
export function EventDetailPage({ id, events = AGENDA_EVENTS, now }: { id: string; events?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const e = events.find((x) => x.id === id);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Foto de la sala o una de referencia de su tipo (antes del `return` de abajo: es un hook).
  const photo = useCardImage(id, e?.category ?? 'Otros', e ? eventPhoto(e, AGENDA_EVENTS) : null);

  if (!e || e.end < today) {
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

  const Nearby = ssrComponents.EventNearby ?? LazyEventNearby;
  const zone = zoneOf(e);
  const nextTime = eventTimeLine(e, nextDate(e, today), today);
  const summary = eventSummary(e, today);
  const funciones = proximasFunciones(e, today);
  return (
    <article className="detail">
      <p className="detail-back">
        <BackLink fallback="/agenda" accept={(p) => !p.startsWith(`/agenda/${id}`)}>
          ← Volver
        </BackLink>
      </p>
      <div className="card-top">
        <span className="badge badge--category">{e.category}</span>
        {e.free === true && <span className="badge badge--free">Gratis</span>}
      </div>
      <PageHeading title={displayTitle(e.title)} className="detail-title" />
      <div className="detail-photo">
        {photo ? <CardPhoto src={photo.src} illustrative={photo.illustrative} alt={photo.illustrative ? '' : (e.venue ?? '')} priority /> : <BrandPlaca kind={e.category} where={e.barrio ?? e.venue} seed={e.id} />}
      </div>
      <p className="lead event-when-lead">
        {formatDates(e, today)}
        {nextTime && ` · ${nextTime}`}
      </p>

      <dl className="event-facts">
        <div>
          <dt>Días y horarios</dt>
          <dd>
            {e.schedule}
            {needsReconfirm(e, today) && (
              <span className="event-reconfirm"> Lo verificamos el {formatShort(e.fetchedAt)}: confirmalo en la fuente antes de ir.</span>
            )}
          </dd>
        </div>
        {funciones.length > 1 && (
          <div>
            <dt>Próximas funciones</dt>
            <dd>
              <ul className="funciones">
                {funciones.map((d) => {
                  const t = timeOn(e, d);
                  return (
                    <li key={d}>
                      {formatDay(d)}
                      {t ? ` · ${timeLabel(t)}` : ''}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        )}
        {(e.venue || e.address) && (
          <div>
            <dt>Dónde</dt>
            <dd>
              {[e.venue, e.address].filter(Boolean).join(', ')}
              {e.barrio ? ` · ${e.barrio}` : ''}
              {zone && !e.barrio ? ` · ${zone}` : ''}
            </dd>
          </div>
        )}
        <div>
          <dt>Precio</dt>
          <dd>
            {e.free === true
              ? 'Gratis según la fuente'
              : e.ticketUrl
                ? 'Con entrada: el precio está en la página de entradas'
                : 'La fuente no informa el precio: consultalo antes de ir'}
          </dd>
        </div>
      </dl>

      {/* Las acciones apenas después de los datos clave: en el celular quedan a mano sin scrollear el texto. */}
      <div ref={actionsRef}>
        <EventActions event={e} />
      </div>
      <QuickActions watch={actionsRef} whatsappHref={eventWhatsappUrl(e)} mapsHref={mapsUrl(e)} title={displayTitle(e.title)} type="event" id={e.id} />

      <p className="event-summary">{summary.text}</p>
      {e.description && <p>{e.description}</p>}

      <Suspense fallback={null}>
        <Nearby event={e} />
      </Suspense>

      <section className="agenda-faq" aria-labelledby="event-faq-title">
        <h2 id="event-faq-title">Preguntas frecuentes</h2>
        <dl>
          {summary.faq.map((f) => (
            <Fragment key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </Fragment>
          ))}
        </dl>
      </section>

      <p className="agenda-source">
        Fuente: <a href={e.sourceUrl}>{e.sourceName}</a> ({e.sourceLicense}). Antes de ir, confirmá días, horarios y
        precios en la fuente.
      </p>
    </article>
  );
}
