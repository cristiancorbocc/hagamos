import { SITE_URL } from '../config/site';
import { CALENDARIOS, type TemaCalendario } from '../events/calendarios';

/** Links para suscribirse a un calendario del finde: se actualiza solo cada semana. */
export function calendarLinks(tema: TemaCalendario = 'gratis') {
  const webcal = `webcal://${SITE_URL.replace(/^https?:\/\//, '')}${CALENDARIOS[tema].path}`;
  return { google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`, webcal };
}

/** Un tema, o varios en la misma página (este finde: los elegidos y los gratis). */
export function CalendarSubscribe({ temas = ['gratis'] }: { temas?: readonly TemaCalendario[] }) {
  return (
    <div className="calendar-subscribe">
      {temas.map((tema) => {
        const { google, webcal } = calendarLinks(tema);
        return (
          <p key={tema}>
            <span>{CALENDARIOS[tema].texto}, en tu calendario y actualizados solos cada semana:</span>{' '}
            <a href={google} target="_blank" rel="noopener noreferrer" data-ev="calendar_subscribe" data-ev-label="google" data-ev-id={tema}>
              Google Calendar<span className="visually-hidden"> (se abre en otra pestaña)</span>
            </a>{' '}
            ·{' '}
            <a href={webcal} data-ev="calendar_subscribe" data-ev-label="webcal" data-ev-id={tema}>
              iPhone y otros
            </a>
          </p>
        );
      })}
    </div>
  );
}
