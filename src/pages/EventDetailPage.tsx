import { Fragment, Suspense, lazy, useRef } from 'react';
import { COSTO_LABEL, costoDe } from '../events/costo';
import { costoFrase } from '../events/costoFrase';
import { ssrComponents } from '../ssrComponents';
import { EventActions } from '../components/EventActions';
import { AvisarDato } from '../components/AvisarDato';
import { Opinar } from '../opinion/Opinar';
import { QuickActions } from '../components/QuickActions';
import { BrandPlaca } from '../components/BrandPlaca';
import { CardPhoto } from '../components/CardPhoto';
import { eventPhoto } from '../photos/eventPhoto';
import { useCardImage } from '../components/PhotoScope';
import { PageHeading } from '../components/PageHeading';
import { eventSummary } from '../events/eventSummary';
import { AGENDA_EVENTS, displayTitle, eventWhatsappText, formatDates, formatDay, mapsUrl, needsReconfirm, nextDate, porCerrar, proximasFunciones, textoCierre } from '../events/agenda';
import { eventTimeLine, sinHora, timeLabel, timeOn } from '../events/times';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { zoneOf } from '../events/zones';
import { ENDED_EVENTS, terminada } from '../events/terminadas';
import { EspacioPublicitario } from '../monetizacion/Anuncio';
import { BackLink } from '../router';
import { whatsappHref } from '../domain/shareLinks';
import { DatosRapidos, type Dato } from '../components/DatosRapidos';
import { MiniMapa, mapaZonaHref } from '../components/MiniMapa';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';

/** "2026-11-20" → "20/11". */
const formatShort = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const LazyFichaTerminada = lazy(() => import('./FichaTerminada').then((m) => ({ default: m.FichaTerminada })));
const LazyEventNearby = lazy(() => import('./EventNearby').then((m) => ({ default: m.EventNearby })));
const LazyEventSala = lazy(() => import('./EventSala').then((m) => ({ default: m.EventSala })));
const LazyEventEnlaces = lazy(() => import('./EventEnlaces').then((m) => ({ default: m.EventEnlaces })));

