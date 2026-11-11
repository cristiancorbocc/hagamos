// “Agendar”: archivo .ics (iCalendar, RFC 5545) para sumar una actividad al calendario del celular.
// Eventos de día completo: la fuente no siempre da la hora exacta y no la inventamos.

import { SITE_NAME } from '../config/site';
import { displayTitle } from './agenda';
import { addDays, type AgendaEvent } from './importer';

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

/** true si tiene fechas concretas (las funciones recurrentes “en cartelera” no se agendan). */
export const canAddToCalendar = (e: AgendaEvent) => !e.recurring;

export function buildIcs(e: AgendaEvent, now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ranges: Array<[string, string]> = e.days ? e.days.map((d) => [d, d]) : [[e.start, e.end]];
  const location = [e.venue, e.address, 'Ciudad de Buenos Aires'].filter(Boolean).join(', ');
  const description = `${e.schedule}\nConfirmá horarios en la fuente: ${e.sourceUrl}`;
  const events = ranges.flatMap(([start, end], i) => [
    'BEGIN:VEVENT',
    `UID:${e.id}-${i}@che-hagamos`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(start)}`,
    `DTEND;VALUE=DATE:${compact(addDays(end, 1))}`,
    fold(`SUMMARY:${icsEscape(displayTitle(e.title))}`),
    fold(`LOCATION:${icsEscape(location)}`),
    fold(`DESCRIPTION:${icsEscape(description)}`),
    fold(`URL:${e.sourceUrl}`),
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
