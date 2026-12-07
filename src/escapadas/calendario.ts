// Agendar una escapada (dueño, 07/12/2026): el día entero, con la ida y la vuelta en auto como horarios SUGERIDOS
// (salir 9 h, volver 18 h) que la persona cambia en su calendario. No son horarios de nada: se dice así en el texto.
import { SITE_NAME, SITE_URL } from '../config/site';
import { icsEscape } from '../events/calendar';
import { escapadaPath, tiempoLabel, type Escapada } from './escapadas';

type Datos = Pick<Escapada, 'slug' | 'nombre' | 'minutos' | 'partido'>;

/** Hora de Buenos Aires (UTC−3) → UTC en formato iCalendar. */
function utc(day: string, h: number, plusMin = 0): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d, h + 3, plusMin)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** El próximo sábado (o hoy si es sábado) en Buenos Aires, en ISO. */
export function proximoSabado(today: string): string {
  const [y, m, d] = today.split('-').map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() + ((6 - t.getUTCDay() + 7) % 7));
  return t.toISOString().slice(0, 10);
}

export function escapadaSlot(e: Datos, day: string) {
  const viaje = tiempoLabel(e.minutos);
  return {
    titulo: `Escapada a ${e.nombre}`,
    inicio: utc(day, 9),
    fin: utc(day, 18, e.minutos),
    detalle: `Ida: unos ${viaje} en auto desde el Obelisco (salida sugerida 9 h). Vuelta: salida sugerida 18 h. Cambiá los horarios a tu gusto.\nQué hacer: ${SITE_URL}${escapadaPath(e.slug)}`,
    lugar: `${e.nombre}, ${e.partido}, Buenos Aires`,
  };
}

export function escapadaGoogleUrl(e: Datos, day: string): string {
  const s = escapadaSlot(e, day);
  const q = new URLSearchParams({ action: 'TEMPLATE', text: s.titulo, dates: `${s.inicio}/${s.fin}`, details: s.detalle, location: s.lugar });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function escapadaIcs(e: Datos, day: string, now = new Date()): string {
  const s = escapadaSlot(e, day);
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${SITE_NAME}//Escapadas//ES`,
    'BEGIN:VEVENT',
    `UID:escapada-${e.slug}-${day}@chehagamos.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${s.inicio}`,
    `DTEND:${s.fin}`,
    `SUMMARY:${icsEscape(s.titulo)}`,
    `DESCRIPTION:${icsEscape(s.detalle)}`,
    `LOCATION:${icsEscape(s.lugar)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
