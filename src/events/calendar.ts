// “Agendar”: archivo .ics (iCalendar, RFC 5545) para el calendario del celular, o Google Calendar.
// Con la hora de la función cuando la fuente la da (así el aviso llega a tiempo); si no, de día completo: no la inventamos.
// Lo que está en cartelera se agenda en su próxima función (dueño, 04/12/2026: “Agregar al calendario” en cada actividad).

import { SITE_NAME } from '../config/site';
import { displayTitle, nextDate, occursBetween } from './agenda';
import { addDays, todayInBuenosAires, type AgendaEvent } from './importer';
import { timeOn } from './times';

const compact = (iso: string) => iso.replace(/-/g, '');

/** Escapa texto según RFC 5545 (barra invertida, punto y coma, coma y saltos de línea). */
export function icsEscape(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Líneas de más de 75 octetos se pliegan (aproximación por caracteres; suficiente para calendarios móviles). */
function fold(line: string): string {
  const parts: string[] = [];
  for (let i = 0; i < line.length; i += 70) parts.push((i === 0 ? '' : ' ') + line.slice(i, i + 70));
  return parts.join('\r\n');
}

/** Todo lo vigente se puede agendar: lo que está en cartelera, en su próxima función. */
export const canAddToCalendar = (e: AgendaEvent) => Boolean(e.start);

/** Hora de Buenos Aires (UTC−3, sin horario de verano) → UTC en formato iCalendar (20261121T220000Z). */
function utcStamp(day: string, hhmm: string, plusMinutes = 0): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const [h, min] = hhmm.split(':').map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 1, d, h + 3, min + plusMinutes)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** Inicio y fin con hora de un día: una sola función (dura 2 h) o un horario de apertura. Sin certeza → null. */
function timedOn(e: AgendaEvent, day: string): [string, string] | null {
  const info = timeOn(e, day);
  if (info?.kind === 'times' && info.times.length === 1) return [utcStamp(day, info.times[0]!), utcStamp(day, info.times[0]!, 120)];
  if (info?.kind === 'range') return [utcStamp(day, info.from), utcStamp(day, info.to, info.to <= info.from ? 24 * 60 : 0)];
  return null;
}

export interface CalendarSlot {
  start: string;
  end: string;
  /** Inicio y fin en UTC si se sabe la hora; si no, es de día completo. */
  timed: [string, string] | null;
}

/** Qué se agenda: cada día puntual que falta, la próxima función de lo que está en cartelera, o el rango (día completo). */
export function calendarSlots(e: AgendaEvent, today: string): CalendarSlot[] {
  const next = (d: string) => ({ start: d, end: d, timed: timedOn(e, d) });
  if (e.days) {
    const left = e.days.filter((d) => d >= today);
    return (left.length ? left : [nextDate(e, today)]).map(next);
  }
  if (e.recurring || e.weekdays) return [next(nextDate(e, today))];
  if (e.start === e.end) return [next(e.start)];
  return [{ start: e.start > today ? e.start : today, end: e.end, timed: null }];
}

