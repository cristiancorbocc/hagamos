import { displayTitle, eventWhatsappUrl, mapsUrl } from '../events/agenda';
import { canAddToCalendar, downloadIcs, icsDataUrl, icsFileName } from '../events/calendar';
import type { AgendaEvent } from '../events/importer';
import { useAnnounce } from '../state/AppState';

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
      <a className={compact ? 'btn btn--secondary btn--small' : 'btn btn--secondary'} href={eventWhatsappUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="event" data-ev-id={e.id} data-ev-label="whatsapp">
        WhatsApp
        <span className="visually-hidden">
          : mandar “{title}”{external}
        </span>
      </a>
      {!compact && canAddToCalendar(e) && (
        <a
          className="btn btn--secondary"
          href={icsDataUrl(e)}
          download={icsFileName(e)}
          data-ev="add_to_calendar"
          data-ev-type="event"
          data-ev-id={e.id}
          onClick={(ev) => {
            if (downloadIcs(e)) {
              ev.preventDefault();
              announce('Listo: abrí el archivo para sumarlo a tu calendario.');
            }
          }}
        >
          Agendar<span className="visually-hidden">: sumar “{title}” a tu calendario</span>
        </a>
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
