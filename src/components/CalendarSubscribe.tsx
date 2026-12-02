import { SITE_URL } from '../config/site';
import { WEEKEND_FEED_PATH } from '../events/calendar';

/** Links para suscribirse al calendario de planes gratis del finde: se actualiza solo cada semana. */
export function calendarLinks() {
  const webcal = `webcal://${SITE_URL.replace(/^https?:\/\//, '')}${WEEKEND_FEED_PATH}`;
  return { google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`, webcal };
}

export function CalendarSubscribe() {
  const { google, webcal } = calendarLinks();
  return (
    <p className="calendar-subscribe">
      <span>Los planes gratis del finde, en tu calendario y actualizados solos cada semana:</span>{' '}
      <a href={google} target="_blank" rel="noopener noreferrer" data-ev="calendar_subscribe" data-ev-label="google">
        Google Calendar<span className="visually-hidden"> (se abre en otra pestaña)</span>
      </a>{' '}
      ·{' '}
      <a href={webcal} data-ev="calendar_subscribe" data-ev-label="webcal">
        iPhone y otros
      </a>
    </p>
  );
}
