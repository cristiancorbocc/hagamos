import { describe, expect, it } from 'vitest';
import { calendarLinks } from '../components/CalendarSubscribe';
import { weekendFeed } from './calendar';
import type { AgendaEvent } from './importer';

const ev = (id: string, free: boolean | null, start: string, end: string, extra: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Plan ${id}`, venue: 'Sala', address: 'Calle 1', barrio: 'Palermo', category: 'Teatro', free, start, end, schedule: '20 h', sourceUrl: 'https://fuente', sourceName: 'F', sourceLicense: 'CC', recurring: false, ...extra }) as unknown as AgendaEvent;

describe('calendario para suscribirse: planes gratis del finde', () => {
  const ics = weekendFeed([ev('a', true, '2026-12-05', '2026-12-06'), ev('b', null, '2026-12-05', '2026-12-05'), ev('c', true, '2026-12-06', '2026-12-06')], ['2026-12-05', '2026-12-06'], 'https://www.chehagamos.com', new Date('2026-12-02T12:00:00Z'));
  it('solo lo gratis, un evento por día con función, y cada uno lleva a su página', () => {
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(3);
    expect(ics).not.toContain('Plan b');
    expect(ics).toContain('UID:a-2026-12-05@chehagamos.com');
    expect(ics).toContain('UID:a-2026-12-06@chehagamos.com');
    expect(ics).toContain('URL:https://www.chehagamos.com/agenda/c');
    expect(ics).toContain('X-WR-CALNAME:Gratis este finde en Buenos Aires');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  });
  it('links de suscripción para Google y para iPhone', () => {
    const { google, webcal } = calendarLinks();
    expect(webcal).toBe('webcal://www.chehagamos.com/agenda/gratis-este-finde.ics');
    expect(google).toContain(encodeURIComponent(webcal));
  });
});