/** Link para sumarlo a Google Calendar (la primera fecha): en Android el .ics no siempre abre el calendario. */
export function googleCalendarUrl(e: AgendaEvent, siteUrl: string, now: Date = new Date()): string {
  const slot = calendarSlots(e, todayInBuenosAires(now))[0]!;
  const dates = slot.timed ? slot.timed.join('/') : `${compact(slot.start)}/${compact(addDays(slot.end, 1))}`;
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: displayTitle(e.title),
    dates,
    location: [e.venue, e.address, 'Ciudad de Buenos Aires'].filter(Boolean).join(', '),
    details: `${e.schedule}\nMás info: ${siteUrl}/agenda/${e.id}\nConfirmá horarios en la fuente: ${e.sourceUrl}`,
    ctz: 'America/Argentina/Buenos_Aires',
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

export function buildIcs(e: AgendaEvent, now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const slots = calendarSlots(e, todayInBuenosAires(now));
  const location = [e.venue, e.address, 'Ciudad de Buenos Aires'].filter(Boolean).join(', ');
  const description = `${e.schedule}\nConfirmá horarios en la fuente: ${e.sourceUrl}`;
  const events = slots.flatMap(({ start, end, timed }, i) => [
    'BEGIN:VEVENT',
    `UID:${e.id}-${i}@che-hagamos`,
    `DTSTAMP:${stamp}`,
    ...(timed ? [`DTSTART:${timed[0]}`, `DTEND:${timed[1]}`] : [`DTSTART;VALUE=DATE:${compact(start)}`, `DTEND;VALUE=DATE:${compact(addDays(end, 1))}`]),
    fold(`SUMMARY:${icsEscape(displayTitle(e.title))}`),
    fold(`LOCATION:${icsEscape(location)}`),
    fold(`DESCRIPTION:${icsEscape(description)}`),
    fold(`URL:${e.sourceUrl}`),
    // Aviso: una hora antes si se sabe la hora; si es de día completo, a las 9 de ese día en Buenos Aires.
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    fold(`DESCRIPTION:${icsEscape(displayTitle(e.title))}`),
    timed ? 'TRIGGER:-PT1H' : 'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${SITE_NAME}//Agenda//ES`, 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}

export function icsDataUrl(e: AgendaEvent, now?: Date): string {
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(buildIcs(e, now))}`;
}

/**
 * Descarga el .ics con un Blob (más compatible que navegar a un link data:, que algunos navegadores bloquean).
 * Devuelve false si el navegador no lo permite, para dejar actuar al link de respaldo.
 */
export function downloadIcs(e: AgendaEvent): boolean {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
  const url = URL.createObjectURL(new Blob([buildIcs(e)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = icsFileName(e);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function icsFileName(e: AgendaEvent): string {
  const slug = e.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `${slug || 'plan'}.ics`;
}

/** Ruta pública del calendario para suscribirse (Google Calendar, iPhone, Outlook): planes gratis del finde. */
export const WEEKEND_FEED_PATH = '/agenda/gratis-este-finde.ics';

/**
 * Calendario de suscripción: las actividades gratis del próximo fin de semana, un evento de día completo por día en que
 * hay función. Cada uno lleva a su página en el sitio (y la fuente en la descripción). Se regenera con cada publicación
 * (la agenda se actualiza lunes, miércoles y viernes), así que quien se suscribe ve el finde nuevo sin hacer nada.
 */
export function weekendFeed(events: readonly AgendaEvent[], days: readonly string[], siteUrl: string, now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = events
    .filter((e) => e.free === true)
    .flatMap((e) =>
      days.flatMap((d) => {
        if (!occursBetween(e, d, d)) return [];
        const location = [e.venue, e.address, 'Ciudad de Buenos Aires'].filter(Boolean).join(', ');
        const page = `${siteUrl}/agenda/${e.id}`;
        return [
          'BEGIN:VEVENT',
          `UID:${e.id}-${d}@chehagamos.com`,
          `DTSTAMP:${stamp}`,
          `DTSTART;VALUE=DATE:${compact(d)}`,
          `DTEND;VALUE=DATE:${compact(addDays(d, 1))}`,
          fold(`SUMMARY:${icsEscape(`${displayTitle(e.title)} (gratis)`)}`),
          fold(`LOCATION:${icsEscape(location)}`),
          fold(`DESCRIPTION:${icsEscape(`${e.schedule}\nMás info: ${page}\nFuente: ${e.sourceUrl}`)}`),
          fold(`URL:${page}`),
          'END:VEVENT',
        ];
      }),
    );
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${SITE_NAME}//Gratis este finde//ES`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    fold(`X-WR-CALNAME:${icsEscape(`Gratis este finde en Buenos Aires · ${SITE_NAME}`)}`),
    'X-WR-TIMEZONE:America/Argentina/Buenos_Aires',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
    ...lines,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
