import { displayTitle, eventWhatsappUrl, mapsUrl } from '../events/agenda';
import { SITE_URL } from '../config/site';
import { canAddToCalendar, downloadIcs, googleCalendarUrl, icsDataUrl, icsFileName } from '../events/calendar';
import type { AgendaEvent } from '../events/importer';
import { useAnnounce } from '../state/AppState';
import { BookmarkToggle } from './BookmarkToggle';

/**
 * Acciones de una actividad. `compact` (lista): solo la principal y WhatsApp.
 * Completa (página propia): también agendar, cómo llegar y más info.
 */
export function EventActions({ event: e, compact = false }: { event: AgendaEvent; compact?: boolean }) {
  const announce = useAnnounce();
  const title = displayTitle(e.title);
  const external = ' (se abre en otra pestaña)';
  return (
    <div className="card-actions">
      <a className={compact ? 'btn btn--secondary btn--small' : 'btn btn--primary'} href={e.ticketUrl ?? e.sourceUrl} target="_blank" rel="noopener noreferrer" data-ev="ticket_click" data-ev-type="event" data-ev-id={e.id} data-ev-label={e.category}>
        {e.ticketUrl ? 'Entradas' : 'Ver en la fuente'}
        <span className="visually-hidden">
          : {title}
          {external}
        </span>
      </a>
      <a className={compact ? 'btn btn--secondary btn--small' : 'btn btn--primary'} href={eventWhatsappUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="event" data-ev-id={e.id} data-ev-label="whatsapp">
        {compact ? 'WhatsApp' : 'Mandar al grupo por WhatsApp'}
        <span className="visually-hidden">
          : mandar “{title}”{external}
        </span>
      </a>
      <BookmarkToggle kind="evento" id={e.id} title={title} small={compact} />
      {!compact && canAddToCalendar(e) && (
        <details className="cal-menu">
          <summary className="btn btn--secondary">
            Agendar<span className="visually-hidden">: sumar “{title}” a tu calendario</span>
          </summary>
          <div className="cal-menu-list">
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
              Calendario del celular (iPhone, Outlook)
            </a>
            <a className="btn btn--quiet" href={googleCalendarUrl(e, SITE_URL)} target="_blank" rel="noopener noreferrer" data-ev="add_to_calendar" data-ev-type="event" data-ev-id={e.id} data-ev-label="google">
              Google Calendar<span className="visually-hidden">{external}</span>
            </a>
          </div>
        </details>
      )}
      {!compact && (
        <a className="btn btn--quiet" href={mapsUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="event" data-ev-id={e.id}>
          Cómo llegar
          <span className="visually-hidden">
            : {title}
            {external}
          </span>
        </a>
      )}
      {!compact && e.ticketUrl && (
        <a className="btn btn--quiet" href={e.sourceUrl} target="_blank" rel="noopener noreferrer" data-ev="ticket_click" data-ev-type="event" data-ev-id={e.id} data-ev-label="fuente">
          Más info en la fuente
          <span className="visually-hidden">
            : {title}
            {external}
          </span>
        </a>
      )}
    </div>
  );
}
