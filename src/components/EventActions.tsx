import { agendaPath, displayTitle, eventWhatsappText, mapsUrl } from '../events/agenda';
import { whatsappHref } from '../domain/shareLinks';
import { SITE_URL } from '../config/site';
import { canAddToCalendar, downloadIcs, googleCalendarUrl, icsDataUrl, icsFileName } from '../events/calendar';
import type { AgendaEvent } from '../events/importer';
import { useAnnounce } from '../state/AppState';
import { BookmarkToggle } from './BookmarkToggle';
import { ShareMenu } from './ShareMenu';

/**
 * Acciones de una actividad. `compact` (tarjeta de la lista, dueño 07/12/2026): una sola fila con “+ Sumar a mi
 * salida” y dos íconos (mandar por WhatsApp y guardar); la fuente y las entradas quedan en la ficha, a un toque.
 * Completa (página propia; UX-09, 22/12/2026): dos principales, Entradas (o la fuente) y Mandar al grupo; después Mi
 * lista y Cómo llegar; agendar, compartir y la fuente, dentro de “Más”.
 */
export function EventActions({ event: e, compact = false }: { event: AgendaEvent; compact?: boolean }) {
  const announce = useAnnounce();
  const title = displayTitle(e.title);
  const external = ' (se abre en otra pestaña)';
  const sourceLink = (
    <a className="btn btn--primary" href={e.ticketUrl ?? e.sourceUrl} target="_blank" rel="noopener noreferrer" data-ev="ticket_click" data-ev-type="event" data-ev-id={e.id} data-ev-label={e.category}>
      {e.ticketUrl ? 'Entradas' : 'Ver fuente oficial'}
      <span className="visually-hidden">
        : {title}
        {external}
      </span>
    </a>
  );
  const whatsapp = (
    <a className="btn btn--primary" href={whatsappHref(eventWhatsappText(e), 'agenda')} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="event" data-ev-id={e.id} data-ev-label="whatsapp">
      Mandar al grupo{' '}
      <span className="visually-hidden">
        por WhatsApp: mandar “{title}”{external}
      </span>
    </a>
  );
  if (compact)
    return (
      <div className="card-actions card-actions--row">
        <a className="icon-btn icon-btn--palabra" href={whatsappHref(eventWhatsappText(e), 'agenda')} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="event" data-ev-id={e.id} data-ev-label="whatsapp">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" />
          </svg>
          <span aria-hidden="true">Mandar</span>
          <span className="visually-hidden">
            Mandar por WhatsApp: “{title}”{external}
          </span>
        </a>
        <ShareMenu path={agendaPath(e.id)} text={title} type="event" id={e.id} campaign="agenda" icon />
        <BookmarkToggle kind="evento" id={e.id} title={title} icon />
      </div>
    );
  const agendable = canAddToCalendar(e);
  const compartir = <ShareMenu path={agendaPath(e.id)} text={title} type="event" id={e.id} campaign="agenda" />;
  return (
    <div className="card-actions event-actions">
      {sourceLink}
      {whatsapp}
      <BookmarkToggle kind="evento" id={e.id} title={title} />
      <a className="btn btn--secondary" href={mapsUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="event" data-ev-id={e.id}>
        Cómo llegar
        <span className="visually-hidden">
          : {title} en Google Maps
          {external}
        </span>
      </a>
      {/* Lo que se usa menos, a un toque. Si solo queda compartir, va suelto: un menú de una cosa sobra. */}
      {!agendable && !e.ticketUrl ? (
        compartir
      ) : (
        <details className="cal-menu acciones-mas">
          <summary className="btn btn--quiet">
            {agendable ? 'Más: agendar y compartir' : 'Más: compartir y ver la fuente'}
            <span className="visually-hidden">: “{title}”</span>
          </summary>
          <div className="cal-menu-list">
            {agendable && (
              <>
                <a
                  className="btn btn--quiet"
                  href={icsDataUrl(e)}
                  download={icsFileName(e)}
                  data-ev="add_to_calendar"
                  data-ev-type="event"
                  data-ev-id={e.id}
                  data-ev-label="ics"
                  onClick={(ev) => {
                    if (downloadIcs(e)) {
                      ev.preventDefault();
                      announce('Listo: abrí el archivo para sumarlo a tu calendario.');
                    }
                  }}
                >
                  Agendar en el celular (iPhone, Outlook)
                </a>
                <a className="btn btn--quiet" href={googleCalendarUrl(e, SITE_URL)} target="_blank" rel="noopener noreferrer" data-ev="add_to_calendar" data-ev-type="event" data-ev-id={e.id} data-ev-label="google">
                  Agendar en Google Calendar<span className="visually-hidden">{external}</span>
                </a>
              </>
            )}
            {e.ticketUrl && (
              <a className="btn btn--quiet" href={e.sourceUrl} target="_blank" rel="noopener noreferrer" data-ev="ticket_click" data-ev-type="event" data-ev-id={e.id} data-ev-label="fuente">
                Ver fuente oficial
                <span className="visually-hidden">
                  : {title}
                  {external}
                </span>
              </a>
            )}
            {compartir}
          </div>
        </details>
      )}
    </div>
  );
}
