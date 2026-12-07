import { displayTitle, eventWhatsappUrl, mapsUrl } from '../events/agenda';
import { SITE_URL } from '../config/site';
import { canAddToCalendar, downloadIcs, googleCalendarUrl, icsDataUrl, icsFileName } from '../events/calendar';
import type { AgendaEvent } from '../events/importer';
import { useAnnounce } from '../state/AppState';
import { BookmarkToggle } from './BookmarkToggle';
import { SumarASalida } from './SumarASalida';

/**
 * Acciones de una actividad. `compact` (lista): la fuente y WhatsApp.
 * Completa (página propia): mandar al grupo, cómo llegar (Google Maps), fuente oficial, guardar y agendar.
 */
export function EventActions({ event: e, compact = false }: { event: AgendaEvent; compact?: boolean }) {
  const announce = useAnnounce();
  const title = displayTitle(e.title);
  const external = ' (se abre en otra pestaña)';
  const sourceLink = (className: string) => (
    <a className={className} href={e.ticketUrl ?? e.sourceUrl} target="_blank" rel="noopener noreferrer" data-ev="ticket_click" data-ev-type="event" data-ev-id={e.id} data-ev-label={e.category}>
      {e.ticketUrl ? 'Entradas' : compact ? 'Ver en la fuente' : 'Ver fuente oficial'}
      <span className="visually-hidden">
        : {title}
        {external}
      </span>
    </a>
  );
  const whatsapp = (
    <a className={compact ? 'btn btn--secondary btn--small' : 'btn btn--primary'} href={eventWhatsappUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="event" data-ev-id={e.id} data-ev-label="whatsapp">
      {compact ? 'WhatsApp' : 'Mandar al grupo por WhatsApp'}
      <span className="visually-hidden">
        : mandar “{title}”{external}
      </span>
    </a>
  );
  // Lista: la fuente y WhatsApp. Página propia: mandar al grupo primero, después cómo llegar y la fuente.
  if (compact)
    return (
      <div className="card-actions">
        {sourceLink('btn btn--secondary btn--small')}
        {whatsapp}
        <BookmarkToggle kind="evento" id={e.id} title={title} small />
        <SumarASalida kind="evento" id={e.id} title={title} small />
      </div>
    );
  return (
    <div className="card-actions event-actions">
      {whatsapp}
      <a className="btn btn--secondary" href={mapsUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="event" data-ev-id={e.id}>
        Cómo llegar
        <span className="visually-hidden">
          : {title} en Google Maps
          {external}
        </span>
      </a>
      {sourceLink('btn btn--secondary')}
      {e.ticketUrl && (
        <a className="btn btn--quiet" href={e.sourceUrl} target="_blank" rel="noopener noreferrer" data-ev="ticket_click" data-ev-type="event" data-ev-id={e.id} data-ev-label="fuente">
          Ver fuente oficial
          <span className="visually-hidden">
            : {title}
            {external}
          </span>
        </a>
      )}
      <BookmarkToggle kind="evento" id={e.id} title={title} />
      <SumarASalida kind="evento" id={e.id} title={title} />
      {canAddToCalendar(e) && (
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
    </div>
  );
}