/** Página propia de una actividad: lo que se comparte por WhatsApp trae gente al sitio, no a la fuente. */
export function EventDetailPage({ id, events = AGENDA_EVENTS, terminadas = ENDED_EVENTS, now }: { id: string; events?: readonly AgendaEvent[]; terminadas?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const found = events.find((x) => x.id === id);
  const e = found && found.end >= today ? found : undefined;
  // Terminó hace poco y su ficha sigue abierta (content/curaduria/terminadas.json): aviso y "Lo que sigue de este tipo".
  const fin = e ? undefined : terminadas.find((x) => x.id === id);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Foto de la sala o una de referencia de su tipo (antes del `return` de abajo: es un hook).
  const base = e ?? fin;
  const photo = useCardImage(id, base?.category ?? 'Otros', base ? eventPhoto(base, AGENDA_EVENTS) : null);

  if (!e) {
    // Terminó hace poco (aviso y "Lo que sigue") o ya no está: en su propio trozo de JS, no suma peso a la primera visita.
    const Terminada = ssrComponents.FichaTerminada ?? LazyFichaTerminada;
    return (
      <Suspense fallback={null}>
        <Terminada event={fin && terminada(fin, today) ? fin : undefined} agenda={events} today={today} photo={photo} />
      </Suspense>
    );
  }

  const Nearby = ssrComponents.EventNearby ?? LazyEventNearby;
  const Sala = ssrComponents.EventSala ?? LazyEventSala;
  const Enlaces = ssrComponents.EventEnlaces ?? LazyEventEnlaces;
  const zone = zoneOf(e);
  const nextTime = eventTimeLine(e, nextDate(e, today), today);
  const summary = eventSummary(e, today);
  const funciones = proximasFunciones(e, today);
  const coords = e.lat !== null && e.lng !== null ? ([e.lat, e.lng] as const) : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null;
  const costo = costoDe(e);
  const datos: Dato[] = [
    // Tipo y “Gratis” ya están arriba del título: acá va lo que falta (27/12/2026).
    ...(e.free !== true && (costo === 'gorra' || costo === 'entrada') ? [{ icono: 'entrada' as const, texto: COSTO_LABEL[costo] }] : []),
    ...(e.barrio || zone ? [{ icono: 'lugar' as const, texto: (e.barrio ?? zone)! }] : []),
    ...(e.category === 'Infantil' ? [{ icono: 'chicos' as const, texto: 'Para chicos' }] : []),
  ];
  return (
    <article className="detail ficha">
      <p className="detail-back">
        <BackLink fallback="/agenda" accept={(p) => !p.startsWith(`/agenda/${id}`)}>
          ← Volver
        </BackLink>
      </p>
      <div className="card-top" data-cat={e.category}>
        <span className="badge badge--category">{e.category}</span>
        {e.free === true && <span className="badge badge--free">Gratis</span>}
      </div>
      <PageHeading title={displayTitle(e.title)} className="detail-title" />
      {/* Fichas a dos columnas en la compu (dueño, 07/12/2026): a la derecha, fija, la caja con fecha, lugar y acciones. */}
      <div className="ficha-grid">
      <div className="ficha-main">
      <div className="detail-photo">
        {photo ? <CardPhoto src={photo.src} illustrative={photo.illustrative} alt={photo.illustrative ? '' : (e.venue ?? '')} credito={photo.credito} priority /> : <BrandPlaca kind={e.category} where={e.barrio ?? e.venue} seed={e.id} />}
      </div>
      <DatosRapidos datos={datos} />
      {/* data-vivo: cambia sola con el día ("Hoy: 21 h"); el sitemap no lo cuenta como cambio de la ficha (lastmod.ts). */}
      <p className="lead event-when-lead" data-vivo="">
        {porCerrar(e, today) ? (e.end === today ? 'Último día: cierra hoy' : `Últimos días: ${textoCierre(e, today).replace('H', 'h')}`) : formatDates(e, today)}
        {nextTime && ` · ${nextTime}`}
      </p>
      </div>

      <aside className="ficha-caja" aria-label="Cuándo, dónde y acciones">
      <dl className="event-facts">
        <div>
          <dt>Días y horarios</dt>
          <dd>
            {e.schedule}
            {sinHora(e) && <span className="event-reconfirm"> Hora de inicio a confirmar en la fuente.</span>}
            {needsReconfirm(e, today) && (
              <span className="event-reconfirm" data-vivo=""> Lo verificamos el {formatShort(e.fetchedAt)}: confirmalo en la fuente antes de ir.</span>
            )}
          </dd>
        </div>
        {funciones.length > 1 && (
          <div data-vivo="">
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
          <dt>Costo</dt>
          <dd>
            {costoFrase(e)}
          </dd>
        </div>
      </dl>

      {/* Las acciones apenas después de los datos clave: en el celular quedan a mano sin scrollear el texto. */}
      <div ref={actionsRef}>
        <EventActions event={e} />
        {coords && (
          <p className="ficha-armar">
            <a href="#alrededor" data-ev="explore" data-ev-id="arma-la-noche" data-ev-label="ficha">
              ¿Qué hacemos antes o después?
            </a>
          </p>
        )}
      </div>
      {coords && (
        <MiniMapa lat={coords[0]} lng={coords[1]} nombre={e.venue ?? displayTitle(e.title)} comoLlegar={mapsUrl(e)} mapaHref={mapaZonaHref(zone)} evType="event" evId={e.id} />
      )}
      </aside>

      <div className="ficha-resto">
      <QuickActions watch={actionsRef} whatsappHref={whatsappHref(eventWhatsappText(e), 'agenda')} mapsHref={mapsUrl(e)} title={displayTitle(e.title)} type="event" id={e.id} />
      <EspacioPublicitario espacio="ficha-banner" seccion="agenda" />

      {/* Primero de qué se trata; el resumen con fecha, lugar y costo (ya están en la caja) queda después. */}
      {e.description && <p>{e.description}</p>}
      <p className="event-summary">{summary.text}</p>

      <Suspense fallback={null}>
        <Sala event={e} />
      </Suspense>

      <div id="alrededor" />
      <Suspense fallback={null}>
        <Nearby event={e} today={today} />
      </Suspense>

      <Suspense fallback={null}>
        <Enlaces event={e} today={today} />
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

      <EspacioPublicitario espacio="ficha-final" seccion="agenda" />
      <p className="agenda-source">
        Fuente: <a href={e.sourceUrl}>{e.sourceName}</a> ({e.sourceLicense}). Antes de ir, confirmá días, horarios y
        precios en la fuente.
      </p>
      {/* Solo si ya empezó: antes de la primera función nadie pudo haber ido. */}
      {e.start < today && <Opinar tipo="event" id={e.id} nombre={displayTitle(e.title)} />}
      <AvisarDato tipo="event" id={e.id} nombre={displayTitle(e.title)} />
      </div>
      </div>
    </article>
  );
}
